/* Technical Writing track: Foundations lessons (level 'core'): know your reader, plain sentences,
 * the four kinds of docs, README anatomy.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step highlights note lines found by key
 * with `N.at('key', ...)` (it throws if a key is missing, so notes and steps cannot drift apart; keys are
 * never translated). Steps build on each other and the player replays them when you jump, so a deep link
 * lands on the same picture as playback. Every class and id starts with tw- (CSS: core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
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
  var who = function (id, x, y, name, role, t) {
    return I(id, x, y, '<i class="tw-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 100, cls: 'tw-who ' + t + ' hidden' });
  };
  var mark = function (a, id, m) { a.rm(id, 'tw-ok tw-bad'); if (m) a.add(id, 'tw-' + m); };
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };

  var S = [];

  /* ======================= 1. Know Your Reader ======================= */
  var KR = notes('know-your-reader', [
    ['h', '# Know Your Reader'],
    ['l1', 'Write for the person who must act on it'],
    ['', ''],
    ['h2', '# The curse of knowledge'],
    ['c1', '- You forget what others do not know'],
    ['c2', '- Your jargon and gaps feel obvious to you'],
    ['', ''],
    ['h3', '# Three questions before you write'],
    ['q1', '- Who will read it?'],
    ['q2', '- What do they already know?'],
    ['q3', '- What must they do after reading?'],
    ['', ''],
    ['h4', '# One fact, three readers'],
    ['r1', '- Developer: what to change in the code'],
    ['r2', '- Support: what customers see, what to say'],
    ['r3', '- Manager: impact, cost, decision'],
    ['', ''],
    ['h5', '# Check it'],
    ['t1', '- Give the draft to one real reader'],
    ['t2', '- Can they say their next step?']
  ]);
  var UPLOADS = 120000, BIG = 3600, LIMIT = 50;
  var PCT = Math.round(BIG / UPLOADS * 100);
  if (PCT !== 3 || BIG * 100 !== PCT * UPLOADS) throw new Error('know-your-reader: data drifted');
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var KR_COL = [315, 475, 635];
  var KR_READ = [
    { id: 'ren', name: 'Ren', role: 'developer', t: 'blue', ask: 'What does “413” mean for my code?', ok: 'What do I change? ✓',
      f: ['HTTP, our API', 'the new endpoint', 'change the code'] },
    { id: 'mai', name: 'Mai', role: 'support', t: 'green', ask: 'What do I tell customers?', ok: 'What do I tell customers? ✓',
      f: ['the app, our customers', 'what users will see', 'answer tickets'] },
    { id: 'ken', name: 'Ken', role: 'manager', t: 'purple', ask: 'Is this a problem? For whom?', ok: 'Impact and cost? ✓',
      f: ['business goals', 'impact and cost', 'approve the date'] }
  ];
  var krHtml = KR_READ.map(function (r, k) {
    var x = KR_COL[k];
    return who('tw-kr-' + r.id, x + 25, 18, r.name, r.role, r.t) +
      I('tw-kr-' + r.id + '-ask', x, 112, r.ask, { w: 150, cls: 'tw-bub tw-kr-need gray hidden' }) +
      I('tw-kr-' + r.id + '-f', x, 170,
        '<div class="field"><i>knows</i>' + r.f[0] + '</div><div class="field"><i>needs</i>' + r.f[1] + '</div><div class="field"><i>does</i>' + r.f[2] + '</div>',
        { w: 150, cls: 'card tw-kr-f ' + r.t + ' hidden' });
  }).join('');
  var KR_DOC = {
    self: 'FYI: &gt;50MB → 413 from 6/1. Use chunked PUT.',
    ren: 'From 1 June the API returns <b>HTTP 413</b> for uploads over ' + LIMIT + ' MB. Send large files to the multipart endpoint <code>/v2/parts</code>.',
    mai: 'From 1 June, customers who upload files over ' + LIMIT + ' MB see “File too large”. Ask them to update to app <b>4.1</b>, which splits big files for them.',
    ken: fmt('<b>{p}%</b> of uploads ({b} of {u} a week) are over {l} MB. No extra cost. Support needs one new reply template.', { p: PCT, b: num(BIG), u: num(UPLOADS), l: LIMIT })
  };
  var krDoc = function (a, head, body, t) {
    a.text('tw-kr-doc-h', head); a.set('tw-kr-doc-b', body); tone(a, 'tw-kr-doc', t);
  };
  S.push({
    level: 'core', id: 'know-your-reader', title: 'Know Your Reader', pillar: 'Audience', file: 'know-your-reader.md',
    tag: 'One fact needs a <b>different note for each reader</b>: ask who reads it, what they know and what they must do.',
    code: KR.code,
    html:
      who('tw-kr-yui', 14, 18, 'Yui', 'writer', 'amber') +
      I('tw-kr-fact', 118, 18, '<div class="hd">the fact</div><div class="tw-txt">Uploads over ' + LIMIT + ' MB are blocked from 1 June.</div>', { w: 175, cls: 'card amber hidden' }) +
      I('tw-kr-doc', 14, 130, '<div class="hd" id="tw-kr-doc-h"></div><div class="tw-txt" id="tw-kr-doc-b"></div>', { w: 280, cls: 'card gray tw-doc hidden' }) +
      krHtml +
      I('tw-kr-qs', 14, 320, '<span class="chip blue">1 · Who reads it?</span><span class="chip blue">2 · What do they know?</span><span class="chip blue">3 · What must they do?</span>', { w: 620, cls: 'tw-chips hidden' }) +
      I('tw-kr-test', 14, 356, '<span class="chip green">✓ reader test: each one can say the next step</span>', { w: 620, cls: 'tw-chips hidden' }) +
      moral('tw-kr-moral', 'Write for the reader who has to act'),
    steps: [
      { line: KR.at('h', 'l1'), say: 'Yui has one fact to share: from 1 June, uploads over <b>' + LIMIT + ' MB</b> are blocked. Three people will read her note.', run: function (a) {
        a.show('tw-kr-yui tw-kr-fact tw-kr-ren tw-kr-mai tw-kr-ken');
      }, wait: 3400 },
      { line: KR.at('h2', 'c1', 'c2'), say: 'Her first draft is written for <b>herself</b>. “413” and “chunked PUT” feel obvious to her, but not to her readers.', run: function (a) {
        a.show('tw-kr-doc'); krDoc(a, 'draft 1 · for: me', KR_DOC.self, 'red');
        KR_READ.forEach(function (r) { a.show('tw-kr-' + r.id + '-ask'); mark(a, 'tw-kr-' + r.id, 'bad'); });
      }, wait: 3800 },
      { line: KR.at('h3', 'q1', 'q2', 'q3'), say: 'So before writing again she asks <b>three questions</b>: who reads it, what do they already know, and what must they do next?', run: function (a) {
        a.show('tw-kr-qs'); a.flash('tw-kr-qs');
      }, wait: 3600 },
      { line: KR.at('h4', 'r1'), say: 'For <b>Ren</b>, a developer: the exact error code and the endpoint to use. He knows HTTP, so no need to explain it.', run: function (a) {
        krDoc(a, 'for: Ren · developer', KR_DOC.ren, 'blue');
        a.text('tw-kr-ren-ask', KR_READ[0].ok); tone(a, 'tw-kr-ren-ask', 'blue'); mark(a, 'tw-kr-ren', 'ok');
      }, wait: 4000 },
      { line: KR.at('r2'), say: 'For <b>Mai</b> in support: what customers will see on screen, and what to tell them. No HTTP codes at all.', run: function (a) {
        krDoc(a, 'for: Mai · support', KR_DOC.mai, 'green');
        a.text('tw-kr-mai-ask', KR_READ[1].ok); tone(a, 'tw-kr-mai-ask', 'green'); mark(a, 'tw-kr-mai', 'ok');
      }, wait: 4000 },
      { line: KR.at('r3'), say: 'For <b>Ken</b>, the manager: how many users it touches (' + num(BIG) + ' ÷ ' + num(UPLOADS) + ' = <b>' + PCT + '%</b>), the cost, and what he must decide.', run: function (a) {
        krDoc(a, 'for: Ken · manager', KR_DOC.ken, 'purple');
        a.text('tw-kr-ken-ask', KR_READ[2].ok); tone(a, 'tw-kr-ken-ask', 'purple'); mark(a, 'tw-kr-ken', 'ok');
      }, wait: 4200 },
      { line: KR.at('q2', 'q3'), say: 'Same fact, three notes. What changes is what each reader <b>knows</b>, <b>needs</b> and must <b>do</b>.', run: function (a) {
        a.show('tw-kr-ren-f tw-kr-mai-f tw-kr-ken-f'); a.flash('tw-kr-ren-f tw-kr-mai-f tw-kr-ken-f');
      }, wait: 4000 },
      { line: KR.at('h5', 't1', 't2'), say: 'Before sending, Yui shows each note to <b>one real reader</b>. If they can say their next step without asking, it works.', run: function (a) {
        a.show('tw-kr-test');
        a.send('tw-kr-doc', 'tw-kr-ren', '✉'); a.later(250, function () { a.send('tw-kr-doc', 'tw-kr-mai', '✉'); });
        a.later(500, function () { a.send('tw-kr-doc', 'tw-kr-ken', '✉'); });
      }, wait: 3600 },
      { say: 'Write for the <b>reader who has to act</b>, not for yourself.', run: function (a) {
        a.show('tw-kr-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Plain Sentences ======================= */
  var PS = notes('plain-sentences', [
    ['h', '# Plain Sentences'],
    ['l1', 'Readers skim: every extra word costs attention'],
    ['', ''],
    ['h2', '# Cut wordy phrases'],
    ['w1', '- “In the event that” → “If”'],
    ['w2', '- “It is necessary that” → “must”'],
    ['w3', '- Delete words that add nothing'],
    ['', ''],
    ['h3', '# Active voice'],
    ['p1', '- Passive hides who acts: “must be clicked”'],
    ['p2', '- Active names the actor: “click the link”'],
    ['p3', '- Talk to the reader: “you”'],
    ['', ''],
    ['h4', '# One idea per sentence'],
    ['s1', '- Goal first, then the action'],
    ['s2', '- Split long sentences at “and” or “which”'],
    ['', ''],
    ['h5', '# Same word, same thing'],
    ['t1', '- Pick one term and keep it'],
    ['t2', '- Not link, then URL, then hyperlink'],
    ['', ''],
    ['h6', '# Plain is not simple-minded'],
    ['k1', '- Same facts, fewer words'],
    ['k2', '- Easier to translate, too']
  ]);
  /* word counts of the four English versions (checked offline); v4 is two sentences of 10 + 6 words */
  var WORDS = [38, 25, 18, 16], V4_SENT = [10, 6];
  var CUT = Math.round((WORDS[0] - WORDS[3]) / WORDS[0] * 100);
  var AVG = WORDS[3] / V4_SENT.length;
  if (V4_SENT[0] + V4_SENT[1] !== WORDS[3] || CUT !== 58 || AVG !== 8) throw new Error('plain-sentences: data drifted');
  var PS_V = [
    'In the event that a user is desirous of initiating a reset of the password, it is necessary that the link which has been sent to the registered email address be clicked within a period of 24 hours.',
    '<mark class="tw-wd">In the event that</mark> a user <mark class="tw-wd">is desirous of initiating a reset of</mark> the password, <mark class="tw-wd">it is necessary that</mark> the link which has been sent to the registered email address be clicked within <mark class="tw-wd">a period of</mark> 24 hours.',
    'If a user wants to reset the password, the link which has been sent to the registered email address must be clicked within 24 hours.',
    'If a user wants to reset the password, <mark class="tw-pv">the link which has been sent to the registered email address must be clicked</mark> within 24 hours.',
    'If you want to reset your password, <mark class="tw-ok">click the link</mark> we sent to your email within 24 hours.',
    'To reset your password, click the link in our email. The link works for 24 hours.'
  ];
  var psHead = function (v, w, s) { return fmt('version {v} · {w} words · {s}', { v: v, w: w, s: s }); };
  var psCols = WORDS.map(function (w, k) {
    return '<div class="tw-ps-col"><span>v' + (k + 1) + '</span><div class="tw-bar"><i class="tw-fill ' + (k ? 'blue' : 'red') + '" id="tw-ps-f' + k + '"></i></div><b id="tw-ps-v' + k + '">' + w + '</b></div>';
  }).join('');
  var psBar = function (a, upto) {
    WORDS.forEach(function (w, k) {
      a.css('tw-ps-f' + k, 'width', k <= upto ? Math.round(w / 40 * 100) + '%' : '0%');
      if (k <= upto) a.show('tw-ps-v' + k); else a.hide('tw-ps-v' + k);
    });
    if (upto === WORDS.length - 1) tone(a, 'tw-ps-f3', 'green');
  };
  var psSay = function (a, head, html, t) { a.text('tw-ps-h', head); a.set('tw-ps-b', html); tone(a, 'tw-ps-card', t); };
  S.push({
    level: 'core', id: 'plain-sentences', title: 'Plain Sentences', pillar: 'Style', file: 'plain-sentences.md',
    tag: 'Cut wordy phrases, use the <b>active voice</b> and keep <b>one idea per sentence</b>: 38 words become 16.',
    code: PS.code,
    html:
      I('tw-ps-card', 14, 18, '<div class="hd" id="tw-ps-h"></div><div class="tw-txt" id="tw-ps-b"></div>', { w: 500, cls: 'card gray tw-doc hidden' }) +
      I('tw-ps-m', 534, 18, '<div class="hd">words per version</div>' + psCols + '<div class="tw-sub" id="tw-ps-cut"></div>', { w: 250, cls: 'card gray hidden' }) +
      I('tw-ps-sw', 14, 226, '<div class="hd">wordy → plain</div>' +
        '<div class="field"><i>in the event that</i><b>if</b></div>' +
        '<div class="field"><i>is desirous of</i><b>wants to</b></div>' +
        '<div class="field"><i>it is necessary that</i><b>must</b></div>' +
        '<div class="field"><i>within a period of 24 hours</i><b>within 24 hours</b></div>', { w: 360, cls: 'card amber tw-ps-sw hidden' }) +
      I('tw-ps-tm', 392, 226, '<div class="hd">one word for one thing</div>' +
        '<div class="tw-ln tw-bad" id="tw-ps-t0">Click the <b>link</b>… open the <b>URL</b>… the <b>hyperlink</b> expires…</div>' +
        '<div class="tw-ln tw-good" id="tw-ps-t1">Click the <b>link</b>… open the <b>link</b>… the <b>link</b> expires…</div>' +
        '<div class="tw-sub">Readers think three words mean three things.</div>', { w: 392, cls: 'card purple hidden' }) +
      moral('tw-ps-moral', 'Short, active, one idea per sentence'),
    steps: [
      { line: PS.at('h', 'l1'), say: 'A help page says this. It is <b>' + WORDS[0] + ' words</b> in one sentence, and the action the reader needs is buried at the end.', run: function (a) {
        a.show('tw-ps-card tw-ps-m'); psSay(a, psHead(1, WORDS[0], 'original'), PS_V[0], 'red'); psBar(a, 0);
      }, wait: 4000 },
      { line: PS.at('h2', 'w1', 'w2'), say: 'First, find the <b>wordy phrases</b>: many words doing the job of one.', run: function (a) {
        a.text('tw-ps-b', PS_V[1]); tone(a, 'tw-ps-card', 'amber');
      }, wait: 3600 },
      { line: PS.at('w3'), say: 'Swap each one for a short word. Same meaning, <b>' + (WORDS[0] - WORDS[1]) + ' words fewer</b>.', run: function (a) {
        a.show('tw-ps-sw'); psSay(a, psHead(2, WORDS[1], 'shorter phrases'), PS_V[2], 'amber'); psBar(a, 1);
      }, wait: 3800 },
      { line: PS.at('h3', 'p1'), say: 'Who clicks the link? “Must be clicked” is <b>passive</b>: it hides the person who has to act.', run: function (a) {
        a.text('tw-ps-b', PS_V[3]); tone(a, 'tw-ps-card', 'red');
      }, wait: 3600 },
      { line: PS.at('p2', 'p3'), say: 'Make it <b>active</b> and talk to the reader: “click the link”, “your password”. Now ' + WORDS[2] + ' words.', run: function (a) {
        psSay(a, psHead(3, WORDS[2], 'active, “you”'), PS_V[4], 'blue'); psBar(a, 2);
      }, wait: 3800 },
      { line: PS.at('h4', 's1', 's2'), say: 'Give each idea its own sentence: the <b>goal and action</b> first, then the time limit. ' + WORDS[3] + ' words in two short sentences.', run: function (a) {
        psSay(a, psHead(4, WORDS[3], '2 sentences'), PS_V[5], 'green'); psBar(a, 3);
      }, wait: 4000 },
      { line: PS.at('h5', 't1', 't2'), say: 'Use <b>one word for one thing</b>. If it is a link, call it a link every time. A new word makes readers think it is a new thing.', run: function (a) {
        a.show('tw-ps-tm'); a.flash('tw-ps-t1');
      }, wait: 4000 },
      { line: PS.at('h6', 'k1', 'k2'), say: 'Same facts, <b>' + CUT + '% fewer words</b>, about ' + AVG + ' words per sentence. Plain text is also easier to translate.', run: function (a) {
        a.set('tw-ps-cut', fmt('{a} → {b} words · −{c}%', { a: WORDS[0], b: WORDS[3], c: CUT })); tone(a, 'tw-ps-m', 'green');
      }, wait: 3800 },
      { say: '<b>Short</b>, <b>active</b>, one idea per sentence.', run: function (a) {
        a.show('tw-ps-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Four Kinds of Docs ======================= */
  var DT = notes('doc-types', [
    ['h', '# Four Kinds of Docs'],
    ['l1', 'Diátaxis: sort pages by what the reader needs'],
    ['l2', 'Doing or knowing? Learning or working?'],
    ['', ''],
    ['h2', '# Tutorial: learning by doing'],
    ['a1', '- A guided lesson that always works'],
    ['', ''],
    ['h3', '# How-to guide: doing at work'],
    ['b1', '- Steps to reach one real goal'],
    ['', ''],
    ['h4', '# Reference: facts at work'],
    ['c1', '- Exact, complete, easy to look up'],
    ['', ''],
    ['h5', '# Explanation: understanding'],
    ['d1', '- Why it works this way, background'],
    ['', ''],
    ['h6', '# Do not mix them'],
    ['m1', '- One page doing all four helps no one'],
    ['m2', '- Split it and link the pages together']
  ]);
  var DT_Q = [
    { id: 'tut', name: 'Tutorial', sub: 'doing · while learning', t: 'blue', x: 300, y: 36, ask: '“I am new. Help me build my first app.”', pc: 'step 1: install' },
    { id: 'how', name: 'How-to guide', sub: 'doing · while working', t: 'green', x: 545, y: 36, ask: '“How do I rotate an API key?”', pc: 'fix: wrong token' },
    { id: 'exp', name: 'Explanation', sub: 'knowing · while learning', t: 'purple', x: 300, y: 214, ask: '“Why are reads only eventually consistent?”', pc: 'how sync works' },
    { id: 'ref', name: 'Reference', sub: 'knowing · while working', t: 'amber', x: 545, y: 214, ask: '“What values does timeout accept?”', pc: 'table: all options' }
  ];
  var DT_ORDER = ['tut', 'how', 'ref', 'exp'];
  var dtQ = function (id) { for (var k = 0; k < DT_Q.length; k++) if (DT_Q[k].id === id) return DT_Q[k]; throw new Error('doc-types: ' + id); };
  var dtHtml = DT_Q.map(function (q) {
    return I('tw-dt-' + q.id, q.x, q.y, '<div class="hd">' + q.name + '</div><div class="tw-sub">' + q.sub + '</div>', { w: 235, h: 170, cls: 'card tw-dt-q gray' });
  }).join('') + DT_Q.map(function (q, k) {
    return I('tw-dt-' + q.id + '-ask', 14, 30 + k * 72, q.ask, { w: 215, cls: 'tw-bub tw-dt-ask ' + q.t + ' hidden' });
  }).join('') + DT_Q.map(function (q, k) {
    return I('tw-dt-' + q.id + '-pc', 32, 106 + k * 40, q.pc, { w: 200, cls: 'tw-dt-pc ' + q.t + ' hidden' });
  }).join('');
  var dtFile = function (a, id) {
    var q = dtQ(id);
    a.show('tw-dt-' + id + '-ask'); a.move('tw-dt-' + id + '-ask', q.x + 10, q.y + 58);
    tone(a, 'tw-dt-' + id, q.t); a.add('tw-dt-' + id, 'tw-lit');
    DT_Q.forEach(function (o) { if (o.id !== id) a.rm('tw-dt-' + o.id, 'tw-lit'); });
  };
  S.push({
    level: 'core', id: 'doc-types', title: 'Four Kinds of Docs', pillar: 'Structure', file: 'doc-types.md',
    tag: 'Tutorials, how-to guides, reference and explanation answer <b>different needs</b>: keep them on separate pages.',
    code: DT.code,
    html:
      I('tw-dt-ax1', 300, 8, 'while learning', { w: 235, cls: 'tw-dt-ax' }) +
      I('tw-dt-ax2', 545, 8, 'while working', { w: 235, cls: 'tw-dt-ax' }) +
      dtHtml +
      I('tw-dt-mix', 14, 30, '<div class="hd">Getting started (one page)</div>', { w: 250, h: 270, cls: 'card red hidden' }) +
      I('tw-dt-nav', 14, 318, '<span class="chip blue">Tutorials</span><span class="chip green">How-to guides</span><span class="chip amber">Reference</span><span class="chip purple">Explanation</span>', { w: 270, cls: 'tw-chips hidden' }) +
      moral('tw-dt-moral', 'One page, one need'),
    steps: [
      { line: DT.at('h', 'l1', 'l2'), say: 'Readers arrive with different needs. The <b>Diátaxis</b> framework sorts docs by two questions: doing or knowing, learning or working?', run: function (a) {
        a.flash('tw-dt-tut tw-dt-how tw-dt-exp tw-dt-ref');
      }, wait: 4000 },
      { line: DT.at('h2', 'a1'), say: 'A new user wants to <b>learn by doing</b>. A tutorial is a guided lesson: you choose every step, and it must always work.', run: function (a) {
        dtFile(a, 'tut');
      }, wait: 3800 },
      { line: DT.at('h3', 'b1'), say: 'Someone at work has a <b>real goal</b>. A how-to guide gives the steps to reach it, and assumes they know the basics.', run: function (a) {
        dtFile(a, 'how');
      }, wait: 3800 },
      { line: DT.at('h4', 'c1'), say: 'Someone needs one <b>exact fact</b>. Reference is complete, dry and easy to search, like a dictionary.', run: function (a) {
        dtFile(a, 'ref');
      }, wait: 3800 },
      { line: DT.at('h5', 'd1'), say: 'Someone wants to <b>understand why</b>. Explanation gives background, design reasons and trade-offs.', run: function (a) {
        dtFile(a, 'exp');
      }, wait: 3800 },
      { line: DT.at('h6', 'm1'), say: 'Trouble starts when <b>one page tries to do all four</b>. The lesson keeps stopping for option tables and theory.', run: function (a) {
        DT_Q.forEach(function (q) { a.rm('tw-dt-' + q.id, 'tw-lit'); });
        a.show('tw-dt-mix'); a.flash('tw-dt-mix');
        DT_ORDER.forEach(function (id) { a.show('tw-dt-' + id + '-pc'); });
      }, wait: 4000 },
      { line: DT.at('m2'), say: '<b>Split it.</b> Each part moves to the page type that fits it, and the pages link to each other.', run: function (a) {
        DT_ORDER.forEach(function (id, k) {
          var q = dtQ(id);
          a.later(200 * k, function () { a.move('tw-dt-' + id + '-pc', q.x + 18, q.y + 126); });
        });
        a.later(900, function () { a.hide('tw-dt-mix'); });
      }, wait: 4000 },
      { line: DT.at('l1'), say: 'Many doc sites show these four in their <b>navigation</b>, so readers know where to look before they click.', run: function (a) {
        a.show('tw-dt-nav'); a.flash('tw-dt-nav');
      }, wait: 3600 },
      { say: '<b>One page, one need.</b> Link the others.', run: function (a) {
        a.show('tw-dt-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 4. README Anatomy ======================= */
  var RM = notes('readme-anatomy', [
    ['h', '# README Anatomy'],
    ['l1', 'The front door of a project'],
    ['', ''],
    ['h2', '# A newcomer asks'],
    ['a1', '- What is it? Is it for me?'],
    ['a2', '- Can I run it in five minutes?'],
    ['a3', '- Where do I get help?'],
    ['', ''],
    ['h3', '# Sections, in order'],
    ['s1', '- Name + one line: what it does, for whom'],
    ['s2', '- Install: exact commands and versions'],
    ['s3', '- Quick start: the smallest example that works'],
    ['s4', '- Usage and configuration'],
    ['s5', '- Help, contributing, license'],
    ['', ''],
    ['h4', '# Keep it true'],
    ['k1', '- Run the quick start on a clean machine'],
    ['k2', '- Update it in the same pull request as the code']
  ]);
  /* minutes for a newcomer to get a first successful run (fictional team measurement) */
  var RM_MIN = [45, 25, 8, 5], RM_SAVE = [20, 17, 3];
  RM_SAVE.forEach(function (s, k) { if (RM_MIN[k] - s !== RM_MIN[k + 1]) throw new Error('readme-anatomy: data drifted'); });
  var RM_SEC = [
    ['tw-rm-s1', '# kumo-cli', 'Upload build files to Kumo storage from the terminal. For developers and CI jobs.'],
    ['tw-rm-s2', '## Install', '<code>pip install kumo-cli</code> · needs Python 3.10 or later'],
    ['tw-rm-s3', '## Quick start', '<code>kumo login</code> then <code>kumo push ./dist</code> → “✓ 3 files uploaded”'],
    ['tw-rm-s4', '## Usage', '<code>--bucket</code> · <code>--dry-run</code> · token in <code>KUMO_TOKEN</code>'],
    ['tw-rm-s5', '## Help · Contributing · License', 'Ask in #kumo-help · see CONTRIBUTING.md · MIT']
  ];
  var rmHtml = RM_SEC.map(function (s) {
    return '<div class="tw-ln tw-off" id="' + s[0] + '"><b>' + s[1] + '</b>' + s[2] + '</div>';
  }).join('');
  var rmTime = function (a, k, t) {
    a.css('tw-rm-tf', 'width', Math.round(RM_MIN[k] / 45 * 100) + '%'); a.set('tw-rm-tv', RM_MIN[k] + ' min'); tone(a, 'tw-rm-tf', t);
  };
  var rmSec = function (a, k) { a.rm(RM_SEC[k][0], 'tw-off'); a.add(RM_SEC[k][0], 'tw-good'); RM_SEC.forEach(function (s, j) { if (j !== k) a.rm(s[0], 'tw-good'); }); };
  S.push({
    level: 'core', id: 'readme-anatomy', title: 'README Anatomy', pillar: 'READMEs', file: 'readme-anatomy.md',
    tag: 'A README answers three questions in order: <b>what is it</b>, <b>how do I run it</b>, <b>where do I get help</b>?',
    code: RM.code,
    html:
      I('tw-rm-doc', 14, 18, '<div class="hd">README.md</div><div class="tw-ln tw-bad tw-mono" id="tw-rm-old"><b># kumo-cli</b>See the wiki.</div>' + rmHtml,
        { w: 360, cls: 'card gray tw-doc tw-rm hidden' }) +
      who('tw-rm-sam', 420, 18, 'Sam', 'new on the team', 'blue') +
      I('tw-rm-q1', 540, 22, 'What is it? Is it for me?', { w: 240, cls: 'tw-bub gray hidden' }) +
      I('tw-rm-q2', 540, 64, 'Can I run it in five minutes?', { w: 240, cls: 'tw-bub gray hidden' }) +
      I('tw-rm-q3', 540, 106, 'Where do I get help?', { w: 240, cls: 'tw-bub gray hidden' }) +
      I('tw-rm-time', 420, 170, '<div class="hd">time to first successful run</div>' +
        '<div class="tw-mrow"><span>Sam</span><div class="tw-bar"><i class="tw-fill red" id="tw-rm-tf"></i></div><b id="tw-rm-tv"></b></div>',
        { w: 360, cls: 'card gray hidden' }) +
      I('tw-rm-ci', 420, 262, '<div class="hd">CI · readme-check</div><div class="tw-ln tw-good tw-mono">clean container → install → quick start → ✓ passed</div>',
        { w: 360, cls: 'card green hidden' }) +
      moral('tw-rm-moral', 'What is it, how do I run it, where is help'),
    steps: [
      { line: RM.at('h', 'l1'), say: 'Sam joins a team and opens <b>kumo-cli</b>. The README only says “See the wiki”. It takes him ' + RM_MIN[0] + ' minutes to run it once.', run: function (a) {
        a.show('tw-rm-doc tw-rm-sam tw-rm-time'); rmTime(a, 0, 'red'); mark(a, 'tw-rm-sam', 'bad');
      }, wait: 4000 },
      { line: RM.at('h2', 'a1', 'a2', 'a3'), say: 'Every newcomer has the same <b>three questions</b>. A good README answers them, in that order.', run: function (a) {
        a.show('tw-rm-q1 tw-rm-q2 tw-rm-q3'); tone(a, 'tw-rm-q1 tw-rm-q2 tw-rm-q3', 'amber');
      }, wait: 3600 },
      { line: RM.at('h3', 's1'), say: 'Start with the name and <b>one line</b>: what it does and who it is for. Sam knows in seconds that this tool is for him.', run: function (a) {
        a.add('tw-rm-old', 'tw-off'); rmSec(a, 0); tone(a, 'tw-rm-q1', 'green'); a.text('tw-rm-q1', 'What is it? ✓');
      }, wait: 3800 },
      { line: RM.at('s2'), say: '<b>Install</b> with exact commands and versions, ready to copy. Time to a first run drops to ' + RM_MIN[1] + ' minutes.', run: function (a) {
        rmSec(a, 1); rmTime(a, 1, 'amber');
      }, wait: 3600 },
      { line: RM.at('s3'), say: 'A <b>quick start</b>: the smallest example that works, with the output he should see. ' + RM_MIN[2] + ' minutes now.', run: function (a) {
        rmSec(a, 2); rmTime(a, 2, 'green'); tone(a, 'tw-rm-q2', 'green'); a.text('tw-rm-q2', 'Can I run it? ✓');
      }, wait: 3800 },
      { line: RM.at('s4'), say: '<b>Usage</b> lists the options people need most. Long details can live in the full docs, with a link.', run: function (a) {
        rmSec(a, 3);
      }, wait: 3400 },
      { line: RM.at('s5'), say: 'Finally: where to <b>get help</b>, how to contribute and the license. Sam is running in ' + RM_MIN[3] + ' minutes.', run: function (a) {
        rmSec(a, 4); rmTime(a, 3, 'green'); tone(a, 'tw-rm-q3', 'green'); a.text('tw-rm-q3', 'Where is help? ✓'); mark(a, 'tw-rm-sam', 'ok');
      }, wait: 3800 },
      { line: RM.at('h4', 'k1', 'k2'), say: 'Keep it <b>true</b>: a CI job runs the quick start on a clean machine, so a broken README fails the build.', run: function (a) {
        RM_SEC.forEach(function (s) { a.rm(s[0], 'tw-good'); }); a.show('tw-rm-ci'); a.flash('tw-rm-ci');
      }, wait: 3800 },
      { say: 'A README answers: <b>what is it</b>, <b>how do I run it</b>, <b>where is help</b>?', run: function (a) {
        a.show('tw-rm-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'know-your-reader': {
      facts: [
        ['Audience', 'The people who will read the document, and what they need to do with it'],
        ['Curse of knowledge', 'Once you know something, it is hard to imagine not knowing it'],
        ['Persona', 'A short, realistic sketch of a typical reader: role, skills, goal'],
        ['Reader test', 'Watch a real reader use the draft and note where they stop or ask']
      ],
      pitfalls: [
        'Writing one note for “everyone”, so it is too technical for some and too thin for others.',
        'Explaining what the reader already knows and skipping what they do not.',
        'Ending without saying what the reader should do next.'
      ],
      uses: [
        'Announcing a product change to developers, support and managers.',
        'Choosing the depth of a help page: beginners vs experts.',
        'Writing an incident update for customers and another for engineers.'
      ],
      interview: [
        { q: 'How do you decide what to put in a document?', a: 'I start from the reader: who they are, what they know, and what they must do after reading. Everything that helps that action stays; the rest goes or moves to a link.' },
        { q: 'How do you check that a document works?', a: 'I give the draft to one or two real readers and watch: can they find the answer and do the task without asking me? Where they stop, I fix.' }
      ]
    },
    'plain-sentences': {
      facts: [
        ['Plain language', 'Writing the reader can understand the first time they read it'],
        ['Active voice', 'The subject does the action: “Click the link”, “The server sends a code”'],
        ['Passive voice', 'The action is done to the subject: “The link must be clicked”'],
        ['Nominalization', 'A verb turned into a noun: “perform an installation” instead of “install”']
      ],
      pitfalls: [
        'Thinking long words sound more professional. They mostly slow readers down.',
        'Using three names for one thing (link, URL, hyperlink) so readers think there are three things.',
        'Removing so much that a needed condition (like a time limit) disappears.'
      ],
      uses: [
        'Error messages and button labels.',
        'Help pages that are read by non-native speakers or machine-translated.',
        'Policies and terms that people must actually follow.'
      ],
      interview: [
        { q: 'When is the passive voice fine?', a: 'When the actor does not matter or is unknown, for example “The file is saved every minute”. For instructions, use the active voice so the reader knows they must act.' },
        { q: 'How would you shorten a long sentence?', a: 'Cut wordy phrases, turn noun forms back into verbs, make it active, then split it so each sentence holds one idea.' }
      ]
    },
    'doc-types': {
      facts: [
        ['Diátaxis', 'A framework by Daniele Procida that splits docs into tutorials, how-to guides, reference and explanation'],
        ['Tutorial', 'Learning-oriented: a guided lesson for a beginner'],
        ['How-to guide', 'Goal-oriented: steps to solve one real problem'],
        ['Reference', 'Information-oriented: exact descriptions, often generated from code'],
        ['Explanation', 'Understanding-oriented: background, concepts and reasons']
      ],
      pitfalls: [
        'A tutorial that stops to list every option, so the beginner gets lost.',
        'Reference pages full of opinions and history instead of facts.',
        'A how-to guide that teaches basics the working reader already knows.'
      ],
      uses: [
        'Planning the navigation of a new documentation site.',
        'Deciding where a new page belongs before writing it.',
        'Auditing old docs: tag each page by type and split mixed ones.'
      ],
      interview: [
        { q: 'What is the difference between a tutorial and a how-to guide?', a: 'A tutorial teaches a beginner through a safe, chosen path; a how-to guide helps someone who already knows the basics reach a specific goal at work.' },
        { q: 'Why keep reference separate from explanation?', a: 'Readers of reference want one exact fact fast. Mixing in background slows them down, while people who want the “why” need a calm page of their own.' }
      ]
    },
    'readme-anatomy': {
      facts: [
        ['README', 'The first file people see in a repository; usually Markdown'],
        ['Quick start', 'The shortest path from nothing to one working result'],
        ['Badges', 'Small status images (build, version, license) at the top of a README'],
        ['CONTRIBUTING.md', 'A separate file that explains how to propose changes']
      ],
      pitfalls: [
        'A README that only links to a wiki, which is often out of date.',
        'Install steps that worked on the author’s machine but miss a dependency.',
        'A wall of options before the reader has run anything.'
      ],
      uses: [
        'Open-source projects, where the README decides if people try the tool.',
        'Internal services, so a new teammate can run them on day one.',
        'Sample code repositories shared with customers.'
      ],
      interview: [
        { q: 'What goes first in a README?', a: 'The name and one line that says what it does and for whom, then install and a quick start. Details and reference come later or in linked docs.' },
        { q: 'How do you keep a README from going stale?', a: 'Test the quick start automatically on a clean machine, and update the README in the same pull request as the code change.' }
      ]
    }
  });
})();
