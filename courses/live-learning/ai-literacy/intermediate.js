/* AI Literacy for Non-engineers track — Intermediate (level 'mid'): what training data means, why models
 * hallucinate, bias in data, images / voice / deepfakes.
 * Stage is 800 x 450 px. Notes are [key, text] pairs; steps find their lines by key with `at` (throws if missing).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Classes and ids start with tailiteracy-m- (kit: tailiteracy-k- in core.css; CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var bar = function (id, label) {
    return '<div class="tailiteracy-k-brow"><span>' + label + '</span><div class="tailiteracy-k-track"><i class="tailiteracy-k-fill" id="' + id +
      '"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, pct, t, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt || pct + '%'); tone(a, id, t || 'blue'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'tailiteracy-k-off'); else a.rm(ids, 'tailiteracy-k-off'); };
  var S = [];

  /* ======================= 1. What "training data" means ======================= */
  var n1 = notes('training-data', [
    ['h1', '# What “Training Data” Means'],
    ['p1', 'The examples a model learned from'],
    ['b1', ''],
    ['h2', '# Where it comes from'],
    ['s1', '- Public web pages, books and articles'],
    ['s2', '- Photos with captions'],
    ['s3', '- Examples labelled or rated by people'],
    ['b2', ''],
    ['h3', '# Cleaning'],
    ['c1', '- Copies, spam and personal details removed'],
    ['c2', '- Quality matters more than size'],
    ['b3', ''],
    ['h4', '# What it cannot know'],
    ['k1', '- Anything after its cut-off date'],
    ['k2', '- Your company’s own files'],
    ['k3', '- Topics that were rare in the data'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- It knows only what was in its data, up to its cut-off']
  ]);
  /* fictional model "ExampleBot": data mix in % */
  var MIX = [['Public web pages', 62], ['Books and articles', 18], ['Photos with captions', 12], ['Labelled by people', 8]];
  /* per 100 pages collected: removed as copies, spam, personal details */
  var CLEAN = [['copies', 25], ['spam', 10], ['personal details', 5]];
  var KEPT = 100 - sum(CLEAN.map(function (c) { return c[1]; }));
  /* not in the data: [label, share %] */
  var MISSING = [['Yesterday’s news', 0], ['PaperKite’s price list', 0], ['Texts in rare languages', 2]];
  if (sum(MIX.map(function (m) { return m[1]; })) !== 100 || KEPT !== 60) throw new Error('training-data: data');
  var YEARS = [2022, 2023, 2024, 2025, 2026], CUT = 2025.25; /* data ends at the end of March 2025 */
  var yPct = function (y) { return Math.round((y - YEARS[0]) / (YEARS[YEARS.length - 1] - YEARS[0]) * 100); };
  var p1 = painter('tailiteracy-m-t-s0 tailiteracy-m-t-s1 tailiteracy-m-t-s2 tailiteracy-m-t-s3 tailiteracy-m-t-bk tailiteracy-m-t-md ' +
    'tailiteracy-m-t-tl tailiteracy-m-t-ms tailiteracy-m-t-moral');
  var SRC = 'tailiteracy-m-t-s0 tailiteracy-m-t-s1 tailiteracy-m-t-s2 tailiteracy-m-t-s3';
  /* the whole data picture: sources wired in (with shares?), cleaning shown?, timeline filled?, missing bars? */
  var data = function (a, o) {
    MIX.forEach(function (m, k) {
      a.css('tailiteracy-m-t-x' + k, 'width', (o.mix ? m[1] : 0) + '%');
      a.text('tailiteracy-m-t-p' + k, o.mix ? m[1] + '%' : '');
      if (o.src) a.draw('tailiteracy-m-t-l' + k); else a.rm('tailiteracy-m-t-l' + k, 'drawn');
    });
    a.draw('tailiteracy-m-t-l4');
    off(a, 'tailiteracy-m-t-cl', !o.clean);
    a.css('tailiteracy-m-t-kn', 'width', (o.tl ? yPct(CUT) : 0) + '%');
    MISSING.forEach(function (m, k) { setBar(a, 'tailiteracy-m-t-m' + k, o.ms ? Math.max(m[1], 1) : 0, 'red', m[1] + '%'); });
  };
  var ALLON = { src: 1, mix: 1, clean: 1, tl: 1, ms: 1 };
  S.push({
    level: 'mid', id: 'training-data', title: 'What “Training Data” Means', pillar: 'Data', file: 'training-data.md',
    tag: '<b>Training data</b> is the pile of examples a model learned from: what is in it, and what is not.',
    code: n1.code,
    html:
      svg(MIX.map(function (m, k) { return wire('tailiteracy-m-t-l' + k, 'M 208 ' + (36 + k * 54) + ' L 254 92'); }).join('') +
        wire('tailiteracy-m-t-l4', 'M 504 60 L 552 60')) +
      MIX.map(function (m, k) {
        return I('tailiteracy-m-t-s' + k, 20, 14 + k * 54, '<div class="tailiteracy-m-src">' + m[0] + '<small id="tailiteracy-m-t-p' + k + '"></small></div>',
          { w: 186, cls: 'card ' + ['blue', 'purple', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('tailiteracy-m-t-bk', 258, 14, '<div class="hd">Training data</div><div class="tailiteracy-k-sub">ExampleBot’s mix of examples</div>' +
        '<div class="tailiteracy-m-stack">' + MIX.map(function (m, k) { return '<i class="tailiteracy-m-s' + k + '" id="tailiteracy-m-t-x' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="tailiteracy-m-leg">' + MIX.map(function (m, k) { return '<span><i class="tailiteracy-m-s' + k + '"></i>' + m[1] + '%</span>'; }).join('') + '</div>' +
        '<div id="tailiteracy-m-t-cl"><div class="tailiteracy-k-line tailiteracy-k-bad">Removed per 100 pages: ' +
        CLEAN.map(function (c) { return c[1] + ' ' + c[0]; }).join(' · ') + '</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Kept: ' + KEPT + ' of 100</div></div>',
        { w: 246, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-t-md', 558, 14, '<div class="hd">Model: ExampleBot</div><div class="tailiteracy-k-sub">Patterns learned from the data</div>',
        { w: 222, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-t-tl', 20, 250, '<div class="hd">What it knows, by date</div><div class="tailiteracy-m-tl">' +
        '<div class="tailiteracy-m-axis"></div><div class="tailiteracy-m-known" id="tailiteracy-m-t-kn"></div>' +
        YEARS.map(function (y) { return '<span class="tailiteracy-m-yr" style="left:' + yPct(y) + '%">' + y + '</span>'; }).join('') +
        '<div class="tailiteracy-m-cut" style="left:' + yPct(CUT) + '%"></div><span class="tailiteracy-m-cutl" style="right:calc(' + (100 - yPct(CUT)) + '% + 8px)">cut-off: March 2025</span></div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">“What did PaperKite launch last week?” It cannot know.</div>',
        { w: 500, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-t-ms', 558, 126, '<div class="hd">Share of the data</div>' +
        MISSING.map(function (m, k) { return bar('tailiteracy-m-t-m' + k, m[0]); }).join('') +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">Rare in the data = weak answers</div>',
        { w: 222, cls: 'card red tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-t-moral', 'A model knows only what was in its data, up to its cut-off date'),
    steps: [
      { line: n1.at('h1', 'p1'), say: '<b>Training data</b> is the pile of examples a model learned from. Everything it can do comes from there.', run: function (a) {
        p1(a, 'tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, {});
      }, wait: 3200 },
      { line: n1.at('h2', 's1', 's2'), say: 'For a chatbot like ExampleBot it comes from <b>public web pages, books and articles</b>, and for pictures, <b>photos with captions</b>.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1 });
        a.send('tailiteracy-m-t-s0', 'tailiteracy-m-t-bk', 'text'); a.later(300, function () { a.send('tailiteracy-m-t-s2', 'tailiteracy-m-t-bk', 'photo'); });
      }, wait: 3800 },
      { line: n1.at('s1', 's2', 's3'), say: 'The mix matters. In ExampleBot’s data, web pages are <b>62%</b>, books 18%, captioned photos 12% and examples labelled by people 8%.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1, mix: 1 });
      }, wait: 4000 },
      { line: n1.at('s3'), say: 'The <b>labelled</b> part is human work: people mark photos, rate answers and write good examples. Their choices shape the model too.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1, mix: 1 }); a.flash('tailiteracy-m-t-s3');
      }, wait: 3600 },
      { line: n1.at('h3', 'c1', 'c2'), say: 'Raw data is messy. Of every 100 pages, 25 copies, 10 spam and 5 with personal details are removed: <b>60</b> are kept. Clean beats big.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1, mix: 1, clean: 1 }); a.flash('tailiteracy-m-t-cl');
      }, wait: 4000 },
      { line: n1.at('h4', 'k1'), say: 'Collection stops at a <b>cut-off date</b>. ExampleBot’s data ends in March 2025, so it cannot know what happened last week.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl'); data(a, { src: 1, mix: 1, clean: 1, tl: 1 });
      }, wait: 4000 },
      { line: n1.at('k2', 'k3'), say: 'Some things are simply <b>not in the data</b>: yesterday’s news, your company’s price list. Rare topics get weak answers.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl tailiteracy-m-t-ms'); data(a, ALLON);
      }, wait: 4000 },
      { line: n1.at('k2'), say: 'That is why company AI tools connect the model to <b>your own documents</b>: the model brings language skill, the documents bring the facts.', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl tailiteracy-m-t-ms'); data(a, ALLON); a.flash('tailiteracy-m-t-md');
      }, wait: 3800 },
      { line: n1.at('h5', 't1'), say: 'Before you trust an answer, ask: was this likely <b>in its data</b>, and is it <b>older than its cut-off</b>?', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl tailiteracy-m-t-ms tailiteracy-m-t-moral'); data(a, ALLON);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Why models hallucinate ======================= */
  var n2 = notes('why-hallucinate', [
    ['h1', '# Why Models Hallucinate'],
    ['p1', 'Hallucination: a confident answer that is made up'],
    ['b1', ''],
    ['h2', '# How it happens'],
    ['w1', '- It predicts what an answer looks like'],
    ['w2', '- Gaps are filled in, not flagged'],
    ['w3', '- It was trained to sound helpful'],
    ['b2', ''],
    ['h3', '# Where it bites'],
    ['x1', '- Sources, quotes and links'],
    ['x2', '- Names, numbers and dates'],
    ['b3', ''],
    ['h4', '# Make it rarer'],
    ['f1', '- Give it the source text'],
    ['f2', '- Ask it to quote where each fact came from'],
    ['f3', '- Tell it “say if you are not sure”'],
    ['f4', '- Check anything you will rely on'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Fluent is not the same as checked']
  ]);
  /* the bot's three citations: [text, exists?] */
  var CITES = [
    ['Sato & Lee (2021), “Flexible Work and Team Output”', true],
    ['Ogawa (2020), “Hybrid Offices in Practice”', true],
    ['Kimura (2019), “Remote Teams in Tokyo Firms”', false]
  ];
  var PIECES = ['Surname & Surname', '(2019)', '“… Work and …”', '“… Teams in …”', 'Journal of …'];
  /* Mina's test: 20 questions each way, answers with an invented detail */
  var TEST_N = 20, BAD_PLAIN = 3, BAD_SRC = 1;
  var pc = function (n) { return Math.round(n / TEST_N * 100); };
  if (CITES.filter(function (c) { return !c[1]; }).length !== 1 || pc(BAD_PLAIN) !== 15 || pc(BAD_SRC) !== 5) throw new Error('why-hallucinate: data');
  var p2 = painter('tailiteracy-m-h-chat tailiteracy-m-h-pool tailiteracy-m-h-why tailiteracy-m-h-test tailiteracy-m-h-fix tailiteracy-m-h-moral');
  var cites = function (a, n, checked) {
    CITES.forEach(function (c, k) {
      var id = 'tailiteracy-m-h-c' + k;
      off(a, id, k >= n);
      a.rm(id, 'tailiteracy-k-ok tailiteracy-k-bad');
      off(a, 'tailiteracy-m-h-ok' + k + ' tailiteracy-m-h-no' + k, true);
      if (k < checked) { a.add(id, c[1] ? 'tailiteracy-k-ok' : 'tailiteracy-k-bad'); off(a, (c[1] ? 'tailiteracy-m-h-ok' : 'tailiteracy-m-h-no') + k, false); }
    });
  };
  var test = function (a) {
    setBar(a, 'tailiteracy-m-h-b0', pc(BAD_PLAIN), 'red', BAD_PLAIN + ' / ' + TEST_N);
    setBar(a, 'tailiteracy-m-h-b1', pc(BAD_SRC), 'green', BAD_SRC + ' / ' + TEST_N);
  };
  S.push({
    level: 'mid', id: 'why-hallucinate', title: 'Why Models Hallucinate', pillar: 'Limits', file: 'hallucinate.md',
    tag: 'A model predicts what a good answer <b>looks like</b>, so when it lacks facts it fills the gap with something plausible.',
    code: n2.code,
    html:
      I('tailiteracy-m-h-chat', 20, 14, '<div class="hd">Mina asks a chatbot</div>' +
        '<div class="tailiteracy-k-line">Mina: Give me three studies on hybrid work in Japan.</div>' +
        CITES.map(function (c, k) {
          return '<div class="tailiteracy-k-line tailiteracy-m-cite" id="tailiteracy-m-h-c' + k + '"><span>' + c[0] + '</span>' +
            '<span class="tailiteracy-k-tag green" id="tailiteracy-m-h-ok' + k + '">found ✓</span><span class="tailiteracy-k-tag red" id="tailiteracy-m-h-no' + k + '">does not exist ✗</span></div>';
        }).join(''), { w: 450, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-h-pool', 490, 14, '<div class="hd">Shapes it has seen millions of times</div><div class="tailiteracy-k-chips">' +
        PIECES.map(function (p) { return '<span class="chip purple">' + p + '</span>'; }).join('') + '</div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:8px">It joins likely pieces into something that looks like a real study.</div>',
        { w: 290, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-h-why', 490, 14, '<div class="hd">Why it happens</div>' +
        '<div class="tailiteracy-k-line">It predicts what an answer looks like</div>' +
        '<div class="tailiteracy-k-line">It fills gaps instead of saying “I don’t know”</div>' +
        '<div class="tailiteracy-k-line">It was trained to sound helpful</div>', { w: 290, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-h-test', 20, 238, '<div class="hd">Mina’s test: answers with an invented detail</div>' +
        bar('tailiteracy-m-h-b0', 'Question only') + bar('tailiteracy-m-h-b1', 'With source + “say if unsure”'),
        { w: 450, cls: 'card gray tailiteracy-k-wrap hidden', style: '--tailiteracy-lw:180px;' }) +
      I('tailiteracy-m-h-fix', 490, 190, '<div class="hd">Make it rarer</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Give it the source text</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Ask for the quote behind each fact</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Allow “I am not sure”</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Check names, numbers, links</div>', { w: 290, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-h-moral', 'Fluent is not the same as checked'),
    steps: [
      { line: n2.at('h1'), say: 'Mina needs background for a report. She asks a chatbot for <b>three studies</b> on hybrid work in Japan.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat'); cites(a, 0, 0);
      }, wait: 3200 },
      { line: n2.at('h1'), say: 'In two seconds it lists three neat citations: authors, years, titles. They <b>look</b> exactly like real studies.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat'); cites(a, 3, 0); a.flash('tailiteracy-m-h-c0 tailiteracy-m-h-c1 tailiteracy-m-h-c2');
      }, wait: 3400 },
      { line: n2.at('h2', 'w1'), say: 'How did it write them? From <b>shapes</b> it has seen millions of times: “Surname (year), Title”. It predicts the pieces.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-pool'); cites(a, 3, 0);
      }, wait: 3800 },
      { line: n2.at('x1'), say: 'Mina checks each one in the library database. The first two <b>exist</b>.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-pool'); cites(a, 3, 2);
      }, wait: 3200 },
      { line: n2.at('p1', 'x1', 'x2'), say: 'The third <b>does not exist</b>. Real-sounding author, real-sounding title, invented. That is a <b>hallucination</b>.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-pool'); cites(a, 3, 3); a.flash('tailiteracy-m-h-c2');
      }, wait: 3800 },
      { line: n2.at('w1', 'w2', 'w3'), say: 'Why? It predicts what an answer looks like, it <b>fills gaps</b> instead of flagging them, and it was trained to sound helpful.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-why'); cites(a, 3, 3);
      }, wait: 4000 },
      { line: n2.at('h4', 'f1', 'f3'), say: 'Mina tests 20 questions. Question only: <b>3 of 20</b> answers had an invented detail. With the source and “say if unsure”: <b>1 of 20</b>.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-why tailiteracy-m-h-test'); cites(a, 3, 3); test(a);
      }, wait: 4200 },
      { line: n2.at('f1', 'f2', 'f3', 'f4'), say: 'Rarer, not zero. So she also asks for the <b>quote</b> behind each fact and checks names, numbers and links herself.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-test tailiteracy-m-h-fix'); cites(a, 3, 3); test(a);
      }, wait: 4000 },
      { line: n2.at('h5', 't1'), say: 'A smooth answer is not a checked answer. <b>Verify</b> anything you will rely on or pass on.', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-test tailiteracy-m-h-fix tailiteracy-m-h-moral'); cites(a, 3, 3); test(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Bias in data ======================= */
  var n3 = notes('bias-in-data', [
    ['h1', '# Bias in Data'],
    ['p1', 'A model copies the patterns in past decisions'],
    ['b1', ''],
    ['h2', '# The example'],
    ['e1', '- Past hiring: fewer offers after a career gap'],
    ['e2', '- The model learns “gap = lower score”'],
    ['e3', '- It repeats the old habit, even more strongly'],
    ['b2', ''],
    ['h3', '# Why deleting a column is not enough'],
    ['d1', '- Other details can stand in for it'],
    ['d2', '- e.g. “years since last job”'],
    ['b3', ''],
    ['h4', '# What to do'],
    ['f1', '- Compare results for each group'],
    ['f2', '- Fix or balance the examples'],
    ['f3', '- A person reviews rejections'],
    ['f4', '- Keep checking after launch'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- AI repeats the past unless you check it']
  ]);
  /* Sakura Systems' past decisions (5 years) and the model's new shortlist; fictional */
  var PAST = [['No career gap', 200, 60], ['Career gap', 100, 10]];
  var NEW = [['No career gap', 100, 32], ['Career gap', 50, 3]];
  var rate = function (r) { return Math.round(r[2] / r[1] * 100); };
  var CUTOFF = 60, AIKO = 41;
  var RATIO = Math.round(rate(NEW[1]) / rate(NEW[0]) * 100) / 100;
  if (rate(PAST[0]) !== 30 || rate(PAST[1]) !== 10 || rate(NEW[0]) !== 32 || rate(NEW[1]) !== 6 || RATIO !== 0.19 || AIKO >= CUTOFF) throw new Error('bias-in-data: data');
  var p3 = painter('tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px tailiteracy-m-b-fix tailiteracy-m-b-moral');
  var past = function (a, on) { PAST.forEach(function (r, k) { setBar(a, 'tailiteracy-m-b-p' + k, on ? rate(r) : 0, k ? 'red' : 'blue', on ? rate(r) + '%' : ''); }); };
  var newr = function (a) { NEW.forEach(function (r, k) { setBar(a, 'tailiteracy-m-b-n' + k, rate(r), k ? 'red' : 'blue'); }); };
  var aiko = function (a, on) { setBar(a, 'tailiteracy-m-b-as', on ? AIKO : 0, 'red', on ? String(AIKO) : ''); off(a, 'tailiteracy-m-b-ar', !on); };
  S.push({
    level: 'mid', id: 'bias-in-data', title: 'Bias in Data', pillar: 'Fairness', file: 'bias.md',
    tag: 'A model trained on past decisions <b>copies their habits</b>, unfair ones included, unless someone checks.',
    code: n3.code,
    html:
      I('tailiteracy-m-b-past', 20, 14, '<div class="hd">Sakura Systems: past offers (5 years)</div>' +
        PAST.map(function (r, k) { return bar('tailiteracy-m-b-p' + k, r[0]); }).join('') +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">' + PAST[0][2] + ' of ' + PAST[0][1] + ' vs ' + PAST[1][2] + ' of ' + PAST[1][1] + ' applicants got an offer</div>',
        { w: 360, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-md', 400, 14, '<div class="hd">What the model learned</div><div class="tailiteracy-k-line tailiteracy-k-bad">career gap → lower score</div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">Nobody wrote this rule. It came from the examples.</div>', { w: 380, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-ak', 400, 136, '<div class="hd">New applicant: Aiko</div>' +
        '<div class="tailiteracy-k-sub">Strong skills · 2-year gap caring for a parent</div>' + bar('tailiteracy-m-b-as', 'Model score') +
        '<div class="tailiteracy-k-sub">Cut-off for interview: ' + CUTOFF + '</div>' +
        '<div class="tailiteracy-m-flag" id="tailiteracy-m-b-ar"><span class="tailiteracy-k-tag red">rejected automatically</span></div>',
        { w: 380, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-new', 20, 152, '<div class="hd">Model’s shortlist, 150 new applicants</div>' +
        NEW.map(function (r, k) { return bar('tailiteracy-m-b-n' + k, r[0]); }).join('') +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">' + NEW[0][2] + ' of ' + NEW[0][1] + ' vs ' + NEW[1][2] + ' of ' + NEW[1][1] + ' · ratio ' + RATIO + '</div>',
        { w: 360, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-px', 20, 278, '<div class="hd">Delete the “gap” column?</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">“years since last job” still gives it away</div>', { w: 360, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-fix', 400, 278, '<div class="hd">What to do</div><div class="tailiteracy-m-grid2">' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Compare results by group</div><div class="tailiteracy-k-line tailiteracy-k-ok">Fix the examples</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Human reviews rejections</div><div class="tailiteracy-k-line tailiteracy-k-ok">Keep checking</div></div>',
        { w: 380, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-b-moral', 'AI repeats the past unless you check its results'),
    steps: [
      { line: n3.at('h1', 'p1'), say: 'Sakura Systems wants AI to pre-screen job applications. It will learn from <b>five years of past decisions</b>.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past'); past(a, false);
      }, wait: 3200 },
      { line: n3.at('h2', 'e1'), say: 'The past data: <b>30%</b> of applicants without a career gap got an offer, but only <b>10%</b> of those with a gap.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past'); past(a, true);
      }, wait: 3800 },
      { line: n3.at('e1'), say: 'Were people with gaps worse at the job? No sign of that. Past managers were simply <b>wary of gaps</b>: a human habit.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past'); past(a, true); a.flash('tailiteracy-m-b-p1');
      }, wait: 3600 },
      { line: n3.at('e2'), say: 'The model finds the pattern: <b>career gap → lower score</b>. Nobody wrote that rule; it came from the examples.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md'); past(a, true);
      }, wait: 3600 },
      { line: n3.at('e2'), say: 'Aiko applies: strong skills, a 2-year gap caring for a parent. Score <b>41</b>, below the cut-off of 60. Rejected, unseen by a person.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak'); past(a, true); aiko(a, true);
      }, wait: 4000 },
      { line: n3.at('e3'), say: 'Across 150 new applicants: <b>32%</b> vs <b>6%</b> shortlisted. The model made the old gap even <b>bigger</b>.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new'); past(a, true); aiko(a, true); newr(a);
      }, wait: 4000 },
      { line: n3.at('h3', 'd1', 'd2'), say: 'Just delete the “gap” column? Other details, like <b>years since last job</b>, stand in for it. The pattern sneaks back.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px'); past(a, true); aiko(a, true); newr(a);
      }, wait: 4000 },
      { line: n3.at('h4', 'f1', 'f2', 'f3', 'f4'), say: '<b>Compare results by group</b> before launch, fix the examples, have a person review rejections, and keep checking.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px tailiteracy-m-b-fix'); past(a, true); aiko(a, true); newr(a);
      }, wait: 4000 },
      { line: n3.at('h5', 't1'), say: 'Data is a record of past choices. AI <b>repeats the past</b> unless someone checks who it leaves out.', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px tailiteracy-m-b-fix tailiteracy-m-b-moral'); past(a, true); aiko(a, true); newr(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Images, voice and deepfakes ======================= */
  var n4 = notes('images-voice-deepfakes', [
    ['h1', '# Images, Voice and Deepfakes'],
    ['p1', 'The same idea, learning from examples'],
    ['b1', ''],
    ['h2', '# Pictures'],
    ['i1', '- Learned from millions of captioned photos'],
    ['i2', '- Starts from noise, cleans it toward the words'],
    ['i3', '- The result is new: it was never photographed'],
    ['b2', ''],
    ['h3', '# Voices'],
    ['v1', '- A short recording can be enough to copy a voice'],
    ['b3', ''],
    ['h4', '# Deepfakes'],
    ['d1', '- Fake video or voice of a real person'],
    ['d2', '- Warning signs: urgent, secret, unusual'],
    ['d3', '- Check by a second channel you already trust'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Looking or sounding real is no longer proof']
  ]);
  var FRAMES = [[10, 1], [6, 0.7], [3, 0.35], [0, 0]]; /* [blur px, noise opacity] per step of cleaning */
  var WAVE = [14, 30, 22, 40, 18, 34, 26, 44, 20, 36, 16, 28, 38, 24, 12, 32, 22, 40, 18, 26];
  var AMOUNT = 8000000, SAMPLE_S = 3;
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  if (FRAMES.length !== 4 || WAVE.length !== 20 || yen(AMOUNT) !== '¥8,000,000') throw new Error('images-voice-deepfakes: data');
  var SIGNS = ['Urgent: “in the next hour”', 'Secret: “don’t tell anyone”', 'Unusual: new bank account', 'Unusual channel: a call, not the approval system'];
  var p4 = painter('tailiteracy-m-d-img tailiteracy-m-d-voice tailiteracy-m-d-ken tailiteracy-m-d-leo tailiteracy-m-d-bub tailiteracy-m-d-sign tailiteracy-m-d-cb tailiteracy-m-d-moral');
  var frame = function (a, k) {
    a.css('tailiteracy-m-d-svg', 'filter', 'blur(' + FRAMES[k][0] + 'px)'); a.css('tailiteracy-m-d-nz', 'opacity', String(FRAMES[k][1]));
    FRAMES.forEach(function (f, j) { if (j <= k) a.add('tailiteracy-m-d-f' + j, 'tailiteracy-m-on'); else a.rm('tailiteracy-m-d-f' + j, 'tailiteracy-m-on'); });
  };
  var wave = function (a, cloned) { tone(a, 'tailiteracy-m-d-wv', cloned ? 'red' : 'purple'); off(a, 'tailiteracy-m-d-vc', !cloned); };
  var signs = function (a, n) { SIGNS.forEach(function (s, k) { off(a, 'tailiteracy-m-d-s' + k, k >= n); }); };
  var CALL = 'tailiteracy-m-d-img tailiteracy-m-d-voice tailiteracy-m-d-ken tailiteracy-m-d-leo tailiteracy-m-d-bub';
  S.push({
    level: 'mid', id: 'images-voice-deepfakes', title: 'Images, Voice and Deepfakes', pillar: 'Media', file: 'deepfakes.md',
    tag: 'AI can now make <b>realistic pictures and voices</b>, so “it looks real” is no longer proof. Check the channel.',
    code: n4.code,
    html:
      I('tailiteracy-m-d-img', 20, 14, '<div class="hd">“a red house by a mountain”</div><div class="tailiteracy-m-pic">' +
        '<svg id="tailiteracy-m-d-svg" viewBox="0 0 230 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="230" height="128" fill="#9cc8f0"/><circle cx="186" cy="30" r="15" fill="#f6c445"/>' +
        '<path d="M0 104 L70 36 L120 84 L156 52 L230 112 L230 128 L0 128 Z" fill="#6b7f99"/><path d="M58 48 L70 36 L82 48 L74 46 L70 50 L64 46 Z" fill="#fff"/>' +
        '<rect y="104" width="230" height="24" fill="#5fa45a"/><rect x="92" y="78" width="44" height="32" fill="#d2463c"/><path d="M86 80 L114 58 L142 80 Z" fill="#8a2d27"/>' +
        '<rect x="108" y="92" width="12" height="18" fill="#3b2a20"/></svg><div class="tailiteracy-m-noise" id="tailiteracy-m-d-nz"></div></div>' +
        '<div class="tailiteracy-m-steps">' + FRAMES.map(function (f, k) { return '<span id="tailiteracy-m-d-f' + k + '">' + (k + 1) + '</span>'; }).join('') + '</div>',
        { w: 260, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-d-voice', 20, 244, '<div class="hd">A voice sample</div><div class="tailiteracy-k-sub">' + SAMPLE_S + ' seconds from a public video</div>' +
        '<div class="tailiteracy-m-wave purple" id="tailiteracy-m-d-wv">' + WAVE.map(function (h) { return '<i style="height:' + h + 'px"></i>'; }).join('') + '</div>' +
        '<div id="tailiteracy-m-d-vc"><span class="tailiteracy-k-tag red">copied voice: “Leo”</span></div>',
        { w: 260, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-d-ken', 310, 30, '<i>K</i><b>Kenji</b><small>finance</small>', { w: 90, cls: 'tailiteracy-k-av blue hidden' }) +
      I('tailiteracy-m-d-leo', 680, 30, '<i>L?</i><b>“Leo”</b><small>CEO?</small>', { w: 90, cls: 'tailiteracy-k-av red hidden' }) +
      I('tailiteracy-m-d-bub', 412, 18, '', { w: 256, cls: 'tailiteracy-k-bub red hidden' }) +
      I('tailiteracy-m-d-sign', 300, 132, '<div class="hd">Warning signs</div>' +
        SIGNS.map(function (s, k) { return '<div class="tailiteracy-k-line tailiteracy-k-warn" id="tailiteracy-m-d-s' + k + '">' + s + '</div>'; }).join(''),
        { w: 480, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-d-cb', 300, 300, '<div class="hd">Second channel</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Kenji calls Leo on the number in the staff directory: “I never called you.”</div>',
        { w: 480, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-d-moral', 'Looking or sounding real is no longer proof: check the channel'),
    steps: [
      { line: n4.at('h1', 'p1', 'h2', 'i1'), say: 'Picture tools learned the same way as chatbots: from <b>millions of photos with captions</b>, linking words to shapes and colours.', run: function (a) {
        p4(a, 'tailiteracy-m-d-img'); frame(a, 0);
      }, wait: 3600 },
      { line: n4.at('i2'), say: 'To make a picture it starts from random <b>noise</b> and cleans it, step by step, toward what the words describe.', run: function (a) {
        p4(a, 'tailiteracy-m-d-img'); frame(a, 1); a.later(500, function () { frame(a, 2); });
      }, wait: 3600 },
      { line: n4.at('i3'), say: 'The result looks like a photo, but this house <b>never existed</b>. Nobody photographed it.', run: function (a) {
        p4(a, 'tailiteracy-m-d-img'); frame(a, 3);
      }, wait: 3200 },
      { line: n4.at('h3', 'v1'), say: 'Voices work the same way. A <b>few seconds</b> of someone speaking, say from a public video, can be enough to copy how they sound.', run: function (a) {
        p4(a, 'tailiteracy-m-d-img tailiteracy-m-d-voice'); frame(a, 3); wave(a, true);
      }, wait: 3800 },
      { line: n4.at('h4', 'd1'), say: 'A <b>deepfake</b> is fake video or voice of a real person. Kenji in finance gets a call in the CEO’s voice.', run: function (a) {
        p4(a, CALL); frame(a, 3); wave(a, true);
        a.text('tailiteracy-m-d-bub', '“Kenji, it’s Leo. Send ' + yen(AMOUNT) + ' to our new supplier within the hour. Keep it between us.”');
      }, wait: 4000 },
      { line: n4.at('d2'), say: 'Kenji spots the <b>warning signs</b>: urgent, secret, a new bank account, and a phone call instead of the normal approval system.', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', '“Kenji, it’s Leo. Send ' + yen(AMOUNT) + ' to our new supplier within the hour. Keep it between us.”');
      }, wait: 4200 },
      { line: n4.at('d3'), say: 'He hangs up and calls Leo on the number in the <b>staff directory</b>, a channel he already trusts. The real Leo never called.', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign tailiteracy-m-d-cb'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', '“Kenji, it’s Leo. Send ' + yen(AMOUNT) + ' to our new supplier within the hour. Keep it between us.”');
      }, wait: 4000 },
      { line: n4.at('d3'), say: 'Good habits beat good eyes: <b>call back</b> on a known number, and require two people to approve any payment.', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign tailiteracy-m-d-cb'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', 'Stopped: no money sent. Reported to IT security.'); tone(a, 'tailiteracy-m-d-bub', 'green');
      }, wait: 3800 },
      { line: n4.at('h5', 't1'), say: 'You cannot always spot a fake by looking. <b>Check the channel</b>, not the face or the voice.', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign tailiteracy-m-d-cb tailiteracy-m-d-moral'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', 'Stopped: no money sent. Reported to IT security.'); tone(a, 'tailiteracy-m-d-bub', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'training-data': {
      facts: [
        ['Training data', 'the examples a model learned from: text, images, sound, or records with labels'],
        ['Labelling', 'people adding the right answer to examples, or rating which of two answers is better'],
        ['Cut-off date', 'the point where data collection stopped; later events are unknown unless a tool adds them'],
        ['Data cleaning', 'removing copies, spam, broken text and personal details before training'],
        ['Connecting your documents', 'company tools that let the model read your own files when it answers, instead of retraining it']
      ],
      pitfalls: [
        'Assuming the model knows your company, products or prices because it sounds knowledgeable.',
        'Asking about recent events without checking whether the tool can search the web.',
        'Thinking “trained on the whole internet” means balanced: some languages, views and groups are much rarer than others.'
      ],
      uses: [
        'Ask a vendor: what data was the model trained on, and how recent is it?',
        'Give the tool your own documents for company-specific answers.',
        'Expect weaker answers on rare topics, local rules and small languages, and check those more.'
      ],
      interview: [
        { q: 'Why did the chatbot not know about our new product?', a: 'Its training data ends at a cut-off date and never included our internal files. It needs a tool that reads our documents, or we give it the text.' },
        { q: 'What does “quality over quantity” mean for training data?', a: 'Clean, correct, relevant examples teach better patterns than a bigger pile full of copies, spam and mistakes.' }
      ]
    },
    'why-hallucinate': {
      facts: [
        ['Hallucination', 'an answer that sounds confident but contains made-up facts, quotes, names or sources'],
        ['Why it happens', 'the model predicts plausible text; it has no built-in “I don’t know” unless trained or told to say it'],
        ['Grounding', 'tying answers to a supplied source so they can be checked'],
        ['Citation check', 'searching for a quoted study, case or link yourself before using it']
      ],
      pitfalls: [
        'Pasting AI-provided sources, quotes or legal cases into a report without opening them.',
        'Asking leading questions (“give me three studies that prove…”): the model tries to please.',
        'Believing a tool never hallucinates because it was right the last ten times.'
      ],
      uses: [
        'Give the source and ask: “Answer only from this text; quote the sentence; say if it is not there.”',
        'Use AI to find candidate sources, then confirm each one in a real database.',
        'Keep a team rule: every number, name and link from AI is checked before it leaves the team.'
      ],
      interview: [
        { q: 'What is an AI hallucination, in plain words?', a: 'When the tool confidently makes something up, like a study, a quote or a number, because it predicts what a good answer looks like rather than checking facts.' },
        { q: 'How would you reduce hallucinations in a team that writes client reports?', a: 'Provide source documents, require quotes for facts, allow “not sure”, and add a human check of names, numbers and links before sending.' }
      ]
    },
    'bias-in-data': {
      facts: [
        ['Bias (in AI)', 'results that are unfairly worse for some group, usually learned from skewed past data'],
        ['Historical bias', 'the data records past human decisions, habits included'],
        ['Stand-in (proxy)', 'a detail that indirectly reveals the removed one, like “years since last job” for a career gap'],
        ['Group comparison', 'checking outcome rates (shortlisted, approved) for each group; a big gap is a warning sign'],
        ['Rules', 'many countries treat hiring, lending and similar decisions as sensitive; the EU AI Act lists hiring AI as high-risk']
      ],
      pitfalls: [
        'Assuming a computer is neutral because it has no opinions.',
        'Removing a sensitive column and calling the model fair without measuring results.',
        'Checking fairness once at launch and never again.'
      ],
      uses: [
        'Hiring, lending, insurance and school admissions: compare outcomes by group before and after launch.',
        'Customer service routing: check that some customers are not always sent to slower queues.',
        'Ask vendors for their fairness testing results on data like yours.'
      ],
      interview: [
        { q: 'Our hiring tool never looks at gender or age. Can it still be biased?', a: 'Yes. It learns from past decisions, and other details can stand in for the removed ones. You have to measure outcomes by group to know.' },
        { q: 'What would you check before launching an AI screening tool?', a: 'Outcome rates per group on realistic test data, what the examples were and who labelled them, a human review path for rejections, and a plan to keep monitoring.' }
      ]
    },
    'images-voice-deepfakes': {
      facts: [
        ['Image generator', 'a model that learned from captioned images and creates new pictures from a text description'],
        ['Voice cloning', 'copying how a person sounds from a short recording'],
        ['Deepfake', 'realistic fake video, image or audio of a real person'],
        ['Second channel', 'checking a request through a route you already trust, like a known phone number'],
        ['Content labels', 'some tools and platforms add marks or labels to AI-made media; useful, but not on every fake']
      ],
      pitfalls: [
        'Trusting a familiar voice or face on a call as proof of identity.',
        'Acting fast because the request is urgent: urgency is a classic pressure trick.',
        'Relying on spotting glitches; good fakes may have none.'
      ],
      uses: [
        'Payment rule: any new bank account or urgent transfer needs a call-back and two approvers.',
        'Agree a check question or code word for unusual requests from senior staff.',
        'Legitimate uses: product mock-ups, dubbing, accessibility voices, with consent and labelling.'
      ],
      interview: [
        { q: 'A video of our CEO is going around. How do you check if it is real?', a: 'Find the original source and the official channels, ask the CEO’s office directly, and look for the same event in trusted outlets. Do not decide from the video alone.' },
        { q: 'What process stops a deepfake payment scam?', a: 'Call back on a known number, two-person approval for transfers, and a rule that bank-detail changes are confirmed through the normal system.' }
      ]
    }
  });
})();
