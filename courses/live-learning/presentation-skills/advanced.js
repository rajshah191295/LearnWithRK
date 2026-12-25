/* Presentation Skills track: Advanced lessons (level 'adv'): presenting to executives, the persuasive story
 * arc, remote and hybrid talks. Stage is 800 x 450 px; NOTES panel lines are found by fixed keys (N.at).
 * Every step paints its full end state; every number on stage comes from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Classes and ids start with psk (CSS: advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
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
  /* kit('psk1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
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
  var FIG = '<svg class="psk-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psk-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psk-hd" cx="32" cy="20" r="14"/></svg>';

  var S = [];

  /* ======================= 7. Presenting to Executives ======================= */
  (function () {
    var K = kit('psk3a-'), it = K.it;
    var N = notes('exec-briefing', [
      ['h', '# Presenting to Executives'],
      ['h1', 'Little time, many interruptions, one decision'],
      ['', ''],
      ['pl', '# Plan for less time'],
      ['pl1', '- A 20-minute slot can shrink to 5'],
      ['pl2', '- Could the first slide alone carry the talk?'],
      ['', ''],
      ['af', '# Answer first'],
      ['af1', '- Slide 1: the decision you need, why, the cost'],
      ['af2', '- Then only the evidence they need'],
      ['', ''],
      ['ap', '# Detail goes to the appendix'],
      ['ap1', '- Main deck: 3–5 slides'],
      ['ap2', '- Appendix: data, methods, options'],
      ['', ''],
      ['hi', '# Interruptions are good news'],
      ['hi1', '- Go where their question goes'],
      ['hi2', '- Jump to the backup slide, then come back'],
      ['', ''],
      ['cl', '# Close with the ask'],
      ['cl1', '- “Can we have your approval for X by Y?”'],
      ['cl2', '- Write down the decision and the owner'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Lead with the decision; let them pull the detail']
    ]);
    var DECK = ['Background', 'History', 'Team', 'Method', 'Option A', 'Option B', 'Option C', 'Data: usage', 'Savings model', 'Risks', 'Timeline', 'Cost', 'Benefits', 'The ask'];
    /* main deck: [index in DECK, new title] */
    var MAIN = [[13, 'Decision: approve ¥18M'], [0, 'Why now'], [11, 'Cost and payback'], [9, 'Risk and plan']];
    var MODEL = 8;
    var SLOT0 = 20 * 60, SLOT1 = 5 * 60;
    var PER_OLD = Math.round(SLOT0 / DECK.length), REACH = Math.floor(SLOT1 / PER_OLD) + 1;
    var PER_NEW = SLOT1 / MAIN.length;
    var COST = 18.0, SAVE = 9.0, PAYBACK = COST / SAVE;
    var APPX = DECK.map(function (d, i) { return i; }).filter(function (i) { return !MAIN.some(function (m) { return m[0] === i; }); });
    if (DECK.length !== 14 || PER_OLD !== 86 || REACH !== 4 || PER_NEW !== 75 || PAYBACK !== 2 || APPX.length !== 10 || APPX.indexOf(MODEL) < 0) throw new Error('exec-briefing: data drifted');
    var tx = function (i) { return 20 + (i % 7) * 82; }, ty = function (i) { return 36 + Math.floor(i / 7) * 58; };
    var html = it('lab0', 20, 14, fmt('Aiko’s deck, in story order ({0} slides)', DECK.length), { cls: 'psk-lab' });
    DECK.forEach(function (d, i) {
      html += it('s' + i, tx(i), ty(i), '<span class="psk3a-n">' + (i + 1) + '</span><span id="psk3a-t' + i + '">' + d + '</span>', { w: 76, h: 48, cls: 'psk-slide psk3a-th' });
    });
    html +=
      it('lab1', 20, 156, fmt('Main deck ({0} slides)', MAIN.length), { cls: 'psk-lab' }) +
      it('lab2', 20, 266, fmt('Appendix ({0} slides, shown only if asked)', APPX.length), { cls: 'psk-lab' }) +
      it('clock', 610, 30, '<div class="hd">Her slot</div><div class="psk-big" id="psk3a-min">20 min</div>' +
        '<div class="psk-row"><span>Per slide</span><b id="psk3a-per">' + fmt('{0} s', PER_OLD) + '</b></div>' +
        '<div class="psk-cap" id="psk3a-cc">Plenty of time… for now.</div>', { w: 170, cls: 'card gray' }) +
      it('pay', 610, 170, '<div class="hd">Payback</div>' + fmt('¥{0}M cost ÷ ¥{1}M saved a year = <b>{2} years</b>', COST.toFixed(1), SAVE.toFixed(1), PAYBACK.toFixed(1)), { w: 170, cls: 'psk-box blue' }) +
      it('cfo', 610, 250, '<b>CFO:</b> “How sure is the ¥9M saving?”', { w: 170, cls: 'psk-box amber' }) +
      it('dec', 610, 250, '<div class="hd">Decision log</div>' +
        '<div class="psk-row"><span>Approved</span><b>¥18.0M</b></div><div class="psk-row"><span>Owner</span><b>Aiko</b></div><div class="psk-row"><span>Start</span><b>April</b></div>', { w: 170, cls: 'card green' }) +
      I('psk3a-moral', 0, 398, moralHtml('Lead with the decision; let them pull the detail'), { w: 800, cls: 'moral hidden' });
    var ALL = DECK.map(function (d, i) { return 's' + i; }).join(' ');
    var size = function (a, i, w, h) { a.css('psk3a-s' + i, 'width', w + 'px'); a.css('psk3a-s' + i, 'height', h + 'px'); };
    /* deck states: 0 story order, 1 slot cut (reach marked), 2 answer first, 3 main deck, 4 appendix */
    var deck = function (a, s) {
      DECK.forEach(function (d, i) {
        var id = 'psk3a-s' + i;
        a.rm(id, 'psk3a-dim psk3a-sm green red'); a.text('psk3a-t' + i, d);
        a.move(id, tx(i), ty(i)); size(a, i, 76, 48);
        if (s === 1 && i >= REACH) a.add(id, 'psk3a-dim');
        if (s === 1 && i === DECK.length - 1) a.add(id, 'red');
      });
      if (s >= 2) { a.move('psk3a-s13', 20, 176); size(a, 13, 135, 74); a.text('psk3a-t13', MAIN[0][1]); a.add('psk3a-s13', 'green'); }
      if (s >= 3) MAIN.forEach(function (m, j) { if (j) { a.move('psk3a-s' + m[0], 20 + j * 147, 176); size(a, m[0], 135, 74); a.text('psk3a-t' + m[0], m[1]); } });
      if (s >= 4) APPX.forEach(function (i, j) { a.move('psk3a-s' + i, 20 + j * 58, 286); size(a, i, 54, 44); a.add('psk3a-s' + i, 'psk3a-sm'); });
    };
    var clock = function (a, min, per, cap, t) {
      a.text('psk3a-min', fmt('{0} min', min)); a.text('psk3a-per', fmt('{0} s', per)); a.text('psk3a-cc', cap);
      a.rm('psk3a-clock', TONES); a.add('psk3a-clock', t);
    };
    var CAP_CUT = fmt('At {0} s a slide she reaches slide {1}. The ask is slide {2}.', PER_OLD, REACH, DECK.length);
    var CAP_FIT = fmt('{0} slides × {1} s = {2} s. It fits.', MAIN.length, PER_NEW, SLOT1);
    S.push({
      level: 'adv', id: 'exec-briefing', title: 'Presenting to Executives', pillar: 'Leadership', file: 'exec-briefing.md',
      tag: 'Executives need the <b>decision first</b>: a short main deck, detail in the appendix, and a clear ask.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Aiko has a 20-minute slot with Sakura Systems’ leadership team. Her {0} slides tell the story in order, and the ask comes last.', DECK.length), run: function (a) {
          K.paint(a, 'lab0 clock ' + ALL); deck(a, 0); clock(a, 20, PER_OLD, 'Plenty of time… for now.', 'gray');
        }, wait: 3800 },
        { line: N.at('pl', 'pl1'), say: fmt('The meeting runs late and her slot shrinks to <b>5 minutes</b>. At {0} s a slide she would reach slide {1}: the ask is never heard.', PER_OLD, REACH), run: function (a) {
          K.paint(a, 'lab0 clock ' + ALL); deck(a, 1); clock(a, 5, PER_OLD, CAP_CUT, 'red');
        }, wait: 4000 },
        { line: N.at('af', 'af1', 'pl2'), say: 'So she leads with the <b>answer</b>: the decision she needs, why, and the cost, all on slide 1. That slide alone could carry the meeting.', run: function (a) {
          K.paint(a, 'lab0 lab1 clock ' + ALL); deck(a, 2); clock(a, 5, PER_OLD, CAP_CUT, 'red');
        }, wait: 4000 },
        { line: N.at('af2', 'ap1'), say: 'Then only the evidence leaders need to decide: why now, cost and payback, risk and plan. Four slides in the main deck.', run: function (a) {
          K.paint(a, 'lab0 lab1 clock ' + ALL); deck(a, 3); clock(a, 5, PER_NEW, CAP_FIT, 'green');
        }, wait: 3800 },
        { line: N.at('ap', 'ap2'), say: fmt('The other {0} slides go to the <b>appendix</b>. They’re ready, but she shows them only if someone asks.', APPX.length), run: function (a) {
          K.paint(a, 'lab1 lab2 clock ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green');
        }, wait: 3800 },
        { line: N.at('af1'), say: fmt('Her numbers are simple enough to say aloud: ¥{0}M cost, ¥{1}M saved a year, payback in <b>{2} years</b>.', COST.toFixed(1), SAVE.toFixed(1), PAYBACK.toFixed(1)), run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green'); a.flash('psk3a-pay');
        }, wait: 3800 },
        { line: N.at('hi', 'hi1', 'hi2'), say: 'On slide 2 the CFO interrupts. That is good news: he is engaged. She jumps straight to the <b>savings model</b> in the appendix.', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay cfo ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green');
          a.move('psk3a-s' + MODEL, 200, 30); size(a, MODEL, 190, 100); a.rm('psk3a-s' + MODEL, 'psk3a-sm'); a.add('psk3a-s' + MODEL, 'glow');
          a.add('psk3a-s' + MAIN[2][0] + ' psk3a-s' + MAIN[3][0], 'psk3a-dim');
        }, wait: 4000 },
        { line: N.at('hi2'), say: 'Two sentences on how the saving was measured, then back to where she was. The question made her case stronger.', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green'); a.rm('psk3a-s' + MODEL, 'glow');
        }, wait: 3600 },
        { line: N.at('cl', 'cl1', 'cl2'), say: 'She closes with a direct ask: “Can we have your approval for ¥18M, to start in April?” The decision and owner go in the log.', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay dec ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green'); a.flash('psk3a-dec');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: 'Five minutes were enough because the answer came first. <b>Lead with the decision; let them pull the detail.</b>', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay dec moral ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 8. The Persuasive Story Arc ======================= */
  (function () {
    var K = kit('psk3b-'), it = K.it;
    var N = notes('story-arc', [
      ['h', '# The Persuasive Story Arc'],
      ['h1', 'Move people from what is to what could be'],
      ['', ''],
      ['ct', '# Contrast'],
      ['ct1', '- What is: today’s pain, in their words'],
      ['ct2', '- What could be: the better future'],
      ['ct3', '- Move back and forth to build tension'],
      ['', ''],
      ['mc', '# Make it concrete'],
      ['mc1', '- One real case beats an average'],
      ['mc2', '- Put numbers on a human scale'],
      ['', ''],
      ['ob', '# Name the “but”'],
      ['ob1', '- Raise the main objection before they do'],
      ['ob2', '- Answer it with evidence'],
      ['', ''],
      ['ca', '# Call to action'],
      ['ca1', '- One small, clear next step: who, what, by when'],
      ['', ''],
      ['en', '# End on the future'],
      ['en1', '- Finish on what could be, not on the problem'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Contrast, a real case, the objection, the ask']
    ]);
    var DAYS0 = 9, DAYS1 = 1, CASE = 12, YES = 7, ASKED = 10;
    if (DAYS0 - DAYS1 !== 8 || CASE <= DAYS0 || Math.round(YES / ASKED * 100) !== 70) throw new Error('story-arc: data drifted');
    var HI = 128, LO = 262;
    /* [x, y, label, card side, tone] */
    var PTS = [
      [110, LO, fmt('Today: {0} days to open an account. Mr Sato waited {1}.', DAYS0, CASE), 'below', 'red'],
      [210, HI, fmt('Could be: open an account in {0} day', DAYS1), 'above', 'green'],
      [310, LO, 'Today: staff retype every paper form', 'below', 'red'],
      [410, HI, 'Could be: forms check themselves; staff call customers', 'above', 'green'],
      [505, LO + 30, fmt('“But older customers like paper.” Paper stays; {0} in {1} asked for online.', YES, ASKED), 'below', 'amber'],
      [600, HI, 'Ask: pilot in one branch from May', 'above', 'purple'],
      [740, HI - 20, 'Every new customer starts in a day', 'above', 'green']
    ];
    var html =
      it('bh', 14, HI - 8, 'What could be', { cls: 'psk-lab psk3b-band' }) +
      it('bl', 14, LO - 8, 'What is', { cls: 'psk-lab psk3b-band' }) +
      it('gh', 0, HI, '', { w: 800, cls: 'psk3b-guide' }) +
      it('gl', 0, LO, '', { w: 800, cls: 'psk3b-guide' }) +
      '<svg class="wires psk3b-svg" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' +
      PTS.slice(1).map(function (p, k) { var q = PTS[k]; return '<path id="psk3b-w' + k + '" class="psk3b-seg" pathLength="1" d="M' + q[0] + ' ' + q[1] + ' L' + p[0] + ' ' + p[1] + '"/>'; }).join('') +
      '<path id="psk3b-flat" class="psk3b-flat" pathLength="1" d="M110 195 L740 195"/></svg>';
    PTS.forEach(function (p, k) {
      html += it('d' + k, p[0] - 7, p[1] - 7, '', { w: 14, h: 14, cls: 'psk3b-dot ' + p[4] });
      var cy = p[3] === 'above' ? p[1] - 14 : p[1] + 14;
      var cx = Math.min(800 - 136, Math.max(4, p[0] - 66));
      html += it('c' + k, cx, cy, p[2], { w: 132, cls: 'psk-box psk3b-card ' + p[4] + (p[3] === 'above' ? ' psk3b-up' : '') });
    });
    html +=
      it('flab', 14, 170, 'A list of facts: one flat line', { cls: 'psk-lab psk3b-flab' }) +
      it('hum', 600, 300, fmt('{0} → {1} day: over a week back for every new customer', DAYS0, DAYS1), { w: 196, cls: 'psk-box blue' }) +
      I('psk3b-moral', 0, 398, moralHtml('Contrast, a real case, the objection, the ask'), { w: 800, cls: 'moral hidden' });
    var upTo = function (n) {
      var out = 'bh bl gh gl';
      for (var k = 0; k < n; k++) out += ' d' + k + ' c' + k;
      return out;
    };
    var wires = function (a, n) {
      for (var k = 0; k < PTS.length - 1; k++) { if (k < n - 1) a.add('psk3b-w' + k, 'drawn'); else a.rm('psk3b-w' + k, 'drawn'); }
    };
    var flat = function (a, on) { if (on) a.add('psk3b-flat', 'drawn'); else a.rm('psk3b-flat', 'drawn'); };
    var step = function (a, n, extra) { K.paint(a, upTo(n) + (extra ? ' ' + extra : '')); wires(a, n); flat(a, false); a.flash('psk3b-d' + (n - 1)); };
    S.push({
      level: 'adv', id: 'story-arc', title: 'The Persuasive Story Arc', pillar: 'Persuasion', file: 'story-arc.md',
      tag: 'Swing between <b>what is</b> and <b>what could be</b>, name the objection, and end on the future with one clear ask.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'ct', 'ct1', 'mc1'), say: fmt('Mina wants Kumo Insurance’s managers to back online sign-up. She opens with <b>what is</b>, through one real customer who waited {0} days.', CASE), run: function (a) {
          step(a, 1);
        }, wait: 4000 },
        { line: N.at('ct2'), say: fmt('Then she jumps to <b>what could be</b>: an account in {0} day. The gap between the two lines is what makes people care.', DAYS1), run: function (a) {
          step(a, 2);
        }, wait: 3800 },
        { line: N.at('ct3'), say: 'Back to today: staff retype every paper form. Moving between <b>now</b> and <b>could be</b> builds tension, step by step.', run: function (a) {
          step(a, 3);
        }, wait: 3800 },
        { line: N.at('ct2', 'ct3'), say: 'And up again: forms that check themselves, so staff can spend their time talking to customers.', run: function (a) {
          step(a, 4);
        }, wait: 3600 },
        { line: N.at('mc', 'mc2'), say: fmt('She puts the number on a <b>human scale</b>: {0} days down to {1} is more than a week back for every new customer.', DAYS0, DAYS1), run: function (a) {
          step(a, 4, 'hum'); a.flash('psk3b-hum');
        }, wait: 3800 },
        { line: N.at('ob', 'ob1', 'ob2'), say: fmt('Before anyone says it, she names the <b>objection</b>: older customers like paper. Her answer: paper stays, and {0} in {1} customers asked for online.', YES, ASKED), run: function (a) {
          step(a, 5, 'hum');
        }, wait: 4200 },
        { line: N.at('ca', 'ca1'), say: 'The <b>call to action</b> is small and clear: a pilot in one branch from May. Easy to say yes to.', run: function (a) {
          step(a, 6, 'hum');
        }, wait: 3600 },
        { line: N.at('en', 'en1'), say: 'She ends on <b>what could be</b>, not on the problem. The last picture in the room is the better future.', run: function (a) {
          step(a, 7, 'hum');
        }, wait: 3600 },
        { line: N.at('tk'), say: 'Compare a plain list of facts: one flat line. The arc gives people a reason to care and somewhere to go.', run: function (a) {
          K.paint(a, upTo(7) + ' hum flab'); wires(a, 7); flat(a, true);
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: 'Now and could-be, a real case, the “but”, the ask. <b>Contrast, a real case, the objection, the ask.</b>', run: function (a) {
          K.paint(a, upTo(7) + ' hum flab moral'); wires(a, 7); flat(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 9. Remote and Hybrid Talks ======================= */
  (function () {
    var K = kit('psk3c-'), it = K.it;
    var N = notes('remote-presenting', [
      ['h', '# Remote and Hybrid Talks'],
      ['h1', 'On a screen, attention is easy to lose'],
      ['', ''],
      ['su', '# Set up'],
      ['su1', '- Camera at eye level; light in front of you'],
      ['su2', '- A headset beats the laptop microphone'],
      ['su3', '- Turn off pop-ups and notifications'],
      ['', ''],
      ['lk', '# Look at the lens'],
      ['lk1', '- Eye contact = looking into the camera'],
      ['lk2', '- Keep your notes right under it'],
      ['', ''],
      ['en', '# Engage every few minutes'],
      ['en1', '- A question, a poll or a chat prompt'],
      ['en2', '- Call on people by name, kindly'],
      ['', ''],
      ['hy', '# Hybrid rooms'],
      ['hy1', '- Remote people get the first question'],
      ['hy2', '- The room needs a good mic and camera'],
      ['', ''],
      ['pb', '# Plan B'],
      ['pb1', '- Send the PDF before; a co-host can share'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Design for the screen, not the room']
    ]);
    var PEOPLE = ['Aya', 'Ben', 'Chen', 'Dai', 'Eri', 'Finn', 'Gita', 'Osaka room (4)'];
    var DRIFT = [1, 3, 4, 5, 7];        /* tiles that drift after 12 min of talking (illustration) */
    var STILL_OFF = [5];                /* still away after the poll */
    var TALK = 30, EVERY = 5;
    var MARKS = [];
    for (var t = EVERY; t < TALK; t += EVERY) MARKS.push(t);
    var ATT0 = PEOPLE.length - DRIFT.length, ATT1 = PEOPLE.length - STILL_OFF.length;
    if (PEOPLE.length !== 8 || ATT0 !== 3 || ATT1 !== 7 || MARKS.length !== 5) throw new Error('remote-presenting: data drifted');
    var TW = 158, THh = 58;
    var tile = function (k) { return [290 + (k % 3) * (TW + 8), 26 + Math.floor(k / 3) * (THh + 8)]; };
    var html =
      it('set', 20, 26, '<div class="hd">Ren’s setup (side view)</div>' +
        '<svg class="psk3c-side" viewBox="0 0 240 120" aria-hidden="true">' +
        '<circle class="psk3c-sun" id="psk3c-lamp" cx="214" cy="26" r="11"/>' +
        '<circle class="psk3c-head" cx="150" cy="44" r="18"/><path class="psk3c-body" d="M122 120 C122 84 134 70 150 70 C166 70 178 84 178 120 Z"/>' +
        '<rect class="psk3c-desk" x="20" y="100" width="110" height="6"/>' +
        '<rect class="psk3c-stack" id="psk3c-books" x="34" y="62" width="30" height="38"/>' +
        '<rect class="psk3c-cam" id="psk3c-cam" x="40" y="88" width="18" height="12" rx="2"/>' +
        '<path class="psk3c-sight" id="psk3c-sight" d="M58 94 L132 48"/></svg>' +
        '<div class="psk-cap" id="psk3c-sc">Camera low, window behind: viewers see up his nose, in shadow.</div>', { w: 250, cls: 'card red' }) +
      it('me', 290, 26, '', { w: TW, h: THh, cls: 'psk3c-tile blue' });
    PEOPLE.forEach(function (p, k) {
      var xy = tile(k + 1);
      html += it('p' + k, xy[0], xy[1], '<b>' + p + '</b><small id="psk3c-q' + k + '">Listening</small>', { w: TW, h: THh, cls: 'psk3c-tile green' });
    });
    html +=
      it('mel', 298, 32, '<b>Ren</b><small id="psk3c-mes">Presenting</small>', { w: TW - 16, cls: 'psk3c-in' }) +
      it('chips', 20, 226, '<span class="chip green">Headset</span> <span class="chip green">Notifications off</span> <span class="chip blue" id="psk3c-nt">Notes under the lens</span>', { w: 250, cls: 'psk3c-chips' }) +
      it('tl', 20, 300, '<div class="psk3c-axis"></div>' +
        [0, 10, 20, 30].map(function (m) { return '<span class="psk3c-tk" style="left:' + Math.round(m / TALK * 100) + '%">' + fmt('{0} min', m) + '</span>'; }).join(''), { w: 760, h: 40, cls: 'psk3c-tl' }) +
      it('now', 20 + Math.round(12 / TALK * 760) - 30, 278, fmt('Minute {0}', 12), { w: 60, cls: 'psk-tag amber' }) +
      MARKS.map(function (m, k) {
        return it('m' + k, 20 + Math.round(m / TALK * 760) - 33, 346, ['Question', 'Poll', 'Chat', 'Name', 'Quiz'][k], { w: 66, cls: 'psk-tag purple psk3c-mk' });
      }).join('') +
      it('att', 610, 222, fmt('Paying attention: <b id="psk3c-an">{0}</b> of {1} tiles', PEOPLE.length, PEOPLE.length), { w: 170, cls: 'psk-box gray' }) +
      it('hyb', 290, 222, 'In the Osaka room, four people chat among themselves; remote people can’t cut in. Remote first!', { w: 310, cls: 'psk-box amber' }) +
      it('pb', 290, 222, '<b>Plan B:</b> PDF sent the day before · co-host Aya can share the deck', { w: 310, cls: 'psk-box purple' }) +
      I('psk3c-moral', 0, 398, moralHtml('Design for the screen, not the room'), { w: 800, cls: 'moral hidden' });
    var TILES = 'me mel ' + PEOPLE.map(function (p, k) { return 'p' + k; }).join(' ');
    var setup = function (a, good) {
      a.rm('psk3c-set', TONES); a.add('psk3c-set', good ? 'green' : 'red');
      if (good) a.add('psk3c-set', 'psk3c-good'); else a.rm('psk3c-set', 'psk3c-good');
      a.text('psk3c-sc', good ? 'Camera at eye level on books, lamp in front: a clear, even face.' : 'Camera low, window behind: viewers see up his nose, in shadow.');
    };
    var people = function (a, away) {
      PEOPLE.forEach(function (p, k) {
        var off = away.indexOf(k) >= 0;
        a.rm('psk3c-p' + k, TONES); a.add('psk3c-p' + k, off ? 'gray' : 'green');
        a.text('psk3c-q' + k, off ? 'Other tab' : 'Listening');
      });
      a.text('psk3c-an', String(PEOPLE.length - away.length));
      a.rm('psk3c-att', TONES); a.add('psk3c-att', away.length > 2 ? 'red' : 'green');
    };
    var MK = MARKS.map(function (m, k) { return 'm' + k; }).join(' ');
    S.push({
      level: 'adv', id: 'remote-presenting', title: 'Remote and Hybrid Talks', pillar: 'Remote', file: 'remote-presenting.md',
      tag: 'Fix the camera and sound, look into the lens, <b>engage every few minutes</b>, and put remote people first.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Ren presents a 30-minute update on a video call, to colleagues at home and in an Osaka meeting room. Small problems look big on a screen.', run: function (a) {
          K.paint(a, 'set ' + TILES); setup(a, false); people(a, []);
        }, wait: 3800 },
        { line: N.at('su', 'su1'), say: 'First the set-up: camera at <b>eye level</b> (a stack of books works) and light in front of him, not a window behind.', run: function (a) {
          K.paint(a, 'set ' + TILES); setup(a, true); people(a, []);
        }, wait: 3800 },
        { line: N.at('su2', 'su3'), say: 'A headset for clear sound, and notifications off. Nobody should see a chat pop-up in the middle of the deck.', run: function (a) {
          K.paint(a, 'set chips ' + TILES); setup(a, true); people(a, []);
        }, wait: 3400 },
        { line: N.at('lk', 'lk1', 'lk2'), say: 'On a call, <b>eye contact</b> means looking into the lens, not at the faces. His notes sit just under the camera.', run: function (a) {
          K.paint(a, 'set chips ' + TILES); setup(a, true); people(a, []); a.flash('psk3c-nt'); a.add('psk3c-sight', 'psk3c-on');
        }, wait: 3600 },
        { line: N.at('en'), say: fmt('Twelve minutes of talking with no break, and tiles go quiet: people drift to other tabs. Only <b>{0} of {1}</b> are with him. (An illustration.)', ATT0, PEOPLE.length), run: function (a) {
          K.paint(a, 'set chips tl now att ' + TILES); setup(a, true); people(a, DRIFT);
        }, wait: 4000 },
        { line: N.at('en1'), say: fmt('A quick <b>poll</b> brings them back: {0} of {1} tiles are paying attention again.', ATT1, PEOPLE.length), run: function (a) {
          K.paint(a, 'set chips tl now att m1 ' + TILES); setup(a, true); people(a, STILL_OFF);
        }, wait: 3600 },
        { line: N.at('en1', 'en2'), say: fmt('Ren plans an interaction about every {0} minutes: {1} across the talk, including asking people by name, kindly.', EVERY, MARKS.length), run: function (a) {
          K.paint(a, 'set chips tl att ' + MK + ' ' + TILES); setup(a, true); people(a, []);
        }, wait: 3800 },
        { line: N.at('hy', 'hy1', 'hy2'), say: 'In <b>hybrid</b> talks the room is loud and the screen is quiet. Ren gives remote people the first question each time.', run: function (a) {
          K.paint(a, 'set chips tl att hyb ' + MK + ' ' + TILES); setup(a, true); people(a, []); a.add('psk3c-p7', 'glow');
        }, wait: 3800 },
        { line: N.at('pb', 'pb1'), say: '<b>Plan B</b>: everyone got the PDF the day before, and a co-host can share the deck if his connection drops.', run: function (a) {
          K.paint(a, 'set chips tl att pb ' + MK + ' ' + TILES); setup(a, true); people(a, []); a.rm('psk3c-p7', 'glow');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: 'Light, sound, the lens and a plan for attention. <b>Design for the screen, not the room.</b>', run: function (a) {
          K.paint(a, 'set chips tl att pb moral ' + MK + ' ' + TILES); setup(a, true); people(a, []); a.rm('psk3c-p7', 'glow');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'exec-briefing': {
      facts: [
        ['Answer first', 'Open with the conclusion or decision needed; the story comes after, if at all'],
        ['Executive summary slide', 'One slide with the decision, the reason, the cost and the risk'],
        ['Appendix', 'Backup slides for likely questions, kept out of the main flow'],
        ['Pre-read', 'A document sent before the meeting so time is spent on discussion'],
        ['Decision log', 'A record of what was decided, by whom, with owners and dates']
      ],
      pitfalls: [
        'Building up to the ask over many slides: the slot gets cut before you arrive.',
        'Defending every detail: executives judge the decision, not the method.',
        'Treating interruptions as a problem and pushing on with the plan.',
        'Leaving without a clear decision or a next step.'
      ],
      uses: [
        'Budget and investment requests.',
        'Steering-committee updates on a project in trouble.',
        'Escalating a risk that needs a leader’s decision.'
      ],
      interview: [
        { q: 'You have 20 minutes with the board, and at the start they say you have 5. What do you do?', a: 'I go straight to my summary slide: the decision I need, the reason and the cost, then ask for questions. The rest of the deck becomes the appendix I use to answer them.' },
        { q: 'How is presenting to executives different from presenting to your team?', a: 'Executives need the decision and its impact first and have less time; my team often needs the how and the detail. With leaders I lead with the answer and keep the evidence ready for their questions.' }
      ]
    },
    'story-arc': {
      facts: [
        ['What is / what could be', 'Contrasting today with a better future; presentation designer Nancy Duarte describes this pattern in her book Resonate (2010)'],
        ['Tension', 'The gap between now and could-be that makes an audience want a resolution'],
        ['Concrete case', 'One named example the audience can picture'],
        ['Pre-empting objections', 'Raising the strongest “but” yourself and answering it'],
        ['Call to action', 'The specific next step you want, small enough to agree to now']
      ],
      pitfalls: [
        'A wall of facts with no contrast: correct but forgettable.',
        'Overselling the future: people stop trusting the story.',
        'Ignoring the obvious objection: the room thinks about it instead of listening.',
        'Ending on the problem or on “thank you”, not on the future and the ask.',
        'Using a real customer’s name or story without permission.'
      ],
      uses: [
        'Change proposals and transformation programmes.',
        'Pitches to investors or new clients.',
        'Kick-off talks that explain why a project matters.'
      ],
      interview: [
        { q: 'How would you persuade a sceptical team to adopt a new process?', a: 'I would contrast their current pain, in their words, with what the new process makes possible, show one concrete case, name their main objection and answer it with evidence, then ask for a small, time-boxed trial.' },
        { q: 'Why name an objection before the audience does?', a: 'It shows you have thought it through and lets you frame the answer. Otherwise people keep thinking about the objection and stop listening.' }
      ]
    },
    'remote-presenting': {
      facts: [
        ['Eye-level camera', 'The lens at the height of your eyes; looking into it reads as eye contact'],
        ['Front light', 'Light facing you; a bright window behind you turns your face into a silhouette'],
        ['Interaction cadence', 'A planned question, poll or chat prompt every few minutes'],
        ['Hybrid meeting', 'Some people in a room, some remote; remote voices are easily lost'],
        ['Co-host', 'A second person who can manage the chat, polls and screen sharing']
      ],
      pitfalls: [
        'Reading a script off the screen, so your eyes never meet the lens.',
        'Sharing the whole desktop with private chats and notifications visible.',
        'Asking “any questions?” into silence instead of a specific prompt.',
        'Letting the meeting room talk among itself while remote people wait.',
        'No backup when your connection or laptop fails.'
      ],
      uses: [
        'Team all-hands and project updates across offices.',
        'Client demos over video calls.',
        'Training sessions and webinars.'
      ],
      interview: [
        { q: 'How do you keep a remote audience engaged for 45 minutes?', a: 'I plan an interaction every few minutes: polls, a chat question, asking named people for their view. I keep slides simple, look into the lens, and use a co-host to watch the chat.' },
        { q: 'What do you check before a remote presentation?', a: 'Camera at eye level and lit from the front, a headset and sound test, notifications off, only the presentation window shared, the PDF sent in advance, and a co-host who can take over sharing.' }
      ]
    }
  });
})();
