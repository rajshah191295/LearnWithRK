/* Agile Coaching & Scrum Master track: Foundations lessons (level 'core'): Scrum on one page, the Scrum Master's
 * stances, empiricism. This file also defines the small stage kit (window.TAGILECOACH) the other level files use;
 * it loads first. Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by key
 * (K.notes), so translated notes stay aligned. Every step paints its full end state (L.show shows exactly the
 * listed items and hides the rest), so a deep link lands on the same picture as playback.
 * Every number on stage comes from fixed data with checks that throw if it drifts.
 * People, teams and companies are fictional. Every class and id starts with tagilecoach- (CSS: core.css). */
(function () {
  'use strict';

  /* ======================= the stage kit ======================= */
  var K = window.TAGILECOACH = window.TAGILECOACH || {};
  K.TONES = 'gray blue green red amber purple';
  K.sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; at('key', ...) -> line index (or array) */
  K.notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key missing: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  K.FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tagilecoach-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tagilecoach-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tagilecoach-eye" cx="27" cy="18.5" r="1.8"/><circle class="tagilecoach-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tagilecoach-mo" d="M26.5 26 Q32 29.5 37.5 26"/></svg>';
  /* one lesson's items: short keys, all toggled through show() */
  K.lesson = function (pre) {
    var P = 'tagilecoach-' + pre + '-', all = [], wires = [];
    var L = {
      id: function (k) { return P + k; },
      ids: function (keys) { return keys.split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; all.push(P + k);
        return LL.item(P + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (k, d, o) { wires.push(P + k); return LL.wire(P + k, d, o || {}); },
      fig: function (k, x, y, name, role, tone) {
        return L.I(k, x, y, K.FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 90, cls: 'tagilecoach-fig ' + (tone || 'gray') });
      },
      moral: function (text) { return L.I('moral', 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral tagilecoach-moral' }); },
      /* show exactly these keys (and draw exactly the listed wires, when given) */
      show: function (a, keys, wireKeys) {
        var on = {};
        keys.split(/\s+/).filter(Boolean).forEach(function (k) { on[P + k] = 1; });
        var off = all.filter(function (i) { return !on[i]; });
        if (off.length) a.hide(off.join(' '));
        var s = Object.keys(on);
        if (s.length) a.show(s.join(' '));
        var w = {};
        (wireKeys || '').split(/\s+/).filter(Boolean).forEach(function (k) { w[P + k] = 1; });
        wires.forEach(function (i) { if (w[i]) a.draw(i); else a.rm(i, 'drawn'); });
      },
      tone: function (a, keys, t) { var i = L.ids(keys); a.rm(i, K.TONES); if (t) a.add(i, t); },
      /* add class c to exactly the listed keys among `among` */
      mark: function (a, among, keys, c) {
        var on = {};
        keys.split(/\s+/).filter(Boolean).forEach(function (k) { on[k] = 1; });
        among.split(/\s+/).filter(Boolean).forEach(function (k) { if (on[k]) a.add(P + k, c); else a.rm(P + k, c); });
      },
      text: function (a, k, html) { a.text(P + k, html); },
      move: function (a, k, x, y) { a.move(P + k, x, y); },
      flash: function (a, k) { a.flash(P + k); },
      send: function (a, from, to, label, cls) { if (!a.instant) a.send(P + from, P + to, label, cls); }
    };
    return L;
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tagilecoach-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  K.hd = hd; K.li = li;

  var S = [];

  /* ======================= 1. Scrum on one page ======================= */
  (function () {
    var L = K.lesson('c1');
    var N = K.notes('scrum-framework', [
      ['t', '# Scrum on one page'],
      ['t1', 'A lightweight framework for complex work'],
      ['t2', 'One small team, short Sprints, inspect and adapt'],
      ['', ''],
      ['acc', '# 3 accountabilities'],
      ['po', '- Product Owner: maximises value, orders the backlog'],
      ['sm', '- Scrum Master: makes Scrum work, helps the team improve'],
      ['dev', '- Developers: build a usable Increment every Sprint'],
      ['', ''],
      ['ev', '# 5 events'],
      ['spr', '- The Sprint: fixed length, one month or less'],
      ['plan', '- Sprint Planning: why, what and how'],
      ['daily', '- Daily Scrum: 15 minutes, for the Developers'],
      ['rev', '- Sprint Review: inspect the result with stakeholders'],
      ['retro', '- Sprint Retrospective: improve how we work'],
      ['', ''],
      ['art', '# 3 artifacts and their commitments'],
      ['pb', '- Product Backlog → Product Goal'],
      ['sb', '- Sprint Backlog → Sprint Goal'],
      ['inc', '- Increment → Definition of Done'],
      ['', ''],
      ['size', '# Size'],
      ['size1', '- Usually 10 people or fewer'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Every part serves one loop: inspect, then adapt']
    ]);
    var ITEMS = ['Search by station', 'Save favourites', 'Pay with QR code', 'Price alerts', 'Dark mode', 'Share a list', 'Store map'];
    var START = [3, 0, 4, 1, 2, 5];
    /* timeboxes for a one-month Sprint (maximums, Scrum Guide 2020), in hours; the Daily Scrum is 15 minutes */
    var TB = [['Sprint Planning', 8], ['Sprint Review', 4], ['Sprint Retrospective', 3]];
    var TB_SUM = K.sum(TB.map(function (r) { return r[1]; }));
    if (ITEMS.length !== 7 || START.length !== 6 || TB_SUM !== 15) throw new Error('scrum-framework: data');
    var PBX = 32, PBY = 186, SBX = 272, SBY = 170, INX = 602, INY = 186, GAP = 34;
    var place = function (a, pb, sb, inc) {
      pb.forEach(function (k, j) { L.move(a, 'i' + k, PBX, PBY + j * GAP); });
      sb.forEach(function (k, j) { L.move(a, 'i' + k, SBX, SBY + j * GAP); });
      inc.forEach(function (k, j) { L.move(a, 'i' + k, INX, INY + j * GAP); });
      return pb.concat(sb, inc).map(function (k) { return 'i' + k; }).join(' ');
    };
    S.push({
      level: 'core', id: 'scrum-framework', title: 'Scrum on One Page', pillar: 'Scrum', file: 'scrum.md',
      tag: 'Three accountabilities, five events and three artifacts, all serving one loop: <b>inspect and adapt</b>.',
      code: N.code,
      html:
        L.I('pb', 20, 100, hd('Product Backlog') + li('Product Goal: <b>easier shopping</b>'), { w: 190, h: 292, cls: 'card purple tagilecoach-box tagilecoach-c1-pb' }) +
        L.I('spr', 250, 100, '<span class="tagilecoach-rl">Sprint · 2 weeks</span>', { w: 310, h: 292, cls: 'tagilecoach-region blue' }) +
        L.I('goal', 262, 124, 'Sprint Goal: <b>pay faster</b>', { w: 170, cls: 'tagilecoach-tag blue' }) +
        L.I('daily', 448, 150, 'Daily Scrum<small>15 min · day 6 of 10</small>', { w: 104, h: 104, cls: 'tagilecoach-loop blue' }) +
        L.I('retro', 262, 322, '↻ Retro: <b>smaller stories</b>', { w: 286, cls: 'tagilecoach-tag green' }) +
        L.I('inc', 590, 100, hd('Increment') + li('✓ meets the <b>Definition of Done</b>'), { w: 190, h: 292, cls: 'card green tagilecoach-box tagilecoach-c1-inc' }) +
        ITEMS.map(function (t, k) { return L.I('i' + k, PBX, PBY + k * GAP, t, { w: 166, h: 30, cls: 'tagilecoach-row ' + (k === 6 ? 'amber' : 'purple') }); }).join('') +
        L.fig('po', 70, 10, 'Mika', 'Product Owner', 'purple') +
        L.fig('devs', 300, 10, 'Ren, Sae, Tomo', 'Developers', 'blue') +
        L.fig('sm', 430, 10, 'Kai', 'Scrum Master', 'green') +
        L.fig('stk', 640, 10, 'Store staff', 'stakeholders', 'amber') +
        L.I('tb', 250, 104, hd('Timeboxes · one-month Sprint (max)') +
          '<div class="tagilecoach-tb">' + TB.map(function (r) { return '<span>' + r[0] + '</span><b>' + r[1] + ' h</b>'; }).join('') +
          '<span>Daily Scrum</span><b>15 min</b><span>Shorter Sprint</span><b>usually shorter</b></div>', { w: 310, cls: 'card blue tagilecoach-box' }) +
        L.moral('Roles, events and artifacts all serve one loop: inspect, then adapt'),
      steps: [
        { line: N.at('t', 't1', 'pb'), say: 'Scrum is a lightweight framework for complex work. It starts with a <b>Product Backlog</b>: everything that could improve the product, toward one <b>Product Goal</b>.', run: function (a) {
          var it = place(a, START, [], []);
          L.show(a, 'pb ' + it);
        }, wait: 3600 },
        { line: N.at('po'), say: 'The <b>Product Owner</b> orders the backlog by value. The most valuable items rise to the top.', run: function (a) {
          var it = place(a, [0, 1, 2, 3, 4, 5], [], []);
          L.show(a, 'pb po ' + it);
        }, wait: 3400 },
        { line: N.at('plan', 'sb', 'dev'), say: 'In <b>Sprint Planning</b> the team agrees a <b>Sprint Goal</b> and pulls the top items that serve it. That is the <b>Sprint Backlog</b>.', run: function (a) {
          var it = place(a, [3, 4, 5], [0, 1, 2], []);
          L.show(a, 'pb po devs spr goal ' + it);
        }, wait: 3800 },
        { line: N.at('daily'), say: 'Every day the Developers meet for a 15-minute <b>Daily Scrum</b>: how are we doing toward the Sprint Goal, and what do we change today?', run: function (a) {
          var it = place(a, [3, 4, 5], [0, 1, 2], []);
          L.show(a, 'pb devs spr goal daily ' + it);
        }, wait: 3600 },
        { line: N.at('inc'), say: 'Work that meets the <b>Definition of Done</b> joins the <b>Increment</b>. “Almost done” does not count: “Pay with QR code” is still open.', run: function (a) {
          var it = place(a, [3, 4, 5], [2], [0, 1]);
          L.show(a, 'pb devs spr goal daily inc ' + it);
        }, wait: 3800 },
        { line: N.at('rev'), say: 'In the <b>Sprint Review</b> stakeholders try the Increment. Their feedback adds “Store map” to the backlog, and the unfinished item goes back there too.', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb spr inc stk ' + it);
          L.send(a, 'stk', 'pb', 'feedback');
        }, wait: 4000 },
        { line: N.at('retro', 'sm'), say: 'The <b>Sprint Retrospective</b> looks at how the team worked and picks an improvement. The <b>Scrum Master</b> makes sure every event happens and is useful.', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb spr inc sm retro ' + it);
        }, wait: 3800 },
        { line: N.at('spr', 'size1'), say: 'Every event is <b>time-boxed</b>. These are the maximums for a one-month Sprint; shorter Sprints usually need less. A team is usually 10 people or fewer.', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb inc tb ' + it);
        }, wait: 4200 },
        { line: N.at('take', 'take1'), say: 'Each part has one job in the loop: make the work <b>visible</b>, <b>inspect</b> it often, then <b>adapt</b>.', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb inc spr po devs sm stk moral ' + it);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. The Scrum Master's stances ======================= */
  (function () {
    var L = K.lesson('c2');
    var N = K.notes('scrum-master-stances', [
      ['t', '# A Scrum Master serves three groups'],
      ['g1', '- Developers: self-management, focus, flow'],
      ['g2', '- Product Owner: backlog, goals, stakeholders'],
      ['g3', '- The organisation: adoption, fewer barriers'],
      ['', ''],
      ['st', '# Six stances (pick one per moment)'],
      ['s0', '- Teacher: explains Scrum and why it works'],
      ['s1', '- Mentor: shares experience from the craft'],
      ['s2', '- Facilitator: designs and runs good meetings'],
      ['s3', '- Coach: asks, so people find their own answers'],
      ['s4', '- Impediment remover: clears what the team cannot'],
      ['s5', '- Change agent: changes the system around the team'],
      ['', ''],
      ['ch', '# Choose by the situation'],
      ['c1', '- New to Scrum → teach first'],
      ['c2', '- The team can solve it → coach, do not fix'],
      ['c3', '- Blocked from outside → remove or escalate'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Serve the team; do not command it']
    ]);
    /* [name, short description, tone, position on the tell (0) .. ask (100) scale] */
    var ST = [
      ['Teacher', 'explains Scrum and why', 'amber', 10],
      ['Mentor', 'shares own experience', 'amber', 25],
      ['Facilitator', 'designs good meetings', 'blue', 55],
      ['Coach', 'asks; they find answers', 'purple', 90],
      ['Impediment remover', 'clears outside blocks', 'red', 30],
      ['Change agent', 'changes the system', 'green', 50]
    ];
    /* situations: [text, stance index] */
    var SIT = [
      ['A new team asks: “Why can’t the manager just assign our tasks?”', 0],
      ['Two developers argue about how to split a big story.', 2],
      ['The tech lead asks: “How do I get the juniors to speak up?”', 3],
      ['The shared test server, owned by another department, has been down for 3 days.', 4],
      ['Managers keep moving people between teams every month.', 5]
    ];
    if (ST.length !== 6 || SIT.length !== 5) throw new Error('scrum-master-stances: data');
    var SX = 240, SW = 320;
    var knob = function (a, pos) { L.move(a, 'knob', SX + Math.round(SW * pos / 100) - 11, 272); };
    var chipXY = function (k) { return { x: k < 3 ? 20 : 610, y: 92 + (k % 3) * 82 }; };
    var STK = ST.map(function (s, k) { return 's' + k; }).join(' ');
    var BASE = 'sm g1 g2 g3 ' + STK;
    var sit = function (a, n) {
      var s = SIT[n], k = s[1];
      L.text(a, 'sit', '<b>Situation ' + (n + 1) + '</b> · ' + s[0]);
      L.mark(a, STK, 's' + k, 'tagilecoach-on');
      L.mark(a, STK, STK.split(' ').filter(function (x) { return x !== 's' + k; }).join(' '), 'tagilecoach-dim');
      knob(a, ST[k][3]);
      L.show(a, BASE + ' sit scale knob tell ask', 'w1 w2 w3');
    };
    S.push({
      level: 'core', id: 'scrum-master-stances', title: 'The Scrum Master’s Stances', pillar: 'Role', file: 'stances.md',
      tag: 'One role, many <b>stances</b>: teach, facilitate, coach or remove a block, depending on the moment.',
      code: N.code,
      html:
        svg3(L) +
        L.fig('sm', 355, 150, 'Kai', 'Scrum Master', 'green') +
        L.I('g1', 160, 14, 'Developers', { w: 150, cls: 'tagilecoach-tag blue' }) +
        L.I('g2', 325, 14, 'Product Owner', { w: 150, cls: 'tagilecoach-tag purple' }) +
        L.I('g3', 490, 14, 'Organisation', { w: 150, cls: 'tagilecoach-tag amber' }) +
        ST.map(function (s, k) {
          var p = chipXY(k);
          return L.I('s' + k, p.x, p.y, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 170, h: 62, cls: 'tagilecoach-row tagilecoach-st ' + s[2] });
        }).join('') +
        L.I('scale', SX, 278, '', { w: SW, cls: 'tagilecoach-scale' }) +
        L.I('knob', SX - 11, 272, '', { cls: 'tagilecoach-knob' }) +
        L.I('tell', SX - 4, 296, 'Tell', { w: 120, cls: 'tagilecoach-cap' }) +
        L.I('ask', SX + SW - 116, 296, '<span style="display:block;text-align:right">Ask</span>', { w: 120, cls: 'tagilecoach-cap' }) +
        L.I('sit', 120, 330, '', { w: 560, cls: 'card gray tagilecoach-box' }) +
        L.moral('Pick the stance the moment needs: serve, do not command'),
      steps: [
        { line: N.at('t', 'g1', 'g2', 'g3'), say: 'A <b>Scrum Master</b> serves three groups: the Developers, the Product Owner and the wider organisation.', run: function (a) {
          L.show(a, 'sm g1 g2 g3', 'w1 w2 w3');
        }, wait: 3400 },
        { line: N.at('st', 's0', 's1', 's2', 's3', 's4', 's5'), say: 'A useful way to describe the role is with <b>stances</b>. You switch between them many times a day.', run: function (a) {
          L.mark(a, STK, '', 'tagilecoach-on'); L.mark(a, STK, '', 'tagilecoach-dim');
          L.show(a, BASE, 'w1 w2 w3');
        }, wait: 3600 },
        { line: N.at('s0', 's3'), say: 'Some stances <b>tell</b> (teacher, mentor), some <b>ask</b> (coach). A good Scrum Master moves along this scale on purpose.', run: function (a) {
          L.mark(a, STK, 's0 s3', 'tagilecoach-on'); L.mark(a, STK, '', 'tagilecoach-dim');
          knob(a, 50);
          L.show(a, BASE + ' scale knob tell ask', 'w1 w2 w3');
        }, wait: 3600 },
        { line: N.at('c1', 's0'), say: 'A team new to Scrum needs facts first. <b>Teach</b>: self-managing teams choose how to do the work, and here is why that helps.', run: function (a) { sit(a, 0); }, wait: 3800 },
        { line: N.at('s2'), say: 'A heated design debate needs structure, not a verdict. <b>Facilitate</b>: time-box it, list the options, let the Developers decide.', run: function (a) { sit(a, 1); }, wait: 3800 },
        { line: N.at('c2', 's3'), say: 'The tech lead can solve this himself. <b>Coach</b> with questions: “What happens today when a junior has an idea?”', run: function (a) { sit(a, 2); }, wait: 3800 },
        { line: N.at('c3', 's4'), say: 'The team cannot fix another department’s server. This is an <b>impediment</b>: go and remove it, or escalate it with facts.', run: function (a) { sit(a, 3); }, wait: 3800 },
        { line: N.at('s5', 'g3'), say: 'Moving people every month breaks team learning. That is the system, not the team: work as a <b>change agent</b> with the managers.', run: function (a) { sit(a, 4); }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'No stance is best. Read the moment, choose on purpose, and keep the team growing more <b>self-managing</b>.', run: function (a) {
          L.mark(a, STK, STK, 'tagilecoach-on'); L.mark(a, STK, '', 'tagilecoach-dim');
          L.show(a, BASE + ' moral', 'w1 w2 w3');
        }, wait: 3600 }
      ]
    });
  })();

  /* wires from the Scrum Master to the three groups (lesson 2) */
  function svg3(L) {
    return LL.svg(L.W('w1', 'M 392 150 L 250 44', { marker: 'none' }) + L.W('w2', 'M 400 150 L 400 44', { marker: 'none' }) + L.W('w3', 'M 408 150 L 552 44', { marker: 'none' }));
  }

  /* ======================= 3. Empiricism ======================= */
  (function () {
    var L = K.lesson('c3');
    var N = K.notes('empiricism', [
      ['t', '# Empiricism'],
      ['t1', 'Knowledge comes from experience'],
      ['t2', 'Decide on what you observe, not on guesses'],
      ['', ''],
      ['p', '# Three pillars'],
      ['p1', '- Transparency: the work and progress are visible'],
      ['p2', '- Inspection: look often at the goal and the work'],
      ['p3', '- Adaptation: adjust as soon as something drifts'],
      ['', ''],
      ['loop', '# The feedback loop sets the cost'],
      ['l1', '- A wrong guess lives until the next inspection'],
      ['l2', '- Shorter loop → cheaper mistakes'],
      ['', ''],
      ['v', '# Five Scrum values'],
      ['v1', '- Commitment, focus, openness, respect, courage'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Short loops make mistakes cheap']
    ]);
    var TEAM = 5, DAYS = 20;
    /* [label, working days until the wrong guess is noticed] */
    var ROWS = [['Check once a month', 20], ['Sprint Review every 2 weeks', 10], ['User check every 2 days', 2]];
    var WASTE = ROWS.map(function (r) { return r[1] * TEAM; });
    if (WASTE.join() !== '100,50,10' || DAYS !== 20) throw new Error('empiricism: data');
    var X0 = 40, PX = 19, Y0 = 120, RH = 66;
    var VALUES = ['Commitment', 'Focus', 'Openness', 'Respect', 'Courage'];
    S.push({
      level: 'core', id: 'empiricism', title: 'Empiricism: Inspect and Adapt Early', pillar: 'Empiricism', file: 'empiricism.md',
      tag: 'A wrong guess lives until the next <b>inspection</b>. Short feedback loops make mistakes cheap.',
      code: N.code,
      html:
        L.I('axis', X0, Y0 - 24, '', { w: DAYS * PX, cls: 'tagilecoach-axis' }) +
        L.I('ax', X0, 56, '<span>day 1</span><span style="float:right">day ' + DAYS + ' (working days)</span>', { w: DAYS * PX, cls: 'tagilecoach-cap' }) +
        L.I('bad', X0 - 6, Y0 - 34, '✗', { w: 20, cls: 'tagilecoach-tag red' }) +
        ROWS.map(function (r, k) {
          var y = Y0 + k * RH;
          return L.I('l' + k, X0, y, r[0], { w: 200, cls: 'tagilecoach-cap' }) +
            L.I('b' + k, X0, y + 20, r[1] + ' d', { w: r[1] * PX, cls: 'tagilecoach-bar red' }) +
            L.I('v' + k, X0 + DAYS * PX - 180, y, '<span style="display:block;text-align:right"><b>' + WASTE[k] + '</b> person-days lost</span>', { w: 180, cls: 'tagilecoach-cap red' });
        }).join('') +
        L.I('def', 470, 60, hd('Empiricism') + li('Knowledge comes from <b>experience</b>.') + li('Decide on what you <b>observe</b>, not on guesses.'), { w: 310, cls: 'card blue tagilecoach-box' }) +
        L.I('case', 470, 60, hd('Team Orca · Lumo Retail') + li('Day 1: they build <b>1-hour delivery slots</b>.') + li('Users really want <b>same-day delivery</b>: a wrong guess.') +
          li('5 people keep building on it until someone checks.'), { w: 310, cls: 'card red tagilecoach-box' }) +
        L.I('p1', 470, 60, '<b>Transparency</b><br><small>board, goal and Definition of Done visible to all</small>', { w: 310, cls: 'tagilecoach-row blue' }) +
        L.I('p2', 470, 128, '<b>Inspection</b><br><small>Daily Scrum, Review, Retro: frequent, planned</small>', { w: 310, cls: 'tagilecoach-row purple' }) +
        L.I('p3', 470, 196, '<b>Adaptation</b><br><small>change the plan or the product as soon as it drifts</small>', { w: 310, cls: 'tagilecoach-row green' }) +
        L.I('vals', 40, 330, VALUES.map(function (v) { return '<span class="chip amber">' + v + '</span>'; }).join(' '), { w: 720, cls: 'row' }) +
        L.moral('Short loops make mistakes cheap'),
      steps: [
        { line: N.at('t', 't1', 't2'), say: 'Scrum is built on <b>empiricism</b>: we learn by doing and looking, then decide on what we actually saw.', run: function (a) {
          L.show(a, 'def axis ax');
        }, wait: 3400 },
        { line: N.at('l1'), say: 'Team Orca starts on day 1 with a <b>wrong guess</b> about what users want. Nobody knows yet.', run: function (a) {
          L.show(a, 'case axis ax bad');
        }, wait: 3600 },
        { line: N.at('l1'), say: 'If they check only once a month, the guess lives <b>20 working days</b>: 5 people × 20 days = <b>100 person-days</b> built on it.', run: function (a) {
          L.show(a, 'case axis ax bad l0 b0 v0');
        }, wait: 3800 },
        { line: N.at('l2'), say: 'A <b>Sprint Review</b> every two weeks cuts it to 10 days: <b>50 person-days</b>.', run: function (a) {
          L.show(a, 'case axis ax bad l0 b0 v0 l1 b1 v1');
        }, wait: 3400 },
        { line: N.at('l2'), say: 'Showing a rough draft to two users every 2 days finds it on day 2: only <b>10 person-days</b>. Same team, cheaper mistake.', run: function (a) {
          L.show(a, 'case axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2');
        }, wait: 3800 },
        { line: N.at('p', 'p1'), say: '<b>Transparency</b> comes first: you can only inspect what you can see. A visible board and a clear Definition of Done make that possible.', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1');
        }, wait: 3800 },
        { line: N.at('p2', 'p3'), say: '<b>Inspection</b> is planned into every event. <b>Adaptation</b> means you really change the plan when it drifts, not just note it.', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1 p2 p3');
        }, wait: 3800 },
        { line: N.at('v', 'v1'), say: 'The five <b>Scrum values</b> make it safe to show bad news early. Without openness and courage, problems stay hidden.', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1 p2 p3 vals');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'As a Scrum Master, keep asking one question: <b>how soon would we notice</b> if this were wrong?', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1 p2 p3 moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scrum-framework': {
      facts: [
        ['Scrum Guide', 'The official definition of Scrum by Ken Schwaber and Jeff Sutherland; the current edition is from 2020'],
        ['Accountabilities', 'Product Owner, Scrum Master and Developers: one Scrum Team, no sub-teams or hierarchy'],
        ['Commitments', 'Product Goal, Sprint Goal and Definition of Done: each artifact has one'],
        ['Sprint', 'A fixed-length container for all other events, one month or less']
      ],
      pitfalls: ['Treating Scrum as a list of meetings and skipping the inspect-and-adapt part.', 'Counting “almost done” work as progress, so the Increment is not really usable.', 'A Product Owner who is a committee, so nobody can order the backlog.'],
      uses: ['Product teams that ship software every few weeks.', 'Any complex work where the right answer is learned along the way, such as a new service or campaign.'],
      interview: [{ q: 'What happens to unfinished work at the end of a Sprint?', a: 'It is not part of the Increment. It goes back to the Product Backlog, where the Product Owner orders it again.' }]
    },
    'scrum-master-stances': {
      facts: [
        ['Serves', 'The Developers, the Product Owner and the organisation (Scrum Guide 2020)'],
        ['True leader who serves', 'The Scrum Guide’s phrase for the Scrum Master: leads by helping, not by command'],
        ['Stance', 'A way of acting in the moment: teacher, mentor, facilitator, coach, impediment remover, change agent'],
        ['Self-management', 'The team decides who does what, when and how']
      ],
      pitfalls: ['Becoming the team’s secretary or task manager.', 'Coaching with questions when the team simply lacks knowledge: teach first.', 'Solving every problem for the team, so it never learns to solve them itself.'],
      uses: ['Choosing how to respond in a meeting that goes off track.', 'Explaining the role to a manager who expects a “project manager”.'],
      interview: [{ q: 'When would you teach instead of coach?', a: 'When the person lacks knowledge, for example a team new to Scrum. Coaching assumes the answer is in them; teaching gives facts they do not have yet.' }]
    },
    'empiricism': {
      facts: [
        ['Empiricism', 'Knowledge comes from experience and decisions are based on what is observed'],
        ['Three pillars', 'Transparency, inspection, adaptation'],
        ['Scrum values', 'Commitment, focus, openness, respect, courage'],
        ['Lean thinking', 'The Scrum Guide 2020 also names lean thinking: cut waste, focus on essentials']
      ],
      pitfalls: ['Inspecting without adapting: noting a problem in every Retro and never changing.', 'Hidden work (side requests, private task lists) that no event can inspect.', 'Punishing bad news, so people stop being transparent.'],
      uses: ['Deciding the Sprint length: shorter when risk is high.', 'Showing early drafts to users instead of waiting for a finished feature.'],
      interview: [{ q: 'Why is transparency listed first?', a: 'Inspection needs something visible to look at, and adaptation needs a good inspection. Without transparency the other two work on wrong information.' }]
    }
  });
})();
