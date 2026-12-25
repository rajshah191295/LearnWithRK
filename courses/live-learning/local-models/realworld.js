/* Small & Local Models track: Real world lessons (level 'pro'). Uses the stage kit window.TLM from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: realworld.css).
 * All companies, people, devices, prices and scores are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';
  var TLM = window.TLM, S = [];

  /* ======================= 1. Local first, cloud when unsure ======================= */
  var HR = { vol: 100000, price: 6, fixed: 150, bar: 95, allCloudAcc: 96.8 };
  /* threshold, requests sent to the cloud per month, overall accuracy % on 2,000 labelled mails */
  var HR_G = [[0.60, 8000, 91.0], [0.75, 18000, 95.2], [0.90, 41000, 96.4]];
  var hrCost = function (n) { return HR.fixed + n / 1000 * HR.price; };
  var HR_ALL = HR.vol / 1000 * HR.price;
  var HR_OK = HR_G.filter(function (g) { return g[2] >= HR.bar; });
  var HR_BEST = HR_OK.reduce(function (b, g) { return hrCost(g[1]) < hrCost(b[1]) ? g : b; });
  if (HR_ALL !== 600 || HR_BEST[0] !== 0.75 || hrCost(HR_BEST[1]) !== 258 || hrCost(8000) !== 198 || hrCost(41000) !== 396 ||
    Math.round(100 * (1 - hrCost(HR_BEST[1]) / HR_ALL)) !== 57) throw new Error('hybrid-router: data drifted');
  var HR_CW = [80, 84, 84, 92, 82];
  var hr = TLM.kit('tlocalmodel-hr-', 'mail loc gate ok mask cloud head r0 r1 r2 n mtxt drift moral', 'w1 w2 w3 w4 w5');
  var HR_FLOW = 'mail loc gate ok mask cloud';
  var hrTable = function (a, pick) {
    HR_G.forEach(function (g, i) {
      var r = 'r' + i, pass = g[2] >= HR.bar;
      hr.cv(a, r + 'a', g[2].toFixed(1) + '%', pass ? 'good' : 'bad');
      hr.text(a, r + 'c', pick ? '$' + hrCost(g[1]) : '');
      hr.text(a, r + 'v', pick ? '<span class="tlocalmodel-tag">' + (!pass ? 'Below bar' : g === HR_BEST ? 'Pick' : 'Costs more') + '</span>' : '');
      hr.tone(a, r, pick ? (!pass ? 'red' : g === HR_BEST ? 'green' : 'amber') : 'gray');
    });
  };

  S.push({
    level: 'pro', id: 'hybrid-router', title: 'Local First, Cloud When Unsure', pillar: 'Architecture', file: 'router.py',
    tag: 'Let the local model answer what it is <b>sure</b> about and send only the unsure cases, with personal data <b>masked</b>, to a cloud model.',
    code: [
      'THRESH = 0.75',
      'def handle(mail):',
      '    draft, conf = local_model(mail)  # on-prem',
      '    if conf >= THRESH:',
      '        return draft                 # 82% local',
      '    masked, keys = mask(mail)        # names, ids',
      '    reply = cloud_model(masked)      # 18% cloud',
      '    return unmask(reply, keys)',
      '',
      '# test: 2,000 labelled mails, bar 95%',
      'GRID = {0.60: (8_000, 0.910),',
      '        0.75: (18_000, 0.952),',
      '        0.90: (41_000, 0.964)}',
      'def monthly(n): return 150 + n / 1000 * 6',
      'ok = [t for t, (n, acc) in GRID.items()',
      '      if acc >= 0.95]',
      'best = min(ok, key=lambda t: monthly(GRID[t][0]))',
      'print(best, monthly(GRID[best][0]))  # 0.75 258.0',
      'print(100_000 / 1000 * 6)            # all cloud 600.0',
      '',
      'if weekly_escalation_rate() > 0.25:  # was 18%',
      '    alert("check new mail types")'
    ].join('\n'),
    html: LL.svg(
      hr.W('w1', 'M 166 50 L 206 50', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' }) +
      hr.W('w2', 'M 376 50 L 416 50', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' }) +
      hr.W('w3', 'M 586 50 L 626 50', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' }) +
      hr.W('w4', 'M 501 82 L 501 112', { cls: 'tlocalmodel-wred', marker: 'm-arrow' }) +
      hr.W('w5', 'M 586 140 L 626 140', { cls: 'tlocalmodel-wred', marker: 'm-arrow' })) +
      hr.card('mail', 16, 18, 150, 'Claim emails', '100,000 a month', 'blue', 64) +
      hr.card('loc', 206, 18, 170, 'Local 8B model', 'Draft + confidence', 'green', 64) +
      hr.card('gate', 416, 18, 170, 'Confidence ≥ 0.75?', 'Yes → send draft', 'amber', 64) +
      hr.card('ok', 626, 18, 158, 'Reply draft', 'Checked by staff', 'green', 64) +
      hr.card('mask', 416, 112, 170, 'Mask personal data', 'Names, policy no., phone', 'red', 56) +
      hr.card('cloud', 626, 112, 158, 'Cloud model', 'Unsure cases only', 'purple', 56) +
      hr.row('head', 16, 192, 470, 28, [[HR_CW[0], 'Threshold', 'r'], [HR_CW[1], 'To cloud', 'r'], [HR_CW[2], 'Accuracy', 'r'], [HR_CW[3], 'Cost / mo', 'r'], [HR_CW[4], '', 'ctr']], 'tlocalmodel-head') +
      HR_G.map(function (g, i) {
        return hr.row('r' + i, 16, 222 + i * 40, 470, 34, [[HR_CW[0], g[0].toFixed(2), 'r'], [HR_CW[1], (g[1] / 1000) + '%', 'r'],
          [HR_CW[2], '', 'r', 'a'], [HR_CW[3], '', 'r', 'c'], [HR_CW[4], '', 'ctr', 'v']]);
      }).join('') +
      hr.note('n', 506, 192, 278) +
      hr.I('mtxt', 16, 192, '<div class="hd">Before it leaves</div><div class="tlocalmodel-mono">Taro Yamada, policy HK-48213, tel 090-1234-5678</div>' +
        '<div class="tlocalmodel-mono tlocalmodel-masked">[NAME], policy [POLICY], tel [PHONE]</div>', { w: 470, h: 110, cls: 'card red hidden' }) +
      hr.I('drift', 16, 192, '<div class="hd">Escalation rate per week</div><div class="tlocalmodel-bars" id="tlocalmodel-hr-bars"></div>', { w: 470, h: 150, cls: 'card amber hidden' }) +
      hr.moral('moral', 392, 'Answer locally when sure, escalate the rest with personal data masked, and watch the rate'),
    steps: [
      { line: [1, 2], say: 'Hoshi Insurance (fictional) answers <b>100,000 claim emails</b> a month in Japanese. Personal data should stay in-house, so an on-prem <b>8B model</b> drafts every reply.', run: function (a) {
        hr.paint(a, 'mail loc ok', 'w1');
      }, wait: 3600 },
      { line: [2], say: 'Besides the draft, the local model returns a <b>confidence</b> score: for example the probability it gave its chosen category, or a small checker model’s score.', run: function (a) {
        hr.paint(a, 'mail loc gate ok n', 'w1 w2 w3');
        hr.say(a, 'n', 'green', 'Confidence must be <b>calibrated</b>: on your test set, cases scored 0.9 should be right about 90% of the time.');
      }, wait: 3600 },
      { line: [3, 4, 5, 6, 7], say: 'Below the threshold, the case <b>escalates</b> to a stronger cloud model. Above it, the local draft goes straight to staff.', run: function (a) {
        hr.paint(a, HR_FLOW + ' n', 'w1 w2 w3 w4 w5');
        hr.say(a, 'n', 'amber', 'Only the unsure share pays cloud prices and leaves the building, and only after masking.');
        a.send(hr.id('gate'), hr.id('mask'), 'unsure', 'bad');
      }, wait: 3600 },
      { line: [9, 10, 11, 12], say: 'Which threshold? Run <b>2,000 labelled emails</b> through each setting. A higher threshold sends more to the cloud and raises accuracy.', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 n', 'w1 w2 w3 w4 w5'); hrTable(a, false);
        hr.say(a, 'n', 'blue', 'Bar: <b>95%</b>. All-cloud would score ' + HR.allCloudAcc + '%, so the hybrid only has to come close.');
      }, wait: 3800 },
      { line: [13, 14, 15, 16, 17], say: '0.60 is cheapest but below the bar. 0.90 passes but sends 41% out. <b>0.75</b> is the cheapest setting that passes: <b>$258</b> a month.', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 n', 'w1 w2 w3 w4 w5'); hrTable(a, true);
        hr.say(a, 'n', 'green', '$150 fixed + 18,000 ÷ 1,000 × $6 = <b>$258</b>. All-cloud: 100,000 ÷ 1,000 × $6 = <b>$' + HR_ALL + '</b>. Saving <b>57%</b>.');
      }, wait: 4000 },
      { line: [5, 7], say: 'Before an email leaves, names, policy numbers and phone numbers are replaced by <b>placeholders</b>. The local side keeps the key and puts them back in the reply.', run: function (a) {
        hr.paint(a, HR_FLOW + ' mtxt n', 'w1 w2 w3 w4 w5');
        hr.say(a, 'n', 'red', 'Masking reduces exposure; it is not anonymisation. Check the cloud contract, data region and logging too, and follow Japan’s personal-information rules with your legal team.');
      }, wait: 4000 },
      { line: [18], say: 'The result: 82% of emails never leave, accuracy meets the bar, and the bill falls from <b>$600 to $258</b>.', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 n', 'w1 w2 w3 w4 w5'); hrTable(a, true);
        hr.say(a, 'n', 'green', 'Local: <b>82,000</b> emails · Cloud: <b>18,000</b> masked emails · Accuracy <b>95.2%</b>.');
      }, wait: 3600 },
      { line: [20, 21], say: 'Then watch the <b>escalation rate</b>. When a new product launched, it jumped from 18% to 31%: the local model had never seen those emails. Time to add examples or fine-tune.', run: function (a) {
        hr.paint(a, HR_FLOW + ' drift n', 'w1 w2 w3 w4 w5');
        a.text('tlocalmodel-hr-bars', [18, 17, 19, 18, 31, 29].map(function (v, i) {
          return '<i class="' + (v > 25 ? 'hi' : '') + '" style="height:' + (v * 2.4) + 'px"><b>' + v + '%</b></i>';
        }).join(''));
        hr.say(a, 'n', 'amber', 'Alert above <b>25%</b>. A rising rate means rising cost and a sign the local model is drifting out of its depth.');
      }, wait: 4000 },
      { line: [0, 3], say: 'A hybrid gives most of the privacy and savings of local with a safety net for hard cases.', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 moral', 'w1 w2 w3 w4 w5'); hrTable(a, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Incident: a model update goes wrong ======================= */
  var ER = { devices: 300, dots: 20, v1: { bench: 78, addr: 94 }, v2: { bench: 84, addr: 81 }, fix1: 6, fix2: 19, maxFix: 8 };
  var ER_PER = ER.devices / ER.dots;
  if (ER_PER !== 15 || ER.devices * 0.05 !== 15 || ER.devices * 0.25 !== 75 || ER.v2.addr >= ER.v1.addr || ER.fix2 <= ER.maxFix) throw new Error('edge-rollout: data drifted');
  var erNames = ['e0', 'e1', 'e2', 'e3', 'dh', 'lg', 'm0', 'm1', 'm2', 'n', 'gates', 'moral'];
  for (var d = 0; d < ER.dots; d++) erNames.push('d' + d);
  var er = TLM.kit('tlocalmodel-er-', erNames.join(' '));
  var ER_DOTS = (function () { var s = []; for (var i = 0; i < ER.dots; i++) s.push('d' + i); return s.join(' '); })();
  var ER_EV = [['Mon 09:00', 'v2 pushed to all 300'], ['Mon 11:00', 'Corrections rise'], ['Mon 13:30', 'Rolled back to v1'], ['Wed', 'Blameless review']];
  /* dots: n2 devices-groups on v2, bad = v2 is failing */
  var erDots = function (a, n2, bad) {
    for (var i = 0; i < ER.dots; i++) er.tone(a, 'd' + i, i < n2 ? (bad ? 'red' : 'purple') : 'blue');
  };
  var erM = function (a, ver, fix) {
    var m = ver === 2 ? ER.v2 : ER.v1;
    er.mset(a, 'm0', m.bench / 100, m.bench + '%', ver === 2 ? 'purple' : 'blue');
    er.mset(a, 'm1', m.addr / 100, m.addr + '%', m.addr < 90 ? 'red' : 'green');
    er.mset(a, 'm2', fix / 25, fix + ' / 100', fix > ER.maxFix ? 'red' : 'green');
  };
  var erEv = function (a, k) {
    for (var i = 0; i < 4; i++) {
      if (i < k) a.rm(er.id('e' + i), 'dim'); else a.add(er.id('e' + i), 'dim');
    }
  };
  var ER_ALL = 'e0 e1 e2 e3 dh lg m0 m1 m2 ' + ER_DOTS;

  S.push({
    level: 'pro', id: 'edge-rollout', title: 'Incident: A Model Update Goes Wrong', pillar: 'Operations', file: 'rollout.py',
    tag: 'A new model that wins on a <b>general benchmark</b> can still fail <b>your</b> task. Gate it on your own test set, roll out in stages, and keep the old model ready.',
    code: [
      'DEVICES = 300               # offline handhelds',
      'v1 = {"bench": 0.78, "address": 0.94}',
      'v2 = {"bench": 0.84, "address": 0.81}',
      '# Mon 09:00 push v2 to 300 devices',
      '# 11:00 corrections 6 -> 19 per 100',
      '# 13:30 rollback: v1 kept on device',
      '',
      'def gate(model):            # 1,000 real notes',
      '    return model["address"] >= 0.94',
      '',
      'STAGES = [0.05, 0.25, 1.00] # 15, 75, 300',
      'MAX_FIX = 8                 # per 100 reports',
      'def rollout(model):',
      '    if not gate(model): return "blocked"',
      '    for share in STAGES:',
      '        deploy(model, int(DEVICES * share))',
      '        wait_days(2)',
      '        if fixes_per_100() > MAX_FIX:',
      '            rollback(); return "stopped"',
      '    return "done"',
      'print(gate(v2))             # False: never ships'
    ].join('\n'),
    html:
      ER_EV.map(function (e, i) {
        return er.I('e' + i, 16 + i * 194, 14, '<b>' + e[0] + '</b><span>' + e[1] + '</span>', { w: 186, h: 46, cls: 'tlocalmodel-ev hidden' });
      }).join('') +
      er.I('dh', 16, 74, '300 handhelds · 1 dot = 15', { cls: 'tlocalmodel-hdr hidden' }) +
      (function () {
        var h = '';
        for (var i = 0; i < ER.dots; i++) h += er.I('d' + i, 24 + (i % 5) * 44, 104 + Math.floor(i / 5) * 40, '', { w: 28, h: 28, cls: 'tlocalmodel-dot tlocalmodel-erdot blue hidden' });
        return h;
      })() +
      er.I('lg', 16, 266, '<span class="tlocalmodel-erk blue"></span>v1 <span class="tlocalmodel-erk purple"></span>v2 <span class="tlocalmodel-erk red"></span>v2 failing', { w: 230, cls: 'tlocalmodel-sub hidden' }) +
      er.meter('m0', 260, 78, 524, 'General benchmark', { lw: 150, vw: 70 }) +
      er.meter('m1', 260, 120, 524, 'Japanese address accuracy', { lw: 150, vw: 70 }) +
      er.meter('m2', 260, 162, 524, 'Worker corrections', { lw: 150, vw: 70 }) +
      er.note('n', 260, 206, 524) +
      er.I('gates', 260, 206, '<div class="hd">New release rules</div><ol class="tlocalmodel-ol"><li><b>Gate:</b> ≥ 94% on 1,000 real, anonymised notes</li>' +
        '<li><b>Stages:</b> 5% → 25% → 100%, two days each</li><li><b>Auto-stop:</b> more than 8 corrections per 100</li><li><b>Keep</b> the last good model on every device</li></ol>', { w: 524, h: 150, cls: 'card green hidden' }) +
      er.moral('moral', 392, 'Test on your task, roll out in stages, and keep the way back open'),
    steps: [
      { line: [0, 1], say: 'Tsubame Logistics (fictional) has <b>300 warehouse handhelds</b>. A 3B model on each turns spoken Japanese notes into pick reports, offline. Address accuracy: <b>94%</b>.', run: function (a) {
        er.paint(a, ER_ALL); erEv(a, 0); erDots(a, 0); erM(a, 1, ER.fix1);
      }, wait: 3800 },
      { line: [2, 3], say: 'Version 2 scores <b>84 vs 78</b> on a general benchmark. Pleased, the team pushes it to <b>all 300</b> devices on Monday morning.', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 1); erDots(a, ER.dots, false); erM(a, 2, ER.fix1);
        er.say(a, 'n', 'purple', 'One step, every device, no canary. The benchmark is mostly English and general knowledge.');
      }, wait: 3600 },
      { line: [4], say: 'By 11:00, workers are fixing far more reports: <b>6 → 19 corrections per 100</b>. Devices only send counts, never the voice notes, so the counts are the alarm.', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 2); erDots(a, ER.dots, true); erM(a, 2, ER.fix2);
        er.say(a, 'n', 'red', 'Privacy-safe telemetry: how often staff correct the output, per device and model version.');
      }, wait: 3800 },
      { line: [2], say: 'A quick check on 200 anonymised notes finds the cause: v2 reads <b>Japanese block addresses</b> such as 3-12-5 badly. Address accuracy is <b>81%</b>.', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 2); erDots(a, ER.dots, true); erM(a, 2, ER.fix2);
        er.say(a, 'n', 'red', '94% → <b>81%</b> on the one thing these devices must get right.');
      }, wait: 3800 },
      { line: [5], say: 'At 13:30 they <b>roll back</b>. v1 was still stored on every device, so one config flag switches it back, even for devices that sync only at night.', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 3); erDots(a, 0); erM(a, 1, ER.fix1);
        er.say(a, 'n', 'green', 'Two 3B int4 files (about 1.8 GB each) fit easily. Keeping the last good model is what made the rollback take minutes.');
      }, wait: 3800 },
      { line: [1, 2], say: 'The <b>blameless review</b> finds three causes: the test set had almost no Japanese addresses, a general score was taken as proof, and the release went to every device at once.', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 4); erDots(a, 0); erM(a, 1, ER.fix1);
        er.say(a, 'n', 'amber', 'Ask what failed in the <b>process</b>, not who pressed the button.');
      }, wait: 3800 },
      { line: [7, 8, 20], say: 'New rule one: a <b>gate</b>. Every model must reach 94% on 1,000 real, anonymised notes before release. v2 fails it, so it would never have shipped.', run: function (a) {
        er.paint(a, ER_ALL + ' gates'); erEv(a, 4); erDots(a, 0); erM(a, 1, ER.fix1);
      }, wait: 3800 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19], say: 'Rule two: <b>stages</b>. 5% of devices (15) for two days, then 25%, then all, stopping automatically if corrections pass 8 per 100.', run: function (a) {
        er.paint(a, ER_ALL + ' gates'); erEv(a, 4); erDots(a, 1, false); erM(a, 1, ER.fix1);
        a.flash(er.id('d0'));
      }, wait: 4000 },
      { line: [13, 20], say: 'A model update is a software release: gate it, stage it, and keep the way back.', run: function (a) {
        er.paint(a, ER_ALL + ' moral'); erEv(a, 4); erDots(a, 0); erM(a, 1, ER.fix1);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Client project: sizing an on-prem assistant ======================= */
  var OP = { staff: 400, active: 0.30, perHour: 6, busy: 15, slots: 8, kvSlot: 0.5, bar: 85, scoreA: 88, scoreB: 93, priceA: 9000, priceB: 22000 };
  var OP_RATE = OP.staff * OP.active * OP.perHour / 3600;
  var OP_CONC = OP_RATE * OP.busy, OP_KV = OP.slots * OP.kvSlot;
  var OP_A = { w: 8, kv: OP_KV, rt: 2, gpu: 24 }, OP_B = { w: 16, kv: 8, rt: 2, gpu: 48 };
  var opUsed = function (o) { return o.w + o.kv + o.rt; };
  if (!TLM.near(OP_RATE, 0.2) || !TLM.near(OP_CONC, 3) || OP_KV !== 4 || opUsed(OP_A) !== 14 || opUsed(OP_B) !== 26 ||
    opUsed(OP_B) <= 24 || 2 * OP.priceA !== 18000 || 2 * OP.priceB !== 44000) throw new Error('onprem-sizing: data drifted');
  var op = TLM.kit('tlocalmodel-op-', 'c0 c1 c2 ha sa la hb sb lb e0 e1 n moral');
  var OPP = 'tlocalmodel-op-';
  var opStacks = function (a) {
    TLM.stackSet(a, OPP, 'sa', 430, OP_A.gpu, [[OP_A.w, 'blue'], [OP_A.kv, 'purple'], [OP_A.rt, 'gray']]);
    TLM.stackSet(a, OPP, 'sb', 430, OP_B.gpu, [[OP_B.w, 'blue'], [OP_B.kv, 'purple'], [OP_B.rt, 'gray']]);
  };
  var opEval = function (a, on) {
    op.mset(a, 'e0', on ? OP.scoreA / 100 : 0, on ? OP.scoreA + '%' : '–', 'green');
    op.mset(a, 'e1', on ? OP.scoreB / 100 : 0, on ? OP.scoreB + '%' : '–', 'blue');
  };
  var OP_CALC = 'c0 c1 c2';

  S.push({
    level: 'pro', id: 'onprem-sizing', title: 'Client Project: On-Prem Sizing', pillar: 'Consulting', file: 'sizing.py',
    tag: 'Turn a client’s staff numbers into <b>requests per second</b>, then into <b>parallel slots</b> and GPU memory, then pick the smallest option that passes their test.',
    code: [
      'STAFF, ACTIVE, PER_HOUR = 400, 0.30, 6',
      'rate = STAFF * ACTIVE * PER_HOUR / 3600',
      '# 0.2 requests per second at the peak hour',
      'busy = 15                 # s per answer (RAG)',
      'print(rate * busy)        # 3 at once (Little)',
      'SLOTS = 8                 # x2 headroom, round up',
      'kv = SLOTS * 0.5          # GiB at 4k context',
      '',
      'A = dict(w=8, kv=kv, rt=2, gpu=24)  # 8B 8-bit',
      'B = dict(w=16, kv=8, rt=2, gpu=48)  # 32B 4-bit',
      'for o in (A, B):',
      '    used = o["w"] + o["kv"] + o["rt"]',
      '    print(used, used <= o["gpu"])  # 14, 26',
      '',
      'BAR = 0.85                # 300 real JA questions',
      'score = {"A": 0.88, "B": 0.93}',
      'print([k for k in score if score[k] >= BAR])',
      '# both pass: choose A, two servers'
    ].join('\n'),
    html:
      op.card('c0', 16, 16, 310, 'Peak load', '400 staff × 30% active × 6 questions / h = <b>0.2 req/s</b>', 'blue', 72) +
      op.card('c1', 16, 98, 310, 'Parallel requests', '0.2 req/s × 15 s each = <b>3 at once</b> → plan <b>8 slots</b>', 'purple', 72) +
      op.card('c2', 16, 180, 310, 'KV cache', '8 slots × 0.5 GiB (4k context) = <b>4 GiB</b>', 'amber', 72) +
      op.I('ha', 350, 16, 'Option A · 8B at 8-bit · 24 GiB GPU', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(OPP, 'sa', 350, 40, 430, 32, 3) +
      op.I('la', 350, 76, 'weights 8 + KV 4 + runtime 2 = <b>14 GiB</b> ✓', { w: 430, cls: 'tlocalmodel-sub hidden' }) +
      op.I('hb', 350, 104, 'Option B · 32B at 4-bit · 48 GiB GPU', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(OPP, 'sb', 350, 128, 430, 32, 3) +
      op.I('lb', 350, 164, 'weights 16 + KV 8 + runtime 2 = <b>26 GiB</b> (over 24)', { w: 430, cls: 'tlocalmodel-sub hidden' }) +
      op.meter('e0', 350, 196, 430, 'Option A score', { lw: 130, vw: 50 }) +
      op.meter('e1', 350, 234, 430, 'Option B score', { lw: 130, vw: 50 }) +
      op.note('n', 16, 280, 768) +
      op.moral('moral', 392, 'Size from real usage, test on the client’s own questions, buy the smallest setup that passes'),
    steps: [
      { line: [0], say: 'Kawase Seiki (fictional), a 400-person manufacturer, wants an assistant over its design documents. The drawings <b>may not leave the company</b>, so it must run on-prem.', run: function (a) {
        op.paint(a, 'n');
        op.say(a, 'n', 'blue', 'Brief: Japanese documents, answers with sources, about 400 staff, <b>no cloud</b>. Your job: a sized, priced proposal.');
      }, wait: 3800 },
      { line: [0, 1, 2], say: 'Start with <b>load</b>, not models. In the busiest hour about 30% of staff use it, asking 6 questions each: 720 an hour, or <b>0.2 requests per second</b>.', run: function (a) {
        op.paint(a, 'c0 n');
        op.say(a, 'n', 'blue', '400 × 0.30 × 6 = 720 per hour ÷ 3,600 = <b>' + OP_RATE.toFixed(1) + ' req/s</b>. Ask the client for real numbers where they exist.');
      }, wait: 3800 },
      { line: [3, 4, 5], say: 'Each answer keeps the server busy about 15 s. Little’s law: requests in progress = rate × time = <b>3</b>. Double it for bursts and plan <b>8 slots</b>.', run: function (a) {
        op.paint(a, 'c0 c1 n');
        op.say(a, 'n', 'purple', '<b>L = λ × W</b> = 0.2 × 15 = ' + OP_CONC + ' on average. Peaks are uneven, so size for more than the average.');
      }, wait: 3800 },
      { line: [6], say: 'Each slot needs its own KV cache: 0.5 GiB at a 4k context for this model, so <b>4 GiB</b> for all eight.', run: function (a) {
        op.paint(a, OP_CALC + ' n');
        op.say(a, 'n', 'amber', 'Retrieved passages make prompts long: about 3,000 tokens of context plus a 400-token answer fits in 4k.');
      }, wait: 3400 },
      { line: [8, 10, 11, 12], say: '<b>Option A:</b> an 8B model at 8-bit. 8 GiB of weights + 4 GiB of cache + 2 GiB of runtime = <b>14 GiB</b>: one 24 GiB GPU, with room to spare.', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la n'); opStacks(a);
        op.say(a, 'n', 'green', 'Fits with 10 GiB free for longer contexts or more slots later.');
      }, wait: 3800 },
      { line: [9, 10, 11, 12], say: '<b>Option B:</b> a 32B model at 4-bit. It has twice the layers, so twice the cache: <b>26 GiB</b>. That needs a 48 GiB GPU and costs more than twice as much.', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb n'); opStacks(a);
        op.say(a, 'n', 'purple', '16 + 8 + 2 = <b>26 GiB</b> &gt; 24, so the next GPU size up. Example price per server: A $9,000 · B $22,000.');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Now the deciding test: <b>300 real questions</b> in Japanese, written by the client’s engineers, scored against their documents. The bar is <b>85%</b>.', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb e0 e1 n'); opStacks(a); opEval(a, true);
        op.say(a, 'n', 'green', 'A: <b>' + OP.scoreA + '%</b> · B: <b>' + OP.scoreB + '%</b>. Both pass. B is better, but the client set the bar, and A meets it.');
      }, wait: 4000 },
      { line: [17], say: 'Proposal: <b>two Option A servers</b> (one active, one standby) for $18,000, versus $44,000 for B. Upgrade to B later only if the bar rises.', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb e0 e1 n'); opStacks(a); opEval(a, true);
        op.say(a, 'n', 'blue', 'Include: the sizing sums, the test results, an acceptance test the client can rerun, and who patches and monitors the servers.');
      }, wait: 4000 },
      { line: [1, 4, 16], say: 'Load → slots → memory → test → price. Each step is a number the client can check.', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb e0 e1 moral'); opStacks(a); opEval(a, true);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hybrid-router': {
      facts: [
        ['Escalation', 'Sending a request the local model is unsure about to a stronger model or a person.'],
        ['Calibration', 'Confidence scores that match reality: of cases scored 0.8, about 80% are right.'],
        ['Masking', 'Replacing personal details with placeholders before data leaves, and restoring them afterwards.'],
        ['Escalation rate', 'Share of traffic sent to the cloud; a cost driver and an early warning of drift.']
      ],
      pitfalls: [
        'Using raw model probabilities as confidence without checking calibration on a test set.',
        'Treating masking as full anonymisation: free text can still identify a person.',
        'Setting the threshold once and never watching the escalation rate again.'
      ],
      uses: [
        'Insurers, banks and hospitals that must keep most personal data in-house.',
        'Help desks that answer common questions locally and escalate rare ones.',
        'Phone apps that run a small model on the device and call the cloud only when needed.'
      ],
      interview: [
        { q: 'How would you choose the escalation threshold?', a: 'Run a labelled test set through several thresholds, record accuracy and the share escalated, and pick the cheapest threshold that meets the quality bar. Recheck it when traffic changes.' },
        { q: 'What does a rising escalation rate tell you?', a: 'The local model sees more cases it is unsure about, often new topics or products. Cost goes up, and it is a signal to add examples, retrain or adjust the threshold.' }
      ]
    },
    'edge-rollout': {
      facts: [
        ['Release gate', 'A test a model must pass on your own data before any device gets it.'],
        ['Staged rollout', 'Releasing to a small share of devices first and widening only if metrics stay healthy.'],
        ['Rollback', 'Returning to the last good version; on offline devices, keep it stored locally.'],
        ['Privacy-safe telemetry', 'Counts and rates (such as corrections per 100) instead of user content.']
      ],
      pitfalls: [
        'Trusting a general benchmark as proof for a narrow task or another language.',
        'Replacing the old model file during the update, so rollback needs a new download.',
        'Collecting raw user content to debug, against the privacy promise that justified going local.'
      ],
      uses: [
        'Updating models on warehouse handhelds, kiosks, cars or phones.',
        'Any team that ships models to devices it cannot reach instantly.',
        'Writing release rules after an incident.'
      ],
      interview: [
        { q: 'A new model is better on public benchmarks. Why not ship it to everyone?', a: 'Public benchmarks may not cover your task, language or data. Gate it on your own test set, then roll out in stages with an automatic stop, keeping the old model for rollback.' },
        { q: 'What should an on-device model send home?', a: 'Only what is needed to judge health without user content: version, error and correction counts, latency, crash rates. Anything more needs consent and a clear reason.' }
      ]
    },
    'onprem-sizing': {
      facts: [
        ['Little’s law', 'Average requests in progress = arrival rate × average time each takes (L = λW).'],
        ['Slots', 'How many requests the server runs in parallel; each needs its own KV cache.'],
        ['Headroom', 'Extra capacity above the average for bursts, growth and failures.'],
        ['Acceptance test', 'A test set agreed with the client that decides whether the system is accepted.']
      ],
      pitfalls: [
        'Starting from a favourite model instead of the client’s load and quality bar.',
        'Sizing for the average and failing at the Monday-morning peak.',
        'Leaving operations out of the proposal: patching, monitoring and model updates cost time.'
      ],
      uses: [
        'Proposals for on-prem assistants in manufacturing, finance, healthcare and government.',
        'Choosing between one large GPU and two smaller servers for redundancy.',
        'Explaining a hardware budget to a client in numbers they can check.'
      ],
      interview: [
        { q: 'How do you estimate how many GPUs an internal assistant needs?', a: 'Estimate the peak request rate and time per request, use Little’s law for parallel requests, add headroom, then add up weights, KV cache per slot and runtime for each model option, and check it against GPU memory and the quality test.' },
        { q: 'Both options pass the client’s test. Which do you propose?', a: 'The smaller, cheaper one that meets the agreed bar, with the larger as an upgrade path, plus redundancy and an operations plan.' }
      ]
    }
  });
})();
