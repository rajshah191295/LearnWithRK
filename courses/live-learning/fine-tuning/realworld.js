/* Fine-Tuning track — real-world lessons (builder B): a ticket classifier, a brand voice, and the
 * serving cost of a fine-tuned model. All companies, products and prices are fictional examples.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: realworld.css (every class and id prefixed ftn-b-); shared helpers live in advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pc1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var pc0 = function (v) { return Math.round(100 * v) + '%'; };
  var usd = function (v, d) { return '$' + v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };

  var S = [];

  /* ======================= 1. Case: a ticket classifier ======================= */
  var TC_Q = ['billing', 'shipping', 'returns', 'account', 'tech'];
  var TC_TRAIN = [1800, 1400, 1100, 800, 400];
  var TC_N = [150, 120, 100, 80, 50];
  var TC_BASE = [129, 100, 82, 64, 35];
  var TC_FT = [145, 113, 94, 72, 41];
  var TC_TOT = sum(TC_N), TC_BOK = sum(TC_BASE), TC_FOK = sum(TC_FT);
  var TC_AUTO = 440, TC_AUTO_OK = 432, TC_HUMAN = TC_TOT - TC_AUTO, TC_HUMAN_OK = 33, TC_TH = 0.80;
  var TC_TECH = 4, TC_MISS = TC_N[TC_TECH] - TC_FT[TC_TECH], TC_TO_ACC = 6;
  var TC_REC = function (ok, i) { return ok[i] / TC_N[i]; };
  var TC_WEAK = range(TC_Q.length).sort(function (x, y) { return TC_REC(TC_FT, x) - TC_REC(TC_FT, y); })[0];
  if (sum(TC_TRAIN) !== 5500 || TC_TOT !== 500 || pc1(TC_BOK / TC_TOT) !== '82.0%' || pc1(TC_FOK / TC_TOT) !== '93.0%' ||
    TC_AUTO_OK + TC_HUMAN_OK !== TC_FOK || pc1(TC_AUTO_OK / TC_AUTO) !== '98.2%' || pc0(TC_AUTO / TC_TOT) !== '88%' ||
    TC_WEAK !== TC_TECH || TC_MISS !== 9 || pc0(TC_REC(TC_FT, TC_TECH)) !== '82%') throw new Error('ft-classifier: data');

  var tcCol = function (a, key, ok) {
    TC_Q.forEach(function (q, i) {
      var r = TC_REC(ok, i);
      a.text('ftn-b-tc-' + key + i, pc0(r));
      tone(a, 'ftn-b-tc-' + key + i, r >= 0.9 ? 'green' : r >= 0.8 ? 'amber' : 'red');
    });
    a.text('ftn-b-tc-' + key + 't', pc1(sum(ok) / TC_TOT));
  };
  var TC_NOTES = ['ftn-b-tc-n0', 'ftn-b-tc-n1', 'ftn-b-tc-n2'];
  var tcNote = function (a, k) { a.hide(TC_NOTES); if (k !== null) a.show(TC_NOTES[k]); };
  var tcRows = ids('ftn-b-tc-r', TC_Q.length);

  S.push({
    level: 'pro', id: 'ft-classifier', title: 'Case: Fine-Tuning a Ticket Classifier', pillar: 'Case study', file: 'ticket_ft.py',
    tag: 'ParcelCo routes support tickets to 5 queues. A small fine-tuned model beats a prompted big model — once it is tested on <b>future</b> tickets and unsure cases go to people.',
    code: [
      'QUEUES = ["billing", "shipping", "returns",',
      '          "account", "tech"]',
      'train = tickets(before="2026-10")  # 5,500',
      'test = tickets(month="2026-10")    # 500',
      '',
      'def accuracy(model, rows):',
      '    hits = [model(t) == q for t, q in rows]',
      '    return sum(hits) / len(hits)',
      '',
      'base = prompt_only("big-model", QUEUES)',
      'ft = fine_tune("small-1b", train, epochs=3)',
      'print(accuracy(base, test))    # 0.82',
      'print(accuracy(ft, test))      # 0.93',
      'print(recall_by_queue(ft, test))',
      '',
      'THRESHOLD = 0.80',
      'def route(text):',
      '    queue, conf = ft.predict(text)',
      '    if conf >= THRESHOLD:',
      '        return queue          # 440 of 500',
      '    return "human_triage"     # 60 of 500',
      '',
      '# weekly: people check 50 auto-routed',
      '# monthly: retrain with new tickets'
    ].join('\n'),
    html: svg() +
      I('ftn-b-tc-c0', 20, 10, 'train · Jan–Sep · <b>' + fmt(sum(TC_TRAIN)) + '</b> tickets', { cls: 'chip gray hidden' }) +
      I('ftn-b-tc-c1', 296, 10, 'test · October · <b>' + TC_TOT + '</b> tickets', { cls: 'chip blue hidden' }) +
      I('ftn-b-tc-tb', 20, 50, '<div class="hd">recall per queue · October tickets</div><div class="ftn-b-tb4"><em>queue</em><em>train</em><em>prompt</em><em>fine-tuned</em>' +
        TC_Q.map(function (q, i) {
          return '<i id="ftn-b-tc-r' + i + '">' + q + ' <small>(' + TC_N[i] + ')</small></i><span>' + fmt(TC_TRAIN[i]) + '</span>' +
            '<b id="ftn-b-tc-b' + i + '">–</b><b id="ftn-b-tc-f' + i + '">–</b>';
        }).join('') +
        '<i class="ftn-b-all">all ' + TC_TOT + '</i><span></span><b class="ftn-b-all" id="ftn-b-tc-bt">–</b><b class="ftn-b-all" id="ftn-b-tc-ft">–</b></div>',
        { w: 420, cls: 'card gray hidden' }) +
      I('ftn-b-tc-ac', 460, 50, '<div class="hd">accuracy · same ' + TC_TOT + ' tickets</div>' +
        '<div class="ftn-b-big"><span><small>big model + prompt</small><b id="ftn-b-tc-ab">–</b></span><span><small>1B fine-tuned</small><b class="ftn-b-good" id="ftn-b-tc-af">–</b></span></div>',
        { w: 320, cls: 'card blue hidden' }) +
      I('ftn-b-tc-rt', 460, 158, '<div class="hd">route by confidence ≥ ' + TC_TH.toFixed(2) + '</div>' +
        '<div class="ftn-b-split"><i class="green" style="width:' + Math.round(296 * TC_AUTO / TC_TOT) + 'px">auto ' + TC_AUTO + '</i><i class="amber">' + TC_HUMAN + '</i></div>' +
        '<div class="field"><i>auto-routed correct</i><b>' + TC_AUTO_OK + ' / ' + TC_AUTO + ' = ' + pc1(TC_AUTO_OK / TC_AUTO) + '</b></div>' +
        '<div class="field"><i>to a person (unsure)</i><b>' + TC_HUMAN + ' · ' + pc0(TC_HUMAN / TC_TOT) + '</b></div>', { w: 320, cls: 'card green hidden' }) +
      I('ftn-b-tc-n0', 20, 312, '<div class="hd">read the errors · tech</div>' +
        '<div class="ftn-b-li"><b>' + TC_TO_ACC + ' of ' + TC_MISS + '</b> missed tech tickets went to <b>account</b>: “cannot log in” is sometimes a password problem, sometimes a bug.</div>' +
        '<div class="ftn-b-li">Fix the <b>labelling guide</b> first, then add tech examples — it had the fewest (' + TC_TRAIN[TC_TECH] + ').</div>', { w: 760, cls: 'card amber hidden' }) +
      I('ftn-b-tc-n1', 20, 312, '<div class="hd">after launch</div>' +
        '<div class="ftn-b-li">Every week a person checks <b>50</b> auto-routed tickets; agents can move a ticket and that move becomes a label.</div>' +
        '<div class="ftn-b-li">Every month: retrain on new tickets, run the same October-style test on the latest month, compare with the live model.</div>', { w: 760, cls: 'card blue hidden' }) +
      I('ftn-b-tc-n2', 20, 312, '<div class="hd">decision · ship it, with a safety net</div>' +
        '<div class="ftn-b-li">Fine-tuned 1B model with the 0.80 threshold; low-confidence tickets go to a triage person.</div>' +
        '<div class="ftn-b-li">Keep the prompted big model as a <b>fallback</b> if the small model is down or a new queue appears.</div>', { w: 760, cls: 'card green hidden' }) +
      moral('ftn-b-tc-moral', 404, 'Test on future tickets, beat a prompt, send unsure cases to people'),
    steps: [
      { line: [0, 1, 2, 3], say: 'ParcelCo has 5 support queues and ' + fmt(sum(TC_TRAIN)) + ' labelled tickets. Split by <b>date</b>, not at random: test on October, train on the months before.', run: function (a) {
        a.show('ftn-b-tc-c0 ftn-b-tc-c1 ftn-b-tc-tb');
      }, wait: 3000 },
      { line: [5, 6, 7, 9, 11], say: 'Baseline first: a big model with queue descriptions and a few examples in the prompt. <b>' + pc1(TC_BOK / TC_TOT) + '</b> on October.', run: function (a) {
        tcCol(a, 'b', TC_BASE);
        a.show('ftn-b-tc-ac'); a.set('ftn-b-tc-ab', pc1(TC_BOK / TC_TOT));
      }, wait: 3000 },
      { line: [10, 12], say: 'Fine-tune a <b>1B</b> model on the ' + fmt(sum(TC_TRAIN)) + ' tickets for 3 epochs: <b>' + pc1(TC_FOK / TC_TOT) + '</b>. Smaller, and better at this one job.', run: function (a) {
        tcCol(a, 'f', TC_FT);
        a.set('ftn-b-tc-af', pc1(TC_FOK / TC_TOT));
      }, wait: 3000 },
      { line: [13], say: 'Per queue, <b>tech</b> is weakest at ' + pc0(TC_REC(TC_FT, TC_TECH)) + ' — it also had the fewest training tickets (' + TC_TRAIN[TC_TECH] + ').', run: function (a) {
        a.add('ftn-b-tc-r' + TC_TECH, 'ftn-b-hl');
      }, wait: 3000 },
      { line: [13], say: 'Read the misses: ' + TC_TO_ACC + ' of ' + TC_MISS + ' tech tickets went to account. The labels themselves were unclear.', run: function (a) {
        a.add('ftn-b-tc-r' + TC_TECH, 'ftn-b-hl');
        tcNote(a, 0);
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20], say: 'Route by confidence: ' + TC_AUTO + ' tickets (' + pc0(TC_AUTO / TC_TOT) + ') go straight to a queue at <b>' + pc1(TC_AUTO_OK / TC_AUTO) + '</b> correct; ' + TC_HUMAN + ' unsure ones go to a person.', run: function (a) {
        a.rm(tcRows, 'ftn-b-hl'); tcNote(a, null);
        a.show('ftn-b-tc-rt');
      }, wait: 3400 },
      { line: [22, 23], say: 'After launch the data keeps moving: new products, new wording. Check a weekly sample and <b>retrain monthly</b> on the newest tickets.', run: function (a) {
        tcNote(a, 1);
      }, wait: 3200 },
      { line: [9, 10, 15], say: 'Decision: ship the fine-tune with the threshold, and keep the prompted model as a fallback.', run: function (a) {
        tcNote(a, 2);
      }, wait: 3000 },
      { line: [2, 3, 18], say: 'A fair test, a strong baseline and a human path for the unsure cases.', run: function (a) {
        a.show('ftn-b-tc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: matching a brand voice ======================= */
  var BV_BANNED = ['synergy', 'cheap', 'awesome'], BV_SIGN = '— the TeaCo team';
  var bvChecks = function (reply) {                 /* the same four checks as the code panel */
    var n = reply.split(/[.!?]+\s*/).filter(Boolean).map(function (p) { return p.split(/\s+/).filter(Boolean).length; });
    var words = reply.toLowerCase().split(/\s+/);
    return [sum(n) / n.length <= 14, !BV_BANNED.some(function (b) { return words.indexOf(b) !== -1; }),
      (reply.match(/!/g) || []).length <= 1, reply.slice(-BV_SIGN.length) === BV_SIGN];
  };
  var BV_ROWS = ['short sentences (avg ≤ 14)', 'no banned words', 'at most one “!”', 'ends with the sign-off'];
  var BV_SAMPLE = [
    'Hello there! We are so excited you love our teas! Our awesome Spring Sencha is back in stock!!',
    'Thanks for writing to us. Spring Sencha is back this week. Steep it at about 70 °C for a soft, sweet cup. ' + BV_SIGN
  ];
  var BV_RES = BV_SAMPLE.map(bvChecks);
  var BV_N = 60, BV_P = [37, 48, 42, 33], BV_F = [55, 58, 57, 59];
  var BV_PAST = 1150, BV_STALE = 210, BV_OFF = 140, BV_DATA = BV_PAST - BV_STALE - BV_OFF;
  var BV_PRICE = 20, BV_PRICE_FT = 13, BV_PRICE_FIX = 20;
  var BV_PREF = [41, 6, 13];                        /* fine-tune preferred, tie, prompt preferred */
  if (BV_RES[0].join() !== 'true,false,false,false' || BV_RES[1].join() !== 'true,true,true,true' || BV_DATA !== 800 ||
    sum(BV_PREF) !== BV_N || pc0(BV_P[3] / BV_N) !== '55%' || pc0(BV_F[3] / BV_N) !== '98%' || pc0(BV_PRICE_FT / BV_PRICE) !== '65%') throw new Error('ft-brand-voice: data');

  var bvMarks = function (a, k) {
    BV_RES[k].forEach(function (ok, j) {
      a.text('ftn-b-bv-m' + k + j, (ok ? '✓ ' : '✗ ') + (j + 1));
      tone(a, 'ftn-b-bv-m' + k + j, ok ? 'green' : 'red');
    });
    a.text('ftn-b-bv-s' + k, sum(BV_RES[k].map(Number)) + ' / 4');
  };
  var bvCol = function (a, key, arr) {
    arr.forEach(function (v, j) {
      a.text('ftn-b-bv-' + key + j, pc0(v / BV_N) + ' <small>' + v + '</small>');
      tone(a, 'ftn-b-bv-' + key + j, v / BV_N >= 0.9 ? 'green' : v / BV_N >= 0.75 ? 'amber' : 'red');
    });
  };

  S.push({
    level: 'pro', id: 'ft-brand-voice', title: 'Case: Matching a Brand Voice', pillar: 'Case study', file: 'brand_voice.py',
    tag: 'TeaCo wants e-mail replies in its own voice. Turn the style guide into checks, fine-tune on approved replies — and keep <b>facts</b> such as prices out of the weights.',
    code: [
      'import re',
      'BANNED = {"synergy", "cheap", "awesome"}',
      'SIGN = "— the TeaCo team"',
      '',
      'def checks(reply):',
      '    parts = re.split(r"[.!?]+\\s*", reply)',
      '    n = [len(p.split()) for p in parts if p]',
      '    words = set(reply.lower().split())',
      '    return {"short": sum(n) / len(n) <= 14,',
      '            "plain": not BANNED & words,',
      '            "calm": reply.count("!") <= 1,',
      '            "signed": reply.endswith(SIGN)}',
      '',
      'def pass_rates(model, prompts):',
      '    rs = [checks(model(p)) for p in prompts]',
      '    n = len(rs)                       # 60',
      '    return {k: sum(r[k] for r in rs) / n',
      '            for k in rs[0]}',
      '',
      'data = [r for r in past_replies  # 1,150',
      '        if not has_price(r)      # -210',
      '        and approved(r)]         # -140',
      'ft = fine_tune(base, data)       # 800',
      '',
      'def reply(question):',
      '    facts = price_list.lookup(question)',
      '    return ft(f"{facts}\\n{question}")'
    ].join('\n'),
    html: svg() +
      I('ftn-b-bv-c', 20, 10, 'TeaCo · e-mail replies · <b>' + BV_N + '</b> test questions', { cls: 'chip purple hidden' }) +
      I('ftn-b-bv-tb', 20, 48, '<div class="hd">style checks · pass rate (passes of ' + BV_N + ')</div><div class="ftn-b-tb3 ftn-b-wide"><em>check</em><em>prompt + guide</em><em>fine-tuned</em>' +
        BV_ROWS.map(function (r, j) {
          return '<i>' + (j + 1) + ' · ' + r + '</i><b id="ftn-b-bv-p' + j + '">–</b><b id="ftn-b-bv-f' + j + '">–</b>';
        }).join('') + '</div>', { w: 440, cls: 'card purple hidden' }) +
      BV_SAMPLE.map(function (t, k) {
        return I('ftn-b-bv-x' + k, 480, 40 + k * 132, '<div class="hd">' + (k ? 'fine-tuned draft' : 'prompt-only draft') + ' <b class="ftn-b-sc" id="ftn-b-bv-s' + k + '"></b></div>' +
          '<div class="ftn-b-quote">' + t + '</div><div class="ftn-b-marks">' +
          range(4).map(function (j) { return '<span class="ftn-b-mk gray" id="ftn-b-bv-m' + k + j + '">' + (j + 1) + '</span>'; }).join('') + '</div>',
          { w: 300, cls: 'card ' + (k ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('ftn-b-bv-dt', 20, 232, '<div class="hd">training data · past replies</div>' +
        '<div class="ftn-b-kv"><i>replies sent in 3 years</i><b>' + fmt(BV_PAST) + '</b></div>' +
        '<div class="ftn-b-kv ftn-b-bad"><i>mention prices or promotions (go stale)</i><b>−' + BV_STALE + '</b></div>' +
        '<div class="ftn-b-kv ftn-b-bad"><i>brand team says “not our voice”</i><b>−' + BV_OFF + '</b></div>' +
        '<div class="ftn-b-kv ftn-b-tot"><i>kept for fine-tuning</i><b>' + BV_DATA + '</b></div>', { w: 440, cls: 'card gray hidden' }) +
      I('ftn-b-bv-fx', 20, 232, '<div class="hd">price questions · ' + BV_PRICE + ' test prompts</div>' +
        '<div class="field ftn-b-bad" id="ftn-b-bv-f0r"><i>fine-tune alone (prices from memory)</i><b>' + BV_PRICE_FT + ' / ' + BV_PRICE + ' right</b></div>' +
        '<div class="field ftn-b-good hidden" id="ftn-b-bv-f1r"><i>fine-tune + today’s price list in the prompt</i><b>' + BV_PRICE_FIX + ' / ' + BV_PRICE + ' right</b></div>' +
        '<div class="ftn-b-p">Old replies taught it old prices. Fine-tune the <b>voice</b>; look up the <b>facts</b>.</div>', { w: 440, cls: 'card amber hidden' }) +
      I('ftn-b-bv-pf', 480, 308, '<div class="hd">blind test · brand team · ' + BV_N + ' pairs</div>' +
        '<div class="ftn-b-split ftn-b-split3"><i class="green" style="width:' + Math.round(276 * BV_PREF[0] / BV_N) + 'px">' + BV_PREF[0] + '</i>' +
        '<i class="gray" style="width:' + Math.round(276 * BV_PREF[1] / BV_N) + 'px">' + BV_PREF[1] + '</i><i class="red">' + BV_PREF[2] + '</i></div>' +
        '<div class="ftn-b-capl"><b class="ftn-b-good">fine-tuned</b> · tie · <b class="ftn-b-bad">prompt</b> preferred</div>', { w: 300, cls: 'card blue hidden' }) +
      moral('ftn-b-bv-moral', 404, 'Fine-tune the voice; look up the facts'),
    steps: [
      { line: [0, 1, 2], say: 'TeaCo has a style guide: short sentences, plain words, calm tone, always the team sign-off. Prompt-only replies keep <b>drifting</b>.', run: function (a) {
        a.show('ftn-b-bv-c ftn-b-bv-tb');
      }, wait: 3000 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11], say: 'Turn the guide into <b>code</b>: four checks anyone can run. A typical prompt-only draft passes <b>' + sum(BV_RES[0].map(Number)) + ' of 4</b>.', run: function (a) {
        a.show('ftn-b-bv-x0'); bvMarks(a, 0);
      }, wait: 3200 },
      { line: [13, 14, 15, 16, 17], say: 'Run all ' + BV_N + ' test questions through the prompt with the full style guide. Only <b>' + pc0(BV_P[3] / BV_N) + '</b> even end with the sign-off.', run: function (a) {
        bvCol(a, 'p', BV_P);
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'Training data: ' + fmt(BV_PAST) + ' past replies. Drop ' + BV_STALE + ' that quote prices or promotions and ' + BV_OFF + ' the brand team rejects: <b>' + BV_DATA + '</b> left.', run: function (a) {
        a.show('ftn-b-bv-dt');
      }, wait: 3200 },
      { line: [22], say: 'Fine-tune on those ' + BV_DATA + ' replies. Every check now passes 90%+; the same question gets a draft that passes <b>4 of 4</b>.', run: function (a) {
        bvCol(a, 'f', BV_F);
        a.show('ftn-b-bv-x1'); bvMarks(a, 1);
      }, wait: 3200 },
      { line: [24], say: 'The trap: asked about prices, the fine-tune answers from <b>memory</b> — only ' + BV_PRICE_FT + ' of ' + BV_PRICE + ' right. Prices hidden in the training replies went stale.', run: function (a) {
        a.hide('ftn-b-bv-dt'); a.show('ftn-b-bv-fx'); a.hide('ftn-b-bv-f1r');
      }, wait: 3400 },
      { line: [24, 25, 26], say: 'Fix: look up today’s price list and put it in the prompt. <b>' + BV_PRICE_FIX + ' / ' + BV_PRICE + '</b>. The weights hold the voice; the prompt holds the facts.', run: function (a) {
        a.hide('ftn-b-bv-dt'); a.show('ftn-b-bv-fx ftn-b-bv-f1r');
      }, wait: 3400 },
      { line: [13], say: 'Checks are not taste. In a blind test the brand team prefers the fine-tune in <b>' + BV_PREF[0] + ' of ' + BV_N + '</b> pairs (' + BV_PREF[1] + ' ties).', run: function (a) {
        a.show('ftn-b-bv-pf');
      }, wait: 3200 },
      { line: [22, 25], say: 'Style lives well in the weights. Facts belong in a lookup you can update every day.', run: function (a) {
        a.show('ftn-b-bv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: serving cost ======================= */
  /* example prices only (not quotes): $ per 1M tokens, GPU $ per hour, 730 h per month */
  var SC = { inA: 3.00, outA: 15.00, inB: 0.80, outB: 3.20, train: 120, gpuH: 1.20, hours: 730, cap: 3e6 };
  var scReq = function (ti, to, pi, po) { return (ti * pi + to * po) / 1e6; };
  var SC_A = scReq(1800, 50, SC.inA, SC.outA), SC_B = scReq(200, 50, SC.inB, SC.outB);
  var SC_GPU = SC.gpuH * SC.hours, SC_C = SC_GPU + SC.train;
  var scCost = function (v) { return [SC_A * v, SC.train + SC_B * v, SC_C]; };
  var SC_VOL = [1e4, 1e5, 1e6, 3e6];
  var SC_BEST = SC_VOL.map(function (v) { var m = scCost(v); return m.indexOf(Math.min.apply(null, m)); });
  var SC_AB = SC.train / (SC_A - SC_B), SC_BC = SC_GPU / SC_B;
  var SC_NAMES = ['A', 'B', 'C'];
  var scVol = function (v) { return v >= 1e6 ? (v / 1e6) + 'M' : (v / 1e3) + 'k'; };
  if (SC_A.toFixed(5) !== '0.00615' || SC_B.toFixed(5) !== '0.00032' || Math.round(SC_GPU) !== 876 || Math.round(SC_C) !== 996 ||
    SC_BEST.join() !== '0,1,1,2' || fmt(SC_AB) !== '20,583' || (SC_BC / 1e6).toFixed(2) !== '2.74' || SC_BC > SC.cap) throw new Error('ft-serving-cost: data');

  /* log–log chart: x = requests per month (10^4 … 10^6.5), y = $ per month (10 … 100k) */
  var SC_X0 = 92, SC_PXD = 150, SC_Y0 = 242, SC_PYD = 42;
  var gx = function (v) { return SC_X0 + (Math.log10(v) - 4) * SC_PXD; };
  var gy = function (c) { return SC_Y0 - (Math.log10(c) - 1) * SC_PYD; };
  var scPath = function (k, vMax) {
    var pts = [], n = 30, lo = 4, hi = Math.log10(vMax);
    for (var j = 0; j <= n; j++) {
      var v = Math.pow(10, lo + (hi - lo) * j / n);
      pts.push(gx(v).toFixed(1) + ',' + gy(scCost(v)[k]).toFixed(1));
    }
    return 'M' + pts.join(' L');
  };
  var SC_XT = [1e4, 1e5, 1e6], SC_YT = [10, 100, 1000, 1e4, 1e5];
  var scYLab = function (c) { return c >= 1000 ? '$' + (c / 1000) + 'k' : '$' + c; };
  var scLines = ['ftn-b-sc-lA', 'ftn-b-sc-lB', 'ftn-b-sc-lC'];
  var scBest = function (a) {
    a.show('ftn-b-sc-bt');
    SC_VOL.forEach(function (v, i) {
      var m = scCost(v), k = SC_BEST[i];
      a.text('ftn-b-sc-b' + i + 'w', SC_NAMES[k] + ' · ' + usd(m[k], m[k] < 100 ? 2 : 0));
      tone(a, 'ftn-b-sc-b' + i, ['red', 'blue', 'green'][k]);
    });
  };
  var SC_NOTES = ['ftn-b-sc-n0', 'ftn-b-sc-n1'];

  S.push({
    level: 'pro', id: 'ft-serving-cost', title: 'Case: Serving Cost of a Fine-Tuned Model', pillar: 'Cost', file: 'serving_cost.py',
    tag: 'A fine-tune makes every request shorter but adds training and hosting. Put three options on one chart and find the <b>break-even volumes</b>.',
    code: [
      'IN_A, OUT_A = 3.00, 15.00   # $ per 1M tok',
      'IN_B, OUT_B = 0.80, 3.20    # small, tuned',
      'TRAIN = 120                 # $ / month',
      'GPU = 1.20 * 730            # $ 876 / month',
      'GPU_CAP = 3_000_000         # req / month',
      '',
      'def per_req(ti, to, p_in, p_out):',
      '    return (ti * p_in + to * p_out) / 1e6',
      '',
      'a = per_req(1800, 50, IN_A, OUT_A)  # .00615',
      'b = per_req(200, 50, IN_B, OUT_B)   # .00032',
      '',
      'def monthly(v):',
      '    return {"A": a * v,',
      '            "B": TRAIN + b * v,',
      '            "C": GPU + TRAIN}',
      '    # C only while v <= GPU_CAP',
      '',
      'for v in [10_000, 100_000,',
      '          1_000_000, 3_000_000]:',
      '    m = monthly(v)',
      '    print(v, min(m, key=m.get))  # A B B C',
      '',
      'print(TRAIN / (a - b))   # A = B at 20,583',
      'print(GPU / b)           # B = C at 2.74M'
    ].join('\n'),
    html: svg(
      SC_XT.map(function (v, i) { return LL.wire('ftn-b-sc-gx' + i, 'M' + gx(v) + ',' + gy(10) + ' L' + gx(v) + ',' + gy(1e5), { cls: 'ftn-b-grid', marker: 'none' }); }).join('') +
      SC_YT.map(function (c, i) { return LL.wire('ftn-b-sc-gy' + i, 'M' + SC_X0 + ',' + gy(c) + ' L' + gx(Math.pow(10, 6.5)) + ',' + gy(c), { cls: 'ftn-b-grid', marker: 'none' }); }).join('') +
      LL.wire('ftn-b-sc-lA', scPath(0, Math.pow(10, 6.5)), { cls: 'ftn-b-ln ftn-b-lnA', marker: 'none' }) +
      LL.wire('ftn-b-sc-lB', scPath(1, Math.pow(10, 6.5)), { cls: 'ftn-b-ln ftn-b-lnB', marker: 'none' }) +
      LL.wire('ftn-b-sc-lC', scPath(2, SC.cap), { cls: 'ftn-b-ln ftn-b-lnC', marker: 'none' })
    ) +
      I('ftn-b-sc-ch', 20, 26, '<span class="region-l">$ per month · log scale</span>', { w: 470, h: 250, cls: 'region hidden' }) +
      SC_XT.map(function (v, i) { return I('ftn-b-sc-xt' + i, gx(v) - 30, gy(10) + 4, scVol(v), { w: 60, cls: 'ftn-b-tick ftn-b-center hidden' }); }).join('') +
      SC_YT.map(function (c, i) { return I('ftn-b-sc-yt' + i, SC_X0 - 58, gy(c) - 8, scYLab(c), { w: 52, cls: 'ftn-b-tick ftn-b-right hidden' }); }).join('') +
      I('ftn-b-sc-xl', 180, gy(10) + 18, 'requests per month →', { w: 200, cls: 'ftn-b-tick ftn-b-center hidden' }) +
      I('ftn-b-sc-tA', 250, 100, '<b>A</b> big model + long prompt', { cls: 'ftn-b-lt red hidden' }) +
      I('ftn-b-sc-tB', 318, 196, '<b>B</b> fine-tuned, pay per token', { cls: 'ftn-b-lt blue hidden' }) +
      I('ftn-b-sc-tC', 100, 130, '<b>C</b> fine-tuned on own GPU', { cls: 'ftn-b-lt green hidden' }) +
      I('ftn-b-sc-dAB', gx(SC_AB) - 7, gy(scCost(SC_AB)[0]) - 7, '', { w: 14, h: 14, cls: 'ftn-b-pt amber hidden' }) +
      I('ftn-b-sc-dBC', gx(SC_BC) - 7, gy(SC_C) - 7, '', { w: 14, h: 14, cls: 'ftn-b-pt amber hidden' }) +
      I('ftn-b-sc-pr', 510, 26, '<div class="hd">per month · example prices</div>' +
        '<div class="ftn-b-opt red hidden" id="ftn-b-sc-o0"><b>A</b><span>1,800-token prompt (20 examples)<br><em>' + usd(SC_A * 1000, 2) + ' / 1,000 requests</em></span></div>' +
        '<div class="ftn-b-opt blue hidden" id="ftn-b-sc-o1"><b>B</b><span>short 200-token prompt<br><em>' + usd(SC_B * 1000, 2) + ' / 1,000 + ' + usd(SC.train, 0) + ' / month</em></span></div>' +
        '<div class="ftn-b-opt green hidden" id="ftn-b-sc-o2"><b>C</b><span>own GPU ' + usd(SC.gpuH, 2) + '/h × ' + SC.hours + ' h + retrain<br><em>' + usd(SC_C, 0) + ' flat, up to ' + (SC.cap / 1e6) + 'M</em></span></div>',
        { w: 270, cls: 'card gray hidden' }) +
      I('ftn-b-sc-bt', 510, 240, '<div class="hd">cheapest by volume</div>' +
        SC_VOL.map(function (v, i) {
          return '<div class="ftn-b-kv ftn-b-kt" id="ftn-b-sc-b' + i + '"><i>' + scVol(v) + ' requests / month</i><b id="ftn-b-sc-b' + i + 'w">–</b></div>';
        }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('ftn-b-sc-n0', 20, 288, '<div class="hd">break-even points</div>' +
        '<div class="ftn-b-li">A = B at <b>' + fmt(SC_AB) + '</b> requests / month: below it, just prompt.</div>' +
        '<div class="ftn-b-li">B = C at <b>' + (SC_BC / 1e6).toFixed(2) + 'M</b>: only a very busy feature pays for a GPU.</div>', { w: 470, cls: 'card amber hidden' }) +
      I('ftn-b-sc-n1', 20, 288, '<div class="hd">costs the chart leaves out</div>' +
        '<div class="ftn-b-li">Labelling, evals, re-tuning when a base model retires, on-call.</div>' +
        '<div class="ftn-b-li"><b>Many LoRA adapters</b> can share one GPU and its fixed cost.</div>', { w: 470, cls: 'card gray hidden' }) +
      moral('ftn-b-sc-moral', 404, 'Fine-tuning pays when volume is high and prompts are long'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'ShopCo tags product questions. Three ways to serve it, with <b>example</b> prices. Cost per month depends on the volume, so draw it.', run: function (a) {
        a.show('ftn-b-sc-ch ftn-b-sc-xl ftn-b-sc-pr');
        a.show(ids('ftn-b-sc-xt', SC_XT.length)); a.show(ids('ftn-b-sc-yt', SC_YT.length));
        a.draw(ids('ftn-b-sc-gx', SC_XT.length).concat(ids('ftn-b-sc-gy', SC_YT.length)));
      }, wait: 3000 },
      { line: [6, 7, 9], say: '<b>A</b>: a big model with a 1,800-token prompt — instructions and 20 examples on every request. ' + usd(SC_A * 1000, 2) + ' per 1,000. Cost grows in a straight line.', run: function (a) {
        a.show('ftn-b-sc-o0 ftn-b-sc-tA'); a.draw('ftn-b-sc-lA');
      }, wait: 3200 },
      { line: [1, 2, 10, 14], say: '<b>B</b>: a fine-tuned small model already “knows” the examples, so the prompt is 200 tokens: ' + usd(SC_B * 1000, 2) + ' per 1,000, plus ' + usd(SC.train, 0) + ' a month to retrain. Shorter prompts are faster, too.', run: function (a) {
        a.show('ftn-b-sc-o1 ftn-b-sc-tB'); a.draw('ftn-b-sc-lB');
      }, wait: 3400 },
      { line: [3, 4, 15, 16], say: '<b>C</b>: host the fine-tune on your own GPU: ' + usd(SC_GPU, 0) + ' + ' + usd(SC.train, 0) + ' = <b>' + usd(SC_C, 0) + '</b> a month, flat, up to ' + (SC.cap / 1e6) + 'M requests.', run: function (a) {
        a.show('ftn-b-sc-o2 ftn-b-sc-tC'); a.draw('ftn-b-sc-lC');
      }, wait: 3200 },
      { line: [23], say: 'A and B meet at <b>' + fmt(SC_AB) + '</b> requests a month. Below that, the training bill is not worth it: keep prompting.', run: function (a) {
        a.show('ftn-b-sc-dAB'); a.show('ftn-b-sc-n0');
      }, wait: 3200 },
      { line: [24], say: 'B and C meet at <b>' + (SC_BC / 1e6).toFixed(2) + 'M</b>. Only a very busy feature pays for its own GPU.', run: function (a) {
        a.show('ftn-b-sc-dAB ftn-b-sc-dBC'); a.show('ftn-b-sc-n0');
        a.add('ftn-b-sc-dBC', 'ftn-b-ping');
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: 'Cheapest at each volume: <b>' + SC_BEST.map(function (k) { return SC_NAMES[k]; }).join(', ') + '</b>. The right answer changes as the feature grows.', run: function (a) {
        a.rm('ftn-b-sc-dBC', 'ftn-b-ping');
        scBest(a);
      }, wait: 3200 },
      { line: [2, 3], say: 'The chart leaves things out: labelling, evals, re-tuning when the base model is retired, and on-call. Many adapters can share one GPU.', run: function (a) {
        a.hide('ftn-b-sc-n0'); a.show('ftn-b-sc-n1');
      }, wait: 3400 },
      { line: [23, 24], say: 'Compute the break-even with your own prices and volumes before you choose.', run: function (a) {
        a.show('ftn-b-sc-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ft-classifier': {
      facts: [
        ['Time-based split', 'Train on older data, test on the newest month: it is how the model will be used, and it avoids leaks from repeated threads'],
        ['Per-class recall', 'Average accuracy hides weak classes; look at each queue, especially the small ones'],
        ['Confidence threshold', 'Auto-route only confident predictions; send the rest to people. Pick the threshold on validation data'],
        ['Retraining', 'New products and wording shift the data; retrain on a schedule and compare with the live model on the latest month']
      ],
      pitfalls: [
        'A random split that puts the same customer thread in train and test.',
        'Reporting one accuracy number when one queue is far worse.',
        'Training on labels nobody agreed on — fix the labelling guide before adding data.'
      ],
      uses: [
        'Routing support tickets, e-mails or forms to the right team.',
        'Tagging intent, topic or urgency at high volume and low cost.',
        'Replacing a long few-shot prompt that is slow and expensive.'
      ],
      interview: [
        { q: 'When is fine-tuning a classifier better than prompting a big model?', a: 'When you have thousands of labelled examples, high volume, a fixed label set and a need for low cost and latency. Prove it on a time-based held-out set against a strong prompted baseline.' },
        { q: 'How do you choose the confidence threshold?', a: 'On a validation set, plot accuracy of auto-routed items against the share routed. Pick the point that meets the accuracy target, and check it again on fresh data after launch.' },
        { q: 'One class is much worse than the others. What do you do?', a: 'Read its errors. If labels overlap, fix the labelling guide and relabel; if it is rare, add examples (real first, synthetic carefully); then re-measure per class.' }
      ]
    },

    'ft-brand-voice': {
      facts: [
        ['Style vs facts', 'Fine-tuning is good at form: tone, length, structure, phrasing. Facts that change belong in retrieval or the prompt'],
        ['Checkable style', 'Turn the style guide into automatic checks (length, banned words, punctuation, sign-off) to track progress'],
        ['Data curation', 'Remove replies with stale facts and the ones the brand team would not approve — the model copies what it sees'],
        ['Human preference', 'A blind pairwise test with the brand team is the final judge of voice']
      ],
      pitfalls: [
        'Training on every past reply, including off-voice ones and old prices.',
        'Trusting the fine-tune for facts: it will state old numbers confidently.',
        'Only automatic checks: a reply can pass every rule and still sound wrong.'
      ],
      uses: [
        'Customer e-mail and chat drafts in a company voice.',
        'Product descriptions in a consistent house style.',
        'Internal writing (release notes, summaries) in a fixed format.'
      ],
      interview: [
        { q: 'Should you fine-tune a model to know your product prices?', a: 'No. Prices change; the model would repeat whatever it learned. Fine-tune for voice and format, and give current facts at request time from a database or retrieval.' },
        { q: 'How do you measure “brand voice”?', a: 'Two ways together: automatic checks built from the style guide for trends, and blind pairwise preference tests with the people who own the brand for the final call.' },
        { q: 'Why might prompting with a style guide not be enough?', a: 'Long style guides are followed loosely and cost tokens on every request. A fine-tune learns the style from hundreds of approved examples and keeps the prompt short.' }
      ]
    },

    'ft-serving-cost': {
      facts: [
        ['Per-request cost', '(input tokens × input price + output tokens × output price) ÷ 1M; long few-shot prompts dominate'],
        ['Fine-tuning trade', 'Shorter prompts and a smaller model per request, in exchange for training, evals and maintenance'],
        ['Fixed vs variable', 'Own hardware is a flat monthly cost up to its capacity; per-token APIs grow with volume'],
        ['Multi-adapter serving', 'Many LoRA adapters can share one base model on the same GPU, so several features share the fixed cost']
      ],
      pitfalls: [
        'Comparing only token prices and forgetting training, evaluation and labelling.',
        'Sizing for average traffic: a flat-cost GPU must also handle the peak.',
        'Forgetting that the base model can be retired, forcing a new fine-tune.'
      ],
      uses: [
        'Deciding whether a high-volume feature should move from prompting to a fine-tune.',
        'Planning when to move from a per-token API to own hosting as volume grows.',
        'Explaining the cost case to product and finance with one chart.'
      ],
      interview: [
        { q: 'How do you decide if a fine-tune saves money?', a: 'Compute cost per request for each option from token counts and prices, add fixed monthly costs (training, hosting, evals), and solve for the break-even volume. Compare with your real and expected traffic.' },
        { q: 'Why does a fine-tune often cut latency as well as cost?', a: 'The examples and long instructions move into the weights, so the prompt is much shorter; a smaller model also runs faster. Less input means a faster first token.' },
        { q: 'When is self-hosting the fine-tuned model worth it?', a: 'At high, steady volume where the flat GPU cost is below the per-token bill, and when the team can run it reliably. Sharing one GPU across several adapters improves the case.' }
      ]
    }
  });
})();
