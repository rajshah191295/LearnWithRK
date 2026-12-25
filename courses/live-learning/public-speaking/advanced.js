/* Public Speaking track: Advanced lessons (level 'adv'): speaking off the cuff, holding attention with stories
 * and resets, microphones, big rooms and online talks. Stage is 800 x 450 px. NOTES panel lines are looked up
 * by fixed keys (N.at). Every step paints its full end state (K.paint), so a deep link lands on the same
 * picture as playback. Every class and id starts with pbs (CSS: advanced.css; shared kit in core.css).
 * People, companies and figures are fictional examples. */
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

  /* ======================= 1. Speaking Off the Cuff ======================= */
  (function () {
    var K = kit('pbs3a-'), it = K.it;
    var N = notes('impromptu', [
      ['h', '# Speaking Off the Cuff'],
      ['h1', 'No time to prepare? Use a ready-made shape'],
      ['', ''],
      ['bt', '# Buy a few seconds'],
      ['bt1', '- Repeat the question; take one breath'],
      ['bt2', '- Pick your answer before you start'],
      ['', ''],
      ['pr', '# PREP in about a minute'],
      ['pr1', '- P: Point, your answer in one line'],
      ['pr2', '- R: Reason, why you think so'],
      ['pr3', '- E: Example, one concrete case'],
      ['pr4', '- P: Point again, to land it'],
      ['', ''],
      ['ot', '# Other shapes'],
      ['ot1', '- Past, present, future'],
      ['ot2', '- Problem, solution, benefit'],
      ['', ''],
      ['st', '# Stop on time'],
      ['st1', '- Land the point, then stop talking'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Breathe, pick a shape, land the point']
    ]);
    var SEG = [10, 15, 25, 10], LIMIT = 60, RAMBLE = 75;
    var starts = SEG.map(function (s, i) { return SEG.slice(0, i).reduce(function (t, v) { return t + v; }, 0); });
    var TOTAL = starts[3] + SEG[3];
    if (TOTAL !== LIMIT || starts[2] !== 25 || RAMBLE <= LIMIT) throw new Error('impromptu: data drifted');
    var LET = ['P', 'R', 'E', 'P'], TONE = ['purple', 'blue', 'amber', 'purple'];
    var ring = '<svg class="pbs3a-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="pbs3a-bg" cx="50" cy="50" r="40" pathLength="60"/>' +
      SEG.map(function (s, i) {
        return '<circle id="pbs3a-g' + i + '" class="pbs3a-seg ' + TONE[i] + '" cx="50" cy="50" r="40" pathLength="60" stroke-dasharray="' + (s - 0.6) + ' ' + (60 - s + 0.6) + '" stroke-dashoffset="' + (-starts[i]) + '"/>';
      }).join('') + '</svg>';
    var BLOCKS = [
      ['Point', 'Yes, let’s move it to 10:00.'],
      ['Reason', 'Three of us start at 9:30 after the school run.'],
      ['Example', 'Last Tuesday half the team joined late, and we repeated every update.'],
      ['Point', 'So 10:00 gets everyone there, on time.']
    ];
    var html =
      it('mgr', 40, 30, figHtml('Ms. Hara', 'manager'), { w: 64, cls: 'pbs-fig amber' }) +
      it('ask', 130, 18, '“Yuki, what do you think about moving the stand-up to 10:00?”', { w: 300, cls: 'pbs-bub pbs-bl amber' }) +
      it('spk', 40, 190, figHtml('Yuki', 'engineer'), { w: 64, cls: 'pbs-fig blue' }) +
      it('ram', 140, 104, '<div class="hd">First try: thinking out loud</div><div class="pbs3a-zig">Well… I mean, mornings are… on the other hand… also the client calls… anyway, it depends?</div>' +
        '<div class="pbs-cap">' + fmt('{0} s and no clear answer', RAMBLE) + '</div>', { w: 380, cls: 'card red' }) +
      it('buy', 140, 104, '<div class="hd">Buy three seconds</div>“Moving the stand-up to 10:00…” <span class="pbs3a-br">breath</span>', { w: 380, cls: 'card gray' }) +
      it('th', 140, 186, 'My answer: yes.', { w: 130, cls: 'pbs-bub pbs-th purple' }) +
      it('clk', 560, 18, '<div class="hd">' + fmt('{0}-second answer', LIMIT) + '</div>' + ring +
        '<div class="pbs3a-sec"><b id="pbs3a-s">0</b> s</div>', { w: 220, cls: 'card gray' }) +
      BLOCKS.map(function (b, i) {
        return it('b' + i, 140 + i * 162, 232, '<div class="hd">' + LET[i] + ' · ' + b[0] + '</div>' + b[1] + '<div class="pbs-cap">' + fmt('{0} s', SEG[i]) + '</div>', { w: 152, cls: 'card ' + TONE[i] });
      }).join('') +
      it('oth', 140, 104, '<div class="hd">Other ready-made shapes</div>' +
        '<div class="pbs-row"><span>Past · present · future</span><b>“We tried… now… next…”</b></div>' +
        '<div class="pbs-row"><span>Problem · solution · benefit</span><b>“Late starts… 10:00… everyone on time”</b></div>', { w: 400, cls: 'card purple' }) +
      I('pbs3a-moral', 0, 398, moralHtml('Breathe, pick a shape, land the point'), { w: 800, cls: 'moral hidden' });
    var segs = function (a, n) { for (var k = 0; k < 4; k++) a[k < n ? 'add' : 'rm']('pbs3a-g' + k, 'pbs3a-on'); a.text('pbs3a-s', String(n ? starts[n - 1] + SEG[n - 1] : 0)); };
    var blocks = function (n) { return [0, 1, 2, 3].slice(0, n).map(function (k) { return 'b' + k; }).join(' '); };
    S.push({
      level: 'adv', id: 'impromptu', title: 'Speaking Off the Cuff', pillar: 'Impromptu', file: 'impromptu.md',
      tag: 'Asked to speak with no warning? Buy three seconds, then use a ready-made shape like <b>PREP</b>: point, reason, example, point.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'In the weekly meeting, Ms. Hara turns to Yuki with no warning. There is no time to prepare, only <b>a few seconds</b>.', run: function (a) {
          K.paint(a, 'mgr ask spk clk'); segs(a, 0); mood(a, 'pbs3a-spk', 'sad');
        }, wait: 3600 },
        { line: N.at('h1'), say: fmt('Yuki’s first instinct is to think out loud. After {0} seconds of “well… on the other hand…” nobody knows his answer.', RAMBLE), run: function (a) {
          K.paint(a, 'mgr ask spk clk ram'); segs(a, 0); a.text('pbs3a-s', String(RAMBLE)); tone(a, 'pbs3a-clk', 'red'); mood(a, 'pbs3a-spk', 'sad');
        }, wait: 4000 },
        { line: N.at('bt', 'bt1'), say: 'Second try. He <b>repeats the question</b> and takes one breath. It sounds thoughtful, and it buys him three seconds.', run: function (a) {
          K.paint(a, 'mgr ask spk clk buy'); segs(a, 0); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3800 },
        { line: N.at('bt2'), say: 'In those seconds he <b>picks his answer</b> first: yes. Everything else will support that one line.', run: function (a) {
          K.paint(a, 'mgr ask spk clk buy th'); segs(a, 0); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3600 },
        { line: N.at('pr', 'pr1'), say: '<b>P, Point</b>: the answer in one line, up front. Ms. Hara knows his view after ten seconds.', run: function (a) {
          K.paint(a, 'mgr ask spk clk th ' + blocks(1)); segs(a, 1); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3800 },
        { line: N.at('pr2'), say: '<b>R, Reason</b>: one reason, not five. Three people start at 9:30.', run: function (a) {
          K.paint(a, 'mgr ask spk clk th ' + blocks(2)); segs(a, 2); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3600 },
        { line: N.at('pr3'), say: '<b>E, Example</b>: one concrete case the room remembers. Last Tuesday, every update was said twice.', run: function (a) {
          K.paint(a, 'mgr ask spk clk th ' + blocks(3)); segs(a, 3); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3800 },
        { line: N.at('pr4'), say: fmt('<b>P, Point again</b>, to land it. {0} + {1} + {2} + {3} = <b>{4} seconds</b>, and the answer is clear.', SEG[0], SEG[1], SEG[2], SEG[3], TOTAL), run: function (a) {
          K.paint(a, 'mgr ask spk clk ' + blocks(4)); segs(a, 4); tone(a, 'pbs3a-clk', 'green'); mood(a, 'pbs3a-spk', 'hap'); mood(a, 'pbs3a-mgr', 'hap');
        }, wait: 4000 },
        { line: N.at('ot', 'ot1', 'ot2', 'st', 'st1'), say: 'Other shapes work too: <b>past, present, future</b> or <b>problem, solution, benefit</b>. Whatever the shape, land the point and <b>stop</b>.', run: function (a) {
          K.paint(a, 'mgr spk clk oth ' + blocks(4)); segs(a, 4); tone(a, 'pbs3a-clk', 'green'); mood(a, 'pbs3a-spk', 'hap'); mood(a, 'pbs3a-mgr', 'hap');
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'You can’t prepare the words, but you can prepare the <b>shape</b>. Breathe, pick a shape, land the point.', run: function (a) {
          K.paint(a, 'mgr spk clk oth moral ' + blocks(4)); segs(a, 4); tone(a, 'pbs3a-clk', 'green'); mood(a, 'pbs3a-spk', 'hap'); mood(a, 'pbs3a-mgr', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Holding Attention: Stories and Resets ======================= */
  (function () {
    var K = kit('pbs3b-'), it = K.it;
    var N = notes('attention', [
      ['h', '# Holding Attention'],
      ['h1', 'Attention fades in the long middle of a talk'],
      ['', ''],
      ['cu', '# The attention curve'],
      ['cu1', '- High at the start and when the end is near'],
      ['cu2', '- Lowest in the long middle'],
      ['cu3', '- A simplified picture, not an exact law'],
      ['', ''],
      ['rs', '# Reset it every few minutes'],
      ['rs1', '- A short story about a real person'],
      ['rs2', '- A question the room answers by hand'],
      ['rs3', '- A demo, an object, a change of pace'],
      ['', ''],
      ['sb', '# A story in four beats'],
      ['sb1', '- Who: one person the room can picture'],
      ['sb2', '- Trouble: what went wrong for them'],
      ['sb3', '- Turn: what they tried'],
      ['sb4', '- Result: what changed, with a number'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Plan resets; tell stories about people']
    ]);
    /* a simplified attention model for a 20-minute talk, one value every 2 minutes (0-100) */
    var MIN = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    var A = [90, 78, 64, 54, 47, 43, 42, 44, 50, 62, 80];
    var B = [90, 78, 66, 82, 74, 66, 80, 72, 66, 72, 85];
    var RESETS = [[6, 'Story'], [12, 'Hands up'], [18, '“One last thing”']];
    var avg = function (v) { return Math.round(v.reduce(function (s, x) { return s + x; }, 0) / v.length); };
    var low = Math.min.apply(null, A), lowAt = MIN[A.indexOf(low)];
    var CALLS = 9, MSGS = 1;
    if (avg(A) !== 59 || avg(B) !== 76 || low !== 42 || lowAt !== 12 || MIN.length !== A.length || B.length !== A.length) throw new Error('attention: data drifted');
    var px = function (m) { return 40 + m * 22; }, py = function (v) { return Math.round(180 - v * 1.6); };
    var path = function (v) { return v.map(function (y, i) { return (i ? 'L' : 'M') + px(MIN[i]) + ' ' + py(y); }).join(' '); };
    var chart = '<svg class="pbs3b-svg" viewBox="0 0 490 205" aria-hidden="true">' +
      '<path class="pbs3b-ax" d="M40 14 L40 180 L484 180"/>' +
      [0, 50, 100].map(function (v) { return '<text class="pbs3b-yl" x="34" y="' + (py(v) + 4) + '">' + v + '</text>'; }).join('') +
      [0, 5, 10, 15, 20].map(function (m) { return '<text class="pbs3b-xl" x="' + px(m) + '" y="197">' + m + '</text>'; }).join('') +
      RESETS.map(function (r, i) { return '<path id="pbs3b-m' + i + '" class="pbs3b-mk" d="M' + px(r[0]) + ' 14 L' + px(r[0]) + ' 180"/>'; }).join('') +
      '<circle id="pbs3b-low" class="pbs3b-low" cx="' + px(lowAt) + '" cy="' + py(low) + '" r="7"/>' +
      '<path id="pbs3b-la" class="pbs3b-ln pbs3b-a" pathLength="1" d="' + path(A) + '"/>' +
      '<path id="pbs3b-lb" class="pbs3b-ln pbs3b-b" pathLength="1" d="' + path(B) + '"/></svg>';
    var BEATS = [
      ['Who', 'Emi, a night-shift nurse'],
      ['Trouble', fmt('Swapping one shift took {0} phone calls', CALLS)],
      ['Turn', 'She posted the swap on the shared rota app'],
      ['Result', fmt('Swaps now take {0} message', MSGS)]
    ];
    var html =
      it('ch', 20, 20, '<div class="hd">Attention in Ryo’s 20-minute talk (simplified)</div>' + chart, { w: 500, cls: 'card gray' }) +
      RESETS.map(function (r, i) { return it('r' + i, i < 2 ? 32 + px(r[0]) - 26 : 32 + px(r[0]) - 128, i < 2 ? 64 : 90, r[1], { w: i < 2 ? 0 : 124, cls: 'pbs-tag green' }); }).join('') +
      it('lowt', 32 + px(lowAt) - 70, 180, fmt('low point: {0} at {1} min', low, lowAt), { cls: 'pbs-tag red' }) +
      it('law', 20, 300, 'A teaching model: real attention varies with the room, the topic and the time of day.', { w: 500, cls: 'pbs-box amber' }) +
      it('avg', 20, 300, '', { w: 500, cls: 'pbs-box green' }) +
      BEATS.map(function (b, i) {
        return it('b' + i, 540, 20 + i * 84, '<div class="hd">' + (i + 1) + ' · ' + b[0] + '</div>' + b[1], { w: 240, cls: 'card ' + ['blue', 'red', 'amber', 'green'][i] });
      }).join('') +
      I('pbs3b-moral', 0, 398, moralHtml('Plan resets; tell stories about people'), { w: 800, cls: 'moral hidden' });
    var draw = function (a, la, lb) { a[la ? 'add' : 'rm']('pbs3b-la', 'drawn'); a[lb ? 'add' : 'rm']('pbs3b-lb', 'drawn'); };
    var marks = function (a, n) { for (var k = 0; k < RESETS.length; k++) a[k < n ? 'add' : 'rm']('pbs3b-m' + k, 'pbs3b-on'); };
    var lowOn = function (a, on) { a[on ? 'add' : 'rm']('pbs3b-low', 'pbs3b-on'); };
    var beats = function (n) { return [0, 1, 2, 3].slice(0, n).map(function (k) { return 'b' + k; }).join(' '); };
    var AVG = fmt('Average attention: <b>{0}</b> without resets → <b>{1}</b> with them', avg(A), avg(B));
    S.push({
      level: 'adv', id: 'attention', title: 'Holding Attention: Stories and Resets', pillar: 'Attention', file: 'attention.md',
      tag: 'Attention sags in the middle of a long talk. Plan <b>resets</b> every few minutes, and the best reset is a <b>story about a person</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Ryo has a <b>20-minute</b> slot to introduce a shift-planning app to hospital managers. Here is a simple model of how attention moves.', run: function (a) {
          K.paint(a, 'ch'); draw(a, 0, 0); marks(a, 0); lowOn(a, 0);
        }, wait: 3600 },
        { line: N.at('cu', 'cu1'), say: 'Attention is <b>high at the start</b>, when everything is new, and rises again when people sense the end is near.', run: function (a) {
          K.paint(a, 'ch'); draw(a, 1, 0); marks(a, 0); lowOn(a, 0);
        }, wait: 3800 },
        { line: N.at('cu2'), say: fmt('In the long middle it sags. With slide after slide and no change, this model bottoms out at <b>{0}</b> around minute {1}.', low, lowAt), run: function (a) {
          K.paint(a, 'ch lowt'); draw(a, 1, 0); marks(a, 0); lowOn(a, 1);
        }, wait: 4000 },
        { line: N.at('cu3'), say: 'Treat it as a <b>picture, not a law</b>: “people tune out after exactly ten minutes” is a rule of thumb, not a measured fact.', run: function (a) {
          K.paint(a, 'ch lowt law'); draw(a, 1, 0); marks(a, 0); lowOn(a, 1);
        }, wait: 4200 },
        { line: N.at('rs', 'rs1', 'rs2', 'rs3'), say: 'So Ryo plans <b>resets</b>: a story at minute 6, a hands-up question at 12, and “one last thing” with a short demo at 18.', run: function (a) {
          K.paint(a, 'ch r0 r1 r2'); draw(a, 1, 0); marks(a, 3); lowOn(a, 0);
        }, wait: 4200 },
        { line: N.at('rs'), say: fmt('Each reset lifts attention again before it can sink far. In the model, the average goes from <b>{0}</b> to <b>{1}</b>.', avg(A), avg(B)), run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg'); draw(a, 1, 1); marks(a, 3); lowOn(a, 0); a.text('pbs3b-avg', AVG);
        }, wait: 4200 },
        { line: N.at('sb', 'sb1'), say: 'The strongest reset is a <b>story</b>. Ryo’s starts with one person the room can picture: Emi, a night-shift nurse.', run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg ' + beats(1)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 3800 },
        { line: N.at('sb2', 'sb3'), say: fmt('<b>Trouble</b>: swapping one shift took {0} phone calls. <b>Turn</b>: she tried posting the swap on the shared rota.', CALLS), run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg ' + beats(3)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 4000 },
        { line: N.at('sb4'), say: fmt('<b>Result</b>, with a number: {0} calls became {1} message. The managers will repeat Emi’s story long after they forget the feature list.', CALLS, MSGS), run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg ' + beats(4)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'Don’t hope attention lasts: <b>plan resets</b>, and make the best of them stories about people.', run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg moral ' + beats(4)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Microphones, Big Rooms and Online Talks ======================= */
  (function () {
    var K = kit('pbs3c-'), it = K.it;
    var N = notes('mic-room-online', [
      ['h', '# Microphones, Big Rooms and Online Talks'],
      ['h1', 'The setting changes how you deliver'],
      ['', ''],
      ['mi', '# Microphones'],
      ['mi1', '- Handheld: about a fist from your mouth'],
      ['mi2', '- Keep it pointed at your mouth as you turn'],
      ['mi3', '- Clip-on: mid-chest, a hand below the chin'],
      ['mi4', '- Sound-check before the audience arrives'],
      ['', ''],
      ['bg', '# Big rooms'],
      ['bg1', '- Bigger gestures, a slower pace'],
      ['bg2', '- Walk to a new spot for each main point'],
      ['', ''],
      ['on', '# Online'],
      ['on1', '- Camera at eye level; look at the lens'],
      ['on2', '- Light in front of you, not behind'],
      ['on3', '- Ask for reactions in the chat'],
      ['on4', '- Leave a beat for audio delay'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Check the gear, then adapt to the room']
    ]);
    var SEATS = 300, POINTS = ['Why', 'How', 'Next'];
    var SPOTS = [[40, 60], [110, 40], [180, 60]];
    var CHECK = ['Mic a fist away', 'Pointed at the mouth', 'Sound-check done', 'One spot per point', 'Camera at eye level', 'Light in front'];
    if (SPOTS.length !== POINTS.length || CHECK.length !== 6) throw new Error('mic-room-online: data drifted');
    var html =
      it('ttl', 20, 8, fmt('Sora: a {0}-seat hall on Monday, an online talk on Friday', SEATS), { cls: 'pbs-lab' }) +
      it('mic', 20, 30, '<div class="hd">Handheld mic</div><div class="pbs3c-mp">' +
        '<i class="pbs3c-face" id="pbs3c-face"></i><i class="pbs3c-mic" id="pbs3c-mk"></i>' +
        '<span class="pbs3c-lv"><em id="pbs3c-lv"></em></span></div><div class="pbs-cap" id="pbs3c-mc"></div>', { w: 240, cls: 'card gray' }) +
      it('room', 280, 30, '<div class="hd">' + fmt('Hall · {0} seats', SEATS) + '</div><div class="pbs3c-hall">' +
        SPOTS.map(function (s, i) { return '<b class="pbs3c-spot" id="pbs3c-sp' + i + '" style="left:' + s[0] + 'px;top:' + s[1] + 'px">' + POINTS[i] + '</b>'; }).join('') +
        '<i class="pbs3c-me" id="pbs3c-me"></i><span class="pbs3c-rows"></span></div><div class="pbs-cap" id="pbs3c-rc"></div>', { w: 240, cls: 'card gray' }) +
      it('cam', 540, 30, '<div class="hd">Online</div><div class="pbs3c-cam" id="pbs3c-cv">' +
        '<i class="pbs3c-lamp" id="pbs3c-lamp"></i><i class="pbs3c-head" id="pbs3c-hd"></i><i class="pbs3c-lens"></i>' +
        '<span class="pbs3c-chat" id="pbs3c-chat">chat: +1 · 👍 · “yes”</span></div><div class="pbs-cap" id="pbs3c-cc"></div>', { w: 240, cls: 'card gray' }) +
      it('chk', 20, 262, '<div class="hd">Sora’s check-list</div><div class="pbs3c-list">' +
        CHECK.map(function (c, i) { return '<span id="pbs3c-c' + i + '">' + c + '</span>'; }).join('') + '</div>', { w: 760, cls: 'card blue' }) +
      I('pbs3c-moral', 0, 398, moralHtml('Check the gear, then adapt to the room'), { w: 800, cls: 'moral hidden' });
    var checks = function (a, n) { for (var k = 0; k < CHECK.length; k++) a[k < n ? 'add' : 'rm']('pbs3c-c' + k, 'pbs3c-ok'); };
    /* mic state: d = distance px from the mouth, lv = level %, turn = head turned */
    var mic = function (a, d, lv, t, cap, turn) {
      a.css('pbs3c-mk', 'left', (70 + d) + 'px'); a.css('pbs3c-lv', 'width', lv + '%');
      a[turn ? 'add' : 'rm']('pbs3c-face', 'pbs3c-turn'); a[turn ? 'add' : 'rm']('pbs3c-mk', 'pbs3c-tilt');
      tone(a, 'pbs3c-mic', t); a.text('pbs3c-mc', cap);
    };
    var spot = function (a, k) {
      var s = SPOTS[k];
      a.css('pbs3c-me', 'left', (s[0] + 6) + 'px'); a.css('pbs3c-me', 'top', (s[1] + 24) + 'px');
      for (var j = 0; j < SPOTS.length; j++) a[j === k ? 'add' : 'rm']('pbs3c-sp' + j, 'pbs3c-on');
    };
    var cam = function (a, eye, front, chat, cap, t) {
      a[eye ? 'add' : 'rm']('pbs3c-hd', 'pbs3c-eye'); a[front ? 'add' : 'rm']('pbs3c-lamp', 'pbs3c-front');
      a[front ? 'add' : 'rm']('pbs3c-cv', 'pbs3c-lit'); a[chat ? 'add' : 'rm']('pbs3c-chat', 'pbs3c-on');
      a.text('pbs3c-cc', cap); tone(a, 'pbs3c-cam', t);
    };
    var MIC_OK = 'About a fist away: clear and steady';
    var base = function (a, n) {
      mic(a, 34, 70, 'green', MIC_OK, false); spot(a, 0); a.text('pbs3c-rc', '');
      cam(a, false, false, false, '', 'gray'); checks(a, n);
    };
    S.push({
      level: 'adv', id: 'mic-room-online', title: 'Microphones, Big Rooms and Online Talks', pillar: 'Setting', file: 'mic-room-online.md',
      tag: 'A microphone, a large hall or a camera each change your delivery: <b>check the gear</b>, then adapt gestures, movement and eye contact.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Sora gives the same talk twice: on Monday in a <b>{0}-seat hall</b> with a microphone, on Friday <b>online</b>.', SEATS), run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 0); mic(a, 34, 0, 'gray', '', false);
        }, wait: 3600 },
        { line: N.at('mi', 'mi1'), say: 'Held against the lips, the mic booms and pops on every “p”. At <b>about a fist away</b> her voice is clear and steady.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 0); mic(a, 2, 100, 'red', 'Too close: booming, popping', false);
          a.later(1400, function () { mic(a, 34, 70, 'green', MIC_OK, false); checks(a, 1); });
        }, wait: 4200 },
        { line: N.at('mi2'), say: 'When she turns to the screen, the mic must <b>turn with her mouth</b>. Left behind, her voice drops away mid-sentence.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 2); mic(a, 34, 70, 'green', 'Turns with the mouth: level stays up', true);
        }, wait: 4000 },
        { line: N.at('mi3', 'mi4'), say: 'With a clip-on mic it sits mid-chest, about a hand below the chin. Either way, she <b>sound-checks</b> before people arrive.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 3); mic(a, 34, 70, 'green', 'Sound-check: “one, two… can the back hear me?”', false);
        }, wait: 4000 },
        { line: N.at('bg', 'bg1'), say: 'From row 25, small gestures vanish. She makes gestures <b>bigger</b> and slows down a little, so her words reach the back.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 3); a.text('pbs3c-rc', 'Bigger gestures · a slower pace'); tone(a, 'pbs3c-room', 'blue');
        }, wait: 3800 },
        { line: N.at('bg2'), say: 'She gives each main point <b>its own spot</b> on the stage: why, how, next. Moving marks the change of topic.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 4); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', 'Each point has its own spot');
          if (a.instant) { spot(a, 2); return; }
          spot(a, 0); a.later(900, function () { spot(a, 1); }); a.later(1800, function () { spot(a, 2); });
        }, wait: 4200 },
        { line: N.at('on', 'on1'), say: 'Online, the <b>lens</b> is the audience. She raises the laptop to eye level and looks at the lens, not at the faces on screen.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 5); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', 'Each point has its own spot');
          cam(a, true, false, false, 'Eye level · looking at the lens', 'blue');
        }, wait: 4000 },
        { line: N.at('on2'), say: 'A window behind her made her a dark shape. With <b>light in front</b>, the room can see her face again.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 6); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', 'Each point has its own spot');
          cam(a, true, true, false, 'Light in front, not behind', 'green');
        }, wait: 3800 },
        { line: N.at('on3', 'on4'), say: 'With most people muted, she asks for <b>reactions in the chat</b> and leaves a short beat after each question, because audio arrives late.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 6); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', 'Each point has its own spot');
          cam(a, true, true, true, 'Chat reactions · a beat for the delay', 'green');
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'Same talk, three settings. <b>Check the gear first</b>, then adapt your gestures, movement and eye contact to the room.', run: function (a) {
          K.paint(a, 'ttl mic room cam chk moral'); base(a, 6); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', 'Each point has its own spot');
          cam(a, true, true, true, 'Chat reactions · a beat for the delay', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'impromptu': {
      facts: [
        ['Impromptu speaking', 'Speaking with little or no preparation: meetings, interviews, a surprise toast'],
        ['PREP', 'Point, Reason, Example, Point: a common four-part shape for a short answer'],
        ['Past–present–future', 'A time-based shape: what we did, where we are, what comes next'],
        ['Problem–solution–benefit', 'A persuasive shape: the pain, the fix, what it brings'],
        ['Buying time', 'Repeating the question or pausing to think; it reads as thoughtful, not slow']
      ],
      pitfalls: [
        'Starting to talk before you know your answer, and finding it out loud.',
        'Giving five reasons when one strong reason would land better.',
        'Not stopping: “…so yeah, I mean, basically…” after the point.',
        'Apologising first (“I haven’t prepared, but…”), which lowers trust in what follows.'
      ],
      uses: [
        'Being asked for your view in a meeting.',
        'Behavioural interview questions (“Tell me about a time…”).',
        'Being called on to say a few words at a farewell or an event.'
      ],
      interview: [
        { q: 'Your manager asks your opinion on a proposal, with no warning. How do you answer?', a: 'I repeat the question to buy a moment, pick my position, then give it in PREP order: my view in one line, one reason, one example, and the view again. Then I stop.' },
        { q: 'How can you practise impromptu speaking?', a: 'Draw random topics and answer each in 60 seconds with a timer, using one shape like PREP. Record a few and check that the point comes first and last.' }
      ]
    },
    'attention': {
      facts: [
        ['Primacy and recency', 'People tend to remember the start and the end of a sequence better than the middle'],
        ['Attention reset', 'A change that wins attention back: a story, a question, a demo, a new speaker, a break'],
        ['Ten-minute rule', 'A popular rule of thumb about attention spans; the evidence for an exact number is weak'],
        ['Story beats', 'Who, trouble, turn, result: a compact shape for a work story'],
        ['Concrete detail', 'A name, a place, a number: details make a story easy to picture and remember']
      ],
      pitfalls: [
        'Twenty minutes of slides with no change of pace.',
        'A story with no person in it (“Our users found…”) that nobody can picture.',
        'Stories that are too long or have no clear point for this audience.',
        'Using quizzes and polls as decoration, with no link to the message.'
      ],
      uses: [
        'Training sessions: a reset every few minutes and a short break per hour.',
        'Sales and product talks: one customer story beats a feature list.',
        'Conference talks: open with a story, return to it at the end.'
      ],
      interview: [
        { q: 'How do you keep an audience engaged in a 30-minute talk?', a: 'I plan resets every few minutes: a short story about a real person, a question the room answers, a demo. I put the key message at the start and the end, where attention is highest.' },
        { q: 'What makes a good story in a business talk?', a: 'One person the room can picture, a real problem, what they tried, and a concrete result with a number, all in under a minute and tied to the point of the talk.' }
      ]
    },
    'mic-room-online': {
      facts: [
        ['Handheld mic', 'Hold it close (often described as about a fist away) and keep it pointed at your mouth'],
        ['Lavalier (clip-on)', 'Clipped to clothing at mid-chest; avoid rubbing it with hair, jewellery or hands'],
        ['Plosives', 'The popping sound of “p” and “b” when the mic is too close or straight in front of the mouth'],
        ['Sound-check', 'A short test with the real mic and room before the audience arrives'],
        ['Eye-level camera', 'Lens at the height of your eyes, so you look at the audience, not down at them']
      ],
      pitfalls: [
        'Lowering the handheld mic while gesturing, so half the sentences are lost.',
        'Tapping or blowing into the mic to test it.',
        'A bright window behind you on camera.',
        'Reading the faces on screen instead of looking at the lens, so you seem to look away.'
      ],
      uses: [
        'Conference halls, town halls and weddings with a PA system.',
        'Webinars, remote client demos and online interviews.',
        'Hybrid meetings: speak to the camera and to the room, and repeat questions from the room.'
      ],
      interview: [
        { q: 'What do you check before speaking in a large hall?', a: 'The mic and its distance, a sound-check from the back row, the clicker and the screen, where I will stand for each point, and water within reach.' },
        { q: 'How do you adapt a talk for an online audience?', a: 'Camera at eye level and good light in front, shorter sections, more questions and chat prompts, a slightly slower pace, and pauses that allow for audio delay.' }
      ]
    }
  });
})();
