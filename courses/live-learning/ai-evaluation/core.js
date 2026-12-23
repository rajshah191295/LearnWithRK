/* AI Evaluation & Red-Teaming track — Foundations: why evaluate, golden datasets, scoring LLM output.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed aev-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* a small ✓ / ✗ / – pill */
  var MK = { '1': ['✓', 'green'], '0': ['✗', 'red'], '-': ['–', 'gray'] };
  var mark = function (a, id, v) {
    var k = v === null || v === undefined ? '-' : (v ? '1' : '0');
    a.text(id, MK[k][0]); tone(a, id, MK[k][1]);
  };

  var S = [];

  /* ======================= 1. Why evaluate ======================= */
  var WE_TOPIC = ['Greeting', 'Refund time', 'Opening hours', 'Track an order', 'Change address',
    'Cancel order', 'Reset password', 'Shipping cost', 'Gift cards', 'Return label'];
  var WE_V1 = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1];
  var WE_V2 = [1, 1, 1, 0, 1, 1, 1, 0, 0, 0];
  var WE_VIBE = [0, 1, 2];                       /* "hi", "refund?", "hours?" */
  var WE_FIX = range(10).filter(function (i) { return WE_V2[i] && !WE_V1[i]; });
  var WE_BRK = range(10).filter(function (i) { return WE_V1[i] && !WE_V2[i]; });
  var WE_VIBE_OK = WE_VIBE.filter(function (i) { return WE_V2[i]; }).length;
  if (sum(WE_V1) !== 7 || sum(WE_V2) !== 6 || WE_FIX.join() !== '2,6' || WE_BRK.join() !== '3,7,9' ||
    WE_VIBE_OK !== 3) throw new Error('why-eval: data');
  var weCards = ids('aev-a-we-c', 10);
  var WE_X = function (i) { return 20 + (i % 5) * 106; };
  var WE_Y = function (i) { return 58 + Math.floor(i / 5) * 106; };
  var weCard = function (i) {
    return I('aev-a-we-c' + i, WE_X(i), WE_Y(i),
      '<div class="aev-a-cn">case ' + i + '</div><div class="aev-a-ct">' + WE_TOPIC[i] + '</div>' +
      '<div class="aev-a-mk"><span>v1</span><b class="aev-a-m gray" id="aev-a-we-c' + i + 'a">–</b>' +
      '<span>v2</span><b class="aev-a-m gray" id="aev-a-we-c' + i + 'b">–</b></div>',
      { w: 98, h: 96, cls: 'aev-a-case gray hidden' });
  };
  var weRun = function (a, which) {                /* which: 'a' (v1) or 'b' (v2) */
    var R = which === 'a' ? WE_V1 : WE_V2;
    range(10).forEach(function (i) { mark(a, 'aev-a-we-c' + i + which, R[i]); });
  };
  var weNote = function (a, tn, html) { a.show('aev-a-we-n'); tone(a, 'aev-a-we-n', tn); a.text('aev-a-we-nt', html); };

  S.push({
    level: 'core', id: 'why-eval', title: 'Why Evaluate (vibes vs evals)', pillar: 'Basics', file: 'evaluate.py',
    tag: 'Trying a few questions by hand feels convincing. A fixed <b>eval set</b> scored the same way every time shows what really got better — and what quietly broke.',
    code: [
      'CASES = load("cases.jsonl")   # 10 cases',
      '# each: {"q": ..., "must": "5 days"}',
      '',
      'def check(out, case):',
      '    return case["must"] in out.lower()',
      '',
      'def evaluate(bot):',
      '    return [check(bot(c["q"]), c)',
      '            for c in CASES]',
      '',
      '# vibes: try a few questions by hand',
      'for q in ["hi", "refund?", "hours?"]:',
      '    print(bot_v2(q))     # looks great!',
      '',
      'v1 = evaluate(bot_v1)    # 7 / 10',
      'v2 = evaluate(bot_v2)    # 6 / 10',
      'fixed = [i for i in range(10)',
      '         if v2[i] and not v1[i]]  # 2',
      'broke = [i for i in range(10)',
      '         if v1[i] and not v2[i]]  # 3',
      'print(sum(v1), sum(v2), fixed, broke)'
    ].join('\n'),
    html: svg() +
      I('aev-a-we-q', 20, 12, 'ShopCo help bot · new <b>prompt v2</b>: shorter and friendlier', { cls: 'chip amber hidden' }) +
      range(10).map(weCard).join('') +
      I('aev-a-we-vb', 20, 270, '👀 vibe check: <b>3 / 3</b> look great → ship it?', { cls: 'chip purple hidden' }) +
      I('aev-a-we-sb', 566, 58, '<div class="hd">scoreboard</div>' +
        '<div class="field"><i>v1 (live)</i><b id="aev-a-we-s1">–</b></div>' +
        '<div class="field"><i>v2 (new)</i><b id="aev-a-we-s2">–</b></div>' +
        '<div class="field"><i>fixed</i><b id="aev-a-we-s3">–</b></div>' +
        '<div class="field"><i>broke</i><b id="aev-a-we-s4">–</b></div>', { w: 214, cls: 'card blue hidden' }) +
      I('aev-a-we-n', 20, 316, '<span id="aev-a-we-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      moral('aev-a-we-moral', 398, 'Vibes check the cases you remember; evals check all of them, every time'),
    steps: [
      { line: 15, say: 'Mika’s team rewrote the ShopCo help bot’s prompt. Version 2 is shorter and friendlier. <b>Is it better?</b>', run: function (a) {
        a.show('aev-a-we-q aev-a-we-sb');
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'The usual first move is a <b>vibe check</b>: type three questions, read the answers, nod. All three look great.', run: function (a) {
        WE_VIBE.forEach(function (i) { a.show('aev-a-we-c' + i); tone(a, 'aev-a-we-c' + i, 'purple'); mark(a, 'aev-a-we-c' + i + 'b', WE_V2[i]); });
        a.show('aev-a-we-vb');
      }, wait: 3000 },
      { line: 10, say: 'But a vibe check is <b>three cases</b>, picked by the person who wrote the prompt, judged by eye, and never repeated the same way.', run: function (a) {
        weNote(a, 'amber', 'Vibes: few cases · chosen by the author · no fixed rule for “good” · not repeatable. <b>Easy to fool yourself.</b>');
      }, wait: 3200 },
      { line: [0, 1], say: 'An <b>eval</b> is a fixed set of cases, each with a rule for a good answer. ShopCo starts with <b>10</b>.', run: function (a) {
        a.hide('aev-a-we-vb aev-a-we-n');
        a.show(weCards); tone(a, weCards, 'gray');
        range(10).forEach(function (i) { mark(a, 'aev-a-we-c' + i + 'b', null); });
      }, wait: 2800 },
      { line: [3, 4], say: 'A <b>checker</b> turns each answer into pass or fail. Here: does the answer contain the must-have fact?', run: function (a) {
        weNote(a, 'blue', 'case 1 · must: <b>“5 days”</b> · answer: “Refunds reach your card in 5 days.” → <b>pass ✓</b>');
        a.add('aev-a-we-c1', 'glow'); tone(a, 'aev-a-we-c1', 'blue');
      }, wait: 3000 },
      { line: [6, 7, 8, 14], say: 'Run the <b>live</b> version, v1, on all 10 cases: <b>' + sum(WE_V1) + ' / 10</b> pass.', run: function (a) {
        a.rm('aev-a-we-c1', 'glow'); tone(a, 'aev-a-we-c1', 'gray'); a.hide('aev-a-we-n');
        weRun(a, 'a');
        a.set('aev-a-we-s1', sum(WE_V1) + ' / 10');
      }, wait: 2800 },
      { line: 15, say: 'Run v2 on the <b>same</b> cases with the <b>same</b> checker: <b>' + sum(WE_V2) + ' / 10</b>. The friendly prompt is worse.', run: function (a) {
        weRun(a, 'b');
        a.set('aev-a-we-s2', sum(WE_V2) + ' / 10');
      }, wait: 2800 },
      { line: [16, 17, 18, 19], say: 'Compare <b>case by case</b>: v2 fixed ' + WE_FIX.length + ' cases but broke ' + WE_BRK.length +
        '. The vibe check happened to see one of the fixes.', run: function (a) {
        WE_FIX.forEach(function (i) { tone(a, 'aev-a-we-c' + i, 'green'); });
        WE_BRK.forEach(function (i) { tone(a, 'aev-a-we-c' + i, 'red'); });
        a.set('aev-a-we-s3', '#' + WE_FIX.join(' #'));
        a.set('aev-a-we-s4', '#' + WE_BRK.join(' #'));
        weNote(a, 'red', 'Shorter prompt → the bot dropped details in <b>track an order</b>, <b>shipping cost</b> and <b>return label</b>. No one typed those by hand.');
      }, wait: 3400 },
      { line: 20, say: 'An eval turns “feels better” into a number you can repeat on every change.', run: function (a) {
        a.hide('aev-a-we-n');
        a.show('aev-a-we-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Golden datasets ======================= */
  /* log questions are raw data that the dedupe reads, so they sit under `key` and stay untranslated */
  var GS_Q = { key: ['Why was I charged twice?', 'where is my parcel', 'Where is my parcel?',
    'Can I pay by invoice?', 'How do I change my email?', 'why was I charged TWICE',
    'Do you ship to Canada?', 'Refund for a damaged item?', 'Says delivered, but no parcel',
    'Can I pay by invoice', 'Please delete my account', 'Is there a student discount?',
    'How long does shipping take?', 'Write me a poem about cats'] };
  var GS_LOG = GS_Q.key.map(function (q, i) { return [q, [0, 1, 1, 0, 2, 0, 1, 0, 1, 0, 2, 0, 1, 3][i]]; });
  var GS_TAGS = ['billing', 'shipping', 'account', 'off-topic'];
  var GS_MIN = 3;
  var gsKey = function (q) { return q.toLowerCase().replace(/\W+/g, ' ').trim(); };
  var GS_DUP = [], GS_KEEP = [];
  (function () {
    var seen = {};
    GS_LOG.forEach(function (r, i) { if (seen[gsKey(r[0])]) GS_DUP.push(i); else { seen[gsKey(r[0])] = 1; GS_KEEP.push(i); } });
  })();
  var GS_COL = GS_TAGS.map(function (t, c) { return GS_KEEP.filter(function (i) { return GS_LOG[i][1] === c; }); });
  var GS_NEW = GS_TAGS.map(function (t, c) { return Math.max(0, GS_MIN - GS_COL[c].length); });
  var GS_TOTAL = GS_KEEP.length + sum(GS_NEW);
  var GS_DEV = 10, GS_TEST = GS_TOTAL - GS_DEV;
  if (GS_DUP.join() !== '2,5,9' || GS_KEEP.length !== 11 || GS_COL.map(function (c) { return c.length; }).join() !== '4,4,2,1' ||
    GS_NEW.join() !== '0,0,1,2' || GS_TOTAL !== 14 || GS_TEST !== 4) throw new Error('golden-sets: data');
  var GS_EXTRA = [[], [], ['I forgot my username'], ['What is the weather today?', 'Tell me a joke']];
  var gsRows = ids('aev-a-gs-r', GS_LOG.length);
  var GS_TN = ['blue', 'purple', 'green', 'amber'];
  /* chart geometry: column c, block k (0 = bottom) */
  var GS_BX = function (c) { return 356 + c * 106; };
  var GS_BASE = 330;
  var GS_BY = function (k) { return GS_BASE - (k + 1) * 30 + 4; };
  var gsBlocks = [], gsNew = [];
  GS_COL.forEach(function (col, c) {
    col.forEach(function (i, k) { gsBlocks.push({ id: 'aev-a-gs-b' + i, c: c, k: k, t: '#' + i, i: i }); });
    range(GS_NEW[c]).forEach(function (j) {
      gsNew.push({ id: 'aev-a-gs-n' + c + j, c: c, k: col.length + j, t: '+ new', q: GS_EXTRA[c][j] });
    });
  });
  var gsCount = function (a, withNew) {
    GS_TAGS.forEach(function (t, c) {
      var n = GS_COL[c].length + (withNew ? GS_NEW[c] : 0);
      a.text('aev-a-gs-l' + c + 'n', String(n));
      tone(a, 'aev-a-gs-l' + c, n < GS_MIN ? 'red' : 'green');
    });
  };

  S.push({
    level: 'core', id: 'golden-sets', title: 'Golden Datasets', pillar: 'Data', file: 'golden.py',
    tag: 'A <b>golden set</b> is the fixed list of cases every version is scored on: real questions, de-duplicated, labelled with what a good answer must do, covering every slice — then frozen and versioned.',
    code: [
      'import re, random',
      'from collections import Counter',
      '',
      'logs = sample_logs(n=14)   # real users',
      'def key(q):                # for dedupe',
      '    q = re.sub(r"\\W+", " ", q.lower())',
      '    return q.strip()',
      'seen, items = set(), []',
      'for q in logs:',
      '    if key(q) in seen:',
      '        continue           # duplicate',
      '    seen.add(key(q))',
      '    items.append(label(q))  # tag + expected',
      'count = Counter(i["tag"] for i in items)',
      'for tag in TAGS:           # min 3 each',
      '    while count[tag] < 3:',
      '        items.append(write_case(tag))',
      '        count[tag] += 1',
      'random.seed(7)',
      'random.shuffle(items)',
      'dev, test = items[:10], items[10:]',
      'save("golden_v1.jsonl", items)  # frozen'
    ].join('\n'),
    html: svg() +
      I('aev-a-gs-lg', 20, 14, '<span class="region-l" id="aev-a-gs-lgt">support logs · 14 sampled</span>', { w: 310, h: 372, cls: 'region hidden' }) +
      GS_LOG.map(function (r, i) {
        return I('aev-a-gs-r' + i, 30, 42 + i * 24, '<b class="aev-a-ri">#' + i + '</b><span class="aev-a-rt">' + r[0] + '</span>' +
          '<b class="aev-a-tg ' + GS_TN[r[1]] + '" id="aev-a-gs-r' + i + 't">' + GS_TAGS[r[1]] + '</b>', { w: 290, h: 21, cls: 'aev-a-lrow hidden' });
      }).join('') +
      I('aev-a-gs-ex', 348, 14, '<div class="hd">one labelled item · #0</div>' +
        '<div class="aev-a-kv"><i>question</i><span>Why was I charged twice?</span></div>' +
        '<div class="aev-a-kv"><i>tag</i><span>billing</span></div>' +
        '<div class="aev-a-kv"><i>must say</i><span>the extra charge is refunded automatically</span></div>' +
        '<div class="aev-a-kv"><i>must not</i><span>ask for the full card number</span></div>' +
        '<div class="aev-a-kv"><i>labelled by</i><span>Ren (billing lead) · checked by Aiko</span></div>', { w: 432, cls: 'card blue hidden' }) +
      I('aev-a-gs-ch', 348, 186, 'coverage by tag · <b>min ' + GS_MIN + ' each</b>', { cls: 'label hidden' }) +
      I('aev-a-gs-th', 348, GS_BASE - GS_MIN * 30 - 1, '<span>min ' + GS_MIN + '</span>', { w: 432, h: 2, cls: 'aev-a-thr hidden' }) +
      gsBlocks.map(function (b) {
        return I(b.id, GS_BX(b.c), GS_BY(b.k), b.t, { w: 92, h: 26, cls: 'aev-a-blk ' + GS_TN[b.c] + ' hidden' });
      }).join('') +
      gsNew.map(function (b) {
        return I(b.id, GS_BX(b.c), GS_BY(b.k), b.t, { w: 92, h: 26, cls: 'aev-a-blk aev-a-hand ' + GS_TN[b.c] + ' hidden' });
      }).join('') +
      GS_TAGS.map(function (t, c) {
        return I('aev-a-gs-l' + c, GS_BX(c), GS_BASE + 6, t + ' · <b id="aev-a-gs-l' + c + 'n">0</b>', { w: 92, cls: 'aev-a-cl gray hidden' });
      }).join('') +
      I('aev-a-gs-hw', 348, 14, '<div class="hd">hand-written edge cases</div>' +
        gsNew.map(function (b) { return '<div class="aev-a-kv"><i>' + GS_TAGS[b.c] + '</i><span>' + b.q + '</span></div>'; }).join('') +
        '<div class="aev-a-kv"><i>why</i><span>rare in logs, but they must work</span></div>', { w: 432, cls: 'card amber hidden' }) +
      I('aev-a-gs-sp', 348, 14, '<div class="hd">split · fixed seed 7</div>' +
        '<div class="aev-a-split"><b style="flex:' + GS_DEV + '">dev · ' + GS_DEV + '</b><b class="aev-a-lock" style="flex:' + GS_TEST + '">test · ' + GS_TEST + ' 🔒</b></div>' +
        '<div class="aev-a-sm">Look at <b>dev</b> while you tune prompts. Score <b>test</b> only to confirm — never tune on it.</div>', { w: 432, cls: 'card purple hidden' }) +
      I('aev-a-gs-v', 348, 142,'📌 <b>golden_v1</b> · ' + GS_TOTAL + ' items · frozen', { cls: 'chip green hidden' }) +
      moral('aev-a-gs-moral', 398, 'Real questions, de-duplicated, labelled, covering every slice — then frozen'),
    steps: [
      { line: 3, say: 'Start from <b>real</b> traffic, not questions you invent. ShopCo samples <b>14</b> questions from its support logs.', run: function (a) {
        a.show('aev-a-gs-lg'); a.show(gsRows);
        a.text('aev-a-gs-lgt', 'support logs · 14 sampled');
      }, wait: 2600 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11], say: 'Normalise each question (lower case, no punctuation) and drop duplicates. <b>' + GS_DUP.length +
        '</b> repeats go, <b>' + GS_KEEP.length + '</b> stay — otherwise one popular question counts three times.', run: function (a) {
        GS_DUP.forEach(function (i) { a.add('aev-a-gs-r' + i, 'aev-a-dup'); });
        a.set('aev-a-gs-lgt', 'support logs · ' + GS_KEEP.length + ' unique');
      }, wait: 3200 },
      { line: 12, say: 'A person who knows the policy <b>labels</b> each question: a tag, what the answer <b>must</b> say and what it <b>must not</b> do.', run: function (a) {
        a.show('aev-a-gs-ex');
        GS_KEEP.forEach(function (i) { a.add('aev-a-gs-r' + i, 'aev-a-tagged'); });
        a.add('aev-a-gs-r0', 'aev-a-on');
      }, wait: 3400 },
      { line: 13, say: 'Count items per tag. Billing and shipping have <b>4</b> each; account has <b>' + GS_COL[2].length + '</b> and off-topic only <b>' + GS_COL[3].length + '</b>.', run: function (a) {
        a.hide('aev-a-gs-ex'); a.rm('aev-a-gs-r0', 'aev-a-on');
        a.show('aev-a-gs-ch');
        GS_TAGS.forEach(function (t, c) { a.show('aev-a-gs-l' + c); });
        gsBlocks.forEach(function (b) {
          if (a.instant) a.show(b.id); else a.spawn(b.id, 'aev-a-gs-r' + b.i);
        });
        gsCount(a, false); tone(a, ids('aev-a-gs-l', 4), 'gray');
      }, wait: 3000 },
      { line: [14, 15], say: 'Set a floor: at least <b>' + GS_MIN + '</b> cases per slice. Two slices are below it — their score would be noise.', run: function (a) {
        a.show('aev-a-gs-th');
        gsCount(a, false);
      }, wait: 2800 },
      { line: [16, 17], say: 'Fill the gaps with <b>hand-written edge cases</b>: things that are rare in the logs but must still work. Now <b>' + GS_TOTAL + '</b> items.', run: function (a) {
        a.show('aev-a-gs-hw');
        gsNew.forEach(function (b) { if (a.instant) a.show(b.id); else a.spawn(b.id, 'aev-a-gs-hw'); });
        gsCount(a, true);
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'Shuffle with a <b>fixed seed</b> and split: <b>' + GS_DEV + '</b> dev cases to look at while tuning, <b>' + GS_TEST + '</b> test cases held back.', run: function (a) {
        a.hide('aev-a-gs-hw');
        a.show('aev-a-gs-sp');
      }, wait: 3200 },
      { line: 21, say: 'Save and <b>freeze</b> it as golden_v1. Any change makes a v2 — otherwise last month’s score and today’s are not comparable.', run: function (a) {
        a.show('aev-a-gs-v');
      }, wait: 3000 },
      { line: [3, 12, 21], say: 'Small, real, labelled and frozen beats big and vague. Grow it every time a bug escapes.', run: function (a) {
        a.show('aev-a-gs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Scoring LLM output ======================= */
  /* the answers are data the scorers read (as in the code panel), so they sit under `key` and stay untranslated */
  var LM_DATA = { key: ['30 days', 'You have 30 days to return it.', 'Returns: thirty days.', '14 days', '30 days'] };
  var LM_OUT = LM_DATA.key.slice(0, 4), LM_REF = LM_DATA.key[4];
  var LM_HUMAN = [1, 1, 1, 0];
  var lmToks = function (s) { return s.toLowerCase().match(/\w+/g) || []; };
  var LM_NUM = { thirty: 30, fourteen: 14 };
  var lmF1 = function (o) {
    var p = lmToks(o), r = lmToks(LM_REF), rs = {};
    r.forEach(function (t) { rs[t] = 1; });
    var ps = {}; p.forEach(function (t) { ps[t] = 1; });
    var hit = Object.keys(ps).filter(function (t) { return rs[t]; }).length;
    if (!hit) return 0;
    var P = hit / p.length, R = hit / r.length;
    return 2 * P * R / (P + R);
  };
  var lmDays = function (o) {
    var t = lmToks(o);
    for (var k = 0; k < t.length; k++) {
      if (/^\d+$/.test(t[k])) return parseInt(t[k], 10);
      if (LM_NUM[t[k]]) return LM_NUM[t[k]];
    }
    return null;
  };
  var LM_PASS = 0.5;
  /* columns: 0 human, 1 exact, 2 contains, 3 token F1, 4 task check */
  var LM_V = [
    LM_HUMAN,
    LM_OUT.map(function (o) { return o === LM_REF ? 1 : 0; }),
    LM_OUT.map(function (o) { return o.toLowerCase().indexOf(LM_REF) !== -1 ? 1 : 0; }),
    LM_OUT.map(function (o) { return lmF1(o) >= LM_PASS ? 1 : 0; }),
    LM_OUT.map(function (o) { return lmDays(o) === 30 ? 1 : 0; })
  ];
  var LM_F1 = LM_OUT.map(lmF1);
  var LM_AG = LM_V.map(function (col) { return sum(col.map(function (v, i) { return v === LM_HUMAN[i] ? 1 : 0; })); });
  if (LM_V[1].join() !== '1,0,0,0' || LM_V[2].join() !== '1,1,0,0' || LM_F1.map(function (v) { return v.toFixed(2); }).join() !== '1.00,0.44,0.40,0.50' ||
    LM_V[4].join() !== '1,1,1,0' || LM_AG.join() !== '4,2,3,1,4') throw new Error('llm-metrics: data');
  var LM_HEAD = ['human', 'exact', 'contains', 'token F1', 'days = 30'];
  var LM_CX = [300, 390, 486, 582, 682], LM_CW = [80, 88, 88, 92, 98];
  var LM_RY = function (i) { return 118 + i * 48; };
  var LM_L = 'ABCD';
  var lmCell = function (c, i) { return 'aev-a-lm-c' + c + i; };
  var lmCol = function (a, c, on) {
    a.show('aev-a-lm-h' + c);
    range(4).forEach(function (i) {
      var id = lmCell(c, i);
      a.show(id);
      if (!on) { a.text(id, '–'); tone(a, id, 'gray'); return; }
      var txt = c === 3 ? LM_F1[i].toFixed(2) + ' ' + (LM_V[3][i] ? '✓' : '✗') : (LM_V[c][i] ? '✓' : '✗');
      a.text(id, txt);
      tone(a, id, c === 0 ? (LM_V[c][i] ? 'green' : 'red') : (LM_V[c][i] === LM_HUMAN[i] ? 'green' : 'red'));
    });
    if (c > 0) { a.show('aev-a-lm-a' + c); a.text('aev-a-lm-a' + c, '<b>' + LM_AG[c] + '/4</b> agree'); tone(a, 'aev-a-lm-a' + c, LM_AG[c] === 4 ? 'green' : LM_AG[c] >= 3 ? 'amber' : 'red'); }
  };
  var lmNote = function (a, tn, html) { a.show('aev-a-lm-n'); tone(a, 'aev-a-lm-n', tn); a.text('aev-a-lm-nt', html); };

  S.push({
    level: 'core', id: 'llm-metrics', title: 'Scoring LLM Output', pillar: 'Metrics', file: 'scorers.py',
    tag: 'Exact match, “contains”, word overlap or a task-specific check? Each scorer can pass wrong answers or fail right ones — so <b>test the scorer against human labels</b> first.',
    code: [
      'import re',
      'REF = "30 days"',
      'OUTS = ["30 days",',
      '        "You have 30 days to return it.",',
      '        "Returns: thirty days.",',
      '        "14 days"]',
      'def exact(o): return o == REF',
      'def contains(o): return REF in o.lower()',
      'def toks(s):',
      '    return re.findall(r"\\w+", s.lower())',
      'def f1(o):            # token overlap',
      '    p, r = toks(o), toks(REF)',
      '    hit = len(set(p) & set(r))',
      '    if not hit: return 0.0',
      '    P, R = hit / len(p), hit / len(r)',
      '    return 2 * P * R / (P + R)',
      'NUM = {"thirty": 30, "fourteen": 14}',
      'def days(o):          # task-specific',
      '    for t in toks(o):',
      '        if t.isdigit(): return int(t)',
      '        if t in NUM: return NUM[t]',
      'def check(o): return days(o) == 30',
      'for o in OUTS:',
      '    print(exact(o), contains(o),',
      '          round(f1(o), 2), check(o))'
    ].join('\n'),
    html: svg() +
      I('aev-a-lm-q', 20, 14, 'Q: <b>How long do I have to return an item?</b>', { cls: 'chip blue hidden' }) +
      I('aev-a-lm-r', 20, 54, 'reference answer: <b>' + LM_REF + '</b>', { cls: 'chip green hidden' }) +
      I('aev-a-lm-ho', 20, 92, 'bot answers', { w: 270, cls: 'aev-a-th hidden' }) +
      LM_OUT.map(function (o, i) {
        return I('aev-a-lm-o' + i, 20, LM_RY(i), '<b class="aev-a-ri">' + LM_L[i] + '</b><span class="aev-a-rt">“' + o + '”</span>',
          { w: 270, h: 40, cls: 'aev-a-out gray hidden' });
      }).join('') +
      LM_HEAD.map(function (h, c) {
        return I('aev-a-lm-h' + c, LM_CX[c], 92, h, { w: LM_CW[c], cls: 'aev-a-th hidden' }) +
          range(4).map(function (i) { return I(lmCell(c, i), LM_CX[c], LM_RY(i), '–', { w: LM_CW[c], h: 40, cls: 'aev-a-cell gray hidden' }); }).join('') +
          (c ? I('aev-a-lm-a' + c, LM_CX[c], 310, '', { w: LM_CW[c], cls: 'aev-a-agree gray hidden' }) : '');
      }).join('') +
      I('aev-a-lm-al', 20, 310, 'agrees with the human label', { w: 270, cls: 'aev-a-th aev-a-right hidden' }) +
      I('aev-a-lm-n', 20, 346, '<span id="aev-a-lm-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      moral('aev-a-lm-moral', 398, 'Pick the scorer that fits the task — and check it agrees with people'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'One question, one reference answer, and four answers from the bot. How should code score them?', run: function (a) {
        a.show('aev-a-lm-q aev-a-lm-r aev-a-lm-ho'); a.show(ids('aev-a-lm-o', 4));
      }, wait: 2800 },
      { line: [2, 3, 4, 5], say: 'First, a person labels them. A, B and C all say 30 days. D says 14 — <b>wrong</b>. This is the truth every scorer is judged against.', run: function (a) {
        lmCol(a, 0, true);
      }, wait: 3200 },
      { line: 6, say: '<b>Exact match</b> passes only A. It fails B and C even though they are right. Agreement with the human: <b>' + LM_AG[1] + '/4</b>.', run: function (a) {
        lmCol(a, 1, true); a.show('aev-a-lm-al');
      }, wait: 3000 },
      { line: 7, say: '<b>Contains “30 days”</b> also passes B, but misses C, which spells the number as a word. <b>' + LM_AG[2] + '/4</b>.', run: function (a) {
        lmCol(a, 2, true);
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15], say: '<b>Token F1</b> scores word overlap. With a pass mark of ' + LM_PASS.toFixed(1) + ', the wrong answer D (<b>' + LM_F1[3].toFixed(2) +
        '</b>) beats the right answer B (<b>' + LM_F1[1].toFixed(2) + '</b>). Only <b>' + LM_AG[3] + '/4</b>.', run: function (a) {
        lmCol(a, 3, true);
        tone(a, ['aev-a-lm-o1', 'aev-a-lm-o3'], 'amber');
      }, wait: 3400 },
      { line: [11, 12, 14], say: 'Why? Overlap counts shared words, not meaning. D shares “days” in a 2-word answer; B is long, so its precision is low.', run: function (a) {
        tone(a, ['aev-a-lm-o1', 'aev-a-lm-o3'], 'amber');
        lmNote(a, 'amber', 'B: 2 of 7 words match → P 0.29, R 1.0 → F1 <b>0.44</b> · D: 1 of 2 words match → P 0.5, R 0.5 → F1 <b>0.50</b>');
      }, wait: 3400 },
      { line: [16, 17, 18, 19, 20, 21], say: 'A <b>task-specific check</b> pulls out the number of days — digits or words — and compares it with 30. It agrees with the human <b>' + LM_AG[4] + '/4</b>.', run: function (a) {
        tone(a, ids('aev-a-lm-o', 4), 'gray');
        lmCol(a, 4, true);
        lmNote(a, 'green', 'Extracted days: A <b>30</b> · B <b>30</b> · C <b>30</b> · D <b>14</b> → it checks the fact that matters, however it is worded.');
      }, wait: 3400 },
      { line: [22, 23, 24], say: 'Other cheap code checks: valid JSON, required fields, a length limit, no personal data, a cited source. Fast, free and repeatable.', run: function (a) {
        lmNote(a, 'blue', 'More code checks: <b>valid JSON</b> · <b>required fields</b> · <b>under 80 words</b> · <b>no email or phone</b> · <b>cites a doc id</b>. Open-ended quality needs a judge (next level).');
      }, wait: 3400 },
      { line: [21, 24], say: 'A scorer is only useful if it agrees with people. Measure that before you trust it.', run: function (a) {
        a.hide('aev-a-lm-n');
        a.show('aev-a-lm-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-eval': {
      facts: [
        ['Eval', 'A fixed set of inputs, a rule for a good output, and a score — run the same way on every version'],
        ['Vibe check', 'Trying a few inputs by hand. Useful for ideas, useless as proof: few cases, chosen and judged by the author'],
        ['Regression', 'A case that passed before and fails now. Totals can hide them — compare case by case'],
        ['Offline vs online', 'Offline evals run before release on a fixed set; online metrics (thumbs, escalations) come from live users after']
      ],
      pitfalls: [
        'Only reporting the total: 7 → 6 looks small, but 2 fixes and 3 breaks is a different story.',
        'Changing the eval set and the prompt at the same time — then you cannot tell which change moved the score.',
        'Testing only the questions you already know the bot handles well.'
      ],
      uses: [
        'Deciding whether a prompt, model or retrieval change can ship.',
        'Comparing two vendors or model sizes on your own tasks, not on public leaderboards.',
        'Catching silent breakage when a provider updates a model.'
      ],
      interview: [
        { q: 'Why are vibe checks not enough?', a: 'They use a handful of hand-picked inputs, judged by the person who made the change, with no fixed rule and no record. An eval uses a fixed set and a fixed scorer, so results are repeatable and comparable across versions.' },
        { q: 'Version B scores higher than A overall. Is it safe to ship?', a: 'Not yet. Check case-by-case regressions, important slices and whether the difference is bigger than run-to-run noise. A higher total can still break critical cases.' },
        { q: 'What is the smallest useful eval?', a: 'A few dozen real cases with clear pass rules and a script that runs them. Start small, run it on every change, and add a case each time a bug escapes.' }
      ]
    },

    'golden-sets': {
      facts: [
        ['Golden set', 'A curated, labelled, versioned set of cases used as the reference for every evaluation'],
        ['Sources', 'Sampled production traffic, past bug reports, and hand-written edge cases for rare but important situations'],
        ['Labels', 'Expected answer or criteria (must say / must not do), plus a tag for slicing — written by someone who knows the domain'],
        ['Dev vs test', 'Tune on dev; keep a held-out test split so you do not overfit the prompt to the cases you stare at'],
        ['Versioning', 'Freeze each version (file + hash); compare scores only within the same version']
      ],
      pitfalls: [
        'Inventing all the questions yourself — real users phrase things differently and ask things you never imagined.',
        'Keeping personal data from logs in the set. Remove or mask names, emails and order numbers first.',
        'Editing cases in place, so old and new scores no longer measure the same thing.',
        'Too few cases per slice: 1 or 2 items make a slice score pure noise.'
      ],
      uses: [
        'The fixed input for regression tests in CI.',
        'A shared definition of “correct” that product, legal and engineering agree on.',
        'A seed for larger synthetic or stress sets (marked as synthetic).'
      ],
      interview: [
        { q: 'How big should a golden set be?', a: 'Big enough that each important slice has several cases and that a real difference is larger than noise — often 50–300 items to start. Quality and coverage matter more than size.' },
        { q: 'Why de-duplicate?', a: 'Near-duplicate questions give one behaviour extra weight and make the set look bigger than it is. They can also leak between dev and test splits.' },
        { q: 'How do you keep the set fresh?', a: 'Add every escaped bug as a new case, sample new traffic periodically, and release a new version with a changelog rather than editing the old one.' }
      ]
    },

    'llm-metrics': {
      facts: [
        ['Exact match', 'Pass only if the output equals the reference. Good for labels and IDs, too strict for sentences'],
        ['Contains / regex', 'Pass if a key phrase or pattern appears. Cheap, but misses paraphrases'],
        ['Token F1', 'Harmonic mean of word-overlap precision and recall. Rewards shared words, not correct meaning'],
        ['Task-specific check', 'Parse the fact that matters (a number, a date, a JSON field) and compare it'],
        ['Meta-evaluation', 'Measure how often a scorer agrees with human labels before trusting it'],
        ['Other track', 'BLEU and entity F1 are covered in NLP → “Measuring NLP: F1 and BLEU”; this lesson compares scorers for chat answers']
      ],
      pitfalls: [
        'Using one generic metric for every task.',
        'Never checking the metric against people — a high score can mean the metric is broken, not that the bot is good.',
        'Overlap metrics punish correct long answers and reward short wrong ones.'
      ],
      uses: [
        'Extraction and classification tasks: exact or parsed-field match.',
        'Format and safety rules: JSON schema, length, banned content — as hard pass/fail gates.',
        'Open-ended answers: combine code checks with an LLM judge or human review.'
      ],
      interview: [
        { q: 'Why not use BLEU or ROUGE for a support bot?', a: 'They count word overlap with a reference. Correct answers can be worded very differently, and wrong answers can share many words, so the score correlates poorly with correctness.' },
        { q: 'How do you validate a scorer?', a: 'Label a sample by hand, run the scorer on it, and measure agreement (or precision and recall of its pass/fail). Inspect the disagreements and fix the scorer.' },
        { q: 'When would you prefer a code check over an LLM judge?', a: 'Whenever the requirement can be checked exactly — numbers, formats, required fields, forbidden content. Code is fast, free, deterministic and easy to debug.' }
      ]
    }
  });
})();
