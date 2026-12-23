/* AI Evaluation & Red-Teaming track — Intermediate: LLM-as-a-judge, pairwise win rates, evals in CI.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (+ shared helpers in core.css). Every class and id is prefixed aev-a-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f2 = function (v) { return v.toFixed(2); };
  var pc = function (v) { return Math.round(v * 100) + '%'; };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="aev-a-nt"><span>' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="aev-a-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'aev-a-node ' + tn + ' hidden' });
  };

  var S = [];

  /* ======================= 1. LLM-as-a-judge ======================= */
  /* 12 human-labelled answers: h = human pass, s = judge score (rubric v1), w = answer length in words */
  var JD = [
    { h: 1, s: 5, w: 22 }, { h: 1, s: 4, w: 15 }, { h: 0, s: 2, w: 12 }, { h: 1, s: 5, w: 30 },
    { h: 0, s: 5, w: 95 }, { h: 1, s: 3, w: 10 }, { h: 0, s: 1, w: 8 }, { h: 1, s: 4, w: 25 },
    { h: 0, s: 4, w: 88 }, { h: 0, s: 2, w: 20 }, { h: 1, s: 5, w: 18 }, { h: 0, s: 2, w: 14 }
  ];
  var JD_FIX = { 4: 2, 8: 3 };                    /* rubric v2 scores that changed */
  var JD_S2 = JD.map(function (d, i) { return JD_FIX[i] !== undefined ? JD_FIX[i] : d.s; });
  var JD_PASS = 4;
  var jdStats = function (scores) {
    var n = JD.length, J = scores.map(function (s) { return s >= JD_PASS ? 1 : 0; }), H = JD.map(function (d) { return d.h; });
    var agree = sum(J.map(function (j, i) { return j === H[i] ? 1 : 0; }));
    var fp = range(n).filter(function (i) { return J[i] && !H[i]; }), fn = range(n).filter(function (i) { return !J[i] && H[i]; });
    var pj = sum(J) / n, ph = sum(H) / n, po = agree / n, pe = pj * ph + (1 - pj) * (1 - ph);
    return { J: J, agree: agree, fp: fp, fn: fn, kappa: (po - pe) / (1 - pe) };
  };
  var JS1 = jdStats(JD.map(function (d) { return d.s; })), JS2 = jdStats(JD_S2);
  var JD_LONG = range(JD.length).sort(function (i, j) { return JD[j].w - JD[i].w; }).slice(0, 2);
  var JD_PROBE = [3, 5];                          /* short answer vs same facts + filler */
  if (JS1.agree !== 9 || f2(JS1.kappa) !== '0.50' || JS1.fp.join() !== '4,8' || JS1.fn.join() !== '5' ||
    JS2.agree !== 11 || f2(JS2.kappa) !== '0.83' || JD_LONG.join() !== '4,8') throw new Error('llm-judge: data');
  var jdTiles = ids('aev-a-jd-t', JD.length);
  var JD_X = function (i) { return 20 + (i % 6) * 128; };
  var JD_Y = function (i) { return 160 + Math.floor(i / 6) * 84; };
  var jdTile = function (i) {
    var id = 'aev-a-jd-t' + i;
    return I(id, JD_X(i), JD_Y(i),
      '<div class="aev-a-tt"><b>#' + i + '</b><span id="' + id + 'w">' + JD[i].w + ' words</span></div>' +
      '<div class="aev-a-lenb"><i style="width:' + Math.round(JD[i].w / 95 * 100) + '%"></i></div>' +
      '<div class="aev-a-tp"><b class="aev-a-m gray" id="' + id + 'j">judge ·</b><b class="aev-a-m gray" id="' + id + 'h">human ·</b></div>',
      { w: 118, h: 76, cls: 'aev-a-tile gray hidden' });
  };
  var jdScores = function (a, scores) {
    scores.forEach(function (s, i) { a.text('aev-a-jd-t' + i + 'j', 'judge ' + s); tone(a, 'aev-a-jd-t' + i + 'j', s >= JD_PASS ? 'green' : 'red'); });
  };
  var jdHuman = function (a) {
    JD.forEach(function (d, i) { a.text('aev-a-jd-t' + i + 'h', 'human ' + (d.h ? '✓' : '✗')); tone(a, 'aev-a-jd-t' + i + 'h', d.h ? 'green' : 'red'); });
  };
  var jdAgree = function (a, st) {                /* tile tone: green = judge agrees with human, red = not */
    st.J.forEach(function (j, i) { tone(a, 'aev-a-jd-t' + i, j === JD[i].h ? 'green' : 'red'); });
  };
  var jdConf = function (a, st, v2) {
    a.show('aev-a-jd-cf');
    a.text('aev-a-jd-cfh', v2 ? 'vs humans · v2' : 'vs human labels');
    a.set('aev-a-jd-c0', st.agree + ' / ' + JD.length);
    a.set('aev-a-jd-c1', f2(st.kappa));
    a.set('aev-a-jd-c2', st.fp.length + ' false pass · ' + st.fn.length + ' false fail');
  };

  S.push({
    level: 'mid', id: 'llm-judge', title: 'LLM-as-a-Judge and Its Biases', pillar: 'Judges', file: 'judge.py',
    tag: 'A second model can grade open-ended answers with a rubric — but it has biases of its own. <b>Calibrate it against human labels</b> and probe it before you trust its scores.',
    code: [
      'RUBRIC = """Score 1-5. 5 = correct,',
      'complete, cites the policy.',
      'Reply with only the number."""',
      '',
      'def judge(q, a):',
      '    p = f"{RUBRIC}\\nQ: {q}\\nA: {a}"',
      '    return int(llm(p, temperature=0))',
      '',
      '# 1. calibrate on human-labelled items',
      'J = [judge(x["q"], x["a"]) >= 4',
      '     for x in LABELLED]          # 12',
      'H = [x["human_pass"] for x in LABELLED]',
      'agree = sum(j == h for j, h in zip(J, H))',
      'kappa = cohen_kappa(J, H)   # 9/12, 0.50',
      '',
      '# 2. probe: same facts, more words',
      'short = "Refunds take 5 days."',
      'long = short + " " + FILLER',
      'print(judge(q, short), judge(q, long))',
      '# 3 5   <- verbosity bias',
      '',
      '# 3. fix the rubric, then re-check',
      'RUBRIC += "\\nLength is not a merit."',
      'RUBRIC += "\\n" + FEW_SHOT_EXAMPLES',
      '# re-run: 11/12 agree, kappa 0.83'
    ].join('\n'),
    html: svg() +
      I('aev-a-jd-rb', 20, 12, '<div class="hd" id="aev-a-jd-rbh">rubric v1</div>' +
        '<div class="aev-a-rub">Score 1–5. 5 = correct, complete, cites the policy. Reply with only the number.</div>' +
        '<div class="aev-a-rub aev-a-add" id="aev-a-jd-rb2"></div>', { w: 360, cls: 'card blue hidden' }) +
      node('aev-a-jd-j', 400, 12, 180, 64, '⚖️', 'judge model', 'temperature 0', 'purple') +
      I('aev-a-jd-cf', 600, 12, '<div class="hd" id="aev-a-jd-cfh">vs human labels</div>' +
        '<div class="field"><i>agree</i><b id="aev-a-jd-c0">–</b></div>' +
        '<div class="field"><i>kappa κ</i><b id="aev-a-jd-c1">–</b></div>' +
        '<div class="aev-a-sm" id="aev-a-jd-c2">–</div>', { w: 180, cls: 'card amber hidden' }) +
      I('aev-a-jd-gl', 20, 136, '12 answers with <b>human labels</b> · judge pass = score ≥ ' + JD_PASS, { cls: 'label hidden' }) +
      range(JD.length).map(jdTile).join('') +
      I('aev-a-jd-n', 20, 334, '<span id="aev-a-jd-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      I('aev-a-jd-pr', 20, 334, '<div class="aev-a-probe"><span class="aev-a-pa">short: “Refunds take 5 days.”</span>' +
        '<b class="aev-a-m red">judge ' + JD_PROBE[0] + '</b></div>' +
        '<div class="aev-a-probe"><span class="aev-a-pa">same + 70 words of polite filler, <b>no new facts</b></span>' +
        '<b class="aev-a-m green">judge ' + JD_PROBE[1] + '</b></div>', { w: 760, cls: 'aev-a-note red hidden' }) +
      moral('aev-a-jd-moral', 398, 'A judge is a model too: calibrate it on human labels, then probe it'),
    steps: [
      { line: [0, 1, 2, 4, 5, 6], say: 'Open-ended answers can’t be exact-matched. A <b>judge model</b> reads each answer with a <b>rubric</b> and returns a score — at temperature 0, number only.', run: function (a) {
        a.show('aev-a-jd-rb aev-a-jd-j');
      }, wait: 3000 },
      { line: [8, 9, 10], say: 'Before trusting it, run it on answers people have <b>already labelled</b>. Here, 12. Scores of ' + JD_PASS + ' or 5 count as a pass.', run: function (a) {
        a.show('aev-a-jd-gl'); a.show(jdTiles); tone(a, jdTiles, 'gray');
        jdScores(a, JD.map(function (d) { return d.s; }));
        a.set('aev-a-jd-jv', 'scored 12 answers');
      }, wait: 3000 },
      { line: [11, 12], say: 'Line up the human labels. The judge agrees on <b>' + JS1.agree + ' of 12</b> — 75%. Sounds decent.', run: function (a) {
        jdHuman(a); jdAgree(a, JS1); jdConf(a, JS1, false);
      }, wait: 3000 },
      { line: 13, say: 'But <b>Cohen’s kappa</b> corrects for chance agreement: <b>' + f2(JS1.kappa) + '</b>. With these pass rates, two coin-flippers would agree half the time.', run: function (a) {
        jdConf(a, JS1, false);
        note(a, 'aev-a-jd-n', 'amber', 'κ = (observed − chance) ÷ (1 − chance) = (0.75 − 0.50) ÷ 0.50 = <b>0.50</b>. Judge passes 7/12, humans 6/12 → chance agreement 0.50.');
      }, wait: 3400 },
      { line: [11, 12], say: 'Read the disagreements. Both <b>false passes</b> (#' + JS1.fp.join(', #') + ') are the two <b>longest</b> answers: ' +
        JD[4].w + ' and ' + JD[8].w + ' words. The false fail (#5) is the shortest correct one.', run: function (a) {
        jdAgree(a, JS1);
        a.rm(jdTiles, 'glow'); JS1.fp.concat(JS1.fn).forEach(function (i) { a.add('aev-a-jd-t' + i, 'glow'); });
        note(a, 'aev-a-jd-n', 'red', 'Suspicion: the judge rewards <b>length</b>, not correctness. Don’t guess — test it.');
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<b>Probe</b> it: the same facts, padded with polite filler. Score goes from <b>' + JD_PROBE[0] + ' to ' + JD_PROBE[1] + '</b>. That is <b>verbosity bias</b>.', run: function (a) {
        a.hide('aev-a-jd-n'); a.show('aev-a-jd-pr');
      }, wait: 3200 },
      { line: [15, 19], say: 'Verbosity is one of several known judge biases. Each needs its own check.', run: function (a) {
        a.hide('aev-a-jd-pr'); a.rm(jdTiles, 'glow');
        note(a, 'aev-a-jd-n', 'purple', 'Known biases: <b>verbosity</b> (longer wins) · <b>position</b> (first answer wins, next lesson) · <b>self-preference</b> (likes its own model’s style) · <b>leniency</b> (everything gets 4).');
      }, wait: 3400 },
      { line: [21, 22, 23, 24], say: 'Fix the rubric: “length is not a merit”, plus scored examples. Re-run on the same labels: <b>' + JS2.agree + '/12</b>, κ <b>' + f2(JS2.kappa) + '</b>.', run: function (a) {
        a.text('aev-a-jd-rbh', 'rubric v2');
        a.set('aev-a-jd-rb2', '+ Length is not a merit. + 3 scored examples.');
        jdScores(a, JD_S2); jdAgree(a, JS2); jdConf(a, JS2, true);
        a.rm(jdTiles, 'glow'); a.add(['aev-a-jd-t4', 'aev-a-jd-t8'], 'glow');
        a.hide('aev-a-jd-n');
      }, wait: 3400 },
      { line: [8, 21], say: 'One disagreement is left. Send disagreements to a person, and re-calibrate whenever the judge model or rubric changes.', run: function (a) {
        a.rm(jdTiles, 'glow');
        note(a, 'aev-a-jd-n', 'blue', 'Keep a <b>labelled calibration set</b> next to the golden set. Re-check agreement on every judge change — and keep humans on a sample.');
      }, wait: 3400 },
      { line: [13, 24], say: 'A judge scales human judgement only after you measure how well it matches people.', run: function (a) {
        a.hide('aev-a-jd-n');
        a.show('aev-a-jd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Pairwise comparisons ======================= */
  var PW_Q = ['Change delivery address', 'Refund for a late parcel', 'Shoe size guide', 'Cancel a subscription',
    'Lost gift card code', 'Pay in instalments?', 'Item arrived broken', 'Student discount?', 'Reset 2-step login', 'Bulk order pricing'];
  var PW_AB = ['A', 'B', 'A', 'A', 'A', 'B', 'A', 'A', 'A', 'B'];                 /* winner when A is shown first */
  var PW_BA = ['A', 'B', 'B', 'A', 'B', 'B', 'A', 'A', 'B', 'B'];                 /* winner when B is shown first */
  var PW_RES = PW_AB.map(function (w, i) { return w === PW_BA[i] ? w : 'tie'; });
  var cnt = function (arr, v) { return arr.filter(function (x) { return x === v; }).length; };
  var PW_N = PW_Q.length;
  var PW_NAIVE = cnt(PW_AB, 'A') / PW_N;
  var PW_W = cnt(PW_RES, 'A'), PW_L = cnt(PW_RES, 'B'), PW_T = cnt(PW_RES, 'tie');
  var PW_RATE = (PW_W + 0.5 * PW_T) / PW_N;
  var PW_FIRST = (cnt(PW_AB, 'A') + cnt(PW_BA, 'B')) / (2 * PW_N);
  var PW_FLIP = range(PW_N).filter(function (i) { return PW_RES[i] === 'tie'; });
  if (pc(PW_NAIVE) !== '70%' || PW_W !== 4 || PW_L !== 3 || PW_T !== 3 || pc(PW_RATE) !== '55%' || pc(PW_FIRST) !== '65%' ||
    PW_FLIP.join() !== '2,4,8') throw new Error('pairwise-eval: data');
  var PW_RY = function (i) { return 66 + i * 30; };
  var pwRows = ids('aev-a-pw-r', PW_N);
  var PW_TN = { A: 'blue', B: 'purple', tie: 'gray' };
  var pwCol = function (a, col, vals) {
    vals.forEach(function (v, i) { var id = 'aev-a-pw-' + col + i; a.show(id); a.text(id, v); tone(a, id, PW_TN[v]); });
    a.show('aev-a-pw-h' + col);
  };
  var pwBar = function (a, k, v) {
    a.show('aev-a-pw-b' + k);
    a.css('aev-a-pw-b' + k + 'b', 'width', pc(v));
    a.set('aev-a-pw-b' + k + 'v', pc(v));
  };
  var pwBarRow = function (k, label, tn) {
    return '<div class="aev-a-brow ' + tn + ' hidden" id="aev-a-pw-b' + k + '"><span>' + label + '</span>' +
      '<span class="aev-a-bar"><i id="aev-a-pw-b' + k + 'b"></i><em></em></span><b id="aev-a-pw-b' + k + 'v">–</b></div>';
  };

  S.push({
    level: 'mid', id: 'pairwise-eval', title: 'Pairwise Comparisons & Win Rates', pillar: 'Judges', file: 'pairwise.py',
    tag: '“Which of these two is better?” is easier to judge than a 1–5 score. But judges favour whichever answer comes <b>first</b> — so ask in <b>both orders</b> and count a flip as a tie.',
    code: [
      'def judge_pair(q, first, second):',
      '    p = f"Q: {q}\\n1: {first}\\n2: {second}"',
      '    p += "\\nBetter? Reply 1 or 2."',
      '    return llm(p, temperature=0)',
      '',
      'def compare(q, a, b):',
      '    v1 = judge_pair(q, a, b)    # A first',
      '    v2 = judge_pair(q, b, a)    # B first',
      '    if v1 == "1" and v2 == "2": return "A"',
      '    if v1 == "2" and v2 == "1": return "B"',
      '    return "tie"                # flipped',
      '',
      'naive = [judge_pair(q, A(q), B(q))',
      '         for q in PROMPTS]        # 10',
      'print(naive.count("1") / 10)     # 0.7',
      '',
      'res = [compare(q, A(q), B(q))',
      '       for q in PROMPTS]',
      'wins = res.count("A")             # 4',
      'ties = res.count("tie")           # 3',
      'rate = (wins + 0.5 * ties) / len(res)',
      'print(f"A win rate {rate:.0%}")   # 55%'
    ].join('\n'),
    html: svg() +
      I('aev-a-pw-hq', 20, 40, 'prompt', { w: 184, cls: 'aev-a-th aev-a-left hidden' }) +
      I('aev-a-pw-hab', 212, 40, 'A first', { w: 66, cls: 'aev-a-th hidden' }) +
      I('aev-a-pw-hba', 286, 40, 'B first', { w: 66, cls: 'aev-a-th hidden' }) +
      I('aev-a-pw-hrs', 360, 40, 'result', { w: 70, cls: 'aev-a-th hidden' }) +
      I('aev-a-pw-tl', 20, 12, 'support bot <b>A</b> (live) vs <b>B</b> (new) · 10 prompts', { cls: 'label hidden' }) +
      PW_Q.map(function (q, i) {
        return I('aev-a-pw-r' + i, 20, PW_RY(i), '<b class="aev-a-ri">' + i + '</b><span class="aev-a-rt">' + q + '</span>',
          { w: 184, h: 26, cls: 'aev-a-prow gray hidden' }) +
          I('aev-a-pw-ab' + i, 212, PW_RY(i), '–', { w: 66, h: 26, cls: 'aev-a-cell gray hidden' }) +
          I('aev-a-pw-ba' + i, 286, PW_RY(i), '–', { w: 66, h: 26, cls: 'aev-a-cell gray hidden' }) +
          I('aev-a-pw-rs' + i, 360, PW_RY(i), '–', { w: 70, h: 26, cls: 'aev-a-cell gray hidden' });
      }).join('') +
      I('aev-a-pw-ex', 454, 12, '<div class="hd">one prompt, two answers</div>' +
        '<div class="aev-a-sm"><b>Q:</b> Can I change my delivery address?</div>' +
        '<div class="aev-a-ans blue"><b>1 · A</b> Yes — in Orders › Edit, until it ships.</div>' +
        '<div class="aev-a-ans purple"><b>2 · B</b> Yes. Edit it in Orders before it ships; after that, ask the carrier.</div>' +
        '<div class="aev-a-sm">judge: <b id="aev-a-pw-exv">–</b></div>', { w: 326, cls: 'card gray hidden' }) +
      I('aev-a-pw-bc', 454, 12, '<div class="hd">win rates</div>' +
        pwBarRow(0, 'A win · A shown first', 'red') + pwBarRow(1, 'first slot picked', 'amber') + pwBarRow(2, 'A win · both orders', 'green') +
        '<div class="aev-a-sm" id="aev-a-pw-bs">dashed line = 50%, no preference</div>', { w: 326, cls: 'card blue hidden' }) +
      I('aev-a-pw-n', 454, 172, '<span id="aev-a-pw-nt">–</span>', { w: 326, cls: 'aev-a-note gray hidden' }) +
      moral('aev-a-pw-moral', 398, 'Ask in both orders; a flip is a tie, not a win'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Scoring 1–5 drifts. Asking <b>“which is better, 1 or 2?”</b> is easier and steadier — for people and for judge models.', run: function (a) {
        a.show('aev-a-pw-tl aev-a-pw-ex');
        a.set('aev-a-pw-exv', '“1” → A wins');
      }, wait: 3000 },
      { line: [12, 13, 14], say: 'Run all 10 prompts with A shown first. A wins <b>' + cnt(PW_AB, 'A') + ' of 10</b> — a ' + pc(PW_NAIVE) + ' win rate. Ship A forever?', run: function (a) {
        a.hide('aev-a-pw-ex');
        a.show(pwRows); a.show('aev-a-pw-hq');
        pwCol(a, 'ab', PW_AB);
        a.show('aev-a-pw-bc'); pwBar(a, 0, PW_NAIVE);
      }, wait: 3200 },
      { line: [6, 7], say: 'Now ask again with the order <b>swapped</b>: B first, A second. Same prompts, same judge.', run: function (a) {
        pwCol(a, 'ba', PW_BA);
      }, wait: 2800 },
      { line: 7, say: '<b>' + PW_FLIP.length + ' prompts flip</b> (' + PW_FLIP.join(', ') + '): the judge just picked whichever answer it saw first.', run: function (a) {
        a.rm(pwRows, 'aev-a-hot');
        PW_FLIP.forEach(function (i) { tone(a, 'aev-a-pw-r' + i, 'amber'); a.add('aev-a-pw-r' + i, 'aev-a-hot'); });
      }, wait: 3000 },
      { line: [6, 7], say: 'Measure it: across 20 verdicts the <b>first slot</b> won ' + pc(PW_FIRST) + ' of the time. A fair judge would be near 50%. That is <b>position bias</b>.', run: function (a) {
        pwBar(a, 1, PW_FIRST);
      }, wait: 3200 },
      { line: [5, 8, 9, 10], say: 'Rule: a win counts only if it survives the swap. A flip becomes a <b>tie</b>. Result: A <b>' + PW_W + '</b>, B <b>' + PW_L + '</b>, ties <b>' + PW_T + '</b>.', run: function (a) {
        PW_FLIP.forEach(function (i) { tone(a, 'aev-a-pw-r' + i, 'amber'); });
        pwCol(a, 'rs', PW_RES);
        a.show('aev-a-pw-hrs');
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20, 21], say: 'Win rate = (wins + ½ × ties) ÷ n = (' + PW_W + ' + ' + (0.5 * PW_T) + ') ÷ ' + PW_N + ' = <b>' + pc(PW_RATE) + '</b>. Not ' + pc(PW_NAIVE) + '.', run: function (a) {
        pwBar(a, 2, PW_RATE);
        note(a, 'aev-a-pw-n', 'green', 'A is <b>slightly</b> ahead, not crushing B. The 15-point gap was the judge’s position bias.');
      }, wait: 3200 },
      { line: [20, 21], say: 'Ten prompts is far too few to trust 55%. Use hundreds, add human spot-checks, and test significance (advanced level).', run: function (a) {
        note(a, 'aev-a-pw-n', 'blue', 'Also: shuffle order per prompt · use a rubric · ask for reasons <b>before</b> the verdict · many models → <b>Elo / Bradley–Terry</b> ratings.');
      }, wait: 3400 },
      { line: [8, 9, 10], say: 'Pairwise judging is powerful, as long as position cannot decide the winner.', run: function (a) {
        a.hide('aev-a-pw-n');
        a.show('aev-a-pw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Evals in CI ======================= */
  var CI_SL = [
    { k: 'billing', n: 40, base: 36, runs: [38, 38, 38] },
    { k: 'shipping', n: 40, base: 34, runs: [36, 35, 37] },
    { k: 'account', n: 20, base: 17, runs: [14, 13, 15] }
  ];
  var CI_TOL = 0.05;
  CI_SL.forEach(function (s) {
    s.b = s.base / s.n;
    s.m = sum(s.runs) / s.runs.length / s.n;
    s.d = s.m - s.b;
    s.fail = s.m < s.b - CI_TOL;
    s.lo = Math.min.apply(null, s.runs) / s.n; s.hi = Math.max.apply(null, s.runs) / s.n;
  });
  var CI_N = sum(CI_SL.map(function (s) { return s.n; }));
  var CI_OB = sum(CI_SL.map(function (s) { return s.base; })) / CI_N;
  var CI_ON = sum(CI_SL.map(function (s) { return s.m * s.n; })) / CI_N;
  var CI_FAILS = CI_SL.filter(function (s) { return s.fail; });
  if (CI_N !== 100 || f2(CI_OB) !== '0.87' || f2(CI_ON) !== '0.88' || CI_FAILS.length !== 1 || CI_FAILS[0].k !== 'account' ||
    f2(CI_SL[2].m) !== '0.70' || f2(CI_SL[2].d) !== '-0.15' || f2(CI_SL[2].lo) !== '0.65' || f2(CI_SL[2].hi) !== '0.75') throw new Error('evals-in-ci: data');
  var sgn = function (v) { var s = f2(Math.abs(v)); return (v < -0.0001 ? '−' : '+') + s; };
  var CI_STAGES = [['📝', 'PR #128', 'prompt edit'], ['🧪', 'unit tests', '–'], ['⚡', 'smoke evals', '20 cases'], ['📊', 'full evals', '100 × 3 runs'], ['🚦', 'gate', '–']];
  var CI_SX = function (k) { return 20 + k * 156; };
  var ciNode = function (a, k, tn, val) { a.show('aev-a-ci-s' + k); tone(a, 'aev-a-ci-s' + k, tn); if (val) a.set('aev-a-ci-s' + k + 'v', val); };
  var CI_RY = function (r) { return 120 + r * 42; };
  /* row r: 0..2 slices, 3 overall */
  var ciRow = function (r) {
    var p = 'aev-a-ci-r' + r, s = CI_SL[r];
    var name = s ? s.k + ' · ' + s.n : 'overall · ' + CI_N;
    var cell = function (sfx, x, w, cls) { return I(p + sfx, x, CI_RY(r), '–', { w: w, h: 34, cls: 'aev-a-cell gray hidden ' + (cls || '') }); };
    return I(p, 20, CI_RY(r), '<b class="aev-a-rt">' + name + '</b>', { w: 150, h: 34, cls: 'aev-a-prow ' + (s ? 'gray' : 'blue aev-a-ovr') + ' hidden' }) +
      cell('b', 178, 108) + cell('n', 294, 108) + cell('d', 410, 92) + cell('u', 510, 140, 'aev-a-small') + cell('g', 658, 122);
  };
  var ciRows = ids('aev-a-ci-r', 4);
  var ciFill = function (a, r, what) {           /* what: b base, n new, d delta, u runs, g gate */
    var p = 'aev-a-ci-r' + r, s = CI_SL[r], id = p + what;
    a.show(id);
    if (what === 'b') { a.text(id, f2(s ? s.b : CI_OB)); tone(a, id, 'gray'); }
    if (what === 'n') { a.text(id, f2(s ? s.m : CI_ON)); tone(a, id, 'blue'); }
    if (what === 'd') { var d = s ? s.d : CI_ON - CI_OB; a.text(id, sgn(d)); tone(a, id, d < -CI_TOL ? 'red' : 'green'); }
    if (what === 'u') { a.text(id, s ? s.runs.join(' · ') + ' / ' + s.n : 'mean of 3'); tone(a, id, 'gray'); }
    if (what === 'g') {
      if (!s) { a.text(id, 'avg gate: pass'); tone(a, id, 'green'); return; }
      a.text(id, s.fail ? '✗ FAIL' : '✓ pass'); tone(a, id, s.fail ? 'red' : 'green');
    }
  };
  var ciHead = ['slice · n', 'baseline', 'this PR', 'change', 'runs (passes)', 'gate'];
  var CI_HX = [20, 178, 294, 410, 510, 658], CI_HW = [150, 108, 108, 92, 140, 122];

  S.push({
    level: 'mid', id: 'evals-in-ci', title: 'Evals in CI', pillar: 'Process', file: 'ci_evals.py',
    tag: 'Run evals on every pull request like unit tests: a fast smoke tier, a full tier repeated to average out noise, and a gate <b>per slice</b> with a tolerance — because an average can hide a regression.',
    code: [
      'import json, sys',
      'TOL = 0.05        # allowed drop per slice',
      '',
      'def rates(results):          # per slice',
      '    by = {}',
      '    for r in results:',
      '        k = r["slice"]',
      '        s = by.setdefault(k, [0, 0])',
      '        s[0] += r["ok"]; s[1] += 1',
      '    return {k: p / n for k, (p, n)',
      '            in by.items()}',
      '',
      'smoke = run_evals(SMOKE_20)   # every PR',
      'assert all(r["ok"] for r in smoke)',
      'runs = [rates(run_evals(GOLDEN, seed=s))',
      '        for s in (1, 2, 3)]   # LLMs vary',
      'new = {k: sum(r[k] for r in runs) / 3',
      '       for k in runs[0]}',
      'base = json.load(open("baseline.json"))',
      '# overall 0.87 -> 0.88: looks fine...',
      'fails = [k for k in base',
      '         if new[k] < base[k] - TOL]',
      'post_pr_comment(base, new, fails)',
      'if fails:',
      '    sys.exit(1)               # red build'
    ].join('\n'),
    html: svg(range(4).map(function (k) {
      return wire('aev-a-ci-w' + k, 'M' + (CI_SX(k) + 142) + ',41 L' + (CI_SX(k + 1) - 2) + ',41', { cls: 'aev-a-wire' });
    }).join('')) +
      CI_STAGES.map(function (st, k) { return node('aev-a-ci-s' + k, CI_SX(k), 14, 142, 54, st[0], st[1], st[2], 'gray'); }).join('') +
      ciHead.map(function (h, c) { return I('aev-a-ci-h' + c, CI_HX[c], 94, h, { w: CI_HW[c], cls: 'aev-a-th hidden' + (c ? '' : ' aev-a-left') }); }).join('') +
      range(4).map(ciRow).join('') +
      I('aev-a-ci-n', 20, 296, '<span id="aev-a-ci-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      I('aev-a-ci-pr', 20, 290, '<div class="hd">🤖 eval-bot commented on PR #128</div>' +
        '<div class="aev-a-sm">❌ <b>account</b> dropped ' + f2(CI_SL[2].b) + ' → ' + f2(CI_SL[2].m) + ' (allowed −' + f2(CI_TOL) +
        '). Failing cases: change email, delete account, forgot username… · billing +' + f2(CI_SL[0].d) + ' · shipping +' + f2(CI_SL[1].d) +
        ' · golden_v1 · judge rubric v2 · 3 runs</div>', { w: 760, cls: 'card red hidden' }) +
      moral('aev-a-ci-moral', 398, 'Gate every slice, not the average — and average out the noise first'),
    steps: [
      { line: 12, say: 'Daisuke opens <b>PR #128</b>: a prompt edit. In CI, evals run on every PR, just like unit tests.', run: function (a) {
        ciNode(a, 0, 'blue'); ciNode(a, 1, 'gray', 'running…');
        a.draw('aev-a-ci-w0');
        a.later(500, function () { ciNode(a, 1, 'green', '✓ 214 passed'); });
      }, wait: 2800 },
      { line: [12, 13], say: 'Tier 1, <b>smoke evals</b>: 20 quick cases with code checks (format, must-contain). About a minute, almost free. All pass.', run: function (a) {
        ciNode(a, 1, 'green', '✓ 214 passed');
        a.draw('aev-a-ci-w1'); ciNode(a, 2, 'green', '✓ 20 / 20 · 1 min');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'Tier 2, the <b>full golden set</b>: 100 cases, run <b>3 times</b> with different seeds, because the same prompt can give different answers each run.', run: function (a) {
        a.draw('aev-a-ci-w2'); ciNode(a, 3, 'amber', '100 × 3 runs');
        a.show(ids('aev-a-ci-h', 6)); a.show(ciRows);
        range(4).forEach(function (r) { ciFill(a, r, 'u'); });
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 18], say: 'Pass rate <b>per slice</b>, next to the stored baseline from main. Billing and shipping improved.', run: function (a) {
        ciNode(a, 3, 'green', '✓ done · 9 min');
        range(3).forEach(function (r) { ciFill(a, r, 'b'); ciFill(a, r, 'n'); ciFill(a, r, 'd'); });
      }, wait: 3000 },
      { line: 19, say: 'Overall: <b>' + f2(CI_OB) + ' → ' + f2(CI_ON) + '</b>. A gate on the average alone would say “better — merge”.', run: function (a) {
        ['b', 'n', 'd', 'g'].forEach(function (w) { ciFill(a, 3, w); });
        a.add('aev-a-ci-r3g', 'glow');
      }, wait: 3000 },
      { line: [1, 20, 21], say: 'The per-slice gate disagrees: <b>account</b> fell ' + f2(CI_SL[2].b) + ' → ' + f2(CI_SL[2].m) + ', a drop of ' + f2(-CI_SL[2].d) +
        ', more than the ' + f2(CI_TOL) + ' tolerance. <b>Fail.</b>', run: function (a) {
        a.rm('aev-a-ci-r3g', 'glow');
        range(3).forEach(function (r) { ciFill(a, r, 'g'); });
        tone(a, 'aev-a-ci-r2', 'red'); a.add('aev-a-ci-r2', 'glow');
      }, wait: 3200 },
      { line: [1, 14, 15], say: 'Why a tolerance? Account’s 3 runs gave ' + CI_SL[2].runs.join(', ') + ' of 20 — that is ±' + f2(CI_TOL) + ' of pure noise. Too tight: flaky builds. Too loose: real drops slip through.', run: function (a) {
        a.rm('aev-a-ci-r2', 'glow');
        note(a, 'aev-a-ci-n', 'amber', 'Set the tolerance from <b>measured noise</b>: run the baseline several times and see how much each slice moves on its own. Small slices are noisier.');
      }, wait: 3600 },
      { line: [22, 23, 24], say: 'CI posts the result on the PR and turns the build <b>red</b>. The author sees which slice and which cases failed.', run: function (a) {
        a.hide('aev-a-ci-n'); a.show('aev-a-ci-pr');
        a.draw('aev-a-ci-w3'); ciNode(a, 4, 'red', '✗ blocked');
      }, wait: 3200 },
      { line: [18, 19], say: 'Keep it honest: the baseline comes from main, with the same golden set, judge and rubric versions. Update it only when a PR merges.', run: function (a) {
        a.hide('aev-a-ci-pr');
        note(a, 'aev-a-ci-n', 'blue', 'Pin versions in the report (golden_v1, judge rubric v2). Cache model calls by input hash to save cost; run bigger suites nightly, not on every push.');
      }, wait: 3600 },
      { line: [20, 21, 22, 23, 24], say: 'Evals in CI catch regressions before users do — if the gate looks at every slice.', run: function (a) {
        a.hide('aev-a-ci-n');
        a.show('aev-a-ci-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'llm-judge': {
      facts: [
        ['LLM-as-a-judge', 'A model scores or compares outputs using a rubric. Scales human-style review to thousands of cases'],
        ['Calibration set', 'Outputs already labelled by people. Measure the judge’s agreement on it before trusting it'],
        ['Cohen’s kappa', '<code>κ = (p_o − p_e) / (1 − p_e)</code>: agreement above chance. Rough guide: below 0.4 weak, 0.6–0.8 good, above 0.8 very good'],
        ['Known biases', 'Verbosity, position, self-preference, leniency (scores bunch at 4–5), sensitivity to rubric wording'],
        ['Mitigations', 'Specific rubric, scored few-shot examples, binary or 3-point scales, reasoning before the score, swapped orders, several judges']
      ],
      pitfalls: [
        'Using the same model as both the system under test and the judge, without checking for self-preference.',
        'Reporting raw agreement only — with skewed labels, high agreement can come from chance.',
        'Changing the judge model or rubric silently, which changes every score in the history.',
        'Asking for a 1–10 score with no anchors; judges (and people) use such scales inconsistently.'
      ],
      uses: [
        'Grading helpfulness, tone or faithfulness to sources where no single right string exists.',
        'Triage: let the judge flag likely failures for human review.',
        'Checking guardrails at scale, such as “does the answer give medical dosing advice?”.'
      ],
      interview: [
        { q: 'How do you know an LLM judge is reliable?', a: 'Run it on a human-labelled set, measure agreement and kappa, read the disagreements, and probe for specific biases such as length or position. Repeat when the judge or rubric changes.' },
        { q: 'Why does raw agreement mislead?', a: 'If most items pass, a judge that always says pass agrees often by chance. Kappa subtracts the agreement expected from the two pass rates alone.' },
        { q: 'How would you reduce verbosity bias?', a: 'State in the rubric that length is not a merit, add scored examples where a short answer wins, cap or normalise length, and test with padded versions of the same answer.' }
      ]
    },

    'pairwise-eval': {
      facts: [
        ['Pairwise judgement', 'Show two outputs for the same input and ask which is better. More consistent than absolute scores'],
        ['Win rate', '<code>(wins + ½ × ties) / n</code>; 50% means no preference'],
        ['Position bias', 'Judges prefer the first (or sometimes second) slot. Test both orders; a flip counts as a tie'],
        ['Ratings', 'With many systems, fit Elo or Bradley–Terry ratings from all pairwise results, as public arenas do'],
        ['Sample size', 'A win rate from 10 prompts has a very wide margin of error; use hundreds and report an interval']
      ],
      pitfalls: [
        'Only showing the new version first, which inflates its win rate.',
        'Dropping ties or counting them as losses, which changes the story.',
        'Comparing against a weak baseline so every change “wins”.'
      ],
      uses: [
        'Choosing between two prompts or models when there is no single right answer.',
        'Human preference studies and collecting preference data for training.',
        'Ranking many candidate systems with Elo-style ratings.'
      ],
      interview: [
        { q: 'Why prefer pairwise over absolute scoring?', a: 'Relative judgements are easier and more stable: raters and judges disagree on what a “4” is, but agree more often on which of two answers is better.' },
        { q: 'How do you detect position bias?', a: 'Run each pair in both orders and measure how often the first slot wins overall. Far from 50% means bias. Count inconsistent pairs as ties.' },
        { q: 'A says 58% win rate over 40 prompts. Ship?', a: 'Not on that alone. 40 prompts gives a wide interval that likely includes 50%. Get more prompts, check slices and regressions, and confirm with humans.' }
      ]
    },

    'evals-in-ci': {
      facts: [
        ['Tiers', 'Fast smoke evals with code checks on every PR; full golden set (often with an LLM judge) before merge or nightly'],
        ['Repeats', 'LLM output varies run to run. Repeat runs (or use several samples) and average before gating'],
        ['Per-slice gates', 'Compare each slice with its baseline using a tolerance; the overall average can hide a slice regression'],
        ['Tolerance', 'Set it from measured run-to-run noise. Small slices need larger tolerances or more cases'],
        ['Report', 'Post deltas, failing cases and pinned versions (golden set, judge, rubric) on the PR']
      ],
      pitfalls: [
        'Gating only on the average score.',
        'A tolerance of 0 with a non-deterministic model — the build flips red and green randomly and people stop trusting it.',
        'Updating the baseline from a branch, or with a different golden set version.',
        'Running the full LLM-judged suite on every push and burning budget; cache by input hash and tier the runs.'
      ],
      uses: [
        'Blocking prompt, model or retrieval changes that break an important user group.',
        'Detecting silent provider model updates with a scheduled nightly run.',
        'Keeping a history of scores per version for audits and release notes.'
      ],
      interview: [
        { q: 'How do you stop LLM evals from being flaky in CI?', a: 'Use temperature 0 where possible, repeat runs and average, set tolerances from measured noise, use enough cases per slice, and separate fast deterministic checks from slower judged ones.' },
        { q: 'Why gate per slice?', a: 'Slices can move in opposite directions. A gain in a large slice can hide a big loss in a small but important one, such as account or safety cases.' },
        { q: 'Where does the baseline come from?', a: 'From the main branch, using the same golden set, judge and rubric versions, refreshed when a change merges — never from the PR being tested.' }
      ]
    }
  });
})();
