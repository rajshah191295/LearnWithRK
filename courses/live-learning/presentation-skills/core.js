/* Presentation Skills track: Foundations lessons (level 'core'): audience and goal, the shape of a talk,
 * voice and pace. Stage is 800 x 450 px. The right panel is a NOTES panel; each step highlights its note
 * lines, looked up by a fixed key with N.at('key') (it throws if a key is missing, so notes and steps
 * cannot drift apart, and the keys survive translation).
 * Every step paints its full end state (paint() shows exactly the listed items; jumps replay the steps),
 * so a deep link lands on the same picture as playback. Every class and id starts with psk (CSS: core.css).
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

  /* ======================= 1. Audience, Goal, One Message ======================= */
  (function () {
    var K = kit('psk1a-'), it = K.it;
    var N = notes('audience-goal', [
      ['h', '# Audience, Goal, One Message'],
      ['h1', 'Plan the talk before you open the slides'],
      ['', ''],
      ['aud', '# 1. Audience'],
      ['aud1', '- Who is in the room? What do they already know?'],
      ['aud2', '- What do they care about? What worries them?'],
      ['', ''],
      ['goal', '# 2. Goal'],
      ['goal1', '- What should they think or do afterwards?'],
      ['goal2', '- Write it as an action: approve, try, fund'],
      ['', ''],
      ['sw', '# 3. So-what test'],
      ['sw1', '- For each point ask: so what, for them?'],
      ['sw2', '- No answer? Cut it, or move it to the appendix'],
      ['', ''],
      ['msg', '# 4. One message'],
      ['msg1', '- One sentence the room could repeat'],
      ['msg2', '- Keep only the points that support it'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Audience → goal → message, then build slides']
    ]);
    /* fate: c = cut (audience), g = cut (goal), k = key point, s = the ask, x = appendix */
    var IDEAS = [
      ['History of the routing algorithm', 'c'], ['Cloud architecture diagram', 'c'], ['Walking per shift −20%', 'k'],
      ['No extra data entry', 'k'], ['2-week pilot on line B', 's'], ['Comparison of 5 vendors', 'g'],
      ['Our team org chart', 'c'], ['Licence cost per user', 'x'], ['Full screen-by-screen tour', 'x'],
      ['Map API settings', 'c'], ['Fewer aisle crossings', 'k'], ['Product roadmap to 2028', 'g']
    ];
    var count = function (f) { return IDEAS.filter(function (d) { return d[1] === f; }).length; };
    var NC = count('c') + count('g'), NK = count('k'), NS = count('s'), NX = count('x');
    var KM0 = 9.0, KM1 = 7.2, CUT = Math.round((1 - KM1 / KM0) * 100);
    if (IDEAS.length !== 12 || NC !== 6 || NK !== 3 || NS !== 1 || NX !== 2 || NC + NK + NS + NX !== IDEAS.length || CUT !== 20) throw new Error('audience-goal: data drifted');
    var gx = function (i) { return 20 + (i % 3) * 142; }, gy = function (i) { return 40 + Math.floor(i / 3) * 46; };
    var ideaIds = IDEAS.map(function (d, i) { return 'i' + i; });
    var byFate = function (f) { return IDEAS.map(function (d, i) { return d[1] === f ? 'i' + i : null; }).filter(Boolean).join(' '); };
    var html = it('lt', 20, 14, 'Kenta’s 12 ideas for a 10-minute talk', { cls: 'psk-lab' });
    IDEAS.forEach(function (d, i) { html += it('i' + i, gx(i), gy(i), d[0], { w: 134, cls: 'psk-box psk1a-idea gray' }); });
    html +=
      it('lk', 20, 230, 'Key points', { cls: 'psk-lab' }) +
      it('ls', 20, 302, 'The ask', { cls: 'psk-lab' }) +
      it('lx', 162, 302, 'Appendix', { cls: 'psk-lab' }) +
      it('aud', 460, 30, '<div class="hd">Audience</div>' +
        '<div class="psk-row"><span>Who</span><b>8 warehouse leads</b></div>' +
        '<div class="psk-row"><span>They know</span><b>The floor, not software</b></div>' +
        '<div class="psk-row"><span>They care about</span><b>Shift targets, no extra work</b></div>', { w: 320, cls: 'card blue' }) +
      it('goal', 460, 146, '<div class="hd">Goal (an action)</div>They agree to a <b>2-week pilot</b> on line B.', { w: 320, cls: 'card amber' }) +
      it('msg', 460, 222, '<div class="hd">One message</div><b>Line B walks 20% less, with no extra typing. Let’s pilot it for 2 weeks.</b>' +
        '<div class="psk-cap">' + fmt('{0} km → {1} km per picker per shift', KM0.toFixed(1), KM1.toFixed(1)) + '</div>', { w: 320, cls: 'card green' }) +
      it('cnt', 460, 338, fmt('{0} ideas → {1} points + {2} ask + {3} appendix · {4} cut', IDEAS.length, NK, NS, NX, NC), { w: 320, cls: 'psk-box purple' }) +
      I('psk1a-moral', 0, 398, moralHtml('Know who, decide what they should do, then say one thing'), { w: 800, cls: 'moral hidden' });
    var base = 'lt ' + ideaIds.join(' ');
    var finalPos = function (a) {
      var kj = 0, xj = 0;
      IDEAS.forEach(function (d, i) {
        if (d[1] === 'k') { a.move('psk1a-i' + i, 20 + 142 * kj, 250); kj++; }
        if (d[1] === 's') a.move('psk1a-i' + i, 20, 322);
        if (d[1] === 'x') { a.move('psk1a-i' + i, 162 + 142 * xj, 322); xj++; }
      });
    };
    var kept = [byFate('k'), byFate('s'), byFate('x')].join(' ');
    S.push({
      level: 'core', id: 'audience-goal', title: 'Audience, Goal, One Message', pillar: 'Planning', file: 'audience-goal.md',
      tag: 'Before any slide: who is listening, what should they <b>do</b> afterwards, and the <b>one sentence</b> they should remember.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Kenta has a <b>10-minute</b> slot to present a new route planner to the warehouse. He has 12 things he could say.', run: function (a) {
          K.paint(a, base);
        }, wait: 3400 },
        { line: N.at('aud', 'aud1', 'aud2'), say: 'First, the <b>audience</b>: 8 warehouse leads. They know the floor, not software, and they worry about extra work.', run: function (a) {
          K.paint(a, base + ' aud'); a.flash('psk1a-aud');
        }, wait: 3600 },
        { line: N.at('aud1'), say: 'For this room, the deep tech points mean little. <b>Four ideas</b> drop out: they answer questions nobody here is asking.', run: function (a) {
          K.paint(a, base + ' aud'); a.add(K.P(byFate('c')), 'psk-x');
        }, wait: 3600 },
        { line: N.at('goal', 'goal1', 'goal2'), say: 'Next, the <b>goal</b>, written as an action: they agree to a 2-week pilot. The vendor comparison and the 2028 roadmap don’t serve it.', run: function (a) {
          K.paint(a, base + ' aud goal'); a.add(K.P(byFate('c') + ' ' + byFate('g')), 'psk-x'); a.flash('psk1a-goal');
        }, wait: 3800 },
        { line: N.at('sw', 'sw1'), say: 'The <b>so-what test</b>: “fewer aisle crossings” means safer shifts for them, so it stays. Licence cost is not their budget, so it moves to the appendix.', run: function (a) {
          K.paint(a, base + ' aud goal'); a.add(K.P(byFate('c') + ' ' + byFate('g')), 'psk-x');
          a.rm(K.P(byFate('k') + ' ' + byFate('s')), TONES); a.add(K.P(byFate('k') + ' ' + byFate('s')), 'green');
          a.rm(K.P(byFate('x')), TONES); a.add(K.P(byFate('x')), 'purple');
        }, wait: 4000 },
        { line: N.at('sw2'), say: 'Cut ideas leave the talk. Three points stay, the pilot becomes <b>the ask</b>, and two ideas wait in the <b>appendix</b> in case someone asks.', run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal ' + kept); finalPos(a);
        }, wait: 3800 },
        { line: N.at('msg', 'msg1'), say: fmt('Now the <b>one message</b>: walking drops from {0} km to {1} km per shift, which is <b>{2}% less</b>, with no extra typing.', KM0.toFixed(1), KM1.toFixed(1), CUT), run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal msg ' + kept); finalPos(a); a.flash('psk1a-msg');
        }, wait: 4000 },
        { line: N.at('msg2'), say: fmt('{0} ideas became {1} points, {2} ask and {3} appendix items. Every point that is left supports the message.', IDEAS.length, NK, NS, NX), run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal msg cnt ' + kept); finalPos(a); a.flash('psk1a-cnt');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: 'Audience, goal, message: only then open the slide tool. Know who, decide what they should do, then say <b>one thing</b>.', run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal msg cnt moral ' + kept); finalPos(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Structuring a Talk ======================= */
  (function () {
    var K = kit('psk1b-'), it = K.it;
    var N = notes('talk-structure', [
      ['h', '# Structuring a Talk'],
      ['h1', 'A clear shape helps people follow and remember'],
      ['', ''],
      ['op', '# Opening (about 10%)'],
      ['op1', '- Hook: a fact, a question or a short story'],
      ['op2', '- Why it matters to them'],
      ['op3', '- Preview: “three things today”'],
      ['', ''],
      ['bd', '# Body (about 75%)'],
      ['bd1', '- Three main points, the strongest first'],
      ['bd2', '- Each point: claim → evidence → so what'],
      ['bd3', '- Signposts: “Second…”, “So far…”'],
      ['', ''],
      ['cl', '# Close (about 15%)'],
      ['cl1', '- Recap the three points'],
      ['cl2', '- The ask: what happens next, who, by when'],
      ['cl3', '- Take questions, then end on your message'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Open with why, give three points, close with the ask']
    ]);
    var SLOT = 600, OPEN = 60, POINT = 150, NPTS = 3, CLOSE = 90;
    var BODY = POINT * NPTS, X0 = 40, PX = 720 / SLOT;
    var pc = function (s) { return Math.round(s / SLOT * 100); };
    if (OPEN + BODY + CLOSE !== SLOT || pc(OPEN) !== 10 || pc(BODY) !== 75 || pc(CLOSE) !== 15) throw new Error('talk-structure: data drifted');
    var xs = function (t) { return Math.round(X0 + t * PX); };
    /* the three points, in first-draft order; the strongest (walking) moves to the front */
    var PTS = ['Safety', 'No extra typing', 'Walking −20%'];
    var ORDER_AFTER = [2, 0, 1];
    var html =
      it('track', X0, 64, '', { w: 720, cls: 'psk1b-track' }) +
      it('slot', X0, 30, fmt('Slot: {0} s ({1} min)', SLOT, SLOT / 60), { cls: 'psk-lab' }) +
      it('sop', xs(0), 64, 'Open', { w: Math.round(OPEN * PX), cls: 'psk1b-seg amber' });
    PTS.forEach(function (p, i) { html += it('sp' + i, xs(OPEN + POINT * i), 64, p, { w: Math.round(POINT * PX), cls: 'psk1b-seg blue' }); });
    html +=
      it('scl', xs(OPEN + BODY), 64, 'Close', { w: Math.round(CLOSE * PX), cls: 'psk1b-seg green' }) +
      [0, OPEN, OPEN + POINT, OPEN + 2 * POINT, OPEN + BODY, SLOT].map(function (t, k) {
        return it('t' + k, xs(t), 110, fmt('{0} min', (t / 60).toFixed(t % 60 ? 1 : 0)), { cls: 'psk1b-tick' });
      }).join('') +
      ['First…', 'Second…', 'Finally…', 'To sum up…'].map(function (p, k) {
        return it('pin' + k, xs(OPEN + POINT * k), 30, p, { cls: 'psk1b-pin psk-tag purple' });
      }).join('') +
      it('open', 20, 140, '<div class="hd">Opening</div>' +
        '<div class="psk-row"><span>Hook</span><b>A picker walks 9 km a shift</b></div>' +
        '<div class="psk-row"><span>Why</span><b>Tired teams, late orders</b></div>' +
        '<div class="psk-row"><span>Preview</span><b>Three things today</b></div>', { w: 210, cls: 'card amber' }) +
      it('point', 245, 140, '<div class="hd">Every point has the same shape</div><div class="psk1b-trio">' +
        '<div><b>Claim</b>Pickers walk 20% less</div><span>→</span>' +
        '<div><b>Evidence</b>Line A trial: 9.0 → 7.2 km</div><span>→</span>' +
        '<div><b>So what</b>Less tiring shifts</div></div>', { w: 330, cls: 'card blue' }) +
      it('close', 590, 140, '<div class="hd">Close</div>' +
        '<div class="psk-row"><span>Recap</span><b>3 points</b></div>' +
        '<div class="psk-row"><span>Ask</span><b>Pilot from 1 June, you decide by Friday</b></div>' +
        '<div class="psk-row"><span>Last line</span><b>The message</b></div>', { w: 190, cls: 'card green' }) +
      it('qa', 590, 300, 'Q&amp;A goes <b>before</b> the last line, so you end on your message.', { w: 190, cls: 'psk-box purple' }) +
      it('sum', 245, 300, fmt('{0} + {1} + {2} = <b>{3} s</b> · {4}% / {5}% / {6}%', OPEN, BODY, CLOSE, SLOT, pc(OPEN), pc(BODY), pc(CLOSE)), { w: 330, cls: 'psk-box green' }) +
      I('psk1b-moral', 0, 398, moralHtml('Open with why, give three points, close with the ask'), { w: 800, cls: 'moral hidden' });
    var TICKS = 't0 t1 t2 t3 t4 t5', SEGS = 'sop sp0 sp1 sp2', PINS = 'pin0 pin1 pin2 pin3';
    var reorder = function (a) { ORDER_AFTER.forEach(function (src, pos) { a.move('psk1b-sp' + src, xs(OPEN + POINT * pos), 64); }); };
    S.push({
      level: 'core', id: 'talk-structure', title: 'Structuring a Talk', pillar: 'Structure', file: 'talk-structure.md',
      tag: 'Opening, three points, close: a <b>time budget</b> for each part makes a talk easy to follow and keeps it on time.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('A 10-minute talk is <b>{0} seconds</b>. Give every part a budget before you write a single slide.', SLOT), run: function (a) {
          K.paint(a, 'track slot t0 t5');
        }, wait: 3200 },
        { line: N.at('op', 'op1', 'op2', 'op3'), say: fmt('The <b>opening</b> takes about {0} s: a hook, why it matters to them, and a preview of the three points.', OPEN), run: function (a) {
          K.paint(a, 'track slot t0 t1 t5 sop open'); a.flash('psk1b-open');
        }, wait: 3800 },
        { line: N.at('bd', 'bd1'), say: fmt('The <b>body</b> gets three points of {0} s each: {1} s, or {2}% of the talk.', POINT, BODY, pc(BODY)), run: function (a) {
          K.paint(a, 'track slot ' + TICKS + ' ' + SEGS + ' open');
        }, wait: 3600 },
        { line: N.at('bd2'), say: 'Each point has the same shape: a <b>claim</b>, the <b>evidence</b>, and what it means for this audience.', run: function (a) {
          K.paint(a, 'track slot ' + TICKS + ' ' + SEGS + ' open point'); a.flash('psk1b-point');
        }, wait: 3600 },
        { line: N.at('bd1'), say: 'Put the <b>strongest point first</b>. If the meeting is cut short, the best part has already landed.', run: function (a) {
          K.paint(a, 'track slot ' + TICKS + ' ' + SEGS + ' open point'); reorder(a); a.flash('psk1b-sp2');
        }, wait: 3600 },
        { line: N.at('bd3'), say: '<b>Signposts</b> such as “Second…” and “To sum up…” tell listeners where they are, like chapter titles in a book.', run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' open point pin0 pin1 pin2'); reorder(a);
        }, wait: 3600 },
        { line: N.at('cl', 'cl1', 'cl2'), say: fmt('The <b>close</b> ({0} s) recaps the points and makes the ask with an owner and a date.', CLOSE), run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close ' + PINS); reorder(a); a.flash('psk1b-close');
        }, wait: 3600 },
        { line: N.at('cl3'), say: 'Take questions <b>before</b> the last line. Then the final words are your message, not an awkward “any questions?”.', run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close qa ' + PINS); reorder(a); a.flash('psk1b-qa');
        }, wait: 3600 },
        { line: N.at('op', 'bd', 'cl'), say: fmt('{0} + {1} + {2} = {3} s. The plan fits the slot, so there is no rushing through the last slides.', OPEN, BODY, CLOSE, SLOT), run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close qa sum ' + PINS); reorder(a); a.flash('psk1b-sum');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: 'Tell them why, show them three points, then ask. <b>Open with why, give three points, close with the ask.</b>', run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close qa sum moral ' + PINS); reorder(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Voice, Pace and Pauses ======================= */
  (function () {
    var K = kit('psk1c-'), it = K.it;
    var N = notes('voice-pace', [
      ['h', '# Voice, Pace and Pauses'],
      ['h1', 'How you say it changes what they hear'],
      ['', ''],
      ['pc', '# Pace'],
      ['pc1', '- Many speakers aim for about 130–150 words a minute'],
      ['pc2', '- Nerves push you faster: plan for less text'],
      ['pc3', '- Script length = minutes × pace'],
      ['', ''],
      ['ps', '# Pauses'],
      ['ps1', '- Swap “um” and “so” for a short silence'],
      ['ps2', '- Pause before and after the key line'],
      ['', ''],
      ['vo', '# Voice'],
      ['vo1', '- Let statements fall at the end'],
      ['vo2', '- Stress the one word that matters'],
      ['', ''],
      ['bo', '# Body'],
      ['bo1', '- Stand still, feet apart; move with purpose'],
      ['bo2', '- Hands open, around waist height'],
      ['bo3', '- Look at one person per sentence'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Slow down, pause, and let the key line land']
    ]);
    var SLOT_MIN = 10, PACE = 140, FAST = 170, W0 = 1900, W1 = 1300;
    var min = function (w, p) { return w / p; };
    var m1 = function (v) { return v.toFixed(1); };
    var PAUSE_S = Math.round((SLOT_MIN - min(W1, PACE)) * 60);
    if (m1(min(W0, PACE)) !== '13.6' || m1(min(W0, FAST)) !== '11.2' || m1(min(W1, PACE)) !== '9.3' || PAUSE_S !== 43 || W1 > SLOT_MIN * PACE) throw new Error('voice-pace: data drifted');
    var SCALE = 15; /* meter: 0..15 min */
    var pct = function (v) { return Math.round(v / SCALE * 100) + '%'; };
    var meter = function (id) { return '<div class="psk-meter" style="--at:' + pct(SLOT_MIN) + '"><i id="' + id + '"></i><em></em></div>'; };
    var HEADS = [430, 500, 570, 640, 710];
    var html =
      it('calc', 20, 30, '<div class="hd">Script length vs a 10-min slot</div>' +
        '<div class="psk-row"><span>Words</span><b id="psk1c-w">' + W0.toLocaleString('en-US') + '</b></div>' +
        '<div class="psk-row"><span>Pace</span><b id="psk1c-p">' + fmt('{0} words/min', PACE) + '</b></div>' +
        '<div class="psk-row"><span>Speaking time</span><b id="psk1c-t">' + fmt('{0} min', m1(min(W0, PACE))) + '</b></div>' +
        meter('psk1c-bar') + '<div class="psk-cap" id="psk1c-c">The black line is the 10-minute slot.</div>', { w: 300, cls: 'card gray' }) +
      it('wave', 340, 30, '<div class="hd">One line, said two ways</div>' +
        '<div class="psk1c-line" id="psk1c-l">' +
        '<span class="psk1c-um">So, um,</span> the new planner <span class="psk1c-um">um</span> cuts walking by 20%, <span class="psk1c-um">so, yeah…</span></div>', { w: 440, cls: 'card gray' }) +
      it('pitch', 340, 146, '<div class="hd">End of a statement</div><div class="psk1c-curves">' +
        '<div class="psk1c-up"><svg viewBox="0 0 200 34" aria-hidden="true"><path d="M4 24 C60 24 120 22 196 6"/></svg><div class="psk-cap">Rising: sounds like a question</div></div>' +
        '<div class="psk1c-down"><svg viewBox="0 0 200 34" aria-hidden="true"><path d="M4 12 C60 12 120 14 196 30"/></svg><div class="psk-cap">Falling: sounds sure</div></div>' +
        '</div>', { w: 440, cls: 'card gray' }) +
      it('tips', 20, 246, '<div class="hd">Body</div>' +
        '<div class="psk-row"><span>Feet</span><b>Apart, still</b></div>' +
        '<div class="psk-row"><span>Hands</span><b>Open, waist height</b></div>' +
        '<div class="psk-row"><span>Moving</span><b>Only for a new point</b></div>', { w: 230, cls: 'card blue' }) +
      it('me', 290, 270, FIG + '<b>Kenta</b><small>presenter</small>', { w: 64, cls: 'psk-fig blue' }) +
      HEADS.map(function (x, k) { return it('h' + k, x, 290, FIG, { cls: 'psk-fig psk1c-head gray' }); }).join('') +
      it('look', HEADS[0] - 12, 258, 'Looking here', { cls: 'psk-tag green' }) +
      I('psk1c-moral', 0, 398, moralHtml('Slow down, pause, and let the key line land'), { w: 800, cls: 'moral hidden' });
    var CLEAN = 'The new planner <i class="psk1c-p">‖</i> cuts walking by <b>20%</b>. <i class="psk1c-p">‖</i>';
    var setCalc = function (a, w, p, cls, cap) {
      a.text('psk1c-w', w.toLocaleString('en-US')); a.text('psk1c-p', fmt('{0} words/min', p)); a.text('psk1c-t', fmt('{0} min', m1(min(w, p))));
      a.css('psk1c-bar', '--w', pct(min(w, p))); a.rm('psk1c-bar psk1c-calc', TONES); a.add('psk1c-bar psk1c-calc', cls); a.text('psk1c-c', cap);
    };
    var HD = HEADS.map(function (x, k) { return 'h' + k; }).join(' ');
    var lookAt = function (a, k) { a.rm(K.P(HD), TONES); a.add(K.P(HD), 'gray'); a.rm('psk1c-h' + k, 'gray'); a.add('psk1c-h' + k, 'green'); a.move('psk1c-look', HEADS[k] - 18, 258); };
    S.push({
      level: 'core', id: 'voice-pace', title: 'Voice, Pace and Pauses', pillar: 'Delivery', file: 'voice-pace.md',
      tag: 'Fit the script to the slot, swap fillers for <b>pauses</b>, and let your voice and body carry the key line.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'pc', 'pc1', 'pc3'), say: fmt('Kenta’s script is <b>{0} words</b>. At {1} words a minute that is {2} minutes, in a 10-minute slot.', W0.toLocaleString('en-US'), PACE, m1(min(W0, PACE))), run: function (a) {
          K.paint(a, 'calc'); setCalc(a, W0, PACE, 'red', 'The black line is the 10-minute slot.');
        }, wait: 3800 },
        { line: N.at('pc2'), say: fmt('Nerves push people faster. Even at {0} words a minute he runs over ({1} min), and the room can’t keep up.', FAST, m1(min(W0, FAST))), run: function (a) {
          K.paint(a, 'calc'); setCalc(a, W0, FAST, 'red', 'Faster, still over, and hard to follow.');
        }, wait: 3800 },
        { line: N.at('pc3'), say: fmt('He cuts the script to <b>{0} words</b>: {1} minutes at {2}, leaving about <b>{3} s</b> for pauses.', W1.toLocaleString('en-US'), m1(min(W1, PACE)), PACE, PAUSE_S), run: function (a) {
          K.paint(a, 'calc'); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
        }, wait: 3800 },
        { line: N.at('ps', 'ps1'), say: 'Now listen to a nervous line: <b>fillers</b> like “so” and “um” bury the one fact that matters.', run: function (a) {
          K.paint(a, 'calc wave'); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.text('psk1c-l', '<span class="psk1c-um">So, um,</span> the new planner <span class="psk1c-um">um</span> cuts walking by 20%, <span class="psk1c-um">so, yeah…</span>');
          a.rm('psk1c-l', 'psk1c-stress');
        }, wait: 3600 },
        { line: N.at('ps1', 'ps2'), say: 'Swap each filler for a short <b>silence</b>. A pause before and after the key line makes the room look up.', run: function (a) {
          K.paint(a, 'calc wave'); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.set('psk1c-l', CLEAN); a.rm('psk1c-l', 'psk1c-stress');
        }, wait: 3600 },
        { line: N.at('vo', 'vo1'), say: 'Let statements <b>fall</b> at the end. A rising end makes a fact sound like a question, and the room hears doubt.', run: function (a) {
          K.paint(a, 'calc wave pitch'); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.rm('psk1c-l', 'psk1c-stress');
        }, wait: 3600 },
        { line: N.at('vo2'), say: 'Stress the one word that carries the meaning. Here it is <b>20%</b>, said a little slower and louder.', run: function (a) {
          K.paint(a, 'calc wave pitch'); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress');
        }, wait: 3400 },
        { line: N.at('bo', 'bo1', 'bo2'), say: 'Stand still with feet apart and open hands. Walking around without a reason pulls eyes away from the message.', run: function (a) {
          K.paint(a, 'calc wave pitch tips me'); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress'); a.flash('psk1c-tips');
        }, wait: 3600 },
        { line: N.at('bo3'), say: 'Look at <b>one person per sentence</b>, then move on to the next. Each listener feels spoken to, not scanned.', run: function (a) {
          K.paint(a, 'calc wave pitch tips me look ' + HD); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress');
          lookAt(a, 0); a.later(1100, function () { lookAt(a, 2); }); a.later(2200, function () { lookAt(a, 4); });
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: 'Less text, fewer fillers, a steady body. <b>Slow down, pause, and let the key line land.</b>', run: function (a) {
          K.paint(a, 'calc wave pitch tips me look moral ' + HD); setCalc(a, W1, PACE, 'green', fmt('Fits, with about {0} s spare for pauses.', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress'); lookAt(a, 4);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'audience-goal': {
      facts: [
        ['Audience analysis', 'Who is listening, what they know, what they care about and what they fear'],
        ['Goal as an action', 'A verb the audience can do afterwards: approve, try, fund, change'],
        ['One message', 'The single sentence you want repeated after the meeting'],
        ['So-what test', 'Ask “so what, for them?” of every point; no answer means cut it'],
        ['Appendix', 'Backup material kept ready for questions, not shown by default']
      ],
      pitfalls: [
        'Starting in the slide tool: the deck grows before the message exists.',
        'Including everything you know to look thorough: the key point gets lost.',
        'A goal like “inform them”: nobody can tell afterwards if the talk worked.',
        'The same talk for every audience: engineers and finance leaders need different points.'
      ],
      uses: [
        'Planning a project update, a proposal or a training session.',
        'Preparing a 2-minute answer when a manager asks “where are we?”.',
        'Turning a technical report into a talk for business people.'
      ],
      interview: [
        { q: 'You must present the same project to engineers and to the finance team. What changes?', a: 'The message and the goal may stay, but the points change: engineers care about how it works and the effort; finance cares about cost, return and risk. I pick the evidence each group trusts and move the rest to the appendix.' },
        { q: 'How do you decide what to leave out?', a: 'I write the audience, the goal and one message first, then run every idea through “so what, for them?”. Points that do not support the message are cut or kept as backup.' }
      ]
    },
    'talk-structure': {
      facts: [
        ['Opening–body–close', 'The classic three-part shape; the opening wins attention, the close asks for action'],
        ['Rule of three', 'Three points are easy to remember and still feel complete'],
        ['Signposting', 'Short phrases that say where the talk is: “First…”, “So far…”, “Finally…”'],
        ['Time budget', 'Seconds per part, set before writing; roughly 10% / 75% / 15% for a short talk'],
        ['Recap', 'Repeat the points at the end; listeners cannot scroll back like readers']
      ],
      pitfalls: [
        'A long opening of agenda and self-introduction: the hook is lost.',
        'Saving the best point for last, then running out of time.',
        'Ending on “Any questions?”: the last thing heard is often a side issue.',
        'No ask: people agree with the talk, then nothing happens.'
      ],
      uses: [
        'A sprint demo, a project kickoff or a sales pitch.',
        'Short talks at meetups and lightning talks of 5 minutes.',
        'Structuring a recorded video or a webinar.'
      ],
      interview: [
        { q: 'How would you structure a 5-minute update for leadership?', a: 'Open with the one-line status and why it matters (30 s), give up to three points with evidence (about 3.5 min), then recap and make the ask with an owner and a date (about 1 min).' },
        { q: 'Why repeat your points at the end?', a: 'Listeners hear a talk once and cannot re-read it. A short recap and a final message raise the chance that the key points are remembered.' }
      ]
    },
    'voice-pace': {
      facts: [
        ['Speaking pace', 'Words per minute; many presenters land around 130–150, slower for complex or translated content'],
        ['Script length', 'Minutes × pace gives the word budget; leave spare time for pauses'],
        ['Filler words', '“Um”, “so”, “like”: normal in conversation, distracting when many in a talk'],
        ['Pause', 'A deliberate silence of a second or two to mark a key line'],
        ['Falling intonation', 'Pitch drops at the end of a statement; it sounds certain']
      ],
      pitfalls: [
        'Writing a script for the slot at your normal pace, then speaking fast from nerves.',
        'Reading slides aloud with your back to the room.',
        'Pacing back and forth without a reason.',
        'Trying to remove every filler at once: practise pausing instead.'
      ],
      uses: [
        'Rehearsing a talk with a timer and a word count.',
        'Presenting to non-native listeners: slower pace and clear pauses help.',
        'Recording a demo video where pace is easy to hear on playback.'
      ],
      interview: [
        { q: 'Your talk is 2 minutes too long the day before. What do you do?', a: 'Cut content, not pace: I remove the weakest point or move detail to the appendix, then rehearse again with a timer. Speaking faster makes it harder to follow.' },
        { q: 'How do you reduce filler words?', a: 'Record a rehearsal and count them, then practise pausing silently at the moments they appear, such as between slides. Slowing down slightly also helps.' }
      ]
    }
  });
})();
