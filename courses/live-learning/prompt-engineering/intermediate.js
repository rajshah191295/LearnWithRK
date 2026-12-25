/* Prompt Engineering track — Intermediate lessons (level 'mid'): few-shot examples, structured prompts,
 * step-by-step reasoning, asking for JSON. Stage is 800 x 450 px; the right-hand panel is a NOTES panel.
 * Notes are written as [key, text] rows; steps find their lines by key with `at` (it throws if a key is
 * missing), so translated notes and steps cannot drift apart.
 * Every step paints its full end state (paint() shows exactly the listed items and sets every value),
 * so a deep link or a jump lands on the same picture as playback. CSS: intermediate.css (pe2-*).
 * Provider-neutral: "the model" means any large language model. All people, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* notes(rows) -> { code, at }: rows are [key, text]; at('key', ...) -> line index (or array) */
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  /* paint helper: shows exactly `shown` (space-separated) out of `all` */
  var painter = function (all) {
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var pct = function (n, d) { return Math.round(n / d * 100); };
  /* a result bar row: label, fill, value */
  var bar = function (id, label, t) {
    return '<div class="pe2-brow hidden" id="' + id + '"><span>' + label + '</span><div class="pe2-track"><i class="pe2-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, n, d) { a.css(id + '-f', 'width', pct(n, d) + '%'); a.text(id + '-v', n + '/' + d); };
  var check = function (ok, text) { return '<span class="pe2-ck ' + (ok ? 'green' : 'red') + '">' + (ok ? '✓ ' : '✗ ') + text + '</span>'; };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var S = [];

  /* ======================= 1. Few-Shot Examples ======================= */
  var fsN = notes([
    ['t', '# Few-Shot Examples'],
    ['i1', 'Show the model a few solved examples'],
    ['i2', 'It copies the pattern it sees'],
    ['', ''],
    ['z', '# Zero-shot (no examples)'],
    ['z1', '- Labels drift: “Shipping delay”, “Late order”'],
    ['z2', '- Only 9 of 20 answers used our three labels'],
    ['', ''],
    ['f', '# Few-shot: one example per label'],
    ['f1', '- Input → output, same format every time'],
    ['f2', '- 18 of 20 correct (90%)'],
    ['', ''],
    ['c', '# What the model copies'],
    ['c1', '- The label set, the format, the length, the tone'],
    ['', ''],
    ['b', '# Examples can bias'],
    ['b1', '- All three examples were “billing”'],
    ['b2', '- 13 of 20 tickets got “billing”; only 12 correct'],
    ['', ''],
    ['p', '# Pick good examples'],
    ['p1', '- Varied: cover every label'],
    ['p2', '- Representative: real, typical inputs'],
    ['p3', '- Add one tricky edge case'],
    ['p4', '- Same format in every example']
  ], 'few-shot-examples');
  var fsAt = fsN.at;
  /* Hoshi Mart's 20 test tickets: true labels, and three prompt set-ups [valid labels, correct] */
  var FS_TEST = 20, FS_TRUE = { billing: 7, delivery: 8, account: 5 };
  var FS_RES = { zero: [9, 9], varied: [20, 18], biased: [20, 12] };
  /* billing-only examples: every billing ticket right, 5 others right, 6 others pulled to billing, 2 others wrong */
  var FS_BIAS = { billingRight: 7, otherRight: 5, otherAsBilling: 6, otherWrong: 2 };
  var fsPredBilling = FS_BIAS.billingRight + FS_BIAS.otherAsBilling;
  if (FS_TRUE.billing + FS_TRUE.delivery + FS_TRUE.account !== FS_TEST ||
      FS_BIAS.otherRight + FS_BIAS.otherAsBilling + FS_BIAS.otherWrong !== FS_TEST - FS_TRUE.billing ||
      FS_BIAS.billingRight + FS_BIAS.otherRight !== FS_RES.biased[1] || fsPredBilling !== 13 ||
      pct(FS_RES.varied[1], FS_TEST) !== 90 || FS_RES.zero[0] !== 9) throw new Error('few-shot-examples: data');
  var FS_VARIED = [['“I was charged twice this month”', 'billing'], ['“My parcel went to the wrong address”', 'delivery'], ['“I can’t reset my password”', 'account']];
  var FS_BILLING = [['“I was charged twice this month”', 'billing'], ['“My refund still hasn’t arrived”', 'billing'], ['“The price on my invoice is wrong”', 'billing']];
  var LBL_TONE = { billing: 'amber', delivery: 'blue', account: 'purple' };
  var fsEx = function (k) {
    return '<div class="pe2-ex hidden" id="pe2-fs-e' + k + '"><span class="pe2-in" id="pe2-fs-e' + k + 'i"></span><span class="pe2-arr">→</span><span class="pe2-lab" id="pe2-fs-e' + k + 'o"></span></div>';
  };
  var fsSetEx = function (a, set, shown) {
    set.forEach(function (e, k) {
      a.text('pe2-fs-e' + k + 'i', e[0]); a.text('pe2-fs-e' + k + 'o', e[1]); tone(a, 'pe2-fs-e' + k + 'o', LBL_TONE[e[1]]);
      if (k < shown) a.show('pe2-fs-e' + k); else a.hide('pe2-fs-e' + k);
    });
  };
  var fsAll = ['pe2-fs-prompt', 'pe2-fs-model', 'pe2-fs-out', 'pe2-fs-res', 'pe2-fs-copy', 'pe2-fs-tips', 'pe2-fs-moral'];
  var fsPaint = painter(fsAll);
  var fsAns = function (a, text, t, note) {
    a.text('pe2-fs-ans', text); tone(a, 'pe2-fs-ans', t); a.text('pe2-fs-anote', note); tone(a, 'pe2-fs-out', t);
  };
  var fsRes = function (a, rows) {
    ['zero', 'varied', 'biased'].forEach(function (k) {
      var id = 'pe2-fs-r-' + k;
      if (rows.indexOf(k) >= 0) { a.show(id); setBar(a, id, FS_RES[k][1], FS_TEST); } else { a.hide(id); }
    });
  };
  S.push({
    level: 'mid', id: 'few-shot-examples', title: 'Few-Shot Examples', pillar: 'Examples', file: 'few-shot-examples.md',
    tag: 'Show a few <b>solved examples</b> and the model copies their labels, format and style.',
    code: fsN.code,
    html: svg(
      wire('pe2-fs-w1', 'M 362 170 L 390 170', {}) +
      wire('pe2-fs-w2', 'M 470 170 L 492 110', {})) +
      I('pe2-fs-prompt', 20, 40, '<div class="hd">prompt · Hoshi Mart support</div>' +
        '<div class="pe2-ins">Label the ticket: <b>billing</b>, <b>delivery</b> or <b>account</b>.</div>' +
        fsEx(0) + fsEx(1) + fsEx(2) +
        '<div class="pe2-ex pe2-new"><span class="pe2-in">“Box still not here after 5 days”</span><span class="pe2-arr">→</span><span class="pe2-lab gray">?</span></div>',
        { w: 340, cls: 'card blue hidden' }) +
      I('pe2-fs-model', 392, 146, '<b>model</b>', { w: 76, cls: 'pe2-model hidden' }) +
      I('pe2-fs-out', 494, 40, '<div class="hd">model output</div><div class="pe2-ans" id="pe2-fs-ans"></div><div class="pe2-note" id="pe2-fs-anote"></div>',
        { w: 286, cls: 'card gray hidden' }) +
      I('pe2-fs-res', 494, 168, '<div class="hd">20 test tickets · correct</div>' +
        bar('pe2-fs-r-zero', 'no examples', 'red') + bar('pe2-fs-r-varied', 'varied examples', 'green') + bar('pe2-fs-r-biased', 'billing-only examples', 'amber') +
        '<div class="pe2-note" id="pe2-fs-rnote"></div>',
        { w: 286, cls: 'card gray hidden' }) +
      I('pe2-fs-copy', 494, 312, '<div class="hd">what the model copies</div>' +
        '<span class="chip purple">label set</span> <span class="chip purple">format</span> <span class="chip purple">length</span> <span class="chip purple">tone</span>',
        { w: 286, cls: 'card purple hidden' }) +
      I('pe2-fs-tips', 20, 318, '<div class="hd">pick good examples</div>' +
        '<span class="chip green">varied</span> <span class="chip green">representative</span> <span class="chip green">one edge case</span> <span class="chip green">same format</span>',
        { w: 340, cls: 'card green hidden' }) +
      moral('pe2-fs-moral', 'Show a few varied, real examples; the model follows them'),
    steps: [
      { line: fsAt('t', 'i1', 'i2'), say: 'Hoshi Mart wants the model to sort support tickets into <b>three labels</b>. First, the prompt gives only the instruction.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model'); fsSetEx(a, FS_VARIED, 0); a.rm('pe2-fs-w1 pe2-fs-w2', 'drawn');
      }, wait: 3200 },
      { line: fsAt('z', 'z1', 'z2'), say: 'With <b>no examples</b> (zero-shot), the answer is sensible but off-list: “Shipping delay”. Only <b>9 of 20</b> answers used the three labels.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 0); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'Shipping delay (late order)', 'red', 'not one of our three labels');
        fsRes(a, ['zero']); a.text('pe2-fs-rnote', '');
      }, wait: 3600 },
      { line: fsAt('f', 'f1'), say: 'Now add a solved <b>example</b>: an input and the exact output we want. The model sees the pattern, not just the rule.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 1); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'Shipping delay (late order)', 'red', 'not one of our three labels');
        fsRes(a, ['zero']); a.text('pe2-fs-rnote', ''); a.flash('pe2-fs-e0');
      }, wait: 3200 },
      { line: fsAt('f', 'f1'), say: 'Two more examples, <b>one per label</b>, all in the same format. Now the answer is a single word from our list: <b>delivery</b>.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'one of our labels, same short format');
        fsRes(a, ['zero']); a.text('pe2-fs-rnote', ''); a.flash('pe2-fs-e1'); a.later(300, function () { a.flash('pe2-fs-e2'); });
      }, wait: 3400 },
      { line: fsAt('f2'), say: 'On the same 20 test tickets, the few-shot prompt gets <b>18 of 20</b> right (90%), up from 9.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'one of our labels, same short format');
        fsRes(a, ['zero', 'varied']); a.text('pe2-fs-rnote', ''); a.flash('pe2-fs-r-varied');
      }, wait: 3400 },
      { line: fsAt('c', 'c1'), say: 'The model copies <b>everything</b> in the examples: the label set, the format, the length and even the tone. So write examples exactly like the output you want.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-copy'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'one of our labels, same short format');
        fsRes(a, ['zero', 'varied']); a.text('pe2-fs-rnote', '');
      }, wait: 3600 },
      { line: fsAt('b', 'b1', 'b2'), say: 'Careful: if all three examples are <b>billing</b>, the model leans that way. 13 of 20 tickets got “billing”, and only 12 were correct.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-copy'); fsSetEx(a, FS_BILLING, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'billing', 'red', 'biased by the examples');
        fsRes(a, ['zero', 'varied', 'biased']); a.text('pe2-fs-rnote', '13 of 20 labelled “billing”');
        a.flash('pe2-fs-r-biased');
      }, wait: 3800 },
      { line: fsAt('p', 'p1', 'p2', 'p3', 'p4'), say: 'Good examples are <b>varied</b> (every label), <b>representative</b> (real, typical inputs), include one <b>edge case</b>, and share one format.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-copy pe2-fs-tips'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'one of our labels, same short format');
        fsRes(a, ['zero', 'varied', 'biased']); a.text('pe2-fs-rnote', '');
      }, wait: 3600 },
      { line: fsAt('i1', 'i2'), say: 'Examples are often the fastest way to fix format and label drift: <b>show, don’t only tell</b>.', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-tips pe2-fs-moral'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'one of our labels, same short format');
        fsRes(a, ['zero', 'varied', 'biased']); a.text('pe2-fs-rnote', '');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Structured Prompts ======================= */
  var spN = notes([
    ['t', '# Structured Prompts'],
    ['i1', 'Split the prompt into labelled sections'],
    ['i2', 'so the model knows what is an instruction and what is data'],
    ['', ''],
    ['m', '# One big block'],
    ['m1', '- “List the risks.” Is that Aiko’s line or yours?'],
    ['m2', '- The model guesses wrong and runs long'],
    ['', ''],
    ['s', '# XML-style tags'],
    ['s1', '<instructions> what to do </instructions>'],
    ['s2', '<document> the data to work on </document>'],
    ['s3', '<examples> what good output looks like </examples>'],
    ['', ''],
    ['r', '# Refer to tags by name'],
    ['r1', '- “Summarize the email in <document>”'],
    ['', ''],
    ['o', '# Order for long inputs'],
    ['o1', '- Long material first'],
    ['o2', '- The task and question last'],
    ['', ''],
    ['x', '# Result on 30 test emails'],
    ['x1', '- One block: rules followed in 17'],
    ['x2', '- Tagged sections: rules followed in 28']
  ], 'structured-prompts');
  var spAt = spN.at;
  var SP_LIMIT = 50, SP_WORDS = { messy: 63, tagged: 42 }, SP_TEST = 30, SP_RES = { messy: 17, tagged: 28 };
  if (!(SP_WORDS.messy > SP_LIMIT && SP_WORDS.tagged <= SP_LIMIT) || SP_RES.messy !== 17 || SP_RES.tagged !== 28 || SP_RES.tagged > SP_TEST) throw new Error('structured-prompts: data');
  /* block positions: order A = instructions first; order B = document first, instructions last */
  var SP_H = { ins: 92, doc: 112, ex: 70 }, SP_GAP = 8, SP_TOP = 40;
  var spPos = function (order) {
    var y = SP_TOP, out = {};
    order.forEach(function (k) { out[k] = y; y += SP_H[k] + SP_GAP; });
    return out;
  };
  var SP_A = spPos(['ins', 'doc', 'ex']), SP_B = spPos(['doc', 'ex', 'ins']);
  if (SP_A.ex + SP_H.ex > 330 || SP_B.ins + SP_H.ins > 330) throw new Error('structured-prompts: layout');
  var spPlace = function (a, P) { ['ins', 'doc', 'ex'].forEach(function (k) { a.move('pe2-sp-' + k, 20, P[k]); }); };
  var spAll = ['pe2-sp-messy', 'pe2-sp-ins', 'pe2-sp-doc', 'pe2-sp-ex', 'pe2-sp-out', 'pe2-sp-res', 'pe2-sp-moral'];
  var spPaint = painter(spAll);
  var spOut = function (a, good) {
    tone(a, 'pe2-sp-out', good ? 'green' : 'red');
    a.text('pe2-sp-otext', good
      ? '• Nami launch moves from 7 Oct to 14 Oct (payment test failed).<br>• Budget unchanged.<br><b>Risks:</b> campaign dates, customer promises.'
      : 'Aiko writes that the Nami launch moves from 7 Oct to 14 Oct because a payment test failed, the budget stays the same, and she asks the team to list the risks…');
    a.text('pe2-sp-ochk', good
      ? check(true, SP_WORDS.tagged + ' words') + check(true, 'bullets') + check(true, 'risks listed')
      : check(false, SP_WORDS.messy + ' words') + check(false, 'no bullets') + check(false, 'no risks'));
  };
  var spRefs = function (a, on) { tone(a, 'pe2-sp-ref1 pe2-sp-ref2', on ? 'amber' : ''); };
  S.push({
    level: 'mid', id: 'structured-prompts', title: 'Structured Prompts', pillar: 'Structure', file: 'structured-prompts.md',
    tag: 'Use <b>sections and XML-style tags</b> so instructions, data and examples never blur together.',
    code: spN.code,
    html:
      I('pe2-sp-messy', 20, 40, '<div class="hd">prompt · one block</div><div class="pe2-para">Summarize this for the sales team in under 50 words, as bullets. ' +
        'Hi all, the Nami app launch moves from 7 Oct to 14 Oct because a payment test failed. The budget stays the same. Thanks, Aiko. ' +
        '<span class="pe2-amb" id="pe2-sp-amb">List the risks.</span></div>', { w: 400, cls: 'card gray hidden' }) +
      I('pe2-sp-ins', 20, SP_A.ins, '<div class="pe2-tag">' + esc('<instructions>') + '</div><div class="pe2-blk">Summarize the email in <span class="pe2-ref" id="pe2-sp-ref1">' + esc('<document>') + '</span> for the sales team. ' +
        'Under 50 words, as bullets. Then list the risks.</div>', { w: 400, h: SP_H.ins, cls: 'card blue pe2-sec hidden' }) +
      I('pe2-sp-doc', 20, SP_A.doc, '<div class="pe2-tag"><span class="pe2-ref" id="pe2-sp-ref2">' + esc('<document>') + '</span></div><div class="pe2-blk">Hi all, the Nami app launch moves from 7 Oct to 14 Oct because a payment test failed. ' +
        'The budget stays the same. Thanks, Aiko</div>', { w: 400, h: SP_H.doc, cls: 'card gray pe2-sec hidden' }) +
      I('pe2-sp-ex', 20, SP_A.ex, '<div class="pe2-tag">' + esc('<examples>') + '</div><div class="pe2-blk">• Beta opens 3 Mar (was 24 Feb). <b>Risks:</b> press dates.</div>',
        { w: 400, h: SP_H.ex, cls: 'card purple pe2-sec hidden' }) +
      I('pe2-sp-out', 444, 40, '<div class="hd">model output</div><div class="pe2-otext" id="pe2-sp-otext"></div><div class="pe2-chk" id="pe2-sp-ochk"></div>',
        { w: 336, cls: 'card gray hidden' }) +
      I('pe2-sp-res', 444, 244, '<div class="hd">30 test emails · rules followed</div>' +
        bar('pe2-sp-r-messy', 'one block', 'red') + bar('pe2-sp-r-tagged', 'tagged sections', 'green'),
        { w: 336, cls: 'card gray hidden' }) +
      moral('pe2-sp-moral', 'Tag your sections: instructions, data and examples apart'),
    steps: [
      { line: spAt('t', 'm'), say: 'Many prompts are <b>one big block</b>: the instruction, a pasted email and more rules, all run together.', run: function (a) {
        spPaint(a, 'pe2-sp-messy'); a.rm('pe2-sp-amb', 'pe2-on'); spPlace(a, SP_A); spRefs(a, false);
      }, wait: 3200 },
      { line: spAt('m1', 'm2'), say: '“List the risks.” Did Aiko write that, or is it <b>your</b> instruction? The model guesses it is part of the email, so it skips the risks and runs long.', run: function (a) {
        spPaint(a, 'pe2-sp-messy pe2-sp-out'); a.add('pe2-sp-amb', 'pe2-on'); spPlace(a, SP_A); spRefs(a, false); spOut(a, false);
      }, wait: 4000 },
      { line: spAt('s', 's1'), say: 'Split it up. Your rules go inside <b>&lt;instructions&gt;</b> tags. Now every line has a clear owner.', run: function (a) {
        spPaint(a, 'pe2-sp-ins'); spPlace(a, SP_A); spRefs(a, false); a.flash('pe2-sp-ins');
      }, wait: 3200 },
      { line: spAt('s2'), say: 'The pasted email goes inside <b>&lt;document&gt;</b>: it is data to work on, not orders to follow.', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc'); spPlace(a, SP_A); spRefs(a, false); a.flash('pe2-sp-doc');
      }, wait: 3200 },
      { line: spAt('s3'), say: 'A short <b>&lt;examples&gt;</b> section shows what a good summary looks like, kept apart from the real data.', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex'); spPlace(a, SP_A); spRefs(a, false); a.flash('pe2-sp-ex');
      }, wait: 3200 },
      { line: spAt('r', 'r1'), say: 'Refer to sections <b>by tag name</b>: “the email in &lt;document&gt;”. The model then knows exactly which text you mean.', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex'); spPlace(a, SP_A); spRefs(a, true);
        a.flash('pe2-sp-ref1'); a.later(400, function () { a.flash('pe2-sp-ref2'); });
      }, wait: 3400 },
      { line: spAt('o', 'o1', 'o2'), say: 'With long inputs, put the <b>long material first</b> and the task last. The question then sits right next to where the answer starts.', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex'); spPlace(a, SP_B); spRefs(a, true);
      }, wait: 3600 },
      { line: spAt('x', 'x1', 'x2'), say: 'Now the output follows every rule: bullets, 42 words, risks listed. On 30 test emails, rules were followed in <b>28</b>, up from 17.', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex pe2-sp-out pe2-sp-res'); spPlace(a, SP_B); spRefs(a, true); spOut(a, true);
        a.show('pe2-sp-r-messy pe2-sp-r-tagged'); setBar(a, 'pe2-sp-r-messy', SP_RES.messy, SP_TEST); setBar(a, 'pe2-sp-r-tagged', SP_RES.tagged, SP_TEST);
      }, wait: 4000 },
      { line: spAt('i1', 'i2'), say: 'Tags have no magic meaning. They simply make the <b>boundaries</b> clear, for the model and for the next person who edits the prompt.', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex pe2-sp-out pe2-sp-res pe2-sp-moral'); spPlace(a, SP_B); spRefs(a, true); spOut(a, true);
        a.show('pe2-sp-r-messy pe2-sp-r-tagged'); setBar(a, 'pe2-sp-r-messy', SP_RES.messy, SP_TEST); setBar(a, 'pe2-sp-r-tagged', SP_RES.tagged, SP_TEST);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Step-by-Step Reasoning ======================= */
  var srN = notes([
    ['t', '# Step-by-Step Reasoning'],
    ['i1', 'Multi-step problems go wrong when the model answers at once'],
    ['', ''],
    ['q', '# Kumo Café order'],
    ['q1', '- 3 × house blend at ¥1,800, 2 × single origin at ¥2,400'],
    ['q2', '- Members get 10% off; shipping ¥600, free from ¥8,000'],
    ['q3', '- Quick answer: ¥9,780 (wrong: it added shipping)'],
    ['', ''],
    ['s', '# Ask it to work step by step'],
    ['s1', '- Line totals, subtotal, discount, then shipping'],
    ['s2', '- ¥9,180 is over ¥8,000, so shipping is free'],
    ['', ''],
    ['g', '# Or give it the steps yourself'],
    ['g1', '- Your business rules, in your order'],
    ['', ''],
    ['a', '# Keep the answer separate'],
    ['a1', '- Reasoning in <thinking>, result in <answer>'],
    ['a2', '- Your code reads only <answer>'],
    ['', ''],
    ['c', '# It has a cost'],
    ['c1', '- 50 test orders: 31 → 47 correct'],
    ['c2', '- But about 12 times the output tokens'],
    ['c3', '- Skip it for simple lookups']
  ], 'step-by-step-reasoning');
  var srAt = srN.at;
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var SR = { houseQ: 3, houseP: 1800, singleQ: 2, singleP: 2400, discPct: 10, ship: 600, freeFrom: 8000 };
  var srHouse = SR.houseQ * SR.houseP, srSingle = SR.singleQ * SR.singleP, srSub = srHouse + srSingle;
  var srDisc = srSub * SR.discPct / 100, srAfter = srSub - srDisc;
  var srShip = srAfter >= SR.freeFrom ? 0 : SR.ship, srTotal = srAfter + srShip, srQuick = srAfter + SR.ship;
  var SR_TEST = 50, SR_RES = { direct: 31, steps: 47 }, SR_TOK = { direct: 15, steps: 180 };
  if (srHouse !== 5400 || srSingle !== 4800 || srSub !== 10200 || srDisc !== 1020 || srAfter !== 9180 || srShip !== 0 ||
      srTotal !== 9180 || srQuick !== 9780 || SR_TOK.steps / SR_TOK.direct !== 12 || SR_RES.steps > SR_TEST) throw new Error('step-by-step-reasoning: data');
  var SR_ROWS = [
    '1. House blend: ' + SR.houseQ + ' × ' + yen(SR.houseP) + ' = ' + yen(srHouse),
    '2. Single origin: ' + SR.singleQ + ' × ' + yen(SR.singleP) + ' = ' + yen(srSingle),
    '3. Subtotal: ' + yen(srSub),
    '4. Member ' + SR.discPct + '% off: −' + yen(srDisc) + ' → ' + yen(srAfter),
    '5. ' + yen(srAfter) + ' ≥ ' + yen(SR.freeFrom), ' so shipping is free'
  ];
  var srAll = ['pe2-sr-q', 'pe2-sr-quick', 'pe2-sr-think', 'pe2-sr-ans', 'pe2-sr-proc', 'pe2-sr-cost', 'pe2-sr-moral'];
  var srPaint = painter(srAll);
  var srRows = function (a, n) {
    for (var k = 0; k < 5; k++) { if (k < n) a.show('pe2-sr-r' + k); else a.hide('pe2-sr-r' + k); }
    tone(a, 'pe2-sr-r4', n >= 5 ? 'green' : '');
  };
  var srApp = function (a, on) { if (on) { a.show('pe2-sr-app'); a.add('pe2-sr-think', 'pe2-dim'); } else { a.hide('pe2-sr-app'); a.rm('pe2-sr-think', 'pe2-dim'); } };
  S.push({
    level: 'mid', id: 'step-by-step-reasoning', title: 'Step-by-Step Reasoning', pillar: 'Reasoning', file: 'step-by-step-reasoning.md',
    tag: 'On multi-step problems, have the model <b>work through the steps</b> before it answers.',
    code: srN.code,
    html:
      I('pe2-sr-q', 20, 40, '<div class="hd">question · Kumo Café</div>' +
        '<div class="field"><i>house blend</i><b>' + SR.houseQ + ' × ' + yen(SR.houseP) + '</b></div>' +
        '<div class="field"><i>single origin</i><b>' + SR.singleQ + ' × ' + yen(SR.singleP) + '</b></div>' +
        '<div class="field"><i>member discount</i><b>' + SR.discPct + '%</b></div>' +
        '<div class="field"><i>shipping</i><b>' + yen(SR.ship) + '</b></div>' +
        '<div class="field"><i>free shipping from</i><b>' + yen(SR.freeFrom) + '</b></div>' +
        '<div class="pe2-ask">What does Mei (a member) pay?</div>', { w: 330, cls: 'card blue hidden' }) +
      I('pe2-sr-proc', 20, 248, '<div class="hd">steps you give it</div>' +
        '<div class="pe2-step">1. Line totals, then subtotal</div><div class="pe2-step">2. Apply the member discount</div>' +
        '<div class="pe2-step">3. Check free shipping on the discounted total</div><div class="pe2-step">4. Put the result in &lt;answer&gt;</div>',
        { w: 330, cls: 'card purple hidden' }) +
      I('pe2-sr-cost', 20, 248, '<div class="hd">50 test orders</div>' +
        bar('pe2-sr-c-direct', 'answer at once', 'red') + bar('pe2-sr-c-steps', 'step by step', 'green') +
        '<div class="pe2-note">output tokens per answer: ~' + SR_TOK.direct + ' → ~' + SR_TOK.steps + '</div>',
        { w: 330, cls: 'card amber hidden' }) +
      I('pe2-sr-quick', 380, 40, '<div class="hd">quick answer</div><div class="pe2-big red">' + yen(srQuick) + '</div><div class="pe2-note">added shipping it did not owe</div>',
        { w: 400, cls: 'card red hidden' }) +
      I('pe2-sr-think', 380, 148, '<div class="pe2-tag">' + esc('<thinking>') + '</div>' +
        SR_ROWS.slice(0, 4).map(function (r, k) { return '<div class="pe2-row hidden" id="pe2-sr-r' + k + '">' + r + '</div>'; }).join('') +
        '<div class="pe2-row hidden" id="pe2-sr-r4">' + SR_ROWS[4] + ',' + SR_ROWS[5] + '</div>',
        { w: 400, cls: 'card gray pe2-sec hidden' }) +
      I('pe2-sr-ans', 380, 314, '<div class="pe2-tag">' + esc('<answer>') + '</div><div class="pe2-big green">' + yen(srTotal) + '</div>' +
        '<span class="pe2-app hidden" id="pe2-sr-app">app reads only this</span>',
        { w: 400, cls: 'card green pe2-sec hidden' }) +
      moral('pe2-sr-moral', 'Let it show its working on multi-step problems'),
    steps: [
      { line: srAt('q', 'q1', 'q2'), say: 'Kumo Café asks the model to price an order. There are <b>four rules</b> to apply, and the order of them matters.', run: function (a) {
        srPaint(a, 'pe2-sr-q'); srRows(a, 0); srApp(a, false);
      }, wait: 3200 },
      { line: srAt('i1', 'q3'), say: 'Asked to answer at once, the model says <b>' + yen(srQuick) + '</b>. It skipped a rule and charged shipping that was free.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick'); srRows(a, 0); srApp(a, false);
      }, wait: 3400 },
      { line: srAt('s', 's1'), say: 'Now ask it to <b>work step by step</b> first. It writes each line total before going on.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick pe2-sr-think'); srRows(a, 2); srApp(a, false);
      }, wait: 3200 },
      { line: srAt('s1'), say: 'Subtotal ' + yen(srSub) + ', then the member discount: <b>' + yen(srAfter) + '</b>. Each step is small and easy to get right.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick pe2-sr-think'); srRows(a, 4); srApp(a, false);
      }, wait: 3200 },
      { line: srAt('s2'), say: 'The step the quick answer skipped: ¥9,180 is over ¥8,000, so shipping is free. Total: <b>¥9,180</b>.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick pe2-sr-think pe2-sr-ans'); srRows(a, 5); srApp(a, false); a.flash('pe2-sr-r4');
      }, wait: 3600 },
      { line: srAt('g', 'g1'), say: 'Better still, <b>give it the steps</b>. Your business rules, in your order, so it does not have to guess them.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-proc'); srRows(a, 5); srApp(a, false);
      }, wait: 3400 },
      { line: srAt('a', 'a1', 'a2'), say: 'Keep the reasoning in <b>&lt;thinking&gt;</b> and the result in <b>&lt;answer&gt;</b>. Your app reads only the answer; the working is for checking.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-proc'); srRows(a, 5); srApp(a, true);
      }, wait: 3600 },
      { line: srAt('c', 'c1', 'c2', 'c3'), say: 'On 50 test orders, accuracy rose from 31 to <b>47</b>, but each answer used about 12 times the tokens. Skip it for <b>simple lookups</b>.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-cost'); srRows(a, 5); srApp(a, true);
        a.show('pe2-sr-c-direct pe2-sr-c-steps'); setBar(a, 'pe2-sr-c-direct', SR_RES.direct, SR_TEST); setBar(a, 'pe2-sr-c-steps', SR_RES.steps, SR_TEST);
      }, wait: 4000 },
      { line: srAt('t'), say: 'Thinking out loud trades <b>time and tokens for accuracy</b>. Use it where the steps really matter.', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-cost pe2-sr-moral'); srRows(a, 5); srApp(a, true);
        a.show('pe2-sr-c-direct pe2-sr-c-steps'); setBar(a, 'pe2-sr-c-direct', SR_RES.direct, SR_TEST); setBar(a, 'pe2-sr-c-steps', SR_RES.steps, SR_TEST);
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Asking for JSON ======================= */
  var jsN = notes([
    ['t', '# Asking for JSON'],
    ['i1', 'Code reads the answer, so the format must be exact'],
    ['', ''],
    ['v', '# “Return JSON” is not enough'],
    ['v1', '- Chatty text and a code fence: the parser fails'],
    ['', ''],
    ['k', '# Give the exact keys and types'],
    ['k1', '- name: string, order_id: string or null'],
    ['k2', '- Fixed values: urgency is "low", "medium" or "high"'],
    ['k3', '- Unknown? Use null. Never make it up.'],
    ['', ''],
    ['e', '# Show one example object'],
    ['e1', '- “Return only the JSON object, no other text.”'],
    ['', ''],
    ['c', '# Check it in code'],
    ['c1', '- Parse → validate keys, types, values'],
    ['c2', '- On failure, retry once with the error message'],
    ['c3', '- Many APIs also offer a structured-output mode'],
    ['', ''],
    ['r', '# 200 test emails · valid JSON'],
    ['r1', '- “Return JSON”: 112'],
    ['r2', '- Schema + values + null + example: 191'],
    ['r3', '- Plus validate and retry: 199 (1 to a person)']
  ], 'asking-for-json');
  var jsAt = jsN.at;
  var JS_TEST = 200, JS_RES = { vague: 112, schema: 191, retry: 199 }, JS_HUMAN = JS_TEST - JS_RES.retry;
  if (JS_HUMAN !== 1 || !(JS_RES.vague < JS_RES.schema && JS_RES.schema < JS_RES.retry && JS_RES.retry <= JS_TEST)) throw new Error('asking-for-json: data');
  var JS_REPLY = {
    vague: 'Sure! Here is the JSON:\n```json\n{"Name": "Ren Ito", "orderId": "A-1234", "urgent": "yes!"}\n```',
    keys: '{"name": "Ren Ito", "product": "Sora 2",\n "order_id": "A-1234", "urgency": "urgent"}',
    enums: '{"name": "Ren Ito", "product": "Sora 2",\n "order_id": "A-1234", "urgency": "high"}',
    good: '{"name": "Ren Ito", "product": "Sora 2",\n "order_id": null, "urgency": "high"}'
  };
  /* the reply must parse (except the chatty one), and the final one must pass our schema */
  var jsValid = function (o) {
    return o && typeof o.name === 'string' && ['Sora 2', 'Sora Mini', 'Kaze Hub'].indexOf(o.product) >= 0 &&
      (o.order_id === null || typeof o.order_id === 'string') && ['low', 'medium', 'high'].indexOf(o.urgency) >= 0;
  };
  var jsParse = function (s) { try { return JSON.parse(s); } catch (e) { return undefined; } };
  if (jsParse(JS_REPLY.vague) !== undefined || jsValid(jsParse(JS_REPLY.keys)) || !jsValid(jsParse(JS_REPLY.enums)) ||
      !jsValid(jsParse(JS_REPLY.good)) || jsParse(JS_REPLY.good).order_id !== null) throw new Error('asking-for-json: replies');
  var jsAll = ['pe2-js-mail', 'pe2-js-spec', 'pe2-js-reply', 'pe2-js-pipe', 'pe2-js-res', 'pe2-js-moral'];
  var jsPaint = painter(jsAll);
  var JS_SPEC = ['pe2-js-s0', 'pe2-js-s1', 'pe2-js-s2', 'pe2-js-s3', 'pe2-js-s4'];
  var jsSpec = function (a, n) { JS_SPEC.forEach(function (id, k) { if (k < n) a.show(id); else a.hide(id); }); };
  var jsReply = function (a, key, t, note) {
    a.text('pe2-js-rtext', esc(JS_REPLY[key])); tone(a, 'pe2-js-reply', t); a.text('pe2-js-rnote', note);
  };
  /* pipeline stage tones: [parse, validate, app] */
  var jsPipe = function (a, st, retry) {
    ['parse', 'valid', 'app'].forEach(function (k, i) { tone(a, 'pe2-js-p-' + k, st[i]); });
    if (retry) { a.draw('pe2-js-wr'); a.show('pe2-js-rtag'); } else { a.rm('pe2-js-wr', 'drawn'); a.hide('pe2-js-rtag'); }
  };
  S.push({
    level: 'mid', id: 'asking-for-json', title: 'Asking for JSON', pillar: 'Output', file: 'asking-for-json.md',
    tag: 'When code reads the answer, give the <b>exact schema</b>, an example, and check the result.',
    code: jsN.code,
    html: svg(
      wire('pe2-js-w0', 'M 432 236 L 453 236', {}) + wire('pe2-js-w1', 'M 548 236 L 569 236', {}) + wire('pe2-js-w2', 'M 664 236 L 685 236', {}) +
      wire('pe2-js-wr', 'M 618 216 C 618 168 386 168 386 213', { cls: 'pe2-wr' })) +
      I('pe2-js-mail', 20, 40, '<div class="hd">email · from Ren Ito</div><div class="pe2-para">My Sora 2 speaker crackles at high volume. ' +
        'I need it fixed before Monday’s client demo!</div>', { w: 300, cls: 'card gray hidden' }) +
      I('pe2-js-spec', 20, 132, '<div class="hd">prompt · what to return</div>' +
        '<div class="pe2-srow" id="pe2-js-s0">name: string · product: "Sora 2" | "Sora Mini" | "Kaze Hub"</div>' +
        '<div class="pe2-srow" id="pe2-js-s1">urgency: "low" | "medium" | "high"</div>' +
        '<div class="pe2-srow" id="pe2-js-s2">order_id: string or null. Unknown? Use null.</div>' +
        '<div class="pe2-srow" id="pe2-js-s3">Example: {"name": "Aya Mori", "product": "Kaze Hub", "order_id": "B-2207", "urgency": "low"}</div>' +
        '<div class="pe2-srow pe2-strong" id="pe2-js-s4">Return only the JSON object, no other text.</div>',
        { w: 300, cls: 'card blue hidden' }) +
      I('pe2-js-reply', 340, 40, '<div class="hd">model reply</div><pre class="pe2-json" id="pe2-js-rtext"></pre><div class="pe2-note" id="pe2-js-rnote"></div>',
        { w: 440, h: 130, cls: 'card gray hidden' }) +
      I('pe2-js-pipe', 340, 216, '<span class="pe2-pbox blue">model</span><span class="pe2-pbox gray" id="pe2-js-p-parse">parse</span>' +
        '<span class="pe2-pbox gray" id="pe2-js-p-valid">validate</span><span class="pe2-pbox gray" id="pe2-js-p-app">app</span>' +
        '<span class="pe2-rtag hidden" id="pe2-js-rtag">retry with the error</span>', { w: 440, cls: 'pe2-pipe hidden' }) +
      I('pe2-js-res', 340, 278, '<div class="hd">200 test emails · valid JSON</div>' +
        bar('pe2-js-r-vague', '“Return JSON”', 'red') + bar('pe2-js-r-schema', 'full spec', 'amber') + bar('pe2-js-r-retry', '+ validate, retry', 'green'),
        { w: 440, cls: 'card gray hidden' }) +
      moral('pe2-js-moral', 'Specify the exact shape, then trust code to check it'),
    steps: [
      { line: jsAt('t', 'i1'), say: 'A help desk app needs <b>four fields</b> from each customer email. Code reads them, so the format must be exact.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-pipe'); jsSpec(a, 0); jsPipe(a, ['gray', 'gray', 'gray'], false);
      }, wait: 3200 },
      { line: jsAt('v', 'v1'), say: 'Just “return JSON” gets a friendly reply with a <b>code fence and chat</b> around it. The parser fails on the first word.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-reply pe2-js-pipe'); jsSpec(a, 0); jsPipe(a, ['red', 'gray', 'gray'], false);
        jsReply(a, 'vague', 'red', 'parse error: unexpected text “Sure!”');
      }, wait: 3600 },
      { line: jsAt('k', 'k1'), say: 'Give the <b>exact keys and types</b>. The keys are right now, but “urgent” is not a value our app knows, and the order id is invented.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 1); jsPipe(a, ['green', 'red', 'gray'], false);
        jsReply(a, 'keys', 'red', 'invalid: urgency “urgent” · order id not in the email');
      }, wait: 3800 },
      { line: jsAt('k2'), say: 'List the <b>allowed values</b> (an enum): urgency is “low”, “medium” or “high”. Now it picks “high”.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 2); jsPipe(a, ['green', 'amber', 'gray'], false);
        jsReply(a, 'enums', 'amber', 'valid shape, but “A-1234” was made up');
      }, wait: 3400 },
      { line: jsAt('k3'), say: 'Ren gave no order number. Say “<b>unknown? use null</b>”, so the model leaves it empty instead of inventing one.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 3); jsPipe(a, ['green', 'green', 'gray'], false);
        jsReply(a, 'good', 'green', 'valid · order_id is null, not a guess');
      }, wait: 3400 },
      { line: jsAt('e', 'e1'), say: 'Add one <b>example object</b> and “return only the JSON”. The example fixes spacing, key order and style in one go.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], false);
        jsReply(a, 'good', 'green', 'valid · order_id is null, not a guess');
      }, wait: 3400 },
      { line: jsAt('c', 'c1', 'c2'), say: 'Never trust it blindly: <b>parse and validate in code</b>. If a check fails, send the error back and retry once.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], true);
        jsReply(a, 'good', 'green', 'valid · order_id is null, not a guess');
      }, wait: 3600 },
      { line: jsAt('c3', 'r', 'r1', 'r2', 'r3'), say: 'On 200 test emails: 112 valid, then 191 with a full spec, then <b>199</b> with checks and a retry. Many APIs also offer a <b>structured-output mode</b>.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe pe2-js-res'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], true);
        jsReply(a, 'good', 'green', 'valid · order_id is null, not a guess');
        a.show('pe2-js-r-vague pe2-js-r-schema pe2-js-r-retry');
        setBar(a, 'pe2-js-r-vague', JS_RES.vague, JS_TEST); setBar(a, 'pe2-js-r-schema', JS_RES.schema, JS_TEST); setBar(a, 'pe2-js-r-retry', JS_RES.retry, JS_TEST);
      }, wait: 4200 },
      { line: jsAt('i1'), say: 'Even a strict mode only guarantees the shape. Your code still checks the <b>business rules</b>, and sends the odd one to a person.', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe pe2-js-res pe2-js-moral'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], true);
        jsReply(a, 'good', 'green', 'valid · order_id is null, not a guess');
        a.show('pe2-js-r-vague pe2-js-r-schema pe2-js-r-retry');
        setBar(a, 'pe2-js-r-vague', JS_RES.vague, JS_TEST); setBar(a, 'pe2-js-r-schema', JS_RES.schema, JS_TEST); setBar(a, 'pe2-js-r-retry', JS_RES.retry, JS_TEST);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'few-shot-examples': {
      facts: [['Zero-shot', 'An instruction with no examples'], ['Few-shot', 'An instruction plus a few solved input → output examples'],
        ['Label set', 'The fixed list of answers you allow'], ['Example bias', 'The model leans towards labels or styles that dominate the examples']],
      pitfalls: ['Using examples that all share one label, length or tone.', 'Examples in a different format from the output you want.',
        'Copying real customer data into examples without removing personal details.', 'Adding many near-identical examples instead of a few varied ones.'],
      uses: ['Ticket and email routing with a fixed label set.', 'Matching a house writing style for product descriptions.', 'Turning messy notes into a fixed one-line format.'],
      interview: [{ q: 'Your classifier keeps inventing labels. What do you try first?', a: 'List the allowed labels and add a few varied examples, one per label, in the exact output format. Then measure on a test set.' },
        { q: 'Why might few-shot examples make results worse?', a: 'If they are unbalanced or untypical, the model copies their bias, for example over-predicting the label that most examples use.' }]
    },
    'structured-prompts': {
      facts: [['Section', 'A labelled part of a prompt: instructions, document, examples'], ['XML-style tags', 'Names in angle brackets, like <document>…</document>, that mark where a part starts and ends'],
        ['Delimiter', 'Any clear marker between parts: tags, headings, triple quotes'], ['Long-context order', 'Long material first, the task and question at the end']],
      pitfalls: ['Pasting data and instructions into one paragraph.', 'Tag names that change between prompts, so code and people get confused.',
        'Forgetting to close a tag, so the rest of the prompt looks like data.', 'Treating tags as security: text inside <document> can still try to give orders.'],
      uses: ['Summaries of pasted emails, contracts and reports.', 'Prompt templates where code fills the <document> part.', 'Team prompt libraries that many people edit.'],
      interview: [{ q: 'Why wrap a pasted document in tags?', a: 'It marks the text as data, so the model does not mistake lines inside it for your instructions, and you can refer to it by name.' },
        { q: 'Where do you put the question when the document is very long?', a: 'Usually after the document, at the end, so the task is close to where the answer begins. Test both orders on your own data.' }]
    },
    'step-by-step-reasoning': {
      facts: [['Step-by-step prompting', 'Asking the model to work through steps before the final answer (often called chain of thought)'],
        ['Guided steps', 'You list the steps yourself, in the order your rules need'], ['Answer tags', 'Keep the final result in its own tag so code can read it'],
        ['Reasoning modes', 'Some models can reason internally before answering; it still costs tokens and time']],
      pitfalls: ['Using it for simple lookups, where it only adds cost and delay.', 'Letting code read the whole reply instead of the answer part.',
        'Assuming the written reasoning is always a faithful record of how the answer was reached.', 'Not giving your own business rules, so the model guesses the order.'],
      uses: ['Pricing, discounts and eligibility checks.', 'Multi-step data questions and planning.', 'Grading or reviewing work against several criteria.'],
      interview: [{ q: 'When would you not ask for step-by-step reasoning?', a: 'For simple lookups or short classifications, where accuracy is already high and the extra tokens only add cost and delay.' },
        { q: 'How do you use the reasoning without showing it to users?', a: 'Put it in a separate section, such as <thinking>, and have the code read only the <answer> section.' }]
    },
    'asking-for-json': {
      facts: [['Schema', 'The exact keys, types and allowed values of the object'], ['Enum', 'A fixed list of allowed values for a field'],
        ['null', 'The JSON value for “unknown”, better than a guess'], ['Structured-output mode', 'An API option that makes the model follow a given schema']],
      pitfalls: ['Asking for “JSON” without keys, types or values.', 'Parsing the reply without validating it.',
        'Letting the model fill unknown fields with plausible inventions.', 'Retrying forever instead of once, then sending the case to a person.'],
      uses: ['Extracting fields from emails, forms and invoices.', 'Tagging records in bulk for a database.', 'Feeding model output into other programs and APIs.'],
      interview: [{ q: 'The model sometimes wraps JSON in chat. How do you fix it?', a: 'Give the exact schema and an example, say “only the JSON object”, use a structured-output mode if your API has one, and validate with a retry in code.' },
        { q: 'Why ask for null instead of a best guess?', a: 'A guessed value looks real and flows into other systems unnoticed; null is honest and easy to route to a person.' }]
    }
  });
})();
