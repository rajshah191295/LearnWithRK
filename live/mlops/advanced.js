/* MLOps track — advanced lessons (feature store, distributed training, model optimization).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the data declared next to each scene, and every step
 * sets its end state directly (a.later runs immediately while fast-forwarding), so deep links
 * land on the same picture as live playback. CSS lives in advanced.css (xm-*). */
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
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xm-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v, cls) { return '<div class="xm-kv' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };
  var minus = function (s) { return String(s).replace(/-/g, '−'); };

  var S = [];

  /* ======================= A1. Feature Store ======================= */
  /* user 42's feature history (day, txn_7d, avg_amt); the label is observed on day 6 */
  var FH = [[1, 3, '20.0'], [5, 5, '26.4'], [9, 8, '31.5']];
  var LABEL_DAY = 6;
  var asOf = (function () { var r = null; FH.forEach(function (h) { if (h[0] <= LABEL_DAY) r = h; }); return r; })();   /* day 5 */
  var latest = FH[FH.length - 1];                                                                                       /* day 9 */
  var tx = function (d) { return 70 + 66 * d; };   /* timeline: day -> x */
  var TY = 360;                                     /* timeline axis y */
  var fsRow = function (k) {
    var h = FH[k];
    return '<div class="xm-tr hidden" id="fso' + k + '"><span>42</span><span>d' + h[0] + '</span><span>' + h[1] + '</span><span>' + h[2] + '</span></div>';
  };

  S.push({
    id: 'feature-store', title: 'Feature Store', pillar: 'Data', file: 'features.py',
    tag: 'Define each feature <b>once</b>; serve its history for training and its latest value for live predictions.',
    code: [
      'from datetime import datetime, timedelta',
      'from feast import (Entity, FeatureStore,',
      '    FeatureView, Field, FileSource)',
      'from feast.types import Float32, Int64',
      '',
      'user = Entity(name="user",',
      '              join_keys=["user_id"])',
      'src = FileSource(path="txns.parquet",',
      '                 timestamp_field="ts")',
      'stats = FeatureView(',
      '    name="user_stats", entities=[user],',
      '    ttl=timedelta(days=7),',
      '    schema=[Field(name="txn_7d",',
      '                  dtype=Int64),',
      '            Field(name="avg_amt",',
      '                  dtype=Float32)],',
      '    source=src)  # `feast apply` registers',
      '',
      'store = FeatureStore(repo_path=".")',
      'FEATS = ["user_stats:txn_7d",',
      '         "user_stats:avg_amt"]',
      '# training: point-in-time correct join',
      'train = store.get_historical_features(',
      '    entity_df=labels, # + event_timestamp',
      '    features=FEATS).to_df()',
      '# copy latest values to the online store',
      'store.materialize_incremental(',
      '    end_date=datetime.now())',
      '# serving: low-latency lookup by key',
      'row = store.get_online_features(',
      '    features=FEATS,',
      '    entity_rows=[{"user_id": 42}],',
      ').to_dict()'
    ].join('\n'),
    html: svg(
      wire('fs-w1', 'M 128 112 L 146 112') +
      wire('fs-w2', 'M 344 100 L 370 100') +
      wire('fs-w3', 'M 344 132 C 360 132, 352 232, 370 232') +
      wire('fs-w4', 'M 576 112 L 602 112') +
      wire('fs-w5', 'M 576 232 L 602 232') +
      path('fs-axis', 'M 56 ' + TY + ' L 744 ' + TY, 'xm-axis xm-off') +
      path('fs-lab', 'M ' + tx(LABEL_DAY) + ' 326 L ' + tx(LABEL_DAY) + ' ' + TY, 'xm-guide xm-off') +
      wire('fs-join', 'M ' + (tx(LABEL_DAY) - 4) + ' ' + (TY - 10) + ' Q ' + ((tx(LABEL_DAY) + tx(asOf[0])) / 2) + ' ' + (TY - 24) + ' ' + (tx(asOf[0]) + 9) + ' ' + (TY - 6), { cls: 'xm-join' })) +
      box('fs-ev', 16, 84, 112, 58, 'events', 'id · ts · amt', 'gray hidden') +
      I('fs-fv', 148, 62, '<div class="hd">FeatureView</div><div class="xm-sub">user_stats · ttl 7d</div>' +
        '<div class="row"><span class="chip blue xm-chip">txn_7d</span><span class="chip blue xm-chip">avg_amt</span></div>', { w: 196, cls: 'card blue hidden' }) +
      I('fs-same', 148, 168, '1 definition → both stores', { w: 196, cls: 'xm-pill green hidden' }) +
      I('fs-off', 372, 48, '<div class="hd">offline store<small class="xm-hs">history</small></div>' +
        '<div class="xm-tr xm-th"><span>id</span><span>day</span><span>txn_7d</span><span>avg_amt</span></div>' +
        range(FH.length).map(fsRow).join(''), { w: 204, cls: 'card purple hidden' }) +
      I('fs-on', 372, 196, '<div class="hd">online store<small class="xm-hs">latest</small></div>' +
        '<div class="xm-kvline" id="fs-on-v">user 42 → –</div>', { w: 204, cls: 'card amber hidden' }) +
      I('fs-tr', 604, 58, '<div class="hd">training row</div>' +
        kv('fs-tr-y', 'label @ d' + LABEL_DAY, '1') + kv('fs-tr-t', 'txn_7d', '–') + kv('fs-tr-a', 'avg_amt', '–'), { w: 180, cls: 'card purple hidden' }) +
      I('fs-sv', 604, 196, '<div class="hd">serving · user 42</div>' +
        kv('fs-sv-t', 'txn_7d', '–') + kv('fs-sv-a', 'avg_amt', '–'), { w: 180, cls: 'card amber hidden' }) +
      I('fs-tl', 16, 298, '', { w: 768, h: 92, cls: 'xm-panel hidden' }) +
      I('fs-tlt', 30, 302, 'point-in-time join · user 42 · <b>txn_7d</b>', { cls: 'label hidden' }) +
      range(11).map(function (d) { return I('fs-d' + d, tx(d) - 14, TY + 6, 'd' + d, { w: 28, cls: 'xm-tick hidden' }); }).join('') +
      FH.map(function (h, k) {
        return I('fs-p' + k, tx(h[0]) - 6, TY - 6, '', { w: 12, h: 12, cls: 'xm-pt purple hidden' }) +
          I('fs-v' + k, tx(h[0]) - 34, TY - 40, 'txn ' + h[1], { w: 68, cls: 'xm-val purple hidden' });
      }).join('') +
      I('fs-lbl', tx(LABEL_DAY) - 12, 304, 'label y=1 @ d' + LABEL_DAY, { w: 124, cls: 'xm-val green hidden' }) +
      moral(398, 'One definition, two stores: history for training, latest for serving'),
    steps: [
      { line: [5, 6, 7, 8], say: 'Raw <b>events</b> stream in, each with a <code>user_id</code>, a timestamp and an amount.', run: function (a) {
        a.show('fs-ev'); a.add('fs-ev', 'glow'); a.draw('fs-w1');
        range(4).forEach(function (i) { a.later(i * 260, function () { a.send('fs-ev', [146, 112], '', 'xm-dot'); }); });
      }, wait: 2300 },
      { line: [9, 10, 11, 12, 13, 14, 15, 16], say: 'A <b>FeatureView</b> defines the features once: <code>txn_7d</code> and <code>avg_amt</code> per user.', run: function (a) {
        a.rm('fs-ev', 'glow'); a.show('fs-fv'); a.add('fs-fv', 'glow');
      }, wait: 2400 },
      { line: [7, 8, 16], say: 'Every timestamped value lands in the <b>offline store</b> — the full history, for training.', run: function (a) {
        a.rm('fs-fv', 'glow'); a.show('fs-off'); a.draw('fs-w2');
        a.send('fs-fv', 'fs-off', 'history', '');
        range(FH.length).forEach(function (k) { a.later(450 + k * 300, function () { a.show('fso' + k); }); });
      }, wait: 2500 },
      { line: [21, 22, 23], say: 'Training needs features <b>as of</b> each label’s time: user 42 got label y=1 on <b>day ' + LABEL_DAY + '</b>.', run: function (a) {
        a.show('fs-tl fs-tlt fs-lbl ' + ids('fs-d', 11) + ' ' + ids('fs-p', FH.length) + ' ' + ids('fs-v', FH.length));
        a.rm('fs-axis fs-lab', 'xm-off');
        a.show('fs-tr'); a.draw('fs-w4');
      }, wait: 2600 },
      { line: [22, 23, 24], say: 'The point-in-time join takes the latest value ≤ day ' + LABEL_DAY + ' (<b>txn_7d = ' + asOf[1] + '</b>); day ' + latest[0] + '’s ' + latest[1] + ' would leak the future.', run: function (a) {
        a.draw('fs-join'); a.add('fs-v1', 'glow'); tone(a, 'fs-v1 fs-p1', 'green');
        tone(a, 'fs-v2 fs-p2', 'red'); a.add('fs-v2', 'xm-leak'); a.text('fs-v2', 'txn ' + latest[1] + ' ✗');
        a.add('fso1', 'xm-pick'); a.add('fso2', 'xm-nope');
        a.later(500, function () { a.set('fs-tr-t-v', String(asOf[1])); a.set('fs-tr-a-v', asOf[2]); });
      }, wait: 3000 },
      { line: [25, 26, 27], say: '<code>materialize</code> copies the <b>latest</b> values (day ' + latest[0] + ') into the <b>online store</b>, a fast key-value lookup.', run: function (a) {
        a.rm('fs-v1', 'glow'); a.rm('fso1', 'xm-pick'); a.rm('fso2', 'xm-nope'); a.add('fso2', 'xm-pick');
        a.show('fs-on'); a.draw('fs-w3');
        a.send('fs-off', 'fs-on', 'd' + latest[0], 'xm-pk');
        a.later(600, function () { a.set('fs-on-v', 'user 42 → ' + latest[1] + ' · ' + latest[2]); });
      }, wait: 2600 },
      { line: [28, 29, 30, 31, 32], say: 'At serving time a request for user 42 reads <b>txn_7d = ' + latest[1] + '</b>, <b>avg_amt = ' + latest[2] + '</b> in milliseconds.', run: function (a) {
        a.show('fs-sv'); a.draw('fs-w5'); a.add('fs-sv', 'glow');
        a.send('fs-sv', 'fs-on', 'user 42', 'xm-pk');
        a.later(750, function () {
          a.send('fs-on', 'fs-sv', latest[1] + ' · ' + latest[2], 'ok');
          a.later(600, function () { a.set('fs-sv-t-v', String(latest[1])); a.set('fs-sv-a-v', latest[2]); });
        });
      }, wait: 2800 },
      { line: [9, 18, 19, 20], say: 'Training and serving read the <b>same definition</b> — no re-written logic, so no training/serving skew.', run: function (a) {
        a.rm('fs-sv', 'glow'); a.show('fs-same'); a.add('fs-fv', 'glow');
        a.add('fs-w2 fs-w3 fs-w4 fs-w5', 'xm-hot');
      }, wait: 2800 },
      { say: 'Point-in-time history for training, fresh values for serving — from <b>one</b> definition.', run: function (a) {
        a.rm('fs-fv', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Distributed Training ======================= */
  var NG = 4, PER = 64, GLOBAL = NG * PER;       /* 4 GPUs x 64 = 256 */
  var GR = [0.8, 0.4, 0.6, 0.2];                 /* each GPU's local gradient for one weight */
  var W0 = 1.00, LR = 0.1;
  var GAVG = GR.reduce(function (s, g) { return s + g; }, 0) / NG;   /* 0.50 */
  var W1 = W0 - LR * GAVG;                                            /* 0.95 */
  var gx = function (k) { return 28 + 190 * k; };    /* GPU card x (w 174) */
  var sx = function (k) { return 220 + 120 * k; };   /* batch-segment / all-reduce anchor x */
  var LAYERS = ['1–6', '7–12', '13–18', '19–24'];
  var MB = 4, SLOTS = MB + NG - 1;                   /* pipeline: 4 micro-batches over 7 time slots */
  var dtGpu = function (k) {
    return I('dg' + k, gx(k), 120, '<div class="hd">GPU ' + k + ' <small class="xm-hs">rank ' + k + '</small></div>' +
      kv('dg' + k + '-d', 'data', '–') + kv('dg' + k + '-w', 'weight w', '–') + kv('dg' + k + '-g', 'grad g', '–'), { w: 174, cls: 'card gray hidden' });
  };
  var dpIds = 'dt-bl dt-bar ' + ids('dg', NG) + ' dt-ar';
  var dpWires = ids('dt-ws', NG) + ' ' + ids('dt-wa', NG);
  var ppCell = function (g, t) {
    var m = t - g;   /* micro-batch index running on GPU g at slot t (forward pass) */
    var busy = m >= 0 && m < MB;
    return '<span class="xm-cell' + (busy ? ' xm-busy hidden' : ' xm-idle') + '" id="pc' + g + '-' + t + '">' + (busy ? 'mb' + (m + 1) : '') + '</span>';
  };

  S.push({
    id: 'distributed-training', title: 'Distributed Training', pillar: 'Scale', file: 'train_ddp.py',
    tag: 'Train on many GPUs at once: split the <b>data</b> and average the gradients — or split the <b>model</b> when it won’t fit.',
    code: [
      'import os, torch',
      'import torch.distributed as dist',
      'from torch.nn.parallel import (',
      '    DistributedDataParallel as DDP)',
      'from torch.utils.data import (',
      '    DataLoader, DistributedSampler)',
      '',
      'dist.init_process_group("nccl")',
      'rank = int(os.environ["LOCAL_RANK"])',
      'torch.cuda.set_device(rank)',
      'model = DDP(Net().cuda(rank),',
      '            device_ids=[rank])',
      'sampler = DistributedSampler(ds)',
      'loader = DataLoader(ds, batch_size=64,',
      '                    sampler=sampler)',
      'opt = torch.optim.SGD(',
      '    model.parameters(), lr=0.1)',
      '',
      'for epoch in range(epochs):',
      '    sampler.set_epoch(epoch)',
      '    for x, y in loader:  # 64 per GPU',
      '        out = model(x.cuda())',
      '        loss = loss_fn(out, y.cuda())',
      '        opt.zero_grad()',
      '        loss.backward()  # + all-reduce',
      '        opt.step()       # same update',
      '',
      '# torchrun --nproc_per_node=4 train.py',
      '# 4 x 64 = global batch 256 per step',
      '',
      '# too big for one GPU? split the model:',
      '# model parallel: layers 1-6 on GPU 0,',
      '#   7-12 on GPU 1, ... (activations hop)',
      '# pipeline: micro-batches keep all busy'
    ].join('\n'),
    html: svg(
      range(NG).map(function (k) { return wire('dt-ws' + k, 'M ' + sx(k) + ' 88 L ' + (gx(k) + 87) + ' 116'); }).join('') +
      range(NG).map(function (k) { return wire('dt-wa' + k, 'M ' + (gx(k) + 87) + ' 254 L ' + sx(k) + ' 284', { marker: 'none', cls: 'xm-ar' }); }).join('') +
      range(NG - 1).map(function (k) { return wire('mp-w' + k, 'M ' + (gx(k) + 176) + ' 124 L ' + (gx(k + 1) - 2) + ' 124'); }).join('')) +
      I('dt-bl', 28, 54, 'global<br>batch <b>' + GLOBAL + '</b>', { w: 110, cls: 'label xm-two hidden' }) +
      I('dt-bar', 160, 54, range(NG).map(function (k) { return '<span class="xm-seg" id="dt-s' + k + '">' + PER + '</span>'; }).join(''), { w: 480, h: 34, cls: 'xm-bar4 blue hidden' }) +
      range(NG).map(dtGpu).join('') +
      I('dt-ar', 150, 286, '<div class="hd">all-reduce · average the gradients</div>' +
        '<div class="xm-eq hidden" id="dt-ar1">g = (' + GR.map(String).join(' + ') + ') / ' + NG + ' = <b>' + GAVG.toFixed(2) + '</b></div>' +
        '<div class="xm-eq hidden" id="dt-ar2">w = ' + W0.toFixed(2) + ' − ' + LR + ' × ' + GAVG.toFixed(2) + ' = <b>' + W1.toFixed(2) + '</b> on every GPU</div>' +
        '<div class="xm-eq hidden" id="dt-ar3">1 step = ' + NG + ' × ' + PER + ' = <b>' + GLOBAL + '</b> samples</div>', { w: 500, cls: 'card blue hidden' }) +
      I('mp-t', 28, 56, 'model too big for one GPU → <b>split its layers</b>', { cls: 'label hidden' }) +
      I('mp-n', 28, 166, 'naive split: only <b>one GPU</b> works at a time', { cls: 'label hidden' }) +
      range(NG).map(function (k) { return box('mp' + k, gx(k), 96, 174, 56, 'GPU ' + k, 'layers ' + LAYERS[k], 'gray hidden'); }).join('') +
      I('pp', 28, 176, '<div class="hd">pipeline parallel · ' + MB + ' micro-batches (forward)</div>' +
        range(NG).map(function (g) {
          return '<div class="xm-pp"><i>GPU ' + g + '</i>' + range(SLOTS).map(function (t) { return ppCell(g, t); }).join('') + '</div>';
        }).join('') +
        '<div class="xm-pp xm-ppt"><i>time →</i>' + range(SLOTS).map(function (t) { return '<span>t' + (t + 1) + '</span>'; }).join('') + '</div>',
        { w: 744, cls: 'card purple hidden' }) +
      moral(398, 'Split the data, average the gradients — split the model only if it won’t fit'),
    steps: [
      { line: [7, 8, 9, 10, 11, 27], say: '<code>torchrun</code> starts <b>' + NG + ' processes</b>, one per GPU; <code>DDP</code> gives each an <b>identical</b> model copy (w = ' + W0.toFixed(2) + ').', run: function (a) {
        a.show(ids('dg', NG));
        range(NG).forEach(function (k) { a.later(k * 200, function () { tone(a, 'dg' + k, 'blue'); a.set('dg' + k + '-w-v', W0.toFixed(2)); }); });
      }, wait: 2600 },
      { line: [12, 13, 14, 20], say: 'A <b>DistributedSampler</b> splits each global batch of <b>' + GLOBAL + '</b> into ' + NG + ' shards of <b>' + PER + '</b>, one per GPU.', run: function (a) {
        a.show('dt-bl dt-bar');
        range(NG).forEach(function (k) { a.text('dt-s' + k, String(PER)); });
        a.later(500, function () {
          a.draw(ids('dt-ws', NG));
          range(NG).forEach(function (k) {
            a.send('dt-s' + k, 'dg' + k, String(PER), 'xm-pk');
            a.later(700, function () { a.set('dg' + k + '-d-v', PER + ' samples'); });
          });
        });
      }, wait: 2700 },
      { line: [21, 22, 24], say: 'Forward and backward run <b>locally</b>: different data gives different gradients ' + GR.join(', ') + '.', run: function (a) {
        range(NG).forEach(function (k) {
          a.add('dg' + k, 'glow');
          a.later(300 + k * 150, function () { a.set('dg' + k + '-g-v', GR[k].toFixed(1)); });
        });
        a.later(1300, function () { a.rm(ids('dg', NG), 'glow'); });
      }, wait: 2600 },
      { line: 24, say: '<b>All-reduce</b> averages them inside <code>backward()</code>: (' + GR.join('+') + ')/' + NG + ' = <b>' + GAVG.toFixed(2) + '</b> on every GPU.', run: function (a) {
        a.show('dt-ar'); a.draw(ids('dt-wa', NG));
        range(NG).forEach(function (k) { a.send('dg' + k, [sx(k), 290], GR[k].toFixed(1), 'xm-pk'); });
        a.later(700, function () {
          a.show('dt-ar1'); a.add('dt-ar', 'glow');
          range(NG).forEach(function (k) {
            a.send([sx(k), 290], 'dg' + k + '-g', GAVG.toFixed(2), 'ok');
            a.later(650, function () { a.set('dg' + k + '-g-v', GAVG.toFixed(2)); tone(a, 'dg' + k + '-g', 'green'); });
          });
        });
      }, wait: 3000 },
      { line: 25, say: '<code>opt.step()</code> applies the same update everywhere: w = ' + W0.toFixed(2) + ' − ' + LR + ' × ' + GAVG.toFixed(2) + ' = <b>' + W1.toFixed(2) + '</b> — copies stay in sync.', run: function (a) {
        a.rm('dt-ar', 'glow'); a.show('dt-ar2');
        range(NG).forEach(function (k) { a.set('dg' + k + '-w-v', W1.toFixed(2)); tone(a, 'dg' + k + '-w', 'green'); tone(a, 'dg' + k, 'green'); });
      }, wait: 2800 },
      { line: [27, 28], say: 'Each step now processes ' + NG + ' × ' + PER + ' = <b>' + GLOBAL + '</b> samples — close to ' + NG + '× the throughput, minus communication time.', run: function (a) {
        a.show('dt-ar3'); a.add('dt-bar', 'glow');
      }, wait: 2700 },
      { line: [30, 31, 32], say: 'If the model doesn’t fit on one GPU, <b>model parallelism</b> splits its layers; activations hop GPU to GPU.', run: function (a) {
        a.rm('dt-bar', 'glow'); a.hide(dpIds); a.rm(dpWires, 'drawn');
        a.show('mp-t mp-n ' + ids('mp', NG)); a.draw(ids('mp-w', NG - 1));
        range(NG).forEach(function (k) {
          a.later(k * 520, function () {
            tone(a, 'mp' + k, 'amber'); a.add('mp' + k, 'glow');
            if (k > 0) a.rm('mp' + (k - 1), 'glow');
            if (k < NG - 1) a.send('mp' + k, 'mp' + (k + 1), 'act', 'xm-pk');
          });
        });
        a.later(NG * 520, function () { a.rm(ids('mp', NG), 'glow'); });
      }, wait: 3200 },
      { line: 33, say: '<b>Pipeline parallelism</b> streams micro-batches so the GPUs work at once; only the start/end “bubble” sits idle.', run: function (a) {
        a.hide('mp-n'); a.show('pp'); tone(a, ids('mp', NG), 'purple');
        range(SLOTS).forEach(function (t) {
          a.later(t * 260, function () {
            range(NG).forEach(function (g) { var m = t - g; if (m >= 0 && m < MB) a.show('pc' + g + '-' + t); });
          });
        });
      }, wait: 3400 },
      { say: 'Data parallelism scales <b>throughput</b>; model and pipeline parallelism make <b>huge models</b> fit.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Model Optimization ======================= */
  var LO = -1.0, HI = 1.55;
  var SCALE = (HI - LO) / 255;                    /* 0.01 */
  var ZP = -128 - Math.round(LO / SCALE);         /* -28 */
  var WS = [0.734, -0.412, 1.208, -0.950];
  var quant = function (x) { return Math.max(-128, Math.min(127, Math.round(x / SCALE) + ZP)); };
  var deq = function (q) { return (q - ZP) * SCALE; };
  var QS = WS.map(quant);                          /* 45, -69, 93, -123 */
  var fx = function (v) { return 320 + (v - LO) / (HI - LO) * 430; };     /* float axis */
  var ix = function (q) { return 320 + (q + 128) / 255 * 430; };          /* int8 axis */
  var FY = 96, QY = 172;
  /* teacher logits [6, 3, -1]: softmax at T = 1 and T = 4 */
  var CLS = ['cat', 'dog', 'car'], LOG = [6, 3, -1], TEMP = 4;
  var softmax = function (l, T) { var e = l.map(function (v) { return Math.exp(v / T); }); var s = e.reduce(function (p, q) { return p + q; }, 0); return e.map(function (v) { return v / s; }); };
  var P1 = softmax(LOG, 1), P4 = softmax(LOG, TEMP);   /* 95.2/4.7/0.1 % · 60.7/28.7/10.6 % */
  var pct = function (p) { return (p * 100).toFixed(1) + '%'; };
  /* pruning: a 4x4 layer, zero the 50% smallest |w| */
  var PW = [0.42, -0.05, 0.31, 0.02, -0.18, 0.67, -0.03, 0.25, 0.09, -0.51, 0.12, -0.36, 0.01, 0.22, -0.08, 0.74];
  var cut = PW.map(Math.abs).sort(function (p, q) { return p - q; })[PW.length / 2 - 1];   /* 0.18 */
  var PRUNED = PW.map(function (v) { return Math.abs(v) <= cut; });
  /* illustrative comparison: size (MB), latency (ms), accuracy (%) */
  var CMP = [
    ['FP32 teacher', 440, 48, '92.0', 'gray'],
    ['INT8 teacher', 440 / 4, 21, '91.7', 'blue'],
    ['FP32 student', 160, 17, '91.1', 'purple'],
    ['INT8 student', 160 / 4, 8, '90.8', 'green']
  ];
  var qIds = 'mo-wt mo-sz mo-fm mo-nl ' + ids('mo-tf', 3) + ' ' + ids('mo-tq', 3) + ' mo-px mo-pq mo-lx mo-lq';
  var qSvg = 'mo-fa mo-qa mo-g0 mo-g1 mo-g2 mo-map';
  var dIds = 'mo-tch mo-soft mo-hard mo-stu mo-loss';
  var dWires = 'mo-w1 mo-w2 mo-w3 mo-w4';
  var pIds = 'mo-pr mo-pn';

  S.push({
    id: 'model-optimization', title: 'Model Optimization', pillar: 'Efficiency', file: 'optimize.py',
    tag: 'Make a model cheaper to serve: <b>quantize</b> its numbers, <b>distill</b> it into a smaller model, <b>prune</b> weights it doesn’t need.',
    code: [
      'import torch',
      'import torch.nn.functional as F',
      'import torch.nn.utils.prune as prune',
      'from torch.ao.quantization import (',
      '    quantize_dynamic)',
      '',
      '# 1) quantize FP32 -> INT8 (by hand)',
      'lo, hi = -1.0, 1.55      # weight range',
      'scale = (hi - lo) / 255      # 0.01',
      'zp = -128 - round(lo / scale)  # -28',
      'q = torch.round(w / scale) + zp',
      'q = q.clamp(-128, 127).to(torch.int8)',
      'w_hat = (q.float() - zp) * scale',
      '# 0.734 -> q=45 -> 0.73 (1 byte, not 4)',
      'qmodel = quantize_dynamic(',
      '    model, {torch.nn.Linear},',
      '    dtype=torch.qint8)',
      '',
      '# 2) distill: teacher -> small student',
      'T = 4.0',
      'with torch.no_grad():',
      '    t_logits = teacher(x)',
      's_logits = student(x)',
      'soft = F.kl_div(',
      '    F.log_softmax(s_logits / T, dim=-1),',
      '    F.softmax(t_logits / T, dim=-1),',
      '    reduction="batchmean") * T * T',
      'hard = F.cross_entropy(s_logits, y)',
      'loss = 0.7 * soft + 0.3 * hard',
      '',
      '# 3) prune the 50% smallest weights',
      'prune.l1_unstructured(',
      '    layer, name="weight", amount=0.5)'
    ].join('\n'),
    html: svg(
      path('mo-fa', 'M ' + fx(LO) + ' ' + FY + ' L ' + fx(HI) + ' ' + FY, 'xm-axis xm-off') +
      path('mo-qa', 'M ' + ix(-128) + ' ' + QY + ' L ' + ix(127) + ' ' + QY, 'xm-axis xm-off') +
      path('mo-g0', 'M ' + fx(LO) + ' ' + FY + ' L ' + ix(-128) + ' ' + QY, 'xm-guide xm-off') +
      path('mo-g1', 'M ' + fx(0).toFixed(1) + ' ' + FY + ' L ' + ix(ZP).toFixed(1) + ' ' + QY, 'xm-guide xm-off') +
      path('mo-g2', 'M ' + fx(HI) + ' ' + FY + ' L ' + ix(127) + ' ' + QY, 'xm-guide xm-off') +
      wire('mo-map', 'M ' + fx(WS[0]).toFixed(1) + ' ' + (FY + 6) + ' L ' + ix(QS[0]).toFixed(1) + ' ' + (QY - 8), { cls: 'xm-join' }) +
      wire('mo-w1', 'M 194 96 L 228 96') +
      wire('mo-w2', 'M 385 198 L 385 224') +
      wire('mo-w3', 'M 673 182 L 673 224') +
      wire('mo-w4', 'M 228 282 L 196 282')) +
      /* --- quantization --- */
      I('mo-wt', 20, 54, '<div class="hd">FP32 weights · 4 B each</div>' +
        '<div class="xm-tr3 xm-th"><span>x (fp32)</span><span>q (int8)</span><span>x̂</span></div>' +
        WS.map(function (w, k) {
          return '<div class="xm-tr3" id="mo-r' + k + '"><span>' + minus(w.toFixed(3)) + '</span><span id="mo-q' + k + '">·</span><span id="mo-h' + k + '">·</span></div>';
        }).join(''), { w: 250, cls: 'card blue hidden' }) +
      I('mo-sz', 20, 226, '<div class="hd">model size · 110M weights</div>' +
        '<div class="xm-size"><i>FP32</i><span class="xm-track"><i class="blue" style="width:100%"></i></span><b>440 MB</b></div>' +
        '<div class="xm-size hidden" id="mo-sz8"><i>INT8</i><span class="xm-track"><i class="green" style="width:25%"></i></span><b>110 MB</b></div>', { w: 250, cls: 'card gray hidden' }) +
      I('mo-nl', 300, 50, 'x (FP32) ↓ q (INT8)', { cls: 'label hidden' }) +
      [[LO, '−1.0'], [0, '0.0'], [HI, '1.55']].map(function (t, k) { return I('mo-tf' + k, Math.round(fx(t[0])) - 22, FY - 24, t[1], { w: 44, cls: 'xm-tick hidden' }); }).join('') +
      [[-128, '−128'], [ZP, minus(ZP)], [127, '127']].map(function (t, k) { return I('mo-tq' + k, Math.round(ix(t[0])) - 22, QY + 8, t[1], { w: 44, cls: 'xm-tick hidden' }); }).join('') +
      I('mo-px', Math.round(fx(WS[0])) - 6, FY - 6, '', { w: 12, h: 12, cls: 'xm-pt blue hidden' }) +
      I('mo-pq', Math.round(ix(QS[0])) - 6, QY - 6, '', { w: 12, h: 12, cls: 'xm-pt green hidden' }) +
      I('mo-lx', Math.round(fx(WS[0])) - 30, FY - 30, '0.734', { w: 60, cls: 'xm-val blue hidden' }) +
      I('mo-lq', Math.round(ix(QS[0])) - 26, QY + 10, 'q=' + QS[0], { w: 52, cls: 'xm-val green hidden' }) +
      I('mo-fm', 300, 214, '<div class="hd">affine quantization</div>' +
        '<div class="xm-eq hidden" id="mo-e0">scale = (1.55 − (−1.0)) / 255 = <b>' + SCALE.toFixed(2) + '</b></div>' +
        '<div class="xm-eq hidden" id="mo-e1">zero_point = −128 − round(−1.0 / 0.01) = <b>' + minus(ZP) + '</b></div>' +
        '<div class="xm-eq hidden" id="mo-e2">q = round(0.734 / 0.01) + (' + minus(ZP) + ') = <b>' + QS[0] + '</b></div>' +
        '<div class="xm-eq hidden" id="mo-e3">x̂ = (' + QS[0] + ' − (' + minus(ZP) + ')) × 0.01 = <b>' + deq(QS[0]).toFixed(2) + '</b></div>', { w: 470, cls: 'card green hidden' }) +
      /* --- distillation --- */
      box('mo-tch', 24, 64, 170, 64, 'Teacher', '110M params · 440 MB', 'purple hidden') +
      I('mo-soft', 230, 54, '<div class="hd">teacher softmax(logits / T)</div>' +
        '<div class="xm-tr3 xm-th"><span>class</span><span>T = 1</span><span>T = ' + TEMP + '</span></div>' +
        CLS.map(function (c, k) { return '<div class="xm-tr3" id="mo-sr' + k + '"><span>' + c + '</span><span>' + pct(P1[k]) + '</span><span><b>' + pct(P4[k]) + '</b></span></div>'; }).join(''),
        { w: 310, cls: 'card purple hidden' }) +
      I('mo-hard', 570, 64, '<div class="hd">true label</div>' +
        CLS.map(function (c, k) { return '<div class="xm-tr2"><span>' + c + '</span><span>' + (k === 0 ? 1 : 0) + '</span></div>'; }).join(''), { w: 206, cls: 'card gray hidden' }) +
      box('mo-stu', 24, 250, 170, 64, 'Student', '40M params · 160 MB', 'blue hidden') +
      I('mo-loss', 230, 226, '<div class="hd">distillation loss</div>' +
        '<div class="xm-eq">soft = KL(teacher ‖ student) at T = ' + TEMP + ', × T²</div>' +
        '<div class="xm-eq">hard = cross-entropy with the true label</div>' +
        '<div class="xm-eq">loss = <b>0.7</b> · soft + <b>0.3</b> · hard</div>', { w: 546, cls: 'card blue hidden' }) +
      /* --- pruning --- */
      I('mo-pr', 40, 64, '<div class="hd">layer weights (4 × 4)</div><div class="xm-grid">' +
        PW.map(function (v, k) { return '<span class="xm-w" id="mo-pw' + k + '">' + minus(v.toFixed(2)) + '</span>'; }).join('') + '</div>', { w: 296, cls: 'card blue hidden' }) +
      I('mo-pn', 368, 64, '<div class="hd">50% pruned · |w| ≤ ' + cut.toFixed(2) + ' → 0</div>' +
        '<div class="xm-note"><b>unstructured</b>: scattered zeros, same shape — needs sparse kernels to run faster</div>' +
        '<div class="xm-note"><b>structured</b>: drop whole channels or heads — a smaller dense layer, real speedup</div>' +
        '<div class="xm-note">fine-tune afterwards to win back accuracy</div>', { w: 400, cls: 'card amber hidden' }) +
      /* --- comparison --- */
      I('mo-cmp', 40, 58, '<div class="hd">same task, four versions <small class="xm-hs">illustrative numbers</small></div>' +
        '<div class="xm-cmp xm-th"><span>model</span><span>size</span><span>p50 latency</span><span>accuracy</span></div>' +
        CMP.map(function (r, k) {
          return '<div class="xm-cmp hidden" id="mo-c' + k + '"><span>' + r[0] + '</span><span class="xm-sz"><span class="xm-track"><i class="' + r[4] + '" style="width:' + (r[1] / 440 * 100).toFixed(1) + '%"></i></span><b>' + r[1] + ' MB</b></span>' +
            '<span>' + r[2] + ' ms</span><span>' + r[3] + '%</span></div>';
        }).join(''), { w: 720, cls: 'card gray hidden' }) +
      moral(398, 'Quantize, distill, prune — trade a little accuracy for big savings'),
    steps: [
      { line: [6, 7], say: 'Every FP32 weight takes <b>4 bytes</b>: 110M weights make a <b>440 MB</b> model.', run: function (a) {
        a.show('mo-wt mo-sz'); a.add('mo-wt', 'glow');
      }, wait: 2400 },
      { line: [7, 8, 9], say: 'Map the range [−1.0, 1.55] onto INT8 [−128, 127]: <b>scale = ' + SCALE.toFixed(2) + '</b>, <b>zero_point = ' + minus(ZP) + '</b>.', run: function (a) {
        a.rm('mo-wt', 'glow');
        a.show('mo-nl mo-fm ' + ids('mo-tf', 3) + ' ' + ids('mo-tq', 3)); a.rm(qSvg.replace(' mo-map', ''), 'xm-off');
        a.show('mo-e0'); a.later(700, function () { a.show('mo-e1'); a.flash('mo-tq1', 'pulse'); });
      }, wait: 2900 },
      { line: [10, 11], say: '<code>q = round(x / scale) + zero_point</code>: 0.734 → round(73.4) − 28 = <b>' + QS[0] + '</b>.', run: function (a) {
        a.show('mo-px mo-lx mo-e2');
        a.later(400, function () {
          a.draw('mo-map'); a.show('mo-pq mo-lq');
          WS.forEach(function (w, k) { a.later(k * 200, function () { a.set('mo-q' + k, minus(QS[k])); }); });
        });
      }, wait: 2900 },
      { line: [12, 13, 14, 15, 16], say: 'Dequantize: (45 + 28) × 0.01 = <b>' + deq(QS[0]).toFixed(2) + '</b> (error ≤ scale/2) — at 1 byte per weight the model is <b>4× smaller</b>.', run: function (a) {
        a.show('mo-e3');
        WS.forEach(function (w, k) { a.set('mo-h' + k, minus(deq(QS[k]).toFixed(2))); });
        a.later(600, function () { a.show('mo-sz8'); a.add('mo-sz', 'glow'); });
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 25], say: '<b>Distillation</b>: the teacher’s softmax at T = ' + TEMP + ' gives <b>soft targets</b> — dog ' + pct(P4[1]) + ', not just “cat”.', run: function (a) {
        a.rm('mo-sz', 'glow'); a.hide(qIds); a.add(qSvg, 'xm-off'); a.rm('mo-map', 'drawn');
        a.show('mo-tch mo-soft mo-hard'); a.draw('mo-w1');
        a.send('mo-tch', 'mo-soft', 'logits', 'xm-pk');
        a.later(700, function () { a.add('mo-sr1', 'xm-pick'); });
      }, wait: 3000 },
      { line: [22, 23, 24, 25, 26, 27, 28], say: 'A small <b>student</b> learns from those soft targets plus the true label — 40M params instead of 110M.', run: function (a) {
        a.rm('mo-sr1', 'xm-pick'); a.show('mo-loss mo-stu'); a.draw('mo-w2 mo-w3 mo-w4');
        a.send('mo-soft', 'mo-loss', 'soft', 'xm-pk'); a.send('mo-hard', 'mo-loss', 'hard', '');
        a.later(800, function () { a.send('mo-loss', 'mo-stu', '∇ loss', 'ok'); a.add('mo-stu', 'glow'); });
      }, wait: 3000 },
      { line: [30, 31, 32], say: '<b>Pruning</b> zeroes the 50% smallest-magnitude weights; real speedups need structured pruning or sparse kernels.', run: function (a) {
        a.rm('mo-stu', 'glow'); a.hide(dIds); a.rm(dWires, 'drawn');
        a.show('mo-pr mo-pn');
        a.later(500, function () {
          PW.forEach(function (v, k) { if (PRUNED[k]) { a.add('mo-pw' + k, 'xm-zero'); a.text('mo-pw' + k, '0'); } });
        });
      }, wait: 3200 },
      { line: [14, 18, 30], say: 'Combined, the INT8 student is <b>11× smaller</b> and <b>6× faster</b> for 1.2 points of accuracy (illustrative).', run: function (a) {
        a.hide(pIds); a.show('mo-cmp');
        CMP.forEach(function (r, k) { a.later(k * 300, function () { a.show('mo-c' + k); }); });
        a.later(1300, function () { a.add('mo-c3', 'xm-pick'); });
      }, wait: 3200 },
      { say: 'Measure size, latency <b>and</b> accuracy together — then ship the cheapest model that is good enough.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
