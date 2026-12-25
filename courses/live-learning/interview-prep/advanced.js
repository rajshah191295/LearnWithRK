/* Interview Prep track: Advanced (level 'adv'): scaling a design, hard behavioural questions, getting unstuck.
 * Stage is 800 x 450 px. NOTES panel lines have fixed keys; steps find them with `at(...)`.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * People, companies and figures are fictional examples. CSS: advanced.css + core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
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
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };
  var big = function (n) { return n.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 7. Scaling the Design ======================= */
  var L7 = notes([
    ['h', '# Scaling the Design'],
    ['why', 'Grow the design only when a number says so'],
    ['', ''],
    ['h2', '# TinyHop reads (from the estimate)'],
    ['n0', '- About 3,858 reads/s on average, 3× at peak'],
    ['n1', '- Example: one database node serves 2,000 reads/s'],
    ['', ''],
    ['h3', '# Moves, one at a time'],
    ['m0', '- Stateless app servers → add more behind a load balancer'],
    ['m1', '- Cache hot codes → most reads never reach the DB'],
    ['m2', '- Read replicas → more read capacity'],
    ['m3', '- Queue → slow work (click stats) off the fast path'],
    ['', ''],
    ['h4', '# Every move has a cost'],
    ['c0', '- Cache: a deleted link may live on until it expires'],
    ['c1', '- Replicas: copies can lag a little behind'],
    ['c2', '- Queue: stats arrive late; more parts to run']
  ], 'scaling-design');
  var RPS = 3858, HIT = 0.8, PEAK = 3, CAP = 2000, MAXB = 5000;
  var LOAD = [RPS, RPS, Math.round(RPS * (1 - HIT)), Math.round(RPS * PEAK * (1 - HIT)), Math.round(RPS * PEAK * (1 - HIT))];
  var CAPS = [CAP, CAP, CAP, CAP, CAP * 2];
  var OK = LOAD.map(function (l, i) { return l <= CAPS[i]; });
  if (LOAD.join() !== '3858,3858,772,2315,2315' || OK.join() !== 'false,false,true,false,true') throw new Error('scaling-design: data drifted');
  var pc = function (v) { return (v / MAXB * 100) + '%'; };
  /* state k: 0 = one server, 1 = + load balancer, 2 = + cache, 3 = peak, 4 = + replica */
  var l7Load = function (a, k) {
    a.css('ipp-l7-fill', 'width', pc(LOAD[k])); tone(a, 'ipp-l7-fill', OK[k] ? 'green' : 'red');
    a.css('ipp-l7-cap ipp-l7-capl', 'left', pc(CAPS[k]));
    a.text('ipp-l7-capl', f('capacity {c}', { c: big(CAPS[k]) }));
    a.text('ipp-l7-val', big(LOAD[k]));
    a.text('ipp-l7-st', OK[k] ? 'OK ✓' : 'overloaded');
    tone(a, 'ipp-l7-st', OK[k] ? 'green' : 'red');
    if (OK[k]) a.rm('ipp-l7-db', 'ipp-hot'); else a.add('ipp-l7-db', 'ipp-hot');
  };
  var node = function (id, x, y, w, hd, sub, t) {
    return I(id, x, y, '<div class="hd">' + hd + '</div><div class="ipp-sm">' + sub + '</div>', { w: w, cls: 'card ' + t + ' ipp-node hidden' });
  };
  S.push({
    level: 'adv', id: 'scaling-design', title: 'Scaling the Design', pillar: 'System design', file: 'scaling-design.md',
    tag: 'Grow a design <b>one move at a time</b>, each one driven by a number, and say what each move costs.',
    code: L7.code,
    html:
      I('ipp-l7-bar', 20, 14, '<div class="ipp-bar" style="--lw:150px;margin-top:14px"><span>reads/s that hit the DB</span><div class="ipp-trk">' +
        '<i class="ipp-fill red" id="ipp-l7-fill"></i><i class="ipp-cap" id="ipp-l7-cap"></i><em class="ipp-capl" id="ipp-l7-capl"></em></div><b id="ipp-l7-val"></b></div>',
        { w: 620, cls: 'card gray hidden' }) +
      I('ipp-l7-st', 660, 30, '', { cls: 'ipp-tag gray hidden' }) +
      svg(
        wire('ipp-l7-w0', 'M122 252 L148 252') +
        wire('ipp-l7-w1', 'M252 252 L288 150') + wire('ipp-l7-w2', 'M252 252 L288 252') + wire('ipp-l7-w3', 'M252 252 L288 334') +
        wire('ipp-l7-w4', 'M122 252 L288 252') +
        wire('ipp-l7-w5', 'M412 150 L448 150') +
        wire('ipp-l7-w6', 'M412 252 L618 252') +
        wire('ipp-l7-w7', 'M695 278 L695 300', { cls: 'dashed' }) +
        wire('ipp-l7-w8', 'M412 334 L448 334')) +
      node('ipp-l7-br', 20, 228, 100, 'Browser', 'redirects', 'gray') +
      node('ipp-l7-lb', 150, 228, 100, 'Load bal.', 'spreads load', 'purple') +
      node('ipp-l7-a1', 290, 126, 120, 'App 2', 'stateless', 'green') +
      node('ipp-l7-a0', 290, 228, 120, 'App 1', 'stateless', 'green') +
      node('ipp-l7-a2', 290, 310, 120, 'App 3', 'stateless', 'green') +
      node('ipp-l7-ca', 450, 126, 140, 'Cache', f('{h}% of reads', { h: HIT * 100 }), 'amber') +
      node('ipp-l7-db', 620, 228, 150, 'DB primary', 'writes + reads', 'blue') +
      node('ipp-l7-rp', 620, 302, 150, 'Read replica', 'copy, reads only', 'blue') +
      node('ipp-l7-q', 450, 310, 140, 'Queue', 'click stats, later', 'purple') +
      I('ipp-l7-cost', 20, 92, '<div class="hd">Costs</div>' + li('ipp-l7-k0', 'Cache: stale after delete') + li('ipp-l7-k1', 'Replica: small lag') + li('ipp-l7-k2', 'Queue: late stats'), { w: 250, cls: 'card red hidden' }) +
      moral('ipp-l7-moral', 'Let the numbers pick each move, and name its cost'),
    steps: [
      { line: L7.at('h', 'why'), say: 'Start from the <b>simplest design</b> that works: one app server and one database. Add parts only when a number demands it.', run: function (a) {
        a.show('ipp-l7-br ipp-l7-a0 ipp-l7-db'); a.draw('ipp-l7-w4 ipp-l7-w6');
      }, wait: 3400 },
      { line: L7.at('h2', 'n0', 'n1'), say: f('The estimate said <b>{r} reads/s</b>. In this example one database node serves {c}, so it is overloaded.', { r: big(RPS), c: big(CAP) }), run: function (a) {
        a.show('ipp-l7-bar ipp-l7-st'); l7Load(a, 0);
      }, wait: 3800 },
      { line: L7.at('h3', 'm0'), say: 'App servers keep no state, so you can <b>add more</b> behind a load balancer. But every read still reaches the database.', run: function (a) {
        a.rm('ipp-l7-w4', 'drawn'); a.show('ipp-l7-lb ipp-l7-a1 ipp-l7-a2'); a.draw('ipp-l7-w0 ipp-l7-w1 ipp-l7-w2 ipp-l7-w3');
        l7Load(a, 1);
      }, wait: 3800 },
      { line: L7.at('m1'), say: f('A <b>cache</b> answers {h}% of reads from memory. Only {l} reads/s reach the database now.', { h: HIT * 100, l: big(LOAD[2]) }), run: function (a) {
        a.show('ipp-l7-ca'); a.draw('ipp-l7-w5'); l7Load(a, 2);
        a.later(400, function () { a.send('ipp-l7-a1', 'ipp-l7-ca', 'hit'); });
      }, wait: 3800 },
      { line: L7.at('n0'), say: f('At peak traffic ({p}×), even with the cache the database gets <b>{l} reads/s</b>. Over the limit again.', { p: PEAK, l: big(LOAD[3]) }), run: function (a) {
        l7Load(a, 3); a.flash('ipp-l7-bar');
      }, wait: 3600 },
      { line: L7.at('m2'), say: f('Add a <b>read replica</b>: a copy that serves reads. Capacity doubles to {c}, and writes still go to the primary.', { c: big(CAPS[4]) }), run: function (a) {
        a.show('ipp-l7-rp'); a.draw('ipp-l7-w7'); l7Load(a, 4);
      }, wait: 3800 },
      { line: L7.at('m3'), say: 'Counting clicks is slow work. Put it on a <b>queue</b> so the redirect stays fast and stats are written later.', run: function (a) {
        a.show('ipp-l7-q'); a.draw('ipp-l7-w8');
        a.later(400, function () { a.send('ipp-l7-a2', 'ipp-l7-q', '+1'); });
      }, wait: 3600 },
      { line: L7.at('h4', 'c0', 'c1', 'c2'), say: 'Every move has a <b>cost</b>: stale cache entries, replica lag, late stats, and more parts to run. Say them out loud.', run: function (a) {
        a.show('ipp-l7-cost'); a.flash('ipp-l7-cost');
      }, wait: 3800 },
      { say: 'Let the numbers pick each move, and <b>name its cost</b>.', run: function (a) {
        a.show('ipp-l7-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 8. Hard Behavioural Questions ======================= */
  var L8 = notes([
    ['h', '# Hard Behavioural Questions'],
    ['why', 'They invite you to look bad: show judgement instead'],
    ['', ''],
    ['h2', '# Trap → better answer'],
    ['q0', '- Failure: a real miss you owned, and what changed'],
    ['q1', '- Weakness: a real, fixable gap and your plan'],
    ['q2', '- Conflict: about the work, not the person'],
    ['q3', '- Why leave: what you move toward, not away from'],
    ['', ''],
    ['h3', '# Show your level through scope'],
    ['s0', '- Task → feature → project → team or company'],
    ['s1', '- The same story, told at a wider scope'],
    ['', ''],
    ['h4', '# Always'],
    ['a0', '- Be honest: follow-ups go deep'],
    ['a1', '- End on what you learned or changed']
  ], 'hard-questions');
  var HQ = [
    ['“Tell me about a failure.”', 'A fake failure (“I work too hard”), or blaming others', 'A real miss you owned → how you fixed it → what you changed'],
    ['“What is your biggest weakness?”', 'A strength in disguise, or a skill the job needs every day', 'A real, fixable gap → the steps you take → progress so far'],
    ['“Tell me about a conflict.”', '“The other person was the problem.”', 'A disagreement about the work → you listened, used data → you stayed on good terms'],
    ['“Why are you leaving your job?”', 'Complaints about your boss or company', 'What you want to learn or build next, and why this role fits']
  ];
  var RUNG = [['Task', 'junior', 'gray'], ['Feature', 'mid-level', 'blue'], ['Project', 'senior', 'green'], ['Team / company', 'staff+', 'purple']];
  var TEAMS = 3;
  if (HQ.length !== 4 || RUNG.length !== 4) throw new Error('hard-questions: data drifted');
  var l8Q = function (a, k) {
    HQ.forEach(function (q, i) {
      tone(a, 'ipp-l8-q' + i, i < k ? 'green' : i === k ? 'blue' : 'gray');
      if (i === k) a.add('ipp-l8-q' + i, 'ipp-now'); else a.rm('ipp-l8-q' + i, 'ipp-now');
    });
    a.show('ipp-l8-trap ipp-l8-good');
    a.set('ipp-l8-tt', HQ[k][1]); a.set('ipp-l8-gt', HQ[k][2]);
  };
  S.push({
    level: 'adv', id: 'hard-questions', title: 'Hard Behavioural Questions', pillar: 'Behavioural', file: 'hard-questions.md',
    tag: 'Failure, weakness, conflict, “why leave”: <b>avoid the trap</b>, show judgement, and show your level through scope.',
    code: L8.code,
    html:
      HQ.map(function (q, i) { return I('ipp-l8-q' + i, 20, 18 + i * 56, q[0], { w: 250, cls: 'card gray ipp-qtab hidden' }); }).join('') +
      I('ipp-l8-trap', 290, 18, '<div class="hd">✗ Trap</div><div class="ipp-t" id="ipp-l8-tt"></div>', { w: 235, h: 120, cls: 'card red hidden' }) +
      I('ipp-l8-good', 545, 18, '<div class="hd">✓ Better</div><div class="ipp-t" id="ipp-l8-gt"></div>', { w: 235, h: 120, cls: 'card green hidden' }) +
      I('ipp-l8-ver', 290, 158, '<div class="hd">One story, two scopes</div>' +
        li('ipp-l8-v0', '“I fixed the failing release script.”') +
        li('ipp-l8-v1', f('“I changed how {n} teams release, so this kind of failure stopped.”', { n: TEAMS })), { w: 490, cls: 'card purple hidden' }) +
      RUNG.map(function (r, i) {
        return I('ipp-l8-r' + i, 20 + i * 192, 290, '<div class="hd center">' + r[0] + '</div><div class="ipp-sm">' + r[1] + '</div>', { w: 176, cls: 'card ' + r[2] + ' ipp-rung hidden' });
      }).join('') +
      svg([0, 1, 2].map(function (i) { return wire('ipp-l8-w' + i, 'M' + (198 + i * 192) + ' 316 L' + (210 + i * 192) + ' 316'); }).join('')) +
      I('ipp-l8-alw', 20, 352, '<div class="ipp-chips"><span class="chip amber">be honest</span><span class="chip amber">about 2 minutes</span><span class="chip amber">end on the lesson</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l8-moral', 'Own it, show judgement, end on what changed'),
    steps: [
      { line: L8.at('h', 'why'), say: 'Some questions <b>invite you to look bad</b>. They test honesty and judgement more than the story itself.', run: function (a) {
        a.show('ipp-l8-q0 ipp-l8-q1 ipp-l8-q2 ipp-l8-q3');
      }, wait: 3400 },
      { line: L8.at('h2', 'q0'), say: '<b>Failure</b>: a fake failure or blame sounds evasive. Own a real miss, then spend the time on the fix and the change.', run: function (a) {
        l8Q(a, 0);
      }, wait: 3800 },
      { line: L8.at('q1'), say: '<b>Weakness</b>: pick a real gap that is not central to the job, and show the steps you are taking.', run: function (a) {
        l8Q(a, 1);
      }, wait: 3600 },
      { line: L8.at('q2'), say: '<b>Conflict</b>: make it about the work, not the person. Show you listened, used data, and kept the relationship.', run: function (a) {
        l8Q(a, 2);
      }, wait: 3800 },
      { line: L8.at('q3'), say: '<b>Why leave</b>: talk about what you move <b>toward</b>. Never criticise your current employer.', run: function (a) {
        l8Q(a, 3);
      }, wait: 3600 },
      { line: L8.at('h3', 's0'), say: 'Interviewers also judge your <b>level</b> by scope: a task, a feature, a project, or a whole team or company.', run: function (a) {
        tone(a, 'ipp-l8-q3', 'green'); a.rm('ipp-l8-q3', 'ipp-now');
        a.show('ipp-l8-r0 ipp-l8-r1 ipp-l8-r2 ipp-l8-r3'); a.draw('ipp-l8-w0 ipp-l8-w1 ipp-l8-w2');
      }, wait: 3600 },
      { line: L8.at('s1'), say: f('The <b>same story</b> can be told at a wider scope: not only the fix, but how {n} teams now release.', { n: TEAMS }), run: function (a) {
        a.show('ipp-l8-ver'); a.add('ipp-l8-v0', 'ipp-dim'); a.add('ipp-l8-v1', 'ipp-hit'); a.add('ipp-l8-r2', 'ipp-now');
      }, wait: 3800 },
      { line: L8.at('h4', 'a0', 'a1'), say: 'Be honest, because <b>follow-ups go deep</b>, and end every answer on what you learned or changed.', run: function (a) {
        a.show('ipp-l8-alw');
      }, wait: 3400 },
      { say: 'Own it, show judgement, <b>end on what changed</b>.', run: function (a) {
        a.show('ipp-l8-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 9. When You Get Stuck ======================= */
  var L9 = notes([
    ['h', '# When You Get Stuck'],
    ['why', 'Getting stuck is normal; silence is the problem'],
    ['', ''],
    ['h2', '# Recovery moves'],
    ['m0', '- Say where you are stuck, and why'],
    ['m1', '- Go back to a small example'],
    ['m2', '- Fall back to the brute force'],
    ['m3', '- Ask one specific question'],
    ['m4', '- Take the hint and build on it'],
    ['', ''],
    ['h3', '# How it is scored (example rubric)'],
    ['r0', '- Four signals, each 1–4'],
    ['r1', '- Average 3 or more: hire'],
    ['', ''],
    ['h4', '# In the debrief'],
    ['d0', '- Notes say what you did when stuck'],
    ['d1', '- A good recovery is strong evidence']
  ], 'when-stuck');
  var KEN = [18, 6, 21], MAI = [18, 17, 10], PXM = 13;
  var SIGS = ['Problem solving', 'Coding', 'Communication', 'Testing'];
  var SK = [3, 3, 4, 3], SM = [2, 3, 1, 2], BAR = 3;
  var avg = function (r) { return r.reduce(function (s, v) { return s + v; }, 0) / r.length; };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  if (sum(KEN) !== 45 || sum(MAI) !== 45 || avg(SK) !== 3.25 || avg(SM) !== 2 || !(avg(SK) >= BAR && avg(SM) < BAR)) throw new Error('when-stuck: data drifted');
  var MOVES = ['Say where you are stuck, and why', 'Go back to a small example', 'Fall back to the brute force', 'Ask one specific question', 'Take the hint and build on it'];
  var segRow = function (p, r, label, mid) {
    var tn = ['green', mid, 'green'];
    return '<div class="ipp-trow" style="--lw:80px"><span>' + label + '</span><div class="ipp-stack">' +
      r.map(function (v, i) { return '<i class="ipp-seg ' + tn[i] + ' hidden" id="ipp-l9-' + p + i + '" style="width:' + (v * PXM) + 'px">' + v + '</i>'; }).join('') + '</div></div>';
  };
  var dots = function (n, t) { var o = ''; for (var i = 0; i < 4; i++) o += '<i class="' + (i < n ? 'ipp-on' : '') + '"></i>'; return o; };
  var moveTo = function (a, k) {
    MOVES.forEach(function (m, i) {
      var id = 'ipp-l9-m' + i;
      if (i <= k) a.show(id); else a.hide(id);
      if (i === k) a.add(id, 'ipp-hit'); else a.rm(id, 'ipp-hit');
    });
  };
  S.push({
    level: 'adv', id: 'when-stuck', title: 'When You Get Stuck', pillar: 'Coding', file: 'when-stuck.md',
    tag: 'Everyone gets stuck. <b>How you recover</b>, out loud, is one of the strongest signals in the room.',
    code: L9.code,
    html:
      I('ipp-l9-tl', 20, 14, '<div class="hd">Two candidates, same problem, 45 min (minutes per phase)</div>' + segRow('tk', KEN, 'Kenji', 'amber') + segRow('tm', MAI, 'Mai', 'red'), { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l9-mv', 20, 138, '<div class="hd">Kenji’s recovery moves</div>' + MOVES.map(function (m, i) { return li('ipp-l9-m' + i, (i + 1) + '. ' + m, 'hidden'); }).join(''), { w: 400, cls: 'card amber hidden' }) +
      I('ipp-l9-ask', 20, 340, 'Kenji: “Can I assume the list fits in memory?”', { cls: 'ipp-tag blue hidden' }) +
      I('ipp-l9-sc', 440, 138, '<div class="hd">Scorecards (1–4)</div><div class="ipp-sc"><span></span><b>Kenji</b><b>Mai</b>' +
        SIGS.map(function (s, i) {
          return '<span>' + s + '</span><span class="ipp-dots green" id="ipp-l9-dk' + i + '">' + dots(0) + '</span><span class="ipp-dots red" id="ipp-l9-dm' + i + '">' + dots(0) + '</span>';
        }).join('') +
        '<span><b>average</b></span><b id="ipp-l9-ka"></b><b id="ipp-l9-ma"></b></div>', { w: 340, cls: 'card gray hidden' }) +
      I('ipp-l9-vk', 440, 340, f('Kenji: hire ({a})', { a: avg(SK) }), { cls: 'ipp-tag green hidden' }) +
      I('ipp-l9-vm', 610, 340, f('Mai: no hire ({a})', { a: avg(SM) }), { cls: 'ipp-tag red hidden' }) +
      moral('ipp-l9-moral', 'Stuck is normal: keep talking and use the moves'),
    steps: [
      { line: L9.at('h', 'why'), say: f('Kenji and Mai get the same problem. Both are <b>stuck at minute {m}</b>. What happens next decides the result.', { m: KEN[0] }), run: function (a) {
        a.show('ipp-l9-tl ipp-l9-tk0 ipp-l9-tm0');
      }, wait: 3600 },
      { line: L9.at('why'), say: f('Mai goes <b>silent</b> for {m} minutes. The interviewer cannot help, and cannot give credit for thinking they cannot hear.', { m: MAI[1] }), run: function (a) {
        a.show('ipp-l9-tm1');
      }, wait: 3800 },
      { line: L9.at('h2', 'm0'), say: 'Kenji says <b>where he is stuck</b> and why. Now the interviewer can follow, and nudge if needed.', run: function (a) {
        a.show('ipp-l9-mv'); moveTo(a, 0);
      }, wait: 3600 },
      { line: L9.at('m1', 'm2'), say: 'He goes back to a <b>small example</b>, then falls back to the <b>brute force</b>: a working answer beats a blank screen.', run: function (a) {
        moveTo(a, 1); a.later(900, function () { moveTo(a, 2); });
      }, wait: 3800 },
      { line: L9.at('m3'), say: 'He asks <b>one specific question</b>, not “What should I do?”. A sharp question shows he understands the problem.', run: function (a) {
        moveTo(a, 3); a.show('ipp-l9-ask');
      }, wait: 3800 },
      { line: L9.at('m4'), say: f('He takes the hint and builds on it. After {m} minutes he is moving again; Mai restarts with only {r} minutes left.', { m: KEN[1], r: MAI[2] }), run: function (a) {
        moveTo(a, 4); a.show('ipp-l9-tk1 ipp-l9-tk2 ipp-l9-tm2');
      }, wait: 4000 },
      { line: L9.at('h3', 'r0'), say: 'Each interviewer scores <b>four signals</b> from 1 to 4. This is an example rubric; companies differ.', run: function (a) {
        a.show('ipp-l9-sc');
        SIGS.forEach(function (s, i) { a.text('ipp-l9-dk' + i, dots(SK[i])); a.text('ipp-l9-dm' + i, dots(SM[i])); });
      }, wait: 3800 },
      { line: L9.at('r1', 'h4', 'd0', 'd1'), say: f('Kenji averages <b>{k}</b>: a hire, even though he got stuck. Mai averages {m}. The notes say what each did when stuck.', { k: avg(SK), m: avg(SM) }), run: function (a) {
        a.text('ipp-l9-ka', String(avg(SK))); a.text('ipp-l9-ma', String(avg(SM)));
        a.show('ipp-l9-vk ipp-l9-vm');
      }, wait: 4000 },
      { say: 'Stuck is normal: <b>keep talking</b> and use the moves.', run: function (a) {
        a.show('ipp-l9-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scaling-design': {
      facts: [
        ['Stateless service', 'Keeps no user data in memory between requests, so any copy can serve any request'],
        ['Load balancer', 'Spreads requests over several servers and stops sending to unhealthy ones'],
        ['Cache hit ratio', 'Share of reads answered by the cache; 80% means only 1 in 5 reaches the DB'],
        ['Read replica', 'A copy of the database that serves reads; writes still go to the primary'],
        ['Replication lag', 'The short delay before a write on the primary appears on a replica'],
        ['Queue', 'Holds work to be done later, so the user does not wait for it']
      ],
      pitfalls: [
        'Adding every component at once (“microservices, Kafka, sharding”) with no number that needs it.',
        'Forgetting that a cache needs a rule for expiry or invalidation.',
        'Not saying the cost of each move; the trade-off is what they want to hear.'
      ],
      uses: [
        'The same order of moves works in real capacity planning: measure, find the bottleneck, change one thing.',
        'Read-heavy products (catalogues, link services, news) lean on caches and replicas.'
      ],
      interview: [
        { q: 'What happens if the cache goes down?', a: 'All reads fall through to the database, which is overloaded at peak; so run the cache in a cluster and limit traffic until it warms up.' },
        { q: 'When would you shard the database?', a: 'When writes or data size outgrow one primary; here writes are only about 39/s, so not yet.' }
      ]
    },
    'hard-questions': {
      facts: [
        ['Failure question', 'Tests ownership and learning, not perfection'],
        ['Weakness question', 'Tests self-awareness and whether you work on yourself'],
        ['Conflict question', 'Tests whether you can disagree and still work well together'],
        ['Scope', 'How wide your impact was: a task, a feature, a project, a team or company']
      ],
      pitfalls: [
        'Humble-bragging (“my weakness is perfectionism”): it sounds rehearsed.',
        'Criticising a former employer or colleague, even when it is fair.',
        'A failure story with no lesson or change at the end.'
      ],
      uses: [
        'Prepare one honest failure and one weakness story with a clear “what I changed”.',
        'For senior roles, retell your best stories at team or company scope.'
      ],
      interview: [
        { q: 'What would your manager say you should improve?', a: 'Give a real point from feedback, what you did about it, and a concrete sign of progress.' },
        { q: 'Tell me about a time you disagreed with your manager.', a: 'Say what you disagreed on, how you raised it with data, what was decided, and how you supported the decision.' }
      ]
    },
    'when-stuck': {
      facts: [
        ['Hint', 'A nudge from the interviewer; taking it well is a positive signal'],
        ['Rubric', 'Signals scored separately, e.g. problem solving, coding, communication, testing'],
        ['Brute force fallback', 'A slow but correct answer keeps you moving and earns credit'],
        ['Specific question', 'A narrow question (“Can I assume…?”) that shows what you understood']
      ],
      pitfalls: [
        'Long silence while you search for the perfect idea.',
        'Ignoring a hint, or arguing with it.',
        'Pretending you are not stuck and coding in circles.'
      ],
      uses: [
        'In mock interviews, ask the partner to stay silent for 2 minutes and practise talking through it.',
        'The same moves help in real debugging and in meetings when you do not know the answer.'
      ],
      interview: [
        { q: 'You seem stuck. What are you thinking?', a: 'Say the idea you are testing, why it fails, and what you will try next, e.g. a small example.' },
        { q: 'Do you want a hint?', a: 'Yes, thank you; then repeat the hint in your own words and build on it.' }
      ]
    }
  });
})();
