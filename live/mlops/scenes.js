/* MLOps track — how a model gets from a notebook to a monitored production service.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage comes from the fixed data declared next to each scene, and every
 * step's end state is set directly (a.later runs immediately while fast-forwarding), so a
 * deep link lands on exactly the same picture as live playback. CSS lives in track.css (mlo-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var on = function (a, ids) { a.rm(ids, 'mlo-off'); };
  var off = function (a, ids) { a.add(ids, 'mlo-off'); };
  /* plain (always visible) SVG path */
  var path = function (id, d, cls, extra) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"' + (extra || '') + '/>'; };
  /* a box with a bold title and a status line underneath (status text has id <id>-s) */
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'mlo-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };
  /* a burst of small request dots: dest(i) returns the target (or null to skip) */
  var burst = function (a, n, gap, from, dest, cls, hop) {
    range(n).forEach(function (i) {
      a.later(i * gap, function () {
        var d = dest(i);
        if (!d) return;
        if (hop) {
          a.send(from, hop, '', 'mlo-dot ' + (cls || ''));
          a.later(620, function () { a.send(hop, d, '', 'mlo-dot ' + (cls || '')); });
        } else a.send(from, d, '', 'mlo-dot ' + (cls || ''));
      });
    });
  };
  /* exactly round(n * p) of n dots go to `b`, evenly spread; the rest go to `a` */
  var split = function (p, x, y) { return function (i) { return Math.floor((i + 1) * p) > Math.floor(i * p) ? y : x; }; };

  var S = [];

  /* ======================= 1. ML Lifecycle ======================= */
  var LC = { cx: 270, cy: 215, rx: 180, ry: 145, ri: 88 };   /* nodes on an ellipse, token on a circle */
  var lcA = function (k) { return (-90 + k * 360 / 7) * Math.PI / 180; };
  var lcP = function (k) { var t = lcA(k); return [LC.cx + LC.rx * Math.cos(t), LC.cy + LC.ry * Math.sin(t)]; };
  var LN = [['Data', 'collection'], ['Validate', 'schema · nulls'], ['Train', 'fit model'], ['Evaluate', 'holdout set'],
    ['Registry', 'versioned'], ['Deploy', 'serve API'], ['Monitor', 'drift · accuracy']];
  var lcIds = range(7).map(function (k) { return 'lc' + k; }).join(' ');
  var lcChev = function (k) {
    var t = lcA(k + 0.5), p = lcP(k + 0.5);
    var dx = -LC.rx * Math.sin(t), dy = LC.ry * Math.cos(t), n = Math.sqrt(dx * dx + dy * dy);
    var tx = dx / n, ty = dy / n, nx = -ty, ny = tx;
    var b1 = [p[0] - 5 * tx + 6 * nx, p[1] - 5 * ty + 6 * ny], b2 = [p[0] - 5 * tx - 6 * nx, p[1] - 5 * ty - 6 * ny];
    var tip = [p[0] + 6 * tx, p[1] + 6 * ty];
    return path('lch' + k, 'M ' + f1(b1[0]) + ' ' + f1(b1[1]) + ' L ' + f1(tip[0]) + ' ' + f1(tip[1]) + ' L ' + f1(b2[0]) + ' ' + f1(b2[1]), 'mlo-chev mlo-off');
  };
  var ringD = 'M ' + LC.cx + ' ' + (LC.cy - LC.ry) + ' A ' + LC.rx + ' ' + LC.ry + ' 0 0 1 ' + LC.cx + ' ' + (LC.cy + LC.ry) +
    ' A ' + LC.rx + ' ' + LC.ry + ' 0 0 1 ' + LC.cx + ' ' + (LC.cy - LC.ry);
  var tokD = 'M ' + LC.cx + ' ' + (LC.cy - LC.ri) + ' A ' + LC.ri + ' ' + LC.ri + ' 0 0 1 ' + LC.cx + ' ' + (LC.cy + LC.ri) +
    ' A ' + LC.ri + ' ' + LC.ri + ' 0 0 1 ' + LC.cx + ' ' + (LC.cy - LC.ri);
  var fb0 = lcP(6), fb1 = lcP(7);
  var lcTok = function (a, k, label) {
    a.css('lc-tok', 'offset-distance', (k / 7 * 100).toFixed(3) + '%');
    if (label) a.text('lc-tok', label);
  };
  var lcOn = function (a, k, t) { a.rm(lcIds, 'glow'); if (k !== null) { tone(a, 'lc' + k, t || 'blue'); a.add('lc' + k, 'glow'); } };
  var lcStat = function (a, f, v) { a.set('lcs-' + f, v); };

  S.push({
    id: 'ml-lifecycle', title: 'ML Lifecycle', pillar: 'Overview', file: 'lifecycle.py',
    tag: 'A production model is not a file — it is a <b>loop</b> that keeps collecting, training, shipping and watching.',
    code: [
      '# notebook: once, by hand, on a laptop',
      'df = pd.read_csv("data.csv")',
      'model = fit(df)   # acc 0.91, emailed',
      '',
      '# production: the same steps, in a loop',
      'def lifecycle():',
      '    version = 0',
      '    while True:',
      '        df = collect()       # fresh data',
      '        validate(df)         # schema, nulls',
      '        model = train(df)',
      '        acc = evaluate(model)  # holdout',
      '        if acc >= 0.90:',
      '            version += 1',
      '            register(model, version)',
      '            deploy(version)',
      '        monitor()  # blocks until drift'
    ].join('\n'),
    html: svg(
      wire('lc-ring', ringD, { cls: 'mlo-ring', marker: 'none' }) +
      wire('lc-fb', 'M ' + f1(fb0[0]) + ' ' + f1(fb0[1]) + ' A ' + LC.rx + ' ' + LC.ry + ' 0 0 1 ' + f1(fb1[0]) + ' ' + f1(fb1[1]), { cls: 'mlo-fb', marker: 'none' }) +
      range(7).map(lcChev).join('')) +
      range(7).map(function (k) {
        var p = lcP(k);
        return box('lc' + k, Math.round(p[0] - 54), Math.round(p[1] - 23), 108, 46, LN[k][0], LN[k][1], 'gray hidden');
      }).join('') +
      I('lc-fbl', 96, 62, '↺ feedback', { w: 92, cls: 'mlo-note amber hidden' }) +
      I('lc-pass', LC.cx - 50, LC.cy - 10, 'pass 1', { w: 100, cls: 'mlo-note hidden' }) +
      I('lc-tok', 0, 0, 'model', { w: 56, h: 22, cls: 'mlo-tok blue hidden', style: "offset-path:path('" + tokD + "');offset-distance:" + (2 / 7 * 100).toFixed(3) + '%;' }) +
      I('lc-nb', 524, 52, '<div class="hd">notebook.ipynb</div>' +
        '<div class="mlo-cell"><i>[1]</i> df = read_csv(…)</div>' +
        '<div class="mlo-cell"><i>[7]</i> fit(df) → acc 0.91</div>' +
        '<div class="mlo-cell"><i>[9]</i> model_final_v3.pkl</div>' +
        '<div class="row"><span class="chip red">manual · once · laptop</span></div>', { w: 258, cls: 'card gray hidden' }) +
      I('lc-st', 524, 226, '<div class="hd">production loop</div>' +
        '<div class="field"><i>stage</i><b id="lcs-stage">–</b></div>' +
        '<div class="field"><i>model</i><b id="lcs-model">–</b></div>' +
        '<div class="field"><i>accuracy</i><b id="lcs-acc">–</b></div>' +
        '<div class="field"><i>serving</i><b id="lcs-serve">–</b></div>', { w: 258, cls: 'card blue hidden' }) +
      moral(398, 'MLOps turns a one-off notebook into a repeatable, monitored loop'),
    steps: [
      { line: [0, 1, 2], say: 'A notebook trains a model <b>once, by hand</b> — nobody can repeat or update it reliably.', run: function (a) {
        a.show('lc-nb'); a.add('lc-nb', 'glow');
      }, wait: 2600 },
      { line: [7, 8, 9], say: 'Production turns those steps into a <b>loop</b>: fresh data is collected, then <b>validated</b>.', run: function (a) {
        a.rm('lc-nb', 'glow'); a.add('lc-nb', 'mlo-faded');
        a.show(lcIds + ' lc-st lc-pass'); a.draw('lc-ring'); on(a, range(7).map(function (k) { return 'lch' + k; }));
        burst(a, 6, 120, [LC.cx - 170, 30], function () { return 'lc0'; }, 'gray');
        lcOn(a, 0, 'blue'); lcStat(a, 'stage', 'collect');
        a.later(1000, function () {
          tone(a, 'lc0', 'green'); lcOn(a, 1, 'blue'); lcStat(a, 'stage', 'validate ✓');
          a.send('lc0', 'lc1', 'rows', 'ok');
        });
      }, wait: 2800 },
      { line: 10, say: '<b>Train</b> fits a new model on the validated data.', run: function (a) {
        tone(a, 'lc0 lc1', 'green'); lcOn(a, 2, 'blue');
        a.show('lc-tok'); lcTok(a, 2, 'model'); lcStat(a, 'stage', 'train'); lcStat(a, 'model', 'candidate');
      }, wait: 2100 },
      { line: [11, 12], say: '<b>Evaluate</b> on a holdout set: accuracy <b>0.91 ≥ 0.90</b>, so it may ship.', run: function (a) {
        tone(a, 'lc2', 'green'); lcOn(a, 3, 'blue'); lcTok(a, 3);
        lcStat(a, 'stage', 'evaluate'); lcStat(a, 'acc', '0.91 ≥ 0.90 ✓');
      }, wait: 2400 },
      { line: [13, 14], say: 'The <b>registry</b> stores it as version <b>v1</b> — traceable to its data and code.', run: function (a) {
        tone(a, 'lc3', 'green'); lcOn(a, 4, 'purple'); lcTok(a, 4, 'v1'); tone(a, 'lc-tok', 'purple');
        lcStat(a, 'stage', 'register'); lcStat(a, 'model', 'v1');
      }, wait: 2300 },
      { line: 15, say: '<b>Deploy</b> puts v1 behind an API; real users now get its predictions.', run: function (a) {
        tone(a, 'lc4', 'green'); lcOn(a, 5, 'green'); lcTok(a, 5);
        lcStat(a, 'stage', 'deploy'); lcStat(a, 'serve', 'v1');
      }, wait: 2300 },
      { line: 16, say: '<b>Monitor</b> watches live data: weeks later accuracy slips to <b>0.84</b> as the world changes.', run: function (a) {
        tone(a, 'lc5', 'green'); lcOn(a, 6, 'amber'); lcTok(a, 6);
        lcStat(a, 'stage', 'monitor'); lcStat(a, 'acc', '0.91 → 0.84 ⚠');
        a.later(500, function () { a.draw('lc-fb'); a.show('lc-fbl'); a.add('lch6', 'mlo-hot'); });
      }, wait: 2700 },
      { line: [7, 8], say: 'That <b>feedback</b> restarts the loop with fresh data — the next pass ships <b>v2</b> the same way.', run: function (a) {
        lcTok(a, 7, 'next'); tone(a, 'lc-tok', 'amber'); lcOn(a, 0, 'blue');
        a.set('lc-pass', 'pass 2'); lcStat(a, 'stage', 'collect (pass 2)'); lcStat(a, 'model', 'v2 in progress');
        a.later(900, function () { tone(a, 'lc1 lc2 lc3 lc4 lc5 lc6', 'gray'); });
      }, wait: 2900 },
      { say: 'Every model is the output of a <b>repeatable loop</b>, not a heroic one-off.', run: function (a) {
        a.rm(lcIds, 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Experiment Tracking ======================= */
  var RUNS = [
    { lr: '0.1', bs: 32, loss: [0.95, 0.58, 0.49, 0.52, 0.41], acc: 0.86, t: 'amber', id: 'a1f3' },
    { lr: '0.01', bs: 32, loss: [0.92, 0.55, 0.36, 0.27, 0.22], acc: 0.93, t: 'green', id: 'b7c2' },
    { lr: '0.001', bs: 64, loss: [0.97, 0.78, 0.58, 0.42, 0.31], acc: 0.89, t: 'blue', id: 'c9e4' }
  ];
  var ex = function (e) { return 66 + 56 * e; };
  var ey = function (l) { return 236 - 150 * l; };
  var curveD = function (r) { return r.loss.map(function (l, e) { return (e ? 'L ' : 'M ') + ex(e) + ' ' + f1(ey(l)); }).join(' '); };
  var BEST = 1;
  var etRow = function (k) {
    var r = 'et' + k;
    return '<div class="mlo-tr hidden" id="' + r + '"><span><i class="mlo-sw ' + RUNS[k].t + '"></i>run ' + (k + 1) + '</span>' +
      '<span id="' + r + '-lr">·</span><span id="' + r + '-bs">·</span><span id="' + r + '-acc">·</span>' +
      '<span id="' + r + '-ls">·</span><span id="' + r + '-art">·</span></div>';
  };
  var etFill = function (a, k, part) {
    var r = 'et' + k, R = RUNS[k];
    if (part === 'run') a.show(r);
    if (part === 'params' || part === 'all') { a.set(r + '-lr', R.lr); a.set(r + '-bs', String(R.bs)); }
    if (part === 'curve' || part === 'all') { a.draw('ec' + k); a.show('el' + k); }
    if (part === 'final' || part === 'all') {
      a.set(r + '-acc', R.acc.toFixed(2)); a.set(r + '-ls', R.loss[4].toFixed(2));
      a.set(r + '-art', '<span class="mlo-art">model/</span>');
    }
  };
  S.push({
    id: 'experiment-tracking', title: 'Experiment Tracking', pillar: 'Development', file: 'train.py',
    tag: 'Log every training run’s <b>params</b>, <b>metrics</b> and <b>artifacts</b>, so you compare by evidence — not memory.',
    code: [
      'import mlflow',
      '',
      'grid = [(0.1, 32), (0.01, 32), (0.001, 64)]',
      'mlflow.set_experiment("churn")',
      'for lr, bs in grid:',
      '    with mlflow.start_run():',
      '        mlflow.log_param("lr", lr)',
      '        mlflow.log_param("batch_size", bs)',
      '        model = build_model(lr)',
      '        for epoch in range(5):',
      '            loss = train_epoch(model, bs)',
      '            mlflow.log_metric("loss", loss,',
      '                              step=epoch)',
      '        acc = evaluate(model)',
      '        mlflow.log_metric("val_acc", acc)',
      '        mlflow.pytorch.log_model(',
      '            model, "model")',
      '',
      'runs = mlflow.search_runs(',
      '    order_by=["metrics.val_acc DESC"])',
      'best = runs.iloc[0]          # run 2',
      'mlflow.register_model(',
      '    f"runs:/{best.run_id}/model", "churn")'
    ].join('\n'),
    html: svg(
      path('ea', 'M 52 92 L 52 236 L 300 236', 'mlo-axis') +
      path('e-grid', 'M 52 161 L 300 161', 'mlo-grid') +
      RUNS.map(function (r, k) { return wire('ec' + k, curveD(r), { cls: 'mlo-curve ' + r.t, marker: 'none' }); }).join('')) +
      I('e-t', 40, 56, '<b>loss</b> per epoch (logged with step)', { cls: 'label' }) +
      I('e-y1', 22, ey(0.5) - 8, '0.5', { w: 26, cls: 'mlo-tick' }) +
      I('e-y0', 22, ey(0) - 8, '0', { w: 26, cls: 'mlo-tick' }) +
      range(5).map(function (e) { return I('e-x' + e, ex(e) - 10, 242, String(e + 1), { w: 20, cls: 'mlo-tick' }); }).join('') +
      I('e-xl', 250, 258, 'epoch', { w: 50, cls: 'mlo-tick' }) +
      RUNS.map(function (r, k) {
        var y = [ey(r.loss[4]) - 8 - 5, ey(r.loss[4]) - 8 + 6, ey(r.loss[4]) - 8][k];
        return I('el' + k, 304, Math.round(y), 'r' + (k + 1), { w: 22, cls: 'mlo-tick mlo-end ' + r.t + ' hidden' });
      }).join('') +
      I('e-bars', 36, 282, '<div class="hd">val_acc</div>' + RUNS.map(function (r, k) {
        return '<div class="mlo-hbar" id="eb' + k + '"><span>run ' + (k + 1) + '</span><span class="mlo-track"><i class="' + r.t + '" style="width:' + Math.round(r.acc * 100) + '%"></i></span><b>' + r.acc.toFixed(2) + '</b></div>';
      }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('et', 344, 52, '<div class="hd">experiment: churn</div>' +
        '<div class="mlo-tr mlo-th"><span>run</span><span>lr</span><span>batch</span><span>val_acc</span><span>loss</span><span>artifact</span></div>' +
        range(3).map(etRow).join(''), { w: 436, cls: 'card blue hidden' }) +
      I('e-reg', 344, 252, '<div class="hd">model registry · churn</div><div class="mlo-slot" id="e-slot">empty</div>', { w: 436, cls: 'card purple hidden' }) +
      moral(398, 'Track every run: params + metrics + artifacts → pick the best by evidence'),
    steps: [
      { line: [3, 4, 5], say: 'Each training attempt becomes a <b>run</b> inside the experiment <code>churn</code>.', run: function (a) {
        a.show('et'); etFill(a, 0, 'run'); a.flash('et0');
      }, wait: 2200 },
      { line: [6, 7], say: 'Run 1 logs its hyper-<b>params</b>: <code>lr = 0.1</code>, <code>batch_size = 32</code>.', run: function (a) {
        etFill(a, 0, 'params');
      }, wait: 2200 },
      { line: [9, 10, 11, 12], say: 'Every epoch logs <code>loss</code> with a <code>step</code>, so the tracker draws a curve.', run: function (a) {
        etFill(a, 0, 'curve');
      }, wait: 2400 },
      { line: [13, 14, 15, 16], say: 'At the end it logs the metric <b>val_acc 0.86</b> and saves the model as an <b>artifact</b>.', run: function (a) {
        etFill(a, 0, 'final');
      }, wait: 2400 },
      { line: [4, 5, 6, 7, 10, 14, 15], say: 'Runs 2 and 3 try other settings — same code, everything logged automatically.', run: function (a) {
        etFill(a, 1, 'run'); etFill(a, 1, 'all');
        a.later(1100, function () { etFill(a, 2, 'run'); etFill(a, 2, 'all'); });
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'Compare side by side: <b>run 2</b> (lr 0.01) has the lowest loss 0.22 and the best val_acc 0.93.', run: function (a) {
        a.show('e-bars'); a.add('et1 eb1', 'mlo-best'); a.add('ec0 ec2', 'mlo-faint'); a.add('ec1', 'mlo-thick');
      }, wait: 2900 },
      { line: [21, 22], say: 'The best run’s artifact is <b>registered</b> as <code>churn</code> version 1 — linked back to its run.', run: function (a) {
        a.show('e-reg');
        a.send('et1', 'e-slot', 'b7c2', 'ok');
        a.later(650, function () { a.set('e-slot', '<span class="chip purple">v1</span> ← run 2 · b7c2 · val_acc 0.93 · lr 0.01'); a.add('e-reg', 'glow'); });
      }, wait: 2600 },
      { say: 'Tracked runs make results <b>reproducible</b> and the winner easy to justify.', run: function (a) {
        a.rm('e-reg', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. ML Pipeline & CI/CD/CT ======================= */
  var PS = { y1: 118, y2: 250, w: 118, h: 58 };
  var PX = [166, 314, 462, 610];
  var mid = function (x) { return x + PS.w / 2; };
  var PIDS = 'p-test p-val p-train p-eval p-gate p-reg p-dep';
  var THRESH = 0.90, ACC1 = 0.87, ACC2 = 0.92;
  var pReset = function (a) {
    ['p-test', 'p-val', 'p-train', 'p-eval', 'p-gate', 'p-reg', 'p-dep'].forEach(function (id) { status(a, id, 'gray', '·'); });
    a.set('p-gate-s', 'acc ≥ 0.90 ?');
    a.css('p-bar', 'width', '0%'); a.hide('p-stop'); off(a, 'pw-fail');
    a.rm(PIDS, 'glow');
  };
  var pRun = function (a, ids, t0, trigger) {
    /* run tests → validate → train in sequence (end state: all three green) */
    a.send(trigger, 'p-test', '', 'mlo-dot');
    status(a, 'p-test', 'amber', 'running…');
    a.later(t0, function () { status(a, 'p-test', 'green', '✓ 42 passed'); status(a, 'p-val', 'amber', 'checking…'); });
    a.later(t0 * 2, function () { status(a, 'p-val', 'green', '✓ schema ok'); });
  };
  S.push({
    id: 'ml-pipeline', title: 'ML Pipelines & CI/CD/CT', pillar: 'Automation', file: 'pipeline.py',
    tag: 'Every change — new <b>code</b> or new <b>data</b> — runs the same automated pipeline, and a <b>quality gate</b> decides what ships.',
    code: [
      'THRESHOLD = 0.90',
      '',
      'def pipeline():',
      '    run_tests()             # unit tests',
      '    df = load_data()',
      '    validate_schema(df)     # types, nulls',
      '    model = train(df)',
      '    acc = evaluate(model)   # holdout',
      '    if acc < THRESHOLD:',
      '        raise GateFailed(acc)  # stop',
      '    version = register(model)',
      '    deploy(version)',
      '',
      'def on_git_push(commit):    # CI',
      '    pipeline()',
      '',
      'def on_new_data(batch):     # CT',
      '    pipeline()'
    ].join('\n'),
    html: svg(
      wire('pw-t1', 'M 136 110 C 152 110, 150 140, 164 142', { cls: 'drawn' }) +
      wire('pw-t2', 'M 136 190 C 152 190, 150 160, 164 156', { cls: 'drawn' }) +
      wire('pw1', 'M ' + (PX[0] + PS.w) + ' 147 L ' + (PX[1] - 2) + ' 147', { cls: 'drawn' }) +
      wire('pw2', 'M ' + (PX[1] + PS.w) + ' 147 L ' + (PX[2] - 2) + ' 147', { cls: 'drawn' }) +
      wire('pw3', 'M ' + (PX[2] + PS.w) + ' 147 L ' + (PX[3] - 2) + ' 147', { cls: 'drawn' }) +
      wire('pw4', 'M ' + mid(PX[3]) + ' 176 L ' + mid(PX[3]) + ' ' + (PS.y2 - 2), { cls: 'drawn' }) +
      wire('pw5', 'M ' + PX[3] + ' 279 L ' + (PX[2] + PS.w + 2) + ' 279', { cls: 'drawn' }) +
      wire('pw6', 'M ' + PX[2] + ' 279 L ' + (PX[1] + PS.w + 2) + ' 279', { cls: 'drawn' }) +
      wire('pw7', 'M ' + mid(PX[1]) + ' 308 L ' + mid(PX[1]) + ' 336', { cls: 'drawn' }) +
      path('pw-fail', 'M ' + mid(PX[3]) + ' 308 L ' + mid(PX[3]) + ' 334', 'mlo-failw mlo-off', ' marker-end="url(#m-arrow)"')) +
      I('p-push', 20, 88, '<b>git push</b><small>commit a3f</small>', { w: 116, h: 44, cls: 'mlo-trig blue' }) +
      I('p-data', 20, 168, '<b>new data</b><small>batch 2024-06</small>', { w: 116, h: 44, cls: 'mlo-trig purple' }) +
      I('p-lab', 20, 220, 'CI · CT triggers', { w: 116, cls: 'mlo-tick' }) +
      box('p-test', PX[0], PS.y1, PS.w, PS.h, 'tests', '·') +
      box('p-val', PX[1], PS.y1, PS.w, PS.h, 'validate data', '·') +
      I('p-train', PX[2], PS.y1, '<b>train</b><small id="p-train-s">·</small><span class="mlo-prog"><i id="p-bar"></i></span>', { w: PS.w, h: PS.h, cls: 'mlo-box gray' }) +
      box('p-eval', PX[3], PS.y1, PS.w, PS.h, 'evaluate', '·') +
      box('p-gate', PX[3], PS.y2, PS.w, PS.h, 'quality gate', 'acc ≥ 0.90 ?', 'gray mlo-gate') +
      box('p-reg', PX[2], PS.y2, PS.w, PS.h, 'register', '·') +
      box('p-dep', PX[1], PS.y2, PS.w, PS.h, 'deploy', '·') +
      I('p-stop', PX[3], 336, '✗ run stopped', { w: PS.w, cls: 'mlo-stop hidden' }) +
      I('p-prod', PX[1] - 4, 338, 'production: <b id="p-ver">v7</b>', { w: PS.w + 8, cls: 'mlo-prod' }) +
      I('p-hist', 20, 254, '<div class="hd">pipeline runs</div>' +
        '<div class="mlo-hrow hidden" id="ph1"><b>#41</b><span>push a3f</span><em id="ph1-r">running</em></div>' +
        '<div class="mlo-hrow hidden" id="ph2"><b>#42</b><span>new data</span><em id="ph2-r">running</em></div>', { w: 262, cls: 'card gray' }) +
      moral(398, 'Automate the path to production — and let a quality gate say no'),
    steps: [
      { line: [13, 14], say: 'A <b>git push</b> (CI) triggers the pipeline — nobody runs these steps by hand.', run: function (a) {
        a.add('p-push', 'glow'); a.show('ph1'); a.send('p-push', 'p-test', 'a3f', '');
      }, wait: 2300 },
      { line: [3, 4, 5], say: 'Unit <b>tests</b> run first, then the data is <b>validated</b> (types, nulls, ranges).', run: function (a) {
        a.rm('p-push', 'glow'); pRun(a, '', 700, 'p-push');
      }, wait: 2400 },
      { line: 6, say: '<b>Train</b> fits a candidate model on the validated data.', run: function (a) {
        status(a, 'p-train', 'amber', 'training…'); a.css('p-bar', 'width', '100%');
        a.later(1100, function () { status(a, 'p-train', 'green', '✓ done'); });
      }, wait: 2200 },
      { line: 7, say: '<b>Evaluate</b> scores it on the holdout set: accuracy <b>0.87</b>.', run: function (a) {
        status(a, 'p-train', 'green', '✓ done');
        a.send('p-train', 'p-eval', '', 'mlo-dot'); status(a, 'p-eval', 'blue', 'acc 0.87');
      }, wait: 2100 },
      { line: [8, 9], say: 'The <b>gate</b> fails: 0.87 &lt; 0.90, so the run stops — production stays on <b>v7</b>.', run: function (a) {
        a.send('p-eval', 'p-gate', '0.87', 'bad');
        a.later(600, function () {
          status(a, 'p-gate', 'red', '0.87 < 0.90 ✗'); a.add('p-gate', 'glow'); on(a, 'pw-fail'); a.show('p-stop');
          a.set('ph1-r', '✗ gate'); a.add('ph1', 'mlo-fail');
        });
      }, wait: 2700 },
      { line: [16, 17], say: '<b>New data</b> lands: continuous training (<b>CT</b>) re-runs the same pipeline.', run: function (a) {
        pReset(a); a.show('ph2'); a.add('p-data', 'glow');
        a.send('p-data', 'p-test', 'data', '');
        a.later(500, function () { a.rm('p-data', 'glow'); pRun(a, '', 500, 'p-data'); });
        a.later(1600, function () { status(a, 'p-train', 'amber', 'training…'); a.css('p-bar', 'width', '100%'); });
        a.later(2500, function () { status(a, 'p-train', 'green', '✓ done'); });
      }, wait: 3100 },
      { line: [7, 8], say: 'This time accuracy is <b>0.92 ≥ 0.90</b>: the gate opens.', run: function (a) {
        status(a, 'p-eval', 'blue', 'acc 0.92');
        a.later(500, function () { a.send('p-eval', 'p-gate', '0.92', 'ok'); });
        a.later(1100, function () { status(a, 'p-gate', 'green', '0.92 ≥ 0.90 ✓'); a.add('p-gate', 'glow'); });
      }, wait: 2400 },
      { line: [10, 11], say: 'The model is <b>registered</b> as v8 and <b>deployed</b> — production now serves <b>v8</b>.', run: function (a) {
        a.rm('p-gate', 'glow');
        status(a, 'p-reg', 'purple', 'v8');
        a.later(600, function () { a.send('p-reg', 'p-dep', 'v8', ''); });
        a.later(1200, function () {
          status(a, 'p-dep', 'green', '✓ rolled out'); a.set('p-ver', 'v8'); a.add('p-prod', 'mlo-new');
          a.set('ph2-r', '✓ v8'); a.add('ph2', 'mlo-pass');
        });
      }, wait: 2700 },
      { say: 'Same pipeline for code and data changes; only models that pass the gate reach users.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Model Serving ======================= */
  var CAP = 435;                                   /* req/s one replica handles at 100% CPU */
  var cpu = function (rps, n) { return Math.round(rps / n / CAP * 100); };
  var LOW = 40, HIGH = 400;
  var rep = function (k, y, hidden) {
    var id = 'sv-r' + k;
    return I(id, 290, y, '<div class="hd">replica ' + k + ' <small>:8080</small></div>' +
      '<div class="row"><span class="chip blue">FastAPI</span><span class="chip purple' + (k === 1 ? ' hidden' : '') + '" id="' + id + '-m">model.pkl</span></div>' +
      '<div class="mlo-cpu"><i>CPU</i><span class="mlo-track"><i id="' + id + '-c" style="width:0%"></i></span><b id="' + id + '-v">0%</b></div>',
      { w: 210, cls: 'card gray mlo-rep' + (hidden ? ' hidden' : '') });
  };
  var svCpu = function (a, k, pct) {
    a.css('sv-r' + k + '-c', 'width', pct + '%'); a.set('sv-r' + k + '-v', pct + '%');
    tone(a, 'sv-r' + k + '-c', pct > 80 ? 'red' : pct > 50 ? 'amber' : 'green');
  };
  var svK = function (a, f, v) { a.set('svk-' + f, v); };
  S.push({
    id: 'model-serving', title: 'Model Serving', pillar: 'Deployment', file: 'app.py',
    tag: 'Package the model with an API in a <b>container</b>, send it JSON, get predictions — and add <b>replicas</b> when load grows.',
    code: [
      'from fastapi import FastAPI',
      'from pydantic import BaseModel',
      'import joblib',
      '',
      'app = FastAPI()',
      'model = joblib.load("model.pkl")  # once',
      '',
      'class Features(BaseModel):',
      '    tenure: int',
      '    monthly_spend: float',
      '',
      '@app.post("/predict")',
      'def predict(f: Features):',
      '    X = [[f.tenure, f.monthly_spend]]',
      '    p = model.predict_proba(X)[0][1]',
      '    return {"churn": round(p, 2)}',
      '',
      '# image: uvicorn app:app --port 8080',
      '# batch: model.predict(df) nightly'
    ].join('\n'),
    html: svg(
      wire('sw1', 'M 104 187 C 124 187, 124 230, 138 236', { cls: 'drawn' }) +
      wire('sw2', 'M 104 247 L 138 247', { cls: 'drawn' }) +
      wire('sw3', 'M 104 307 C 124 307, 124 264, 138 258', { cls: 'drawn' }) +
      wire('sw4', 'M 240 247 L 288 247', { cls: 'drawn' }) +
      wire('sw5', 'M 240 232 C 262 230, 262 153, 288 151', {}) +
      wire('sw6', 'M 240 262 C 262 264, 262 341, 288 343', {})) +
      ['app', 'web', 'partner'].map(function (n, k) { return I('sv-c' + k, 20, 170 + 60 * k, n, { w: 84, h: 34, cls: 'mlo-client' }); }).join('') +
      I('sv-lb', 140, 208, '<b>load</b><b>balancer</b>', { w: 100, h: 78, cls: 'mlo-lb' }) +
      rep(1, 208, false) + rep(2, 112, true) + rep(3, 304, true) +
      I('sv-img', 290, 176, 'docker image · <b>churn-api:1.4</b>', { w: 210, cls: 'mlo-imgtag hidden' }) +
      I('sv-req', 526, 72, '<div class="hd">POST /predict</div><div class="mlo-json">{"tenure": 3,<br>&nbsp;"monthly_spend": 89.5}</div>', { w: 256, cls: 'card blue hidden' }) +
      I('sv-res', 526, 166, '<div class="hd">200 OK · <span class="mlo-lat">18 ms</span></div><div class="mlo-json">{"churn": 0.81}</div>', { w: 256, cls: 'card green hidden' }) +
      I('sv-kpi', 526, 246, '<div class="hd">live metrics</div><div class="mlo-kpis">' +
        '<div class="mlo-kpi"><i>req/s</i><b id="svk-rps">–</b></div><div class="mlo-kpi"><i>replicas</i><b id="svk-n">1</b></div>' +
        '<div class="mlo-kpi"><i>CPU / replica</i><b id="svk-cpu">–</b></div><div class="mlo-kpi"><i>p95 latency</i><b id="svk-p95">–</b></div></div>', { w: 256, cls: 'card gray hidden' }) +
      I('sv-mode', 526, 72, '<div class="hd">two ways to serve</div>' +
        '<div class="mlo-mode"><b>real-time</b><span>1 request → 1 answer</span><span>milliseconds · API</span></div>' +
        '<div class="mlo-mode"><b>batch</b><span>2M rows → a table</span><span>nightly job · no API</span></div>', { w: 256, cls: 'card purple hidden' }) +
      moral(398, 'Serving = package once, expose an API, scale replicas with load'),
    steps: [
      { line: 17, say: 'The model and its API ship as one <b>Docker image</b>, so every environment runs the same thing.', run: function (a) {
        a.show('sv-img'); a.add('sv-r1', 'glow');
      }, wait: 2400 },
      { line: [4, 5], say: 'At start-up the container loads <code>model.pkl</code> <b>once</b> and keeps it in memory.', run: function (a) {
        a.rm('sv-r1', 'glow'); a.spawn('sv-r1-m', 'sv-img'); tone(a, 'sv-r1', 'blue');
      }, wait: 2100 },
      { line: [7, 8, 9, 11, 12], say: 'A client POSTs JSON features to <code>/predict</code>; the load balancer forwards it.', run: function (a) {
        a.show('sv-req'); a.add('sv-c0', 'glow');
        a.send('sv-c0', 'sv-lb', '{…}', '');
        a.later(650, function () { a.send('sv-lb', 'sv-r1', '{…}', ''); });
      }, wait: 2300 },
      { line: [13, 14, 15], say: 'The model scores it and returns <code>{"churn": 0.81}</code> in <b>18 ms</b>.', run: function (a) {
        a.rm('sv-c0', 'glow');
        a.send('sv-r1', 'sv-c0', '0.81', 'ok');
        a.later(500, function () { a.show('sv-res sv-kpi'); svK(a, 'rps', String(LOW)); svK(a, 'cpu', cpu(LOW, 1) + '%'); svK(a, 'p95', '18 ms'); svCpu(a, 1, cpu(LOW, 1)); });
      }, wait: 2500 },
      { line: [12, 13, 14], say: 'Traffic jumps to <b>400 req/s</b>: one replica hits <b>92% CPU</b> and p95 latency climbs to 240 ms.', run: function (a) {
        a.hide('sv-res'); a.show('sv-kpi');
        range(18).forEach(function (i) { a.later(i * 90, function () { a.send('sv-c' + (i % 3), 'sv-lb', '', 'mlo-dot'); a.later(560, function () { a.send('sv-lb', 'sv-r1', '', 'mlo-dot'); }); }); });
        svK(a, 'rps', String(HIGH)); svK(a, 'cpu', cpu(HIGH, 1) + '%'); svK(a, 'p95', '240 ms'); svCpu(a, 1, cpu(HIGH, 1));
        tone(a, 'sv-r1', 'red'); tone(a, 'sv-kpi', 'red');
      }, wait: 2900 },
      { line: 17, say: 'The <b>autoscaler</b> starts 2 more replicas of the same image: 133 req/s each, CPU 31%, p95 back to 22 ms.', run: function (a) {
        a.hide('sv-img'); a.spawn('sv-r2', 'sv-r1'); a.spawn('sv-r3', 'sv-r1'); a.draw('sw5 sw6');
        [1, 2, 3].forEach(function (k) { tone(a, 'sv-r' + k, 'blue'); svCpu(a, k, cpu(HIGH, 3)); });
        svK(a, 'n', '3'); svK(a, 'cpu', cpu(HIGH, 3) + '%'); svK(a, 'p95', '22 ms'); tone(a, 'sv-kpi', 'green');
        range(18).forEach(function (i) { a.later(300 + i * 90, function () { a.send('sv-lb', 'sv-r' + (i % 3 + 1), '', 'mlo-dot'); }); });
      }, wait: 3100 },
      { line: [17, 18], say: '<b>Real-time</b> serving answers each request in ms; <b>batch</b> scores millions of rows on a schedule.', run: function (a) {
        a.hide('sv-req sv-res'); a.show('sv-mode');
      }, wait: 2800 },
      { say: 'Same image everywhere; more traffic just means more replicas.', run: function (a) {
        a.hide('sv-kpi'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Drift Monitoring ======================= */
  var TRAIN = [0.10, 0.20, 0.40, 0.20, 0.10];
  var WEEKS = [
    [0.10, 0.20, 0.40, 0.20, 0.10],
    [0.08, 0.18, 0.38, 0.24, 0.12],
    [0.06, 0.15, 0.37, 0.26, 0.16],
    [0.04, 0.11, 0.31, 0.30, 0.24]
  ];
  var ACC = [0.91, 0.91, 0.88, 0.83, 0.90];      /* weeks 1-4 on v1, week 5 on retrained v2 */
  var psi = function (e, q) { return q.reduce(function (s, x, i) { return s + (x - e[i]) * Math.log((x + 1e-6) / (e[i] + 1e-6)); }, 0); };
  var PSI = WEEKS.map(function (w) { return psi(TRAIN, w); }).concat([psi(WEEKS[3], WEEKS[3])]); /* 0.00 0.02 0.08 0.29 · 0.00 */
  var PTH = 0.2;
  var hx = function (i) { return 84 + 68 * i; };
  var HB = 270, HS = 400;                        /* histogram baseline y, px per 1.0 */
  var wx = function (w) { return 476 + 66 * w; };  /* w = 0..4 (weeks 1..5) */
  var py = function (v) { return 214 - v / 0.35 * 120; };
  var ay = function (v) { return 362 - (v - 0.80) / 0.15 * 96; };
  var bar = function (id, x, h, cls) { return I(id, x, HB - h, '', { w: 26, h: h, cls: 'mlo-bar ' + cls }); };
  var setBar = function (a, id, v) { var h = Math.round(v * HS); a.css(id, 'top', (HB - h) + 'px'); a.css(id, 'height', h + 'px'); };
  var dmWeek = function (a, w) {
    var dist = w < 4 ? WEEKS[w] : WEEKS[3], p = PSI[w];
    range(5).forEach(function (i) { setBar(a, 'hp' + i, dist[i]); });
    a.show('hp0 hp1 hp2 hp3 hp4');
    a.set('dm-wk', w < 4 ? 'week ' + (w + 1) : 'week 5 · v2');
    var t = p > PTH ? 'red' : p > 0.1 ? 'amber' : 'green';
    a.show('pp' + w + ' ap' + w); tone(a, 'pp' + w, t);
    tone(a, 'ap' + w, ACC[w] < 0.85 ? 'red' : ACC[w] < 0.90 ? 'amber' : 'green');
    a.set('pv' + w, p.toFixed(2)); a.show('pv' + w);
    a.set('av' + w, ACC[w].toFixed(2)); a.show('av' + w);
    if (w > 0 && w < 4) { a.draw('ps' + w + ' as' + w); }
    tone(a, 'hp0 hp1 hp2 hp3 hp4', t === 'green' ? 'blue' : t);
  };
  S.push({
    id: 'drift-monitoring', title: 'Drift Monitoring', pillar: 'Operations', file: 'drift.py',
    tag: 'Production data slowly stops looking like training data. Measure the gap (<b>PSI</b>) and retrain before accuracy collapses.',
    code: [
      'import numpy as np',
      '',
      'def psi(expected, actual, eps=1e-6):',
      '    e = np.asarray(expected) + eps',
      '    a = np.asarray(actual) + eps',
      '    return np.sum((a - e) * np.log(a / e))',
      '',
      'edges = np.histogram_bin_edges(train_x, 5)',
      'e, _ = np.histogram(train_x, edges)',
      'a, _ = np.histogram(prod_x, edges)',
      'score = psi(e / e.sum(), a / a.sum())',
      '',
      'if score > 0.2:             # drift!',
      '    alert("monthly_spend drifted")',
      '    trigger_retraining()'
    ].join('\n'),
    html: svg(
      path('h-axis', 'M 56 ' + HB + ' L 396 ' + HB, 'mlo-axis') +
      path('p-axis', 'M 452 94 L 452 214 L 770 214', 'mlo-axis') +
      path('p-th', 'M 452 ' + f1(py(PTH)) + ' L 770 ' + f1(py(PTH)), 'mlo-thresh') +
      path('a-axis', 'M 452 266 L 452 362 L 770 362', 'mlo-axis') +
      range(3).map(function (k) {
        var w = k + 1;
        return wire('ps' + w, 'M ' + wx(w - 1) + ' ' + f1(py(PSI[w - 1])) + ' L ' + wx(w) + ' ' + f1(py(PSI[w])), { cls: 'mlo-line', marker: 'none' }) +
          wire('as' + w, 'M ' + wx(w - 1) + ' ' + f1(ay(ACC[w - 1])) + ' L ' + wx(w) + ' ' + f1(ay(ACC[w])), { cls: 'mlo-line', marker: 'none' });
      }).join('')) +
      I('h-t', 44, 70, '<b>monthly_spend</b> · share per bin', { cls: 'label' }) +
      I('dm-wk', 286, 66, 'week 0', { w: 110, cls: 'mlo-wk hidden' }) +
      range(5).map(function (i) {
        return bar('ht' + i, hx(i) - 27, Math.round(TRAIN[i] * HS), 'mlo-ref hidden') +
          bar('hp' + i, hx(i) + 1, Math.round(TRAIN[i] * HS), 'blue hidden') +
          I('hl' + i, hx(i) - 30, HB + 5, ['$0–20', '20–40', '40–60', '60–80', '80–100'][i], { w: 60, cls: 'mlo-tick' });
      }).join('') +
      I('h-leg', 56, 298, '<span class="mlo-key mlo-ref"></span>training (reference) <span class="mlo-key blue"></span>production', { cls: 'label' }) +
      I('p-t', 444, 70, '<b>PSI</b> (train vs prod)', { cls: 'label' }) +
      I('p-thl', 700, Math.round(py(PTH)) - 20, 'alert 0.2', { w: 70, cls: 'mlo-tick mlo-red' }) +
      I('a-t', 444, 240, '<b>accuracy</b> (labels arrive late)', { cls: 'label' }) +
      I('a-y0', 414, ay(0.80) - 8, '0.80', { w: 36, cls: 'mlo-tick' }) +
      I('a-y1', 414, ay(0.95) - 8, '0.95', { w: 36, cls: 'mlo-tick' }) +
      I('p-y0', 414, py(0) - 8, '0', { w: 36, cls: 'mlo-tick' }) +
      range(5).map(function (w) {
        return I('pp' + w, wx(w) - 6, Math.round(py(PSI[w])) - 6, '', { w: 12, h: 12, cls: 'mlo-pt hidden' }) +
          I('pv' + w, wx(w) - 22, Math.round(py(PSI[w])) - 24, '', { w: 44, cls: 'mlo-tick mlo-val hidden' }) +
          I('ap' + w, wx(w) - 6, Math.round(ay(ACC[w])) - 6, '', { w: 12, h: 12, cls: 'mlo-pt hidden' }) +
          I('av' + w, wx(w) + (w === 3 ? 8 : -22), Math.round(ay(ACC[w])) + (w === 3 ? -7 : -24), '', { w: 44, cls: 'mlo-tick mlo-val hidden' }) +
          I('wl' + w, wx(w) - 22, 368, w < 4 ? 'wk ' + (w + 1) : 'wk 5', { w: 44, cls: 'mlo-tick' });
      }).join('') +
      I('dm-alert', 40, 322, '<div class="hd">⚠ ALERT · monthly_spend drifted</div><div class="mlo-al" id="dm-al">PSI 0.29 &gt; 0.2 · accuracy 0.83</div>', { w: 372, cls: 'card red hidden' }) +
      moral(398, 'Watch the inputs, not just the outputs — drift is the early warning'),
    steps: [
      { line: [7, 8], say: 'The training data for <code>monthly_spend</code> sets the <b>reference</b> distribution.', run: function (a) {
        a.show('ht0 ht1 ht2 ht3 ht4');
      }, wait: 2200 },
      { line: [9, 10], say: 'Week 1: production looks just like training — <b>PSI 0.00</b>, accuracy 0.91.', run: function (a) {
        a.show('dm-wk'); dmWeek(a, 0);
      }, wait: 2400 },
      { line: [2, 3, 4, 5], say: 'Week 2: customers spend a bit more. PSI sums <code>(a − e)·ln(a/e)</code> over bins: <b>0.02</b>.', run: function (a) {
        dmWeek(a, 1);
      }, wait: 2700 },
      { line: 10, say: 'Week 3: the shift grows — PSI <b>0.08</b>, accuracy slips to 0.88.', run: function (a) {
        dmWeek(a, 2);
      }, wait: 2400 },
      { line: [10, 12], say: 'Week 4: PSI <b>0.29</b> crosses the <b>0.2</b> threshold; accuracy falls to 0.83.', run: function (a) {
        dmWeek(a, 3); a.add('pp3', 'glow');
      }, wait: 2600 },
      { line: [12, 13], say: 'The monitor raises an <b>alert</b> — before most users notice bad predictions.', run: function (a) {
        a.rm('pp3', 'glow'); a.show('dm-alert'); a.add('dm-alert', 'glow');
      }, wait: 2300 },
      { line: 14, say: '<b>Retraining</b> on recent data ships v2: the reference moves, PSI drops to 0.00 and accuracy recovers to 0.90.', run: function (a) {
        a.rm('dm-alert', 'glow'); tone(a, 'dm-alert', 'green');
        a.text('dm-alert', '<div class="hd">↻ retrained · v2 deployed</div><div class="mlo-al">new reference = recent (week 4) data</div>');
        range(5).forEach(function (i) { setBar(a, 'ht' + i, WEEKS[3][i]); });
        a.later(700, function () { dmWeek(a, 4); tone(a, 'hp0 hp1 hp2 hp3 hp4', 'green'); });
      }, wait: 3200 },
      { say: 'Monitor input drift continuously and let it <b>trigger retraining</b>.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Canary & A/B Deployment ======================= */
  var M1 = { err: '0.4%', p95: '120 ms', conv: '3.1%' };
  var MBAD = { err: '4.8%', p95: '135 ms', conv: '2.6%' };
  var M2 = { err: '0.3%', p95: '110 ms', conv: '3.4%' };
  var cdSplit = function (a, p2) {
    var v2 = Math.round(p2 * 100), v1 = 100 - v2;
    a.css('cd-b1', 'width', v1 + '%'); a.css('cd-b2', 'width', v2 + '%');
    a.set('cd-s1', v1 + '%'); a.set('cd-s2', v2 + '%');
    a.set('cd-rt-s', 'v1 ' + v1 + ' · v2 ' + v2);
  };
  var cdM = function (a, m, t) {
    a.set('cm-err', m.err); a.set('cm-p95', m.p95); a.set('cm-conv', m.conv);
    tone(a, 'cm-err cm-p95 cm-conv cm-h2', t);
  };
  var cdFlow = function (a, p2, cls2) {
    range(20).forEach(function (i) {
      a.later(i * 110, function () {
        a.send('cd-u', 'cd-rt', '', 'mlo-dot');
        var to = split(p2, 'cd-v1', 'cd-v2')(i);
        a.later(560, function () { a.send('cd-rt', to, '', 'mlo-dot ' + (to === 'cd-v2' ? (cls2 || 'purple') : 'blue')); });
      });
    });
  };
  S.push({
    id: 'canary-deployment', title: 'Canary & A/B Deployment', pillar: 'Operations', file: 'rollout.py',
    tag: 'Give a new model a <b>small slice</b> of real traffic, compare it to the old one, then ramp up — or roll back in seconds.',
    code: [
      'import random',
      '',
      'weights = {"v1": 1.0, "v2": 0.0}',
      '',
      'def route(request):',
      '    if random.random() < weights["v2"]:',
      '        return v2.predict(request)',
      '    shadow(v2, request)  # copy, ignored',
      '    return v1.predict(request)',
      '',
      'def set_canary(pct):',
      '    weights["v2"] = pct',
      '    weights["v1"] = 1 - pct',
      '',
      'for pct in [0.05, 0.25, 0.50, 1.0]:',
      '    set_canary(pct)',
      '    watch(minutes=30)',
      '    if error_rate("v2") > 0.01:',
      '        set_canary(0.0)      # rollback',
      '        break'
    ].join('\n'),
    html: svg(
      wire('cw0', 'M 110 221 L 148 221', { cls: 'drawn' }) +
      wire('cw1', 'M 268 206 C 296 202, 296 139, 328 137', { cls: 'drawn' }) +
      wire('cw2', 'M 268 236 C 296 240, 296 305, 328 307', { cls: 'drawn' })) +
      I('cd-u', 20, 192, '<b>users</b><small>200 req/s</small>', { w: 90, h: 58, cls: 'mlo-client mlo-users' }) +
      box('cd-rt', 150, 184, 118, 74, 'router', 'v1 100 · v2 0', 'blue') +
      I('cd-v1', 330, 92, '<div class="hd">v1 · stable</div><div class="mlo-share" id="cd-s1">100%</div><small class="mlo-sub" id="cd-v1-s">serving</small>', { w: 180, cls: 'card blue' }) +
      I('cd-v2', 330, 262, '<div class="hd">v2 · <span id="cd-v2-n">candidate</span></div><div class="mlo-share" id="cd-s2">0%</div><small class="mlo-sub" id="cd-v2-s">idle</small>', { w: 180, cls: 'card purple hidden' }) +
      I('cd-bar', 20, 304, '<div class="mlo-split"><i class="blue" id="cd-b1" style="width:100%"></i><i class="purple" id="cd-b2" style="width:0%"></i></div>' +
        '<div class="mlo-splitl"><span>v1</span><span>traffic split</span><span>v2</span></div>', { w: 280 }) +
      I('cd-m', 546, 72, '<div class="hd">live comparison</div>' +
        '<div class="mlo-mt mlo-mth"><span></span><span>v1</span><span id="cm-h2">v2</span></div>' +
        '<div class="mlo-mt"><span>error rate</span><b>' + M1.err + '</b><b class="mlo-v2" id="cm-err">–</b></div>' +
        '<div class="mlo-mt"><span>p95 latency</span><b>' + M1.p95 + '</b><b class="mlo-v2" id="cm-p95">–</b></div>' +
        '<div class="mlo-mt"><span>conversion</span><b>' + M1.conv + '</b><b class="mlo-v2" id="cm-conv">–</b></div>' +
        '', { w: 236, cls: 'card gray hidden' }) +
      I('cd-rule', 546, 250, '<div class="hd">guardrail</div><div class="mlo-al" id="cd-rule-t">v2 error &gt; 1% → rollback</div>', { w: 236, cls: 'card gray hidden' }) +
      I('cd-rb', 150, 136, '⟲ ROLLBACK', { w: 118, cls: 'mlo-stop hidden' }) +
      moral(398, 'Ship to a few, measure, then widen — rollback is one switch away'),
    steps: [
      { line: [2, 4, 8], say: '<b>v1</b> serves <b>100%</b> of traffic; the router sends every request to it.', run: function (a) {
        cdFlow(a, 0);
      }, wait: 2800 },
      { line: 7, say: '<b>Shadow</b> mode: v2 gets a <b>copy</b> of each request, but users only ever see v1’s answers.', run: function (a) {
        a.show('cd-v2'); a.set('cd-v2-s', 'shadow · answers ignored');
        range(10).forEach(function (i) { a.later(i * 200, function () { a.send('cd-rt', 'cd-v2', '', 'mlo-dot mlo-ghost'); a.send('cd-rt', 'cd-v1', '', 'mlo-dot blue'); }); });
      }, wait: 2800 },
      { line: [14, 15, 5, 6], say: '<b>Canary</b>: the router now sends <b>5%</b> of real requests to v2 — 1 in 20.', run: function (a) {
        cdSplit(a, 0.05); a.set('cd-v2-s', 'canary'); a.show('cd-m cd-rule');
        cdFlow(a, 0.05);
        a.later(1200, function () { cdM(a, MBAD, 'red'); tone(a, 'cd-v2', 'red'); a.set('cd-v2-s', 'errors 4.8% ⚠'); tone(a, 'cd-rule', 'red'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'v2’s error rate <b>4.8%</b> breaks the 1% guardrail → <b>instant rollback</b>: 100% back to v1.', run: function (a) {
        cdM(a, MBAD, 'red'); tone(a, 'cd-v2', 'red');
        cdSplit(a, 0); a.show('cd-rb'); a.add('cd-v2', 'dim'); a.set('cd-v2-s', '✗ rolled back');
        a.set('cd-rule-t', 'rolled back · only 5% saw v2');
        a.later(600, function () { cdFlow(a, 0); });
      }, wait: 3000 },
      { line: [14, 15, 16], say: 'A fixed v2 (build 2.1) restarts the canary at 5%, then ramps to <b>25%</b> — errors stay at 0.3%.', run: function (a) {
        a.hide('cd-rb'); a.rm('cd-v2', 'dim'); tone(a, 'cd-v2', 'purple'); a.set('cd-v2-n', 'build 2.1');
        tone(a, 'cd-rule', 'green'); a.set('cd-rule-t', 'v2 error 0.3% &lt; 1% ✓ ramp on');
        cdSplit(a, 0.05); cdM(a, M2, 'green'); a.set('cd-v2-s', 'canary · healthy');
        a.later(1000, function () { cdSplit(a, 0.25); cdFlow(a, 0.25); });
      }, wait: 3200 },
      { line: [14, 15, 16], say: 'At <b>50%</b> it’s a fair A/B test: v2 converts <b>3.4%</b> vs 3.1% with lower latency.', run: function (a) {
        cdSplit(a, 0.5); cdM(a, M2, 'green'); cdFlow(a, 0.5); a.add('cd-m', 'glow');
        a.set('cd-v2-s', 'A/B · winning');
      }, wait: 3000 },
      { line: [14, 15], say: 'v2 wins on every metric → <b>full rollout</b>: 100% of traffic, and v1 is retired.', run: function (a) {
        a.rm('cd-m', 'glow'); cdSplit(a, 1); a.add('cd-v1', 'dim'); a.set('cd-v1-s', 'retired');
        tone(a, 'cd-v2', 'green'); a.set('cd-v2-s', 'serving everyone'); a.add('cd-v2', 'glow');
        cdFlow(a, 1, 'green');
      }, wait: 3000 },
      { say: 'Canary limits the blast radius; metrics decide whether to <b>ramp</b> or <b>roll back</b>.', run: function (a) {
        a.rm('cd-v2', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.MLOPS_SCENES = S;
})();
