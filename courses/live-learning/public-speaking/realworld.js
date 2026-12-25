/* Public Speaking track: Real-world lessons (level 'pro'): bad news at an all-hands, speaking at work in Japan,
 * panels and moderating. Stage is 800 x 450 px. NOTES panel lines are looked up by fixed keys (N.at).
 * Every step paints its full end state (K.paint), so a deep link lands on the same picture as playback.
 * Every class and id starts with pbs (CSS: realworld.css; shared kit in core.css).
 * People, companies, events and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('pbs1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  /* a small person: body, head, eyes and three mouths (ok / happy / sad) */
  var FIG = '<svg class="pbs-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pbs-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="pbs-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pbs-eye" cx="27" cy="18.5" r="1.8"/><circle class="pbs-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pbs-mo pbs-mo-ok" d="M27 26.5 L37 26.5"/><path class="pbs-mo pbs-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pbs-mo pbs-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var figHtml = function (name, role) { return FIG + '<b>' + name + '</b><small>' + role + '</small>'; };
  var mood = function (a, id, m) { a.rm(id, 'pbs-hap pbs-sad'); if (m) a.add(id, 'pbs-' + m); };

  var S = [];

  /* ======================= 1. Bad News at an All-Hands ======================= */
  (function () {
    var K = kit('pbs4a-'), it = K.it;
    var N = notes('all-hands-news', [
      ['h', '# Bad News at an All-Hands'],
      ['h1', 'Say it early, plainly, and with a plan'],
      ['', ''],
      ['bf', '# Before the meeting'],
      ['bf1', '- Team leads and affected teams hear it first'],
      ['bf2', '- Write the headline as one plain sentence'],
      ['', ''],
      ['or', '# The order'],
      ['or1', '- 1. Headline: what changed'],
      ['or2', '- 2. Why, in plain words'],
      ['or3', '- 3. What it means for you'],
      ['or4', '- 4. What happens next, with dates'],
      ['or5', '- 5. What we don’t know yet'],
      ['', ''],
      ['de', '# Delivery'],
      ['de1', '- No jokes, no spin, no blame'],
      ['de2', '- Pause after the headline'],
      ['', ''],
      ['qa', '# Q&A'],
      ['qa1', '- Take the hardest question first'],
      ['qa2', '- Promise only what you can keep'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Plainly, early, with a plan and honest gaps']
    ]);
    var STAFF = 120, DOTS = 20, PER = STAFF / DOTS, BEFORE = 13, AFTER = 6;
    var D0 = Date.UTC(2027, 3, 14), D1 = Date.UTC(2027, 5, 9);
    var WEEKS = (D1 - D0) / 864e5 / 7, FIX = 6, TEST = 2;
    var pc = function (n) { return Math.round(n / DOTS * 100); };
    if (PER !== 6 || WEEKS !== 8 || FIX + TEST !== WEEKS || pc(BEFORE) !== 65 || pc(AFTER) !== 30) throw new Error('all-hands-news: data drifted');
    var BLOCKS = [
      ['1 · Headline', 'Kitebay Go launches on 9 June, not 14 April.'],
      ['2 · Why', fmt('Our security review found a login flaw. A proper fix takes {0} weeks, plus {1} weeks of testing.', FIX, TEST)],
      ['3 · For you', 'Sales demo the beta until June. Support training moves to May.'],
      ['4 · Next', 'Fix done 26 May · weekly update every Monday · launch 9 June.'],
      ['5 · Not known yet', 'Whether the Osaka partner launch moves too. Answer by 30 April.']
    ];
    var dots = '';
    for (var d = 0; d < DOTS; d++) dots += '<i id="pbs4a-d' + d + '"></i>';
    var html =
      it('ttl', 20, 8, fmt('Kitebay Systems · all-hands · {0} staff · speaker: Sana, product director', STAFF), { cls: 'pbs-lab' }) +
      it('tl', 20, 30, '<div class="hd">Launch date</div><div class="pbs4a-tl"><span class="pbs4a-m">Apr</span><span class="pbs4a-m">May</span><span class="pbs4a-m">Jun</span>' +
        '<b class="pbs4a-pin" id="pbs4a-pin">Launch</b></div><div class="pbs-cap" id="pbs4a-tc"></div>', { w: 250, cls: 'card gray' }) +
      it('mood', 20, 160, '<div class="hd">' + fmt('Worried? · ● = {0} people', PER) + '</div><div class="pbs4a-dots">' + dots + '</div>' +
        '<div class="pbs-cap" id="pbs4a-mc"></div>', { w: 250, cls: 'card amber' }) +
      it('pre', 20, 282, '<div class="hd">Who hears it first</div><span class="chip blue">09:00 team leads</span> <span class="chip blue">09:30 sales &amp; support</span> <span class="chip green">11:00 all-hands</span>', { w: 250, cls: 'card blue' }) +
      it('draft', 290, 30, '<div class="hd">First draft</div><div class="pbs4a-sl">1 · Great progress this quarter!</div><div class="pbs4a-sl">2–8 · Features, charts, thanks</div>' +
        '<div class="pbs4a-sl pbs4a-bad">9 · “Some timing adjustments”</div>', { w: 490, cls: 'card red' }) +
      BLOCKS.map(function (b, i) {
        return it('b' + i, 290, 30 + i * 56, '<div class="hd">' + b[0] + '</div>' + b[1], { w: 490, cls: 'card ' + ['red', 'gray', 'blue', 'green', 'purple'][i] + ' pbs4a-blk' });
      }).join('') +
      it('spin', 290, 326, '<span class="chip red">✗ “an exciting opportunity”</span> <span class="chip red">✗ “security slowed us down”</span> <span class="chip green">✓ pause · 3 s</span>', { w: 490, cls: 'pbs-chips' }) +
      it('q', 290, 326, '<b>“Will this change our bonus targets?”</b> → “No. This year’s targets stay. I’ll confirm in writing by Friday.”', { w: 490, cls: 'pbs-box purple' }) +
      I('pbs4a-moral', 0, 398, moralHtml('Plainly, early, with a plan and honest gaps'), { w: 800, cls: 'moral hidden' });
    var mood = function (a, n) {
      for (var k = 0; k < DOTS; k++) a[k < n ? 'add' : 'rm']('pbs4a-d' + k, 'pbs4a-w');
      a.text('pbs4a-mc', fmt('{0} of {1} dots worried ({2}%)', n, DOTS, pc(n)));
    };
    var date = function (a, moved) {
      a[moved ? 'add' : 'rm']('pbs4a-pin', 'pbs4a-moved');
      a.text('pbs4a-tc', moved ? fmt('14 April → 9 June: <b>{0} weeks</b> later', WEEKS) : 'Planned: 14 April');
      tone(a, 'pbs4a-tl', moved ? 'red' : 'gray');
    };
    var blocks = function (n) { return [0, 1, 2, 3, 4].slice(0, n).map(function (k) { return 'b' + k; }).join(' '); };
    S.push({
      level: 'pro', id: 'all-hands-news', title: 'Bad News at an All-Hands', pillar: 'Leadership', file: 'all-hands-news.md',
      tag: 'A launch slips eight weeks. Tell people <b>early and plainly</b>, in a fixed order, with dates and honest gaps, then take the hard questions.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Kitebay’s new app must slip from 14 April to 9 June. Rumours are already out: before the meeting, <b>{0}%</b> of staff say they are worried.', pc(BEFORE)), run: function (a) {
          K.paint(a, 'ttl tl mood'); date(a, false); mood(a, BEFORE);
        }, wait: 4000 },
        { line: N.at('bf', 'bf1'), say: 'Sana tells the <b>team leads first</b>, then sales and support, who must answer customers today. Nobody learns it from a rumour.', run: function (a) {
          K.paint(a, 'ttl tl mood pre'); date(a, false); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('bf2'), say: 'Her first draft hides it on slide 9 as “timing adjustments”. People would spend eight slides waiting for the catch.', run: function (a) {
          K.paint(a, 'ttl tl mood pre draft'); date(a, false); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('or', 'or1'), say: 'She rewrites it. The <b>headline comes first</b>, as one plain sentence with both dates.', run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(1)); date(a, true); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('or2'), say: fmt('Then <b>why</b>, in plain words: a login flaw, {0} weeks to fix it properly and {1} to test. No jargon, no excuses.', FIX, TEST), run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(2)); date(a, true); mood(a, BEFORE);
        }, wait: 4000 },
        { line: N.at('or3'), say: 'Next, <b>what it means for you</b>, team by team. This is what most people really came to hear.', run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(3)); date(a, true); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('or4', 'or5'), say: 'Then the plan <b>with dates</b>, and what she <b>doesn’t know yet</b>, with a date for the answer. Honest gaps build more trust than a perfect story.', run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(5)); date(a, true); mood(a, BEFORE);
        }, wait: 4200 },
        { line: N.at('de', 'de1', 'de2'), say: 'No spin, no blaming the security team, no jokes. She <b>pauses</b> after the headline so it can land.', run: function (a) {
          K.paint(a, 'ttl tl mood pre spin ' + blocks(5)); date(a, true); mood(a, BEFORE);
        }, wait: 4000 },
        { line: N.at('qa', 'qa1', 'qa2'), say: fmt('She takes the hardest question first and promises only what she controls. The poll afterwards: worried drops from {0}% to <b>{1}%</b>.', pc(BEFORE), pc(AFTER)), run: function (a) {
          K.paint(a, 'ttl tl mood pre q ' + blocks(5)); date(a, true); mood(a, AFTER);
        }, wait: 4400 },
        { line: N.at('tk', 'tk1'), say: 'Bad news ages badly. Say it <b>early and plainly</b>, give a plan with dates, and be honest about what you don’t know.', run: function (a) {
          K.paint(a, 'ttl tl mood pre q moral ' + blocks(5)); date(a, true); mood(a, AFTER);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Speaking at Work in Japan ======================= */
  (function () {
    var K = kit('pbs4b-'), it = K.it;
    var N = notes('speaking-japan', [
      ['h', '# Speaking at Work in Japan'],
      ['h1', 'Same skills, different rituals'],
      ['', ''],
      ['ch', '# Chōrei (朝礼): the morning-meeting talk'],
      ['ch1', '- Often 1–3 minutes, members take turns'],
      ['ch2', '- Greeting, topic, short story, lesson, “以上です”'],
      ['', ''],
      ['si', '# Self-introduction (自己紹介)'],
      ['si1', '- Name, team, one line on your role'],
      ['si2', '- End with “よろしくお願いします” and a bow'],
      ['', ''],
      ['qa', '# Q&A in a Japanese room'],
      ['qa1', '- In a big room, few hands may go up at first'],
      ['qa2', '- Plan a first question with the host'],
      ['qa3', '- Offer chat, cards or a talk after the session'],
      ['', ''],
      ['in', '# With an interpreter'],
      ['in1', '- Speak in short chunks, then pause'],
      ['in2', '- Consecutive interpreting roughly doubles the time'],
      ['in3', '- Send slides and key terms in advance'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Respect the ritual; plan for quiet rooms and interpreters']
    ]);
    var SEG = [5, 10, 25, 15, 5], LBL = ['おはようございます', 'Topic', 'Story', 'Lesson', '以上です'], TONE = ['gray', 'blue', 'amber', 'green', 'gray'];
    var CHOREI = SEG.reduce(function (s, v) { return s + v; }, 0);
    var ROOM = 40, CHAT = 7, AFTER = 4, SLOT = 20, CONTENT = SLOT / 2, CHUNKS = 5;
    if (CHOREI !== 60 || CONTENT !== 10 || ROOM % 10 !== 0) throw new Error('speaking-japan: data drifted');
    var segHtml = SEG.map(function (s, i) {
      return '<b class="pbs4b-seg ' + TONE[i] + '" style="flex:' + s + ' 1 auto" id="pbs4b-sg' + i + '"><span>' + LBL[i] + '</span><em>' + fmt('{0} s', s) + '</em></b>';
    }).join('');
    var dots = '';
    for (var d = 0; d < ROOM; d++) dots += '<i id="pbs4b-d' + d + '"></i>';
    var turns = '';
    for (var c = 0; c < CHUNKS * 2; c++) turns += '<i class="' + (c % 2 ? 'pbs4b-ip' : 'pbs4b-me') + '" id="pbs4b-t' + c + '"></i>';
    var html =
      it('spk', 30, 30, figHtml('Alex', 'engineer'), { w: 64, cls: 'pbs-fig blue' }) +
      it('cho', 130, 20, '<div class="hd">' + fmt('Chōrei talk · {0} seconds', CHOREI) + '</div><div class="pbs4b-bar">' + segHtml + '</div>' +
        '<div class="pbs-cap">Topic: this week’s train delay → leave 10 minutes early when it rains</div>', { w: 650, cls: 'card gray' }) +
      it('si', 20, 140, '<div class="hd">Self-introduction</div>' +
        '<div class="pbs4b-li">“Alex Moreau です。”</div><div class="pbs4b-li">Payments team, backend</div>' +
        '<div class="pbs4b-li">“Ask me about API speed.”</div><div class="pbs4b-li pbs4b-jp">よろしくお願いします + bow</div>', { w: 230, cls: 'card purple' }) +
      it('qa', 270, 140, '<div class="hd">' + fmt('Q&amp;A · {0} people', ROOM) + '</div><div class="pbs4b-dots">' + dots + '</div><div class="pbs-cap" id="pbs4b-qc"></div>', { w: 250, cls: 'card amber' }) +
      it('ip', 540, 140, '<div class="hd">With an interpreter</div><div class="pbs4b-turns">' + turns + '</div>' +
        '<div class="pbs4b-key"><span class="pbs4b-me"></span>Alex <span class="pbs4b-ip"></span>interpreter</div><div class="pbs-cap" id="pbs4b-ic"></div>', { w: 240, cls: 'card blue' }) +
      it('note', 20, 330, 'Customs vary by company and team: watch a few chōrei first, and ask a colleague what is usual.', { w: 760, cls: 'pbs-box gray' }) +
      I('pbs4b-moral', 0, 398, moralHtml('Respect the ritual; plan for quiet rooms and interpreters'), { w: 800, cls: 'moral hidden' });
    var segs = function (a, n) { for (var k = 0; k < SEG.length; k++) a[k < n ? 'rm' : 'add']('pbs4b-sg' + k, 'pbs-dim'); };
    var hands = function (a, n, cap) {
      for (var k = 0; k < ROOM; k++) a[k < n ? 'add' : 'rm']('pbs4b-d' + k, 'pbs4b-up');
      a.text('pbs4b-qc', cap);
    };
    var talk = function (a, n, cap) {
      for (var k = 0; k < CHUNKS * 2; k++) a[k < n ? 'add' : 'rm']('pbs4b-t' + k, 'pbs4b-on');
      a.text('pbs4b-ic', cap);
    };
    var QA0 = 'Any questions? … (silence)';
    var QA1 = 'The host asks the first question, then 3 hands go up';
    var QA2 = fmt('3 hands · {0} in the chat · {1} come up afterwards', CHAT, AFTER);
    var IP1 = 'Short chunk → pause → interpreter';
    var IP2 = fmt('A {0}-minute slot holds about {1} minutes of content', SLOT, CONTENT);
    S.push({
      level: 'pro', id: 'speaking-japan', title: 'Speaking at Work in Japan', pillar: 'Japan', file: 'speaking-japan.md',
      tag: 'The <b>chōrei</b> talk, the self-introduction, a quiet Q&amp;A and working with an <b>interpreter</b>: the same skills, adapted to Japanese workplaces.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Alex has just joined the Tokyo office of Sakura Systems. His talks are good, but the <b>rituals</b> around speaking are new to him.', run: function (a) {
          K.paint(a, 'spk'); mood(a, 'pbs4b-spk', null);
        }, wait: 3400 },
        { line: N.at('ch', 'ch1'), say: 'Many teams start the day with a <b>chōrei</b>, a morning meeting. Members take turns giving a short talk, often 1 to 3 minutes.', run: function (a) {
          K.paint(a, 'spk cho'); segs(a, 0);
        }, wait: 3800 },
        { line: N.at('ch2'), say: fmt('A common shape for his {0} seconds: greeting, a small topic, a short story, the lesson, and “以上です” (“that is all”) to close.', CHOREI), run: function (a) {
          K.paint(a, 'spk cho'); segs(a, 0);
          if (a.instant) { segs(a, SEG.length); return; }
          SEG.forEach(function (s, k) { a.later(450 * k, function () { segs(a, k + 1); }); });
        }, wait: 4200 },
        { line: N.at('si', 'si1', 'si2'), say: 'His <b>self-introduction</b> stays short: name, team, one line about his role, then “よろしくお願いします” with a small bow.', run: function (a) {
          K.paint(a, 'spk cho si'); segs(a, SEG.length);
        }, wait: 4000 },
        { line: N.at('qa', 'qa1'), say: fmt('At an internal tech talk for {0} people he asks, “Any questions?”. Silence. In a big room, people often hesitate to be the first.', ROOM), run: function (a) {
          K.paint(a, 'spk cho si qa'); segs(a, SEG.length); hands(a, 0, QA0); mood(a, 'pbs4b-spk', 'sad');
        }, wait: 4000 },
        { line: N.at('qa2'), say: 'Next time he agrees a <b>first question with the host</b>. Once someone has gone first, three more hands go up.', run: function (a) {
          K.paint(a, 'spk cho si qa'); segs(a, SEG.length); hands(a, 3, QA1); mood(a, 'pbs4b-spk', null);
        }, wait: 3800 },
        { line: N.at('qa3'), say: fmt('He also opens a <b>chat channel</b> and stays after the talk: {0} questions arrive in the chat and {1} people come up to ask in person.', CHAT, AFTER), run: function (a) {
          K.paint(a, 'spk cho si qa'); segs(a, SEG.length); hands(a, 3, QA2); mood(a, 'pbs4b-spk', 'hap');
        }, wait: 4200 },
        { line: N.at('in', 'in1'), say: 'For a customer visit he works with an <b>interpreter</b>. He speaks one or two sentences, pauses, and lets the interpreter follow.', run: function (a) {
          K.paint(a, 'spk cho si qa ip'); segs(a, SEG.length); hands(a, 3, QA2); mood(a, 'pbs4b-spk', 'hap');
          if (a.instant) { talk(a, CHUNKS * 2, IP1); return; }
          talk(a, 0, IP1); for (var k = 0; k < CHUNKS * 2; k++) (function (k) { a.later(300 * k, function () { talk(a, k + 1, IP1); }); })(k);
        }, wait: 4200 },
        { line: N.at('in2', 'in3'), say: fmt('Every chunk is said twice, so a <b>{0}-minute</b> slot holds only about <b>{1} minutes</b> of his content. He sends slides and key terms in advance.', SLOT, CONTENT), run: function (a) {
          K.paint(a, 'spk cho si qa ip note'); segs(a, SEG.length); hands(a, 3, QA2); talk(a, CHUNKS * 2, IP2); mood(a, 'pbs4b-spk', 'hap');
        }, wait: 4400 },
        { line: N.at('tk', 'tk1'), say: 'The core skills don’t change. <b>Respect the ritual</b>, plan for a quiet room, and halve your content when an interpreter joins.', run: function (a) {
          K.paint(a, 'spk cho si qa ip note moral'); segs(a, SEG.length); hands(a, 3, QA2); talk(a, CHUNKS * 2, IP2); mood(a, 'pbs4b-spk', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Panels: Speaking and Moderating ======================= */
  (function () {
    var K = kit('pbs4c-'), it = K.it;
    var N = notes('panel-moderate', [
      ['h', '# Panels: Speaking and Moderating'],
      ['h1', 'A panel is a conversation the audience can join'],
      ['', ''],
      ['mo', '# The moderator’s plan'],
      ['mo1', '- Brief the panel: theme, questions, timing'],
      ['mo2', '- Short intros: one line each, not a CV'],
      ['mo3', '- Keep time and keep the airtime fair'],
      ['', ''],
      ['st', '# Steering'],
      ['st1', '- Ask by name; vary who goes first'],
      ['st2', '- Interrupt kindly: “Let me bring Mei in here”'],
      ['st3', '- Leave about a third for audience questions'],
      ['', ''],
      ['pa', '# As a panelist'],
      ['pa1', '- Answer in 60–90 seconds, one point'],
      ['pa2', '- Build on others: “Adding to Ken’s point…”'],
      ['pa3', '- Disagree with the idea, not the person'],
      ['', ''],
      ['cl', '# Close'],
      ['cl1', '- One line each: the takeaway for the room'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Plan the time, share the floor, end on takeaways']
    ]);
    var AG = [['Intros', 5, 'gray'], ['Discussion', 22, 'blue'], ['Audience Q&A', 15, 'amber'], ['Close', 3, 'green']];
    var TOTAL = AG.reduce(function (s, x) { return s + x[1]; }, 0);
    var PAN = ['Ken', 'Mei', 'Tom'];
    var EARLY = [6, 2, 2], FINAL = [8, 7, 7];
    var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
    if (TOTAL !== 45 || Math.round(AG[2][1] / TOTAL * 3) !== 1 || sum(EARLY) !== 10 || sum(FINAL) !== AG[1][1]) throw new Error('panel-moderate: data drifted');
    var SC = 16;   // px per minute on the agenda bar (45 min = 720 px)
    var html =
      it('ttl', 20, 8, fmt('DevHarbor Tokyo · {0}-minute panel · “AI in customer support”', TOTAL), { cls: 'pbs-lab' }) +
      it('ag', 20, 30, '<div class="pbs4c-ag">' + AG.map(function (x, i) {
        return '<b class="pbs4c-seg ' + x[2] + '" id="pbs4c-a' + i + '" style="width:' + (x[1] * SC) + 'px"><span>' + x[0] + '</span><em>' + fmt('{0} min', x[1]) + '</em></b>';
      }).join('') + '</div>', { w: 760, cls: 'card gray' }) +
      it('rina', 30, 128, figHtml('Rina', 'moderator'), { w: 64, cls: 'pbs-fig purple' }) +
      PAN.map(function (p, i) { return it('p' + i, 150 + i * 110, 128, figHtml(p, ['CTO', 'support lead', 'founder'][i]), { w: 64, cls: 'pbs-fig ' + ['blue', 'green', 'amber'][i] }); }).join('') +
      it('bub', 70, 92, '', { w: 300, cls: 'pbs-bub pbs-bl purple' }) +
      it('brief', 20, 230, '<div class="hd">Briefing, one week before</div>Theme · 5 questions · timing · a 30-minute call', { w: 380, cls: 'card purple' }) +
      it('air', 450, 110, '<div class="hd" id="pbs4c-ah"></div>' + PAN.map(function (p, i) {
        return '<div class="pbs-bar"><span>' + p + '</span><i><em id="pbs4c-w' + i + '" class="' + ['blue', 'green', 'amber'][i] + '"></em></i><b id="pbs4c-v' + i + '"></b></div>';
      }).join(''), { w: 330, cls: 'card gray' }) +
      it('tip', 20, 300, '', { w: 760, cls: 'pbs-box blue' }) +
      I('pbs4c-moral', 0, 398, moralHtml('Plan the time, share the floor, end on takeaways'), { w: 800, cls: 'moral hidden' });
    var air = function (a, v, head, t) {
      var tot = sum(v);
      v.forEach(function (m, i) { a.css('pbs4c-w' + i, 'width', Math.round(m / tot * 100) + '%'); a.text('pbs4c-v' + i, fmt('{0} min', m)); });
      a.text('pbs4c-ah', head); tone(a, 'pbs4c-air', t);
    };
    var agenda = function (a, n, now) { for (var k = 0; k < AG.length; k++) { a[k < n ? 'rm' : 'add']('pbs4c-a' + k, 'pbs-dim'); a[k === now ? 'add' : 'rm']('pbs4c-a' + k, 'pbs4c-now'); } };
    var say = function (a, html) { a.text('pbs4c-bub', html); };
    var tip = function (a, html, t) { a.text('pbs4c-tip', html); tone(a, 'pbs4c-tip', t); };
    var FIG = 'rina p0 p1 p2';
    var H1 = fmt('Airtime, first {0} minutes', sum(EARLY)), H2 = fmt('Airtime, whole discussion ({0} min)', sum(FINAL));
    S.push({
      level: 'pro', id: 'panel-moderate', title: 'Panels: Speaking and Moderating', pillar: 'Events', file: 'panel-moderate.md',
      tag: 'A good panel is planned: a briefing, a time plan, fair <b>airtime</b> and room for the audience. Panelists keep answers short and build on each other.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Rina moderates a {0}-minute panel at a Tokyo developer conference, with three guests: Ken, Mei and Tom.', TOTAL), run: function (a) {
          K.paint(a, 'ttl ' + FIG); agenda(a, 0, -1);
        }, wait: 3600 },
        { line: N.at('mo', 'mo1'), say: 'One week before, she <b>briefs the panel</b>: the theme, five questions and the timing, on a 30-minute call. No surprises on stage.', run: function (a) {
          K.paint(a, 'ttl brief ' + FIG); agenda(a, 0, -1);
        }, wait: 3800 },
        { line: N.at('mo2'), say: 'On stage, the intros take <b>one line each</b>: name, role and why they are here. Nobody reads out a CV.', run: function (a) {
          K.paint(a, 'ttl ag bub ' + FIG); agenda(a, 1, 0); say(a, '“Mei leads a 40-person support team. She has tried AI on real tickets.”');
        }, wait: 4000 },
        { line: N.at('mo3'), say: fmt('Her time plan: {0} min intros, {1} min discussion, {2} min audience Q&amp;A and a {3}-minute close.', AG[0][1], AG[1][1], AG[2][1], AG[3][1]), run: function (a) {
          K.paint(a, 'ttl ag ' + FIG); agenda(a, 4, -1);
        }, wait: 4000 },
        { line: N.at('st', 'st1'), say: fmt('Ten minutes in, Ken has talked for <b>{0} of {1} minutes</b>. Rina asks the next question to Mei by name, so Ken doesn’t answer first again.', EARLY[0], sum(EARLY)), run: function (a) {
          K.paint(a, 'ttl ag air ' + FIG); agenda(a, 4, 1); air(a, EARLY, H1, 'red');
        }, wait: 4200 },
        { line: N.at('st2'), say: 'When Ken starts a long story, she <b>steps in kindly</b>: “Great example. Let me bring Mei in here.” By the end the airtime is fair.', run: function (a) {
          K.paint(a, 'ttl ag air bub ' + FIG); agenda(a, 4, 1); air(a, FINAL, H2, 'green'); say(a, '“Great example, Ken. Let me bring Mei in here.”');
        }, wait: 4200 },
        { line: N.at('st3'), say: fmt('She keeps <b>{0} minutes</b>, about a third of the panel, for the audience. Their questions are often the best part.', AG[2][1]), run: function (a) {
          K.paint(a, 'ttl ag air ' + FIG); agenda(a, 4, 2); air(a, FINAL, H2, 'green');
        }, wait: 3800 },
        { line: N.at('pa', 'pa1', 'pa2'), say: 'Good panelists answer in <b>60 to 90 seconds</b> with one point, and build on each other: “Adding to Ken’s point…”.', run: function (a) {
          K.paint(a, 'ttl ag air tip ' + FIG); agenda(a, 4, 2); air(a, FINAL, H2, 'green');
          tip(a, 'Mei: “Adding to Ken’s point: AI drafts the reply, but a person still sends it.” <b>· 70 s · one point</b>', 'blue');
        }, wait: 4200 },
        { line: N.at('pa3', 'cl', 'cl1'), say: 'Tom disagrees with the <b>idea</b>, not with Ken. At the end, Rina asks each guest for one line the room can take home.', run: function (a) {
          K.paint(a, 'ttl ag air tip ' + FIG); agenda(a, 4, 3); air(a, FINAL, H2, 'green');
          tip(a, 'Tom: “I see it differently: start with the easy tickets, not the hard ones.” → close: one takeaway each', 'green');
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'A panel works when someone <b>plans the time</b>, shares the floor fairly and ends on takeaways, not on the clock running out.', run: function (a) {
          K.paint(a, 'ttl ag air tip moral ' + FIG); agenda(a, 4, -1); air(a, FINAL, H2, 'green');
          tip(a, 'Tom: “I see it differently: start with the easy tickets, not the hard ones.” → close: one takeaway each', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'all-hands-news': {
      facts: [
        ['All-hands (town hall)', 'A meeting of the whole company or department, often with leadership updates and open Q&A'],
        ['Cascade', 'Telling leaders and the most affected teams shortly before everyone else, so they can answer questions'],
        ['Headline first', 'The change in one plain sentence at the start, not after the good news'],
        ['Known / unknown', 'Saying clearly what is decided, what is not, and when the open points will be answered'],
        ['Follow-up', 'A written summary and the promised answers, sent soon after the meeting']
      ],
      pitfalls: [
        'Burying the news after slides of good news: people feel managed, not informed.',
        'Spin words (“exciting opportunity”) that the room hears as dishonesty.',
        'Blaming another team or a person in public.',
        'Promising things you don’t control, such as “no one will be affected”.'
      ],
      uses: [
        'Delays, budget cuts, reorganisations and service incidents.',
        'Telling a client about a slipped milestone in a steering meeting.',
        'Team meetings after a failed release or a lost deal.'
      ],
      interview: [
        { q: 'How would you announce a project delay to the whole department?', a: 'Brief the leads and affected teams first, then open with the change in one sentence, explain why plainly, say what it means for each team, give the plan with dates, admit what is still open, and take the hardest questions first.' },
        { q: 'Someone asks a question you are not allowed to answer yet. What do you say?', a: 'I say honestly that I can’t share that yet, explain when or how it will be shared, and avoid guessing or hinting.' }
      ]
    },
    'speaking-japan': {
      facts: [
        ['朝礼 (chōrei)', 'A morning meeting held in many Japanese workplaces; in some, members take turns giving a short talk'],
        ['自己紹介 (jiko shōkai)', 'A self-introduction: name, team or company, a little about your role, usually short'],
        ['よろしくお願いします', 'A set phrase used to close an introduction or a request; it has no single English equivalent'],
        ['以上です', '“That is all”: a common way to end a report or a short talk at work'],
        ['Consecutive interpreting', 'The speaker pauses and the interpreter then speaks; it takes roughly twice as long as speaking alone']
      ],
      pitfalls: [
        'A long, joke-heavy self-introduction in a formal setting.',
        'Reading silence after “Any questions?” as lack of interest.',
        'Long sentences full of idioms and jokes that an interpreter cannot carry.',
        'Planning a 20-minute talk with an interpreter as if it were 20 minutes of content.'
      ],
      uses: [
        'Your first week in a Japanese team: the chōrei turn and introductions.',
        'Internal tech talks and study sessions (勉強会) in Tokyo offices.',
        'Customer visits and seminars with consecutive interpreting.'
      ],
      interview: [
        { q: 'You present to a Japanese client team and nobody asks a question. What do you do?', a: 'I don’t assume it went badly. I offer to take questions by email or chat, stay for informal questions afterwards, and next time agree a first question with the host to open the floor.' },
        { q: 'How do you prepare to present through an interpreter?', a: 'I send the slides and a list of key terms in advance, meet the interpreter before the talk, plan about half the content for the slot, and speak in short, complete chunks with pauses.' }
      ]
    },
    'panel-moderate': {
      facts: [
        ['Moderator', 'Runs the panel: introductions, questions, time, fair airtime and audience Q&A'],
        ['Briefing call', 'A short call before the event to agree the theme, questions and timing with panelists'],
        ['Airtime', 'How long each panelist speaks; a moderator keeps it roughly balanced'],
        ['Bridging', 'Building on another panelist’s point before adding your own'],
        ['Closing round', 'Each panelist gives one short takeaway at the end']
      ],
      pitfalls: [
        'Long biographies read aloud: five minutes gone before the first question.',
        'Asking every question to the whole panel in the same order.',
        'Letting one panelist dominate, or the moderator talking more than the guests.',
        'No time left for audience questions.'
      ],
      uses: [
        'Conference panels, meetups and internal events.',
        'Customer roundtables and webinars with several speakers.',
        'Hiring events and university talks with alumni panels.'
      ],
      interview: [
        { q: 'You moderate a panel and one guest dominates. What do you do?', a: 'Direct the next question to another guest by name, and when the dominant guest runs long, step in politely: “Great example, let me bring Mei in on that.” I also mention airtime in the briefing call beforehand.' },
        { q: 'How do you prepare as a panelist?', a: 'I learn the theme and the likely questions, prepare one clear point and one story for each, keep answers to about a minute, and plan one line as my closing takeaway.' }
      ]
    }
  });
})();
