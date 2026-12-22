/* Software Development Methodologies track — Intermediate lessons (level 'mid'):
 * the Agile Manifesto, Scrum, Kanban, user stories / estimation / velocity.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (sm2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="sm2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="sm2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="sm2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="sm2-eye" cx="27" cy="18.5" r="1.8"/><circle class="sm2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="sm2-mo sm2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="sm2-mo sm2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="sm2-mo sm2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'sm2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'sm2-hap sm2-sad'); if (m) a.add(id, 'sm2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'sm2-bub sm2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. The Agile Manifesto ======================= */
  var amCode = [
    '# The Agile Manifesto (2001)',
    '- Written by 17 practitioners in Snowbird, Utah',
    '- A reaction to heavy, document-first projects',
    '',
    '# Four values: “we have come to value…”',
    'Individuals & interactions over processes & tools',
    'Working software over comprehensive documentation',
    'Customer collaboration over contract negotiation',
    'Responding to change over following a plan',
    '“…while there is value in the items on the right,',
    '  we value the items on the left more.”',
    '',
    '# Twelve principles, in four groups',
    '- Customer & delivery: early, frequent, working software',
    '- People: business + developers daily, trust, face to face',
    '- Quality & pace: sustainable pace, good design, simplicity',
    '- Improve: reflect regularly, then adjust',
    '',
    '# Why it helps: fast feedback',
    '- Big bang: users see value only at the end',
    '- Small releases every 2 weeks: value and learning early',
    '',
    '# Common misreadings',
    '✗ “Agile means no documentation”',
    '✗ “Agile means no plan”',
    '✗ “Agile means faster, with no trade-offs”',
    '✓ Just enough docs; a plan you expect to change',
    '',
    '# Where it fits well',
    '- Requirements that are unclear or will change',
    '- A customer who can give feedback often',
    '- (stable, well-known scope can suit plan-driven too)'
  ];
  var amAt = finder(amCode, 'agile-manifesto');
  var VAL = [
    ['Individuals &amp; interactions', 'Processes &amp; tools'],
    ['Working software', 'Comprehensive documentation'],
    ['Customer collaboration', 'Contract negotiation'],
    ['Responding to change', 'Following a plan']
  ];
  /* the 12 principles, by number, in four groups */
  var PG = [
    ['Customer &amp; delivery', [1, 2, 3, 7], 'blue', 'early, frequent, working software; welcome change'],
    ['People', [4, 5, 6, 11], 'purple', 'together daily, trust, face to face, self-organising'],
    ['Quality &amp; pace', [8, 9, 10], 'green', 'sustainable pace, good design, simplicity'],
    ['Improve', [12], 'amber', 'reflect and adjust at regular intervals']
  ];
  var PALL = [];
  PG.forEach(function (g) { PALL = PALL.concat(g[1]); });
  PALL.sort(function (x, y) { return x - y; });
  if (VAL.length !== 4 || PALL.length !== 12 || PALL.join() !== range(12).map(function (k) { return k + 1; }).join()) throw new Error('agile-manifesto: data');
  /* value-in-users'-hands chart: one year, release every 2 weeks vs one big release */
  var AM_WEEKS = 52, AM_EVERY = 2, AM_REL = AM_WEEKS / AM_EVERY;
  if (AM_REL !== 26) throw new Error('agile-manifesto: releases');
  var AX0 = 50, AX1 = 420, AY0 = 236, AY1 = 30;
  var axX = function (w) { return +(AX0 + (w / AM_WEEKS) * (AX1 - AX0)).toFixed(1); };
  var axY = function (v) { return +(AY0 - (v / 100) * (AY0 - AY1)).toFixed(1); };
  var stairs = 'M ' + AX0 + ' ' + AY0;
  for (var r = 1; r <= AM_REL; r++) stairs += ' H ' + axX(r * AM_EVERY) + ' V ' + axY(100 * r / AM_REL);
  var amChart = '<svg class="sm2-plot" viewBox="0 0 440 280" width="440" height="280" aria-hidden="true">' +
    '<path class="sm2-axis" d="M ' + AX0 + ' ' + (AY1 - 8) + ' V ' + AY0 + ' H ' + (AX1 + 8) + '"/>' +
    '<text class="sm2-tx" x="' + (AX0 - 8) + '" y="' + (AY1 + 4) + '" text-anchor="end">100%</text>' +
    '<text class="sm2-tx" x="' + (AX0 - 8) + '" y="' + (AY0 + 4) + '" text-anchor="end">0</text>' +
    '<text class="sm2-tx" x="' + AX0 + '" y="' + (AY0 + 18) + '" text-anchor="middle">week 0</text>' +
    '<text class="sm2-tx" x="' + axX(26) + '" y="' + (AY0 + 18) + '" text-anchor="middle">26</text>' +
    '<text class="sm2-tx" x="' + AX1 + '" y="' + (AY0 + 18) + '" text-anchor="middle">52</text>' +
    wire('sm2-am-big', 'M ' + AX0 + ' ' + AY0 + ' H ' + AX1 + ' V ' + AY1, { cls: 'sm2-ln red', marker: 'none' }) +
    wire('sm2-am-inc', stairs, { cls: 'sm2-ln green', marker: 'none' }) + '</svg>';
  S.push({
    level: 'mid', id: 'agile-manifesto', title: 'The Agile Manifesto & Principles', pillar: 'Agile', file: 'agile-manifesto.md',
    tag: 'Four values and twelve principles: why short feedback loops beat one <b>big bang</b> when requirements move.',
    code: amCode.join('\n'),
    html:
      I('sm2-am-head', 20, 46, '<b>Manifesto for Agile Software Development</b><small>2001 · 17 practitioners · Snowbird, Utah</small>',
        { w: 440, cls: 'sm2-doc blue hidden' }) +
      VAL.map(function (v, k) {
        var y = 116 + k * 54;
        return I('sm2-am-l' + k, 20, y, v[0], { w: 192, cls: 'sm2-val green hidden' }) +
          I('sm2-am-o' + k, 212, y + 10, 'over', { w: 44, cls: 'sm2-over hidden' }) +
          I('sm2-am-r' + k, 256, y, '<span>' + v[1] + '</span><i>✓</i>', { w: 204, cls: 'sm2-val sm2-right gray hidden' });
      }).join('') +
      I('sm2-am-cap', 20, 336, '<span class="chip green">left: valued more</span> <span class="chip gray">right: still valued</span>', { w: 440, cls: 'hidden' }) +
      I('sm2-am-pr', 490, 46, '<div class="hd">12 principles · 4 groups</div>' + PG.map(function (g, k) {
        return '<div class="sm2-pg ' + g[2] + ' hidden" id="sm2-am-g' + k + '"><div class="sm2-pgh"><b>' + g[0] + '</b><span>' +
          g[1].map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span></div><small>' + g[3] + '</small></div>';
      }).join('') + '<div class="sm2-tot hidden" id="sm2-am-tot">= ' + PALL.length + ' principles</div>', { w: 290, cls: 'card gray hidden' }) +
      I('sm2-am-ct', 20, 46, '<b>Value in users’ hands</b><small>ShopCo app · one year</small>', { w: 440, cls: 'sm2-doc gray hidden' }) +
      I('sm2-am-chart', 20, 96, amChart, { w: 440, h: 280, cls: 'hidden' }) +
      I('sm2-am-lg', 70, 108, '<span class="chip green">every ' + AM_EVERY + ' weeks · ' + AM_REL + ' releases</span><br>' +
        '<span class="chip red">big bang · 1 release</span>', { w: 260, cls: 'sm2-lg hidden' }) +
      I('sm2-am-mis', 490, 46, '<div class="hd">common misreadings</div>' +
        '<div class="sm2-xrow red">✗ no documentation</div><div class="sm2-xrow red">✗ no plan</div>' +
        '<div class="sm2-xrow red">✗ faster, no trade-offs</div>' +
        '<div class="sm2-xrow green">✓ just enough docs, a flexible plan</div>', { w: 290, cls: 'card gray hidden' }) +
      I('sm2-am-fit', 490, 250, '<div class="hd">fits well when…</div>' +
        '<span class="chip blue">scope unclear or moving</span> <span class="chip blue">customer gives feedback often</span>' +
        '<div class="sm2-note">stable, well-known scope can suit plan-driven too</div>', { w: 290, cls: 'card blue hidden' }) +
      moral('sm2-am-moral', 'Agile is a set of values: short loops, real software, people talking'),
    steps: [
      { line: amAt('# The Agile Manifesto', '- Written by 17', '- A reaction'), say: 'In 2001, <b>17 practitioners</b> met in Snowbird, Utah and wrote the <b>Agile Manifesto</b>: a reaction to heavy, document-first projects.', run: function (a) {
        a.show('sm2-am-head'); a.flash('sm2-am-head');
      }, wait: 3200 },
      { line: amAt('# Four values', 'Individuals & interactions'), say: 'Value 1: <b>individuals and interactions</b> over processes and tools. A good conversation often solves what a tool cannot.', run: function (a) {
        a.show('sm2-am-l0 sm2-am-o0 sm2-am-r0'); a.flash('sm2-am-l0');
      }, wait: 3200 },
      { line: amAt('Working software over'), say: 'Value 2: <b>working software</b> over comprehensive documentation. Running software is the clearest proof of progress.', run: function (a) {
        a.show('sm2-am-l1 sm2-am-o1 sm2-am-r1'); a.flash('sm2-am-l1');
      }, wait: 3200 },
      { line: amAt('Customer collaboration over', 'Responding to change over'), say: 'Values 3 and 4: <b>collaborate</b> with the customer rather than argue the contract, and <b>respond to change</b> rather than defend the plan.', run: function (a) {
        a.show('sm2-am-l2 sm2-am-o2 sm2-am-r2'); a.flash('sm2-am-l2');
        a.later(600, function () { a.show('sm2-am-l3 sm2-am-o3 sm2-am-r3'); a.flash('sm2-am-l3'); });
      }, wait: 3600 },
      { line: amAt('“…while there is value', 'we value the items on the left'), say: 'Read the small print: the right side is <b>still valued</b>. Agile keeps tools, docs, contracts and plans; it just values the left more.', run: function (a) {
        a.add(ids('sm2-am-r', range(4)), 'sm2-kept'); a.show('sm2-am-cap'); a.flash(ids('sm2-am-r', range(4)));
      }, wait: 3400 },
      { line: amAt('# Twelve principles', '- Customer & delivery', '- People:', '- Quality & pace', '- Improve:'), say: 'Behind the values sit <b>12 principles</b>. They fall into four groups: delivery, people, quality and pace, and continuous improvement.', run: function (a) {
        a.show('sm2-am-pr');
        PG.forEach(function (g, k) { a.later(k * 350, function () { a.show('sm2-am-g' + k); a.flash('sm2-am-g' + k); }); });
        a.later(PG.length * 350, function () { a.show('sm2-am-tot'); });
      }, wait: 3800 },
      { line: amAt('# Why it helps', '- Big bang', '- Small releases'), say: 'Why it helps: with one <b>big bang</b>, users see nothing for a year. Releasing every <b>' + AM_EVERY + ' weeks</b> gives ' + AM_REL + ' chances to learn.', run: function (a) {
        a.hide('sm2-am-head sm2-am-cap ' + ids('sm2-am-l', range(4)) + ' ' + ids('sm2-am-o', range(4)) + ' ' + ids('sm2-am-r', range(4)));
        a.show('sm2-am-ct sm2-am-chart sm2-am-lg');
        a.draw('sm2-am-big'); a.later(700, function () { a.draw('sm2-am-inc'); });
      }, wait: 4000 },
      { line: amAt('✗ “Agile means no documentation', '✗ “Agile means no plan', '✗ “Agile means faster', '✓ Just enough'), say: 'Common misreadings: agile does <b>not</b> mean no documents, no plan, or speed for free. It means just enough, and a plan you expect to change.', run: function (a) {
        a.hide('sm2-am-pr'); a.show('sm2-am-mis'); a.flash('sm2-am-mis');
      }, wait: 3600 },
      { line: amAt('# Where it fits', '- Requirements that', '- A customer who', '- (stable'), say: 'Agile fits best when scope is <b>unclear or moving</b> and the customer can join often. Stable, well-known scope can suit plan-driven methods too.', run: function (a) {
        a.show('sm2-am-fit'); a.later(500, function () { a.show('sm2-am-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Scrum: one sprint end to end ======================= */
  var scCode = [
    '# Scrum (Scrum Guide 2020)',
    '- A light framework for complex work',
    '- Empiricism: transparency, inspection, adaptation',
    '',
    '# Three accountabilities',
    '- Product Owner: maximises value, orders the backlog',
    '- Scrum Master: helps the team and org use Scrum well',
    '- Developers: build a usable Increment each Sprint',
    '',
    '# Three artefacts + commitments',
    '- Product Backlog → Product Goal',
    '- Sprint Backlog → Sprint Goal',
    '- Increment → Definition of Done',
    '',
    '# Five events (max for a 1-month Sprint)',
    '- The Sprint: fixed length, one month or less',
    '- Sprint Planning: up to 8 h',
    '- Daily Scrum: 15 min, same time and place',
    '- Sprint Review: up to 4 h',
    '- Sprint Retrospective: up to 3 h',
    '(shorter Sprints: events are usually shorter)',
    '',
    '# During the Sprint',
    '- New urgent work? The PO decides; the goal is protected',
    '- Not Done = not in the Increment; back to the backlog',
    '',
    '# Common traps',
    '- Daily Scrum as a status report to a manager',
    '- Skipping the Retrospective when busy',
    '- A PO who is never available'
  ];
  var scAt = finder(scCode, 'scrum');
  /* tickets: name, story points. 0-5 start in the Product Backlog; 6 arrives mid-sprint; 7 comes from the review */
  var TK = [['Guest checkout', 5], ['Address autofill', 3], ['Saved cards', 8], ['Order email', 2],
    ['Gift wrap', 5], ['Wish list', 3], ['Sale banner', 3], ['Pay later', 5]];
  var SC_DAYS = 10, SC_CAP = 18, SC_PICK = [0, 1, 2, 3], SC_DONE = [0, 1, 2];
  var pts = function (list) { return list.reduce(function (s, k) { return s + TK[k][1]; }, 0); };
  if (pts(SC_PICK) !== SC_CAP || pts(SC_DONE) !== 16 || pts([0, 1]) !== 8) throw new Error('scrum: data');
  var PBX = 28, PBY = 104, SBX = 498, SBY = 104, ROW = 30;
  var pbSlot = function (a, k, s) { a.move('sm2-sc-t' + k, PBX, PBY + s * ROW); a.css('sm2-sc-t' + k, 'width', '134px'); };
  var sbSlot = function (a, k, s) { a.move('sm2-sc-t' + k, SBX, SBY + s * ROW); a.css('sm2-sc-t' + k, 'width', '158px'); };
  var evOn = function (a, k) { a.rm(ids('sm2-sc-e', range(4)), 'glow'); if (k >= 0) { a.add('sm2-sc-e' + k, 'glow'); a.flash('sm2-sc-e' + k); } };
  var scDay = function (a, d) { a.text('sm2-sc-day', 'Day ' + d + '/' + SC_DAYS); };
  var scStat = function (a, big, small, t) { a.text('sm2-sc-sb-n', big); a.text('sm2-sc-sb-s', small); tone(a, 'sm2-sc-stat', t); };
  /* the sprint loop: a nearly full circle with an arrow */
  var CX = 330, CY = 165, CR = 90;
  S.push({
    level: 'mid', id: 'scrum', title: 'Scrum: Roles, Events & Artefacts', pillar: 'Agile', file: 'scrum.md',
    tag: 'One two-week <b>Sprint</b> end to end: the three accountabilities, five events and three artefacts of the Scrum Guide.',
    code: scCode.join('\n'),
    html: svg(
      wire('sm2-sc-loop', 'M ' + (CX + 8) + ' ' + (CY - CR) + ' A ' + CR + ' ' + CR + ' 0 1 1 ' + (CX - 8) + ' ' + (CY - CR), { cls: 'sm2-loop' })) +
      I('sm2-sc-mid', CX - 48, CY - 34, '<b>Sprint 7</b><small>2 weeks</small><span id="sm2-sc-day">Day 0/' + SC_DAYS + '</span>',
        { w: 96, cls: 'sm2-mid hidden' }) +
      I('sm2-sc-e0', CX - CR - 42, CY - 13, 'Planning', { w: 84, cls: 'sm2-ev blue hidden' }) +
      I('sm2-sc-e1', CX - 52, CY - CR - 13, 'Daily Scrum', { w: 104, cls: 'sm2-ev purple hidden' }) +
      I('sm2-sc-e2', CX + CR - 42, CY - 13, 'Review', { w: 84, cls: 'sm2-ev green hidden' }) +
      I('sm2-sc-e3', CX - 52, CY + CR - 13, 'Retro', { w: 104, cls: 'sm2-ev amber hidden' }) +
      I('sm2-sc-pb', 20, 46, '<div class="hd">Product Backlog</div><div class="sm2-goal">Goal: faster checkout</div>', { w: 150, h: 236, cls: 'card blue hidden' }) +
      I('sm2-sc-sb', 490, 46, '<div class="hd">Sprint Backlog</div><div class="sm2-goal">Sprint Goal: guests can pay</div>', { w: 290, h: 190, cls: 'card purple hidden' }) +
      I('sm2-sc-stat', 666, 104, '<b id="sm2-sc-sb-n">–</b><small id="sm2-sc-sb-s"></small>', { w: 104, cls: 'sm2-stat gray hidden' }) +
      TK.map(function (t, k) {
        return I('sm2-sc-t' + k, k < 6 ? PBX : 186, k < 6 ? PBY + k * ROW : 40, '<b>' + t[0] + '</b><i>' + t[1] + '</i>', { w: 134, cls: 'sm2-tk hidden' });
      }).join('') +
      I('sm2-sc-inc', 490, 250, '<div class="hd">Increment</div>' +
        '<div class="sm2-dod">Definition of Done: <span class="chip green">reviewed</span> <span class="chip green">tested</span> <span class="chip green">deployable</span></div>' +
        '<div class="sm2-incv" id="sm2-sc-incv">–</div>', { w: 290, cls: 'card green hidden' }) +
      fig('sm2-sc-po', 180, 288, 'Aiko', 'Product Owner', 'blue hidden') +
      fig('sm2-sc-sm', 290, 288, 'Ken', 'Scrum Master', 'amber hidden') +
      fig('sm2-sc-dv', 400, 288, 'Developers', '3 people', 'purple hidden') +
      bub('sm2-sc-bpo', 176, 236, 104, 'bl', 'blue') +
      bub('sm2-sc-bst', 376, 104, 106, 'bl', 'green') +
      I('sm2-sc-imp', CX - 64, CY + 48, 'pair on reviews', { w: 128, cls: 'sm2-tag amber hidden' }) +
      moral('sm2-sc-moral', 'Simple rules, short loops: inspect and adapt every Sprint'),
    steps: [
      { line: scAt('# Scrum', '- A light framework', '- Empiricism'), say: '<b>Scrum</b> is a light framework for complex work. It runs on <b>empiricism</b>: make work visible, inspect it, adapt.', run: function (a) {
        a.draw('sm2-sc-loop'); a.show('sm2-sc-mid ' + ids('sm2-sc-e', range(4)));
        scDay(a, 0);
      }, wait: 3200 },
      { line: scAt('# Three accountabilities', '- Product Owner:', '- Scrum Master:', '- Developers:'), say: 'Three accountabilities: the <b>Product Owner</b> (value, backlog order), the <b>Scrum Master</b> (helps everyone use Scrum) and the <b>Developers</b>.', run: function (a) {
        a.show('sm2-sc-po'); a.later(300, function () { a.show('sm2-sc-sm'); }); a.later(600, function () { a.show('sm2-sc-dv'); });
      }, wait: 3400 },
      { line: scAt('- Product Backlog →'), say: 'The <b>Product Backlog</b> is one ordered list of work, aimed at a <b>Product Goal</b>. Aiko keeps it ordered by value.', run: function (a) {
        a.show('sm2-sc-pb'); range(6).forEach(function (k) { pbSlot(a, k, k); a.later(k * 150, function () { a.show('sm2-sc-t' + k); }); });
        a.add('sm2-sc-po', 'glow');
      }, wait: 3200 },
      { line: scAt('- Sprint Backlog →', '- Sprint Planning:'), say: 'In <b>Sprint Planning</b> the team sets a <b>Sprint Goal</b> and pulls the top items: ' + SC_PICK.length + ' items, ' + SC_CAP + ' points, about what they finish in a Sprint.', run: function (a) {
        a.rm('sm2-sc-po', 'glow'); evOn(a, 0); a.show('sm2-sc-sb sm2-sc-stat');
        SC_PICK.forEach(function (k, s) { a.later(s * 250, function () { sbSlot(a, k, s); }); });
        a.later(SC_PICK.length * 250, function () { pbSlot(a, 4, 0); pbSlot(a, 5, 1); });
        scStat(a, SC_CAP + ' pts', 'forecast', 'purple');
      }, wait: 3800 },
      { line: scAt('- The Sprint:', '- Daily Scrum:'), say: 'Every day, a 15-minute <b>Daily Scrum</b>: the Developers check progress toward the goal and re-plan the next day.', run: function (a) {
        evOn(a, 1);
        range(5).forEach(function (d) { a.later(d * 350, function () { scDay(a, d + 1); }); });
        a.later(700, function () { a.add('sm2-sc-t0', 'sm2-done'); });
        a.later(1400, function () { a.add('sm2-sc-t1', 'sm2-done'); scStat(a, pts([0, 1]) + ' / ' + SC_CAP, 'points Done', 'purple'); });
      }, wait: 3600 },
      { line: scAt('- New urgent work?'), say: 'Day 6: sales asks for a <b>sale banner</b> now. Aiko protects the Sprint Goal and puts it on the Product Backlog for next time.', run: function (a) {
        evOn(a, -1); scDay(a, 6);
        a.show('sm2-sc-t6'); a.add('sm2-sc-t6', 'sm2-urg'); a.flash('sm2-sc-t6');
        a.later(500, function () { talk(a, 'sm2-sc-bpo', '“Next Sprint.”'); });
        a.later(1100, function () { a.rm('sm2-sc-t6', 'sm2-urg'); pbSlot(a, 6, 2); });
      }, wait: 3600 },
      { line: scAt('- Increment → Definition', '- Not Done = not'), say: 'Day 10: three items meet the <b>Definition of Done</b>. “Order email” is not Done, so it goes back to the Product Backlog.', run: function (a) {
        a.hide('sm2-sc-bpo'); evOn(a, 1);
        range(4).forEach(function (d) { a.later(d * 250, function () { scDay(a, d + 7); }); });
        a.add('sm2-sc-t2', 'sm2-done');
        a.later(800, function () { a.add('sm2-sc-t3', 'sm2-nd'); });
        a.later(1300, function () { pbSlot(a, 3, 0); pbSlot(a, 4, 1); pbSlot(a, 5, 2); pbSlot(a, 6, 3); });
        scStat(a, pts(SC_DONE) + ' / ' + SC_CAP, 'points Done', 'green');
        a.show('sm2-sc-inc'); a.text('sm2-sc-incv', SC_DONE.length + ' items · ' + pts(SC_DONE) + ' points · usable');
      }, wait: 4000 },
      { line: scAt('- Sprint Review:'), say: 'In the <b>Sprint Review</b> stakeholders try the Increment. Their feedback becomes a new backlog item: “Pay later”.', run: function (a) {
        a.rm('sm2-sc-t3', 'sm2-nd'); evOn(a, 2);
        talk(a, 'sm2-sc-bst', '“Can we pay later?”');
        a.later(700, function () { a.show('sm2-sc-t7'); pbSlot(a, 7, 4); a.add('sm2-sc-po', 'glow'); });
      }, wait: 3600 },
      { line: scAt('- Sprint Retrospective:', '(shorter Sprints'), say: 'In the <b>Retrospective</b> the team improves how it works. Reviews were slow, so next Sprint they will pair on reviews.', run: function (a) {
        a.hide('sm2-sc-bst'); a.rm('sm2-sc-po', 'glow'); evOn(a, 3);
        a.show('sm2-sc-imp'); a.flash('sm2-sc-imp'); mood(a, 'sm2-sc-dv', 'hap'); mood(a, 'sm2-sc-sm', 'hap');
      }, wait: 3400 },
      { line: scAt('# Common traps', '- Daily Scrum as', '- Skipping the', '- A PO who'), say: 'Watch for traps: a Daily that becomes a <b>status report</b>, skipped Retros, an absent PO. Then Sprint 8 starts straight away.', run: function (a) {
        evOn(a, -1); a.show('sm2-sc-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Kanban ======================= */
  /* cumulative flow over 10 days: Done (cumulative), work in progress, waiting in To do */
  var KB_DONE = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  var KB_WIP = [4, 6, 8, 10, 10, 8, 6, 5, 5, 5, 5];
  var KB_TODO = [6, 4, 3, 2, 2, 4, 6, 7, 7, 7, 7];
  var KB_LIMIT_DAY = 4, KB_TP = 2;
  var KB_START = KB_DONE.map(function (d, k) { return d + KB_WIP[k]; });
  var KB_ARR = KB_START.map(function (s, k) { return s + KB_TODO[k]; });
  var mono = function (l) { return l.every(function (v, k) { return !k || v >= l[k - 1]; }); };
  var WIP_A = Math.max.apply(null, KB_WIP), WIP_B = KB_WIP[KB_WIP.length - 1];
  if (!mono(KB_DONE) || !mono(KB_START) || !mono(KB_ARR) || KB_DONE.some(function (d, k) { return k && d - KB_DONE[k - 1] !== KB_TP; }) ||
    WIP_A !== 10 || WIP_B !== 5 || KB_WIP[KB_LIMIT_DAY] !== WIP_A) throw new Error('kanban: data');
  var LT_A = WIP_A / KB_TP, LT_B = WIP_B / KB_TP;
  var kbLine = function (w) { return '  ' + w + ' items ÷ ' + KB_TP + ' per day = ' + (w / KB_TP) + ' days'; };
  var kbCode = [
    '# Kanban (David J. Anderson, 2010)',
    '- Start with what you do now',
    '- Change in small, agreed steps',
    '',
    '# 1. Visualise',
    '- One card per work item; columns = steps',
    '',
    '# 2. Limit work in progress (WIP)',
    '- No limits: start everything, finish little',
    '- Doing ≤ 3, Review ≤ 2',
    '- Pull new work only when a slot is free',
    '- “Stop starting, start finishing”',
    '',
    '# 3. Manage flow',
    '- A blocked card is everyone’s problem',
    '- Little’s Law: lead time = WIP ÷ throughput',
    kbLine(WIP_A),
    kbLine(WIP_B),
    '- Cumulative flow: parallel bands = steady flow',
    '',
    '# 4. Make policies explicit',
    '- When can a card move? Write it on the board',
    '- Expedite lane for real emergencies (max 1)',
    '',
    '# Kanban and Scrum',
    '- No fixed sprints or new roles needed',
    '- Continuous flow; release when ready',
    '- Many teams mix both (“Scrumban”)'
  ];
  var kbAt = finder(kbCode, 'kanban');
  var KCOL = [['To do', 0, 'gray'], ['Doing', 3, 'blue'], ['Review', 2, 'purple'], ['Done', 0, 'green']];
  var KC = ['#31 login', '#32 search', '#33 refund', '#34 export', '#35 email', '#36 coupon', '#37 cache', '#38 audit', '#39 report', '#40 invoice', '#29 signup', '#30 logout'];
  /* board states: card indexes per column (To do, Doing, Review, Done) */
  var KS = {
    see: [[0, 1, 2, 3, 4], [5, 6, 7], [8, 9], [10, 11]],
    flood: [[], [0, 1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11]],
    limit: [[0, 1, 2], [3, 4, 5], [6, 7], [10, 11, 8, 9]],
    pull1: [[0, 1, 2], [3, 4, 5], [6], [10, 11, 8, 9, 7]],
    pull2: [[0, 1, 2], [3, 4], [6, 5], [10, 11, 8, 9, 7]],
    pull3: [[0, 1], [3, 4, 2], [6, 5], [10, 11, 8, 9, 7]]
  };
  var wipOf = function (st) { return st[1].length + st[2].length; };
  Object.keys(KS).forEach(function (k) {
    var all = [].concat.apply([], KS[k]).sort(function (x, y) { return x - y; });
    if (all.join() !== range(KC.length).join()) throw new Error('kanban: board ' + k);
  });
  if (wipOf(KS.flood) !== WIP_A || wipOf(KS.limit) !== WIP_B || wipOf(KS.pull3) !== WIP_B ||
    KS.pull3[1].length > KCOL[1][1] || KS.pull3[2].length > KCOL[2][1]) throw new Error('kanban: limits');
  var COLX = function (c) { return 20 + c * 114; };
  var place = function (a, st) {
    st.forEach(function (col, c) { col.forEach(function (k, i) { a.move('sm2-kb-c' + k, COLX(c) + 6, 90 + i * 34); }); });
  };
  var kbMet = function (a, w, lt, t) { a.text('sm2-kb-wip', w); a.text('sm2-kb-lt', lt); tone(a, 'sm2-kb-met', t); };
  /* CFD geometry */
  var CW = 266, CH = 90, CB = 96, cfx = function (d) { return +(6 + d * (CW - 12) / 10).toFixed(1); }, cfy = function (v) { return +(CB - v * CH / 32).toFixed(1); };
  if (Math.max.apply(null, KB_ARR) > 32) throw new Error('kanban: cfd scale');
  var band = function (lo, hi) {
    var p = 'M ' + cfx(0) + ' ' + cfy(lo[0]);
    for (var d = 1; d <= 10; d++) p += ' L ' + cfx(d) + ' ' + cfy(lo[d]);
    for (var e = 10; e >= 0; e--) p += ' L ' + cfx(e) + ' ' + cfy(hi[e]);
    return p + ' Z';
  };
  var ZERO = KB_DONE.map(function () { return 0; });
  var cfd = '<svg class="sm2-plot" viewBox="0 0 ' + CW + ' 108" width="' + CW + '" height="108" aria-hidden="true">' +
    '<path id="sm2-kb-b0" class="sm2-band green hidden" d="' + band(ZERO, KB_DONE) + '"/>' +
    '<path id="sm2-kb-b1" class="sm2-band blue hidden" d="' + band(KB_DONE, KB_START) + '"/>' +
    '<path id="sm2-kb-b2" class="sm2-band gray hidden" d="' + band(KB_START, KB_ARR) + '"/>' +
    '<path class="sm2-axis" d="M 6 4 V ' + CB + ' H ' + (CW - 2) + '"/>' +
    '<path id="sm2-kb-mk" class="sm2-mark hidden" d="M ' + cfx(KB_LIMIT_DAY) + ' 6 V ' + CB + '"/>' +
    '<text class="sm2-tx" x="' + (cfx(KB_LIMIT_DAY) + 4) + '" y="14">limits set</text>' +
    '<text class="sm2-tx" x="' + cfx(10) + '" y="' + (CB + 11) + '" text-anchor="end">day 10</text></svg>';
  S.push({
    level: 'mid', id: 'kanban', title: 'Kanban: Visualise, Limit WIP, Manage Flow', pillar: 'Flow', file: 'kanban.md',
    tag: 'A board, a few <b>WIP limits</b> and a pull rule: the same team finishes work in half the time.',
    code: kbCode.join('\n'),
    html:
      KCOL.map(function (c, k) {
        return I('sm2-kb-col' + k, COLX(k), 46, '<div class="sm2-colh"><b>' + c[0] + '</b>' +
          (c[1] ? '<i class="hidden" id="sm2-kb-lim' + k + '">≤ ' + c[1] + '</i>' : '') + '</div>', { w: 108, h: 270, cls: 'sm2-col ' + c[2] + ' hidden' });
      }).join('') +
      KC.map(function (t, k) {
        var home = 0, pos = 0;
        KS.see.forEach(function (col, c) { var i = col.indexOf(k); if (i >= 0) { home = c; pos = i; } });
        return I('sm2-kb-c' + k, COLX(home) + 6, 90 + pos * 34, t, { w: 96, cls: 'sm2-kc hidden' });
      }).join('') +
      I('sm2-kb-pol', 20, 326, '<span class="chip gray">pull only below the limit</span> <span class="chip gray">Done = reviewed + tested</span> ' +
        '<span class="chip red">expedite: max 1</span>', { w: 450, cls: 'hidden' }) +
      I('sm2-kb-met', 490, 46, '<div class="hd">flow metrics</div>' +
        '<div class="field"><i>work in progress</i><b id="sm2-kb-wip">–</b></div>' +
        '<div class="field"><i>throughput</i><b>' + KB_TP + ' / day</b></div>' +
        '<div class="field"><i>lead time</i><b id="sm2-kb-lt">–</b></div>' +
        '<div class="sm2-law hidden" id="sm2-kb-law">lead time = WIP ÷ throughput<br>' +
        '<span class="sm2-r">' + WIP_A + ' ÷ ' + KB_TP + ' = ' + LT_A + ' days</span> → <span class="sm2-g">' + WIP_B + ' ÷ ' + KB_TP + ' = ' + LT_B + ' days</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('sm2-kb-cfd', 490, 256, '<div class="hd">cumulative flow · 10 days</div>' + cfd +
        '<div class="sm2-key"><span class="green">done</span><span class="blue">in progress</span><span class="gray">to do</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('sm2-kb-vs', 490, 46, '<div class="hd">Kanban vs Scrum</div>' +
        '<div class="sm2-vs sm2-vsh"><span></span><b>Scrum</b><b>Kanban</b></div>' +
        '<div class="sm2-vs"><span>rhythm</span><i>Sprints</i><i>continuous flow</i></div>' +
        '<div class="sm2-vs"><span>roles</span><i>PO · SM · Devs</i><i>none required</i></div>' +
        '<div class="sm2-vs"><span>change</span><i>next Sprint</i><i>any time</i></div>' +
        '<div class="sm2-vs"><span>measure</span><i>velocity</i><i>lead time</i></div>', { w: 290, cls: 'card gray hidden' }) +
      I('sm2-kb-blk', 140, 196, 'blocked: API key', { cls: 'sm2-tag red hidden' }) +
      moral('sm2-kb-moral', 'Stop starting, start finishing: less WIP, faster flow'),
    steps: [
      { line: kbAt('# Kanban', '- Start with what', '# 1. Visualise', '- One card per'), say: '<b>Kanban</b> starts with what you do now. Sakura Systems’ support team puts each work item on a card, one column per step.', run: function (a) {
        a.show(ids('sm2-kb-col', range(4)));
        range(KC.length).forEach(function (k) { a.later(k * 80, function () { a.show('sm2-kb-c' + k); }); });
        place(a, KS.see);
      }, wait: 3200 },
      { line: kbAt('- No limits'), say: 'With <b>no limits</b>, everyone starts something new. ' + WIP_A + ' items are in progress and review is piling up.', run: function (a) {
        place(a, KS.flood); a.show('sm2-kb-met'); kbMet(a, WIP_A, LT_A + ' days', 'red');
        tone(a, 'sm2-kb-col2', 'red'); a.flash('sm2-kb-col2', 'shake');
      }, wait: 3400 },
      { line: kbAt('# 2. Limit work', '- Doing ≤ 3'), say: 'The team agrees <b>WIP limits</b>: Doing ≤ 3, Review ≤ 2. They finish reviews first and put unstarted work back in To do.', run: function (a) {
        tone(a, 'sm2-kb-col2', 'purple'); a.show('sm2-kb-lim1 sm2-kb-lim2'); a.flash('sm2-kb-lim1 sm2-kb-lim2');
        place(a, KS.limit); kbMet(a, WIP_B, '…', 'amber');
      }, wait: 3600 },
      { line: kbAt('- Pull new work', '- “Stop starting'), say: 'Now work is <b>pulled</b>: a review finishes, so a Doing card can move to Review, so a To do card can start.', run: function (a) {
        place(a, KS.limit);
        a.later(300, function () { place(a, KS.pull1); });
        a.later(900, function () { place(a, KS.pull2); });
        a.later(1500, function () { place(a, KS.pull3); });
      }, wait: 3800 },
      { line: kbAt('- A blocked card'), say: '“#34 export” is <b>blocked</b>. With limits, nobody can just start something else, so the team swarms to unblock it.', run: function (a) {
        place(a, KS.pull3); a.add('sm2-kb-c3', 'sm2-blk'); a.show('sm2-kb-blk'); a.flash('sm2-kb-c3', 'shake');
      }, wait: 3400 },
      { line: kbAt('- Little’s Law', kbLine(WIP_A).trim(), kbLine(WIP_B).trim()), say: '<b>Little’s Law</b>: lead time = WIP ÷ throughput. Same ' + KB_TP + ' items a day, but half the WIP means half the wait: ' + LT_A + ' → ' + LT_B + ' days.', run: function (a) {
        a.rm('sm2-kb-c3', 'sm2-blk'); a.hide('sm2-kb-blk');
        a.show('sm2-kb-law'); a.flash('sm2-kb-law'); kbMet(a, WIP_B, LT_B + ' days', 'green');
      }, wait: 4000 },
      { line: kbAt('- Cumulative flow'), say: 'A <b>cumulative flow</b> chart shows it over time: the in-progress band widened until the limits, then ran <b>parallel</b>: steady flow.', run: function (a) {
        a.show('sm2-kb-cfd');
        ['b0', 'b1', 'b2'].forEach(function (b, k) { a.later(k * 300, function () { a.show('sm2-kb-' + b); }); });
        a.later(1000, function () { a.show('sm2-kb-mk'); });
      }, wait: 3800 },
      { line: kbAt('# 4. Make policies', '- When can a card', '- Expedite lane'), say: 'Make <b>policies explicit</b>: when may a card move, what counts as Done, and a small expedite lane for real emergencies.', run: function (a) {
        a.show('sm2-kb-pol'); a.flash('sm2-kb-pol');
      }, wait: 3400 },
      { line: kbAt('# Kanban and Scrum', '- No fixed sprints', '- Continuous flow', '- Many teams mix'), say: 'Kanban needs <b>no sprints or new roles</b>; it fits support and ops work well. Many teams mix it with Scrum.', run: function (a) {
        a.hide('sm2-kb-met sm2-kb-cfd'); a.show('sm2-kb-vs'); a.flash('sm2-kb-vs');
        a.later(500, function () { a.show('sm2-kb-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. User stories, estimation & velocity ======================= */
  var VEL = [21, 18, 24], LEFT = 105;
  var VAVG = VEL.reduce(function (s, v) { return s + v; }, 0) / VEL.length;
  var VMIN = Math.min.apply(null, VEL), VMAX = Math.max.apply(null, VEL);
  var FC_LO = Math.ceil(LEFT / VMAX), FC_HI = Math.ceil(LEFT / VMIN);
  var BD = [21, 20, 17, 15, 15, 15, 11, 8, 5, 2, 0];
  var R1 = [3, 8, 5, 3], R2 = [5, 5, 5, 5], FIB = [1, 2, 3, 5, 8, 13];
  if (VAVG !== 21 || FC_LO !== 5 || FC_HI !== 6 || BD.length !== 11 || BD[0] !== VAVG || BD[10] !== 0 ||
    BD.some(function (v, k) { return k && v > BD[k - 1]; }) || BD[3] !== BD[5] ||
    R1.concat(R2).some(function (v) { return FIB.indexOf(v) < 0; }) || Math.max.apply(null, R1) !== 8 || Math.min.apply(null, R1) !== 3) throw new Error('stories-estimation: data');
  var stCode = [
    '# User stories',
    'As a <who>, I want <what>, so that <why>',
    '- A promise of a conversation, not a full spec',
    '- INVEST: Independent, Negotiable, Valuable,',
    '  Estimable, Small, Testable',
    '',
    '# Acceptance criteria (Given / When / Then)',
    'Given a shopper with items in the cart',
    'When they log out and come back',
    'Then the same items are still in the cart',
    '',
    '# Story points: relative size',
    '- Compare to a reference story, not hours',
    '- Scale: ' + FIB.join(', ') + ' (gaps grow with doubt)',
    '',
    '# Planning Poker',
    '- Everyone shows a card at the same time',
    '- Highest and lowest explain, then vote again',
    '',
    '# Velocity & forecast',
    '- Velocity = points Done per Sprint (average)',
    '- Last 3 Sprints: ' + VEL.join(', ') + ' → average ' + VAVG,
    '- ' + LEFT + ' points left ÷ ' + VMIN + '–' + VMAX + ' → about ' + FC_LO + '–' + FC_HI + ' Sprints',
    '',
    '# Sprint burndown',
    '- Remaining work, day by day, vs an ideal line',
    '- Flat line = stuck; raise it at the Daily Scrum',
    '',
    '# Use with care',
    '- Points are team-specific: never compare teams',
    '- A velocity target invites inflated points',
    '- Forecast a range, not a single date'
  ];
  var stAt = finder(stCode, 'stories-estimation');
  var INV = [['I', 'Independent'], ['N', 'Negotiable'], ['V', 'Valuable'], ['E', 'Estimable'], ['S', 'Small'], ['T', 'Testable']];
  var PK = [['Mina', 'developer', 'blue'], ['Ravi', 'developer', 'purple'], ['Jo', 'tester', 'green'], ['Kenta', 'developer', 'amber']];
  var pkShow = function (a, vals, cls) {
    vals.forEach(function (v, k) { a.text('sm2-st-pc' + k, '<b>' + v + '</b>'); a.rm('sm2-st-pc' + k, 'sm2-flip sm2-hi sm2-lo'); if (cls) a.add('sm2-st-pc' + k, cls); });
  };
  /* velocity chart */
  var VB = 250, VS = 8.5, vbx = function (k) { return 80 + k * 110; };
  var velSvg = '<svg class="sm2-plot" viewBox="0 0 440 280" width="440" height="280" aria-hidden="true">' +
    '<path class="sm2-axis" d="M 50 30 V ' + VB + ' H 420"/>' +
    VEL.map(function (v, k) {
      return '<rect id="sm2-st-v' + k + '" class="sm2-bar purple" x="' + vbx(k) + '" y="' + (VB - v * VS) + '" width="70" height="' + (v * VS) + '" rx="4"/>' +
        '<text class="sm2-tx sm2-txb" x="' + (vbx(k) + 35) + '" y="' + (VB - v * VS - 7) + '" text-anchor="middle">' + v + '</text>' +
        '<text class="sm2-tx" x="' + (vbx(k) + 35) + '" y="' + (VB + 16) + '" text-anchor="middle">Sprint ' + (4 + k) + '</text>';
    }).join('') +
    '<path id="sm2-st-avg" pathLength="1" class="wire dashed sm2-avg" d="M 56 ' + (VB - VAVG * VS) + ' H 380"/>' +
    '<text class="sm2-tx sm2-avgt" x="384" y="' + (VB - VAVG * VS + 4) + '">avg ' + VAVG + '</text></svg>';
  /* burndown chart */
  var BX0 = 50, BX1 = 420, BY0 = 240, BS = 9.5, bdx = function (d) { return +(BX0 + d * (BX1 - BX0) / 10).toFixed(1); }, bdy = function (v) { return +(BY0 - v * BS).toFixed(1); };
  var bdPath = BD.map(function (v, d) { return (d ? 'L ' : 'M ') + bdx(d) + ' ' + bdy(v); }).join(' ');
  var bdSvg = '<svg class="sm2-plot" viewBox="0 0 440 280" width="440" height="280" aria-hidden="true">' +
    '<path class="sm2-axis" d="M ' + BX0 + ' 26 V ' + BY0 + ' H ' + (BX1 + 8) + '"/>' +
    '<text class="sm2-tx" x="' + (BX0 - 8) + '" y="' + (bdy(BD[0]) + 4) + '" text-anchor="end">' + BD[0] + '</text>' +
    '<text class="sm2-tx" x="' + (BX0 - 8) + '" y="' + (BY0 + 4) + '" text-anchor="end">0</text>' +
    '<text class="sm2-tx" x="' + BX0 + '" y="' + (BY0 + 18) + '" text-anchor="middle">day 0</text>' +
    '<text class="sm2-tx" x="' + bdx(5) + '" y="' + (BY0 + 18) + '" text-anchor="middle">5</text>' +
    '<text class="sm2-tx" x="' + BX1 + '" y="' + (BY0 + 18) + '" text-anchor="middle">10</text>' +
    '<path id="sm2-st-ideal" pathLength="1" class="wire dashed sm2-ideal" d="M ' + bdx(0) + ' ' + bdy(BD[0]) + ' L ' + bdx(10) + ' ' + bdy(0) + '"/>' +
    wire('sm2-st-real', bdPath, { cls: 'sm2-ln blue', marker: 'none' }) +
    wire('sm2-st-flat', 'M ' + bdx(3) + ' ' + bdy(BD[3]) + ' L ' + bdx(5) + ' ' + bdy(BD[5]), { cls: 'sm2-ln sm2-thick red', marker: 'none' }) +
    '<text class="sm2-tx" x="' + bdx(4) + '" y="' + (bdy(BD[3]) - 10) + '" text-anchor="middle">flat: blocked</text></svg>';
  S.push({
    level: 'mid', id: 'stories-estimation', title: 'User Stories, Estimation & Velocity', pillar: 'Agile planning', file: 'stories.md',
    tag: 'Write a story, size it with <b>Planning Poker</b>, forecast with <b>velocity</b>, and track the Sprint with a <b>burndown</b>.',
    code: stCode.join('\n'),
    html:
      I('sm2-st-card', 20, 46, '<small>STORY-42 · ShopCo</small><div class="sm2-story">As a <span class="purple">shopper</span>, I want <span class="blue">my cart saved</span>, so that <span class="green">I can finish buying later</span>.</div>',
        { w: 440, cls: 'sm2-sc hidden' }) +
      I('sm2-st-inv', 20, 178, INV.map(function (v, k) {
        return '<span class="sm2-inv hidden" id="sm2-st-i' + k + '"><b>' + v[0] + '</b>' + v[1] + '</span>';
      }).join(''), { w: 440, cls: 'hidden' }) +
      I('sm2-st-ac', 490, 46, '<div class="hd">acceptance criteria</div>' +
        '<div class="sm2-gwt"><b>Given</b>a shopper with items in the cart</div>' +
        '<div class="sm2-gwt"><b>When</b>they log out and come back</div>' +
        '<div class="sm2-gwt"><b>Then</b>the same items are still there</div>', { w: 290, cls: 'card green hidden' }) +
      I('sm2-st-fib', 20, 178, FIB.map(function (v, k) {
        return '<span class="sm2-fc" id="sm2-st-f' + k + '">' + v + '</span>';
      }).join('') + '<span class="sm2-ref">2 = reference: “change email text”</span>', { w: 440, cls: 'hidden' }) +
      PK.map(function (p, k) {
        return fig('sm2-st-p' + k, 24 + k * 112, 268, p[0], p[1], p[2] + ' hidden') +
          I('sm2-st-pc' + k, 92 + k * 112, 270, '', { w: 34, h: 48, cls: 'sm2-pc ' + p[2] + ' hidden' });
      }).join('') +
      bub('sm2-st-b1', 120, 196, 160, 'bl', 'purple') +
      bub('sm2-st-b0', 20, 196, 96, 'bl', 'blue') +
      I('sm2-st-est', 490, 214, '<div class="hd">Planning Poker</div>' +
        '<div class="field hidden" id="sm2-st-r1"><i>round 1</i><b>' + R1.join(' · ') + '</b></div>' +
        '<div class="field hidden" id="sm2-st-r2"><i>round 2</i><b>' + R2.join(' · ') + '</b></div>' +
        '<div class="sm2-res hidden" id="sm2-st-res">STORY-42 = ' + R2[0] + ' points</div>', { w: 290, cls: 'card blue hidden' }) +
      I('sm2-st-vt', 20, 46, '<b>Velocity</b><small>points Done per Sprint · checkout team</small>', { w: 440, cls: 'sm2-doc purple hidden' }) +
      I('sm2-st-vel', 20, 96, velSvg, { w: 440, h: 280, cls: 'hidden' }) +
      I('sm2-st-fc', 490, 46, '<div class="hd">forecast</div>' +
        '<div class="field"><i>backlog left</i><b>' + LEFT + ' pts</b></div>' +
        '<div class="field"><i>best case ' + LEFT + ' ÷ ' + VMAX + '</i><b>' + FC_LO + ' Sprints</b></div>' +
        '<div class="field"><i>worst case ' + LEFT + ' ÷ ' + VMIN + '</i><b>' + FC_HI + ' Sprints</b></div>' +
        '<div class="sm2-res">about ' + FC_LO + '–' + FC_HI + ' Sprints</div>', { w: 290, cls: 'card purple hidden' }) +
      I('sm2-st-bt', 20, 46, '<b>Sprint 7 burndown</b><small>points remaining · ideal vs actual</small>', { w: 440, cls: 'sm2-doc blue hidden' }) +
      I('sm2-st-bd', 20, 96, bdSvg, { w: 440, h: 280, cls: 'hidden' }) +
      I('sm2-st-lg', 330, 110, '<span class="sm2-k sm2-kd">ideal</span><span class="sm2-k blue">actual</span>', { w: 120, cls: 'hidden' }) +
      I('sm2-st-care', 490, 228, '<div class="hd">use with care</div>' +
        '<div class="sm2-xrow red">✗ compare teams by velocity</div><div class="sm2-xrow red">✗ velocity as a target</div>' +
        '<div class="sm2-xrow green">✓ forecast a range, not a date</div>', { w: 290, cls: 'card gray hidden' }) +
      moral('sm2-st-moral', 'Size relatively, measure what is Done, forecast in ranges'),
    steps: [
      { line: stAt('# User stories', 'As a <who>', '- A promise'), say: 'A <b>user story</b>: who wants what, and why. It is short on purpose: a promise of a <b>conversation</b>, not a full spec.', run: function (a) {
        a.show('sm2-st-card'); a.flash('sm2-st-card');
      }, wait: 3200 },
      { line: stAt('- INVEST', '  Estimable'), say: 'Good stories are <b>INVEST</b>: independent, negotiable, valuable, estimable, small and testable.', run: function (a) {
        a.show('sm2-st-inv');
        INV.forEach(function (v, k) { a.later(k * 200, function () { a.show('sm2-st-i' + k); }); });
      }, wait: 3200 },
      { line: stAt('# Acceptance criteria', 'Given a shopper', 'When they log', 'Then the same'), say: '<b>Acceptance criteria</b> say when the story is done, often as Given / When / Then. They become tests.', run: function (a) {
        a.show('sm2-st-ac'); a.flash('sm2-st-ac');
      }, wait: 3200 },
      { line: stAt('# Story points', '- Compare to a reference', '- Scale:'), say: '<b>Story points</b> are relative size, not hours. The team compares to a <b>reference</b> story; the gaps in the scale grow with doubt.', run: function (a) {
        a.hide('sm2-st-inv'); a.show('sm2-st-fib'); a.add('sm2-st-f1', 'sm2-on'); a.flash('sm2-st-f1');
      }, wait: 3400 },
      { line: stAt('# Planning Poker', '- Everyone shows'), say: '<b>Planning Poker</b>: everyone picks a card in secret and shows it at once, so nobody anchors on the loudest voice. Round 1: ' + R1.join(', ') + '.', run: function (a) {
        a.show(ids('sm2-st-p', range(4)) + ' ' + ids('sm2-st-pc', range(4)) + ' sm2-st-est');
        pkShow(a, R1, '');
        a.later(600, function () { pkShow(a, R1, 'sm2-flip'); a.show('sm2-st-r1'); });
      }, wait: 3600 },
      { line: stAt('- Highest and lowest'), say: 'The <b>highest</b> and <b>lowest</b> explain. Ravi knows old carts live in two databases; Mina knows a session store to reuse.', run: function (a) {
        a.hide('sm2-st-fib'); pkShow(a, R1, 'sm2-flip'); a.add('sm2-st-pc1', 'sm2-hi'); a.add('sm2-st-pc0', 'sm2-lo');
        talk(a, 'sm2-st-b0', '“Reuse sessions.”');
        a.later(600, function () { talk(a, 'sm2-st-b1', '“Old carts are in two DBs!”'); });
      }, wait: 3600 },
      { line: stAt('- Highest and lowest'), say: 'They vote again: ' + R2.join(', ') + '. Now the team <b>shares one understanding</b>, which matters more than the number.', run: function (a) {
        a.hide('sm2-st-b0 sm2-st-b1'); pkShow(a, R2, 'sm2-flip');
        PK.forEach(function (p, k) { mood(a, 'sm2-st-p' + k, 'hap'); });
        a.show('sm2-st-r2 sm2-st-res'); a.flash('sm2-st-res');
      }, wait: 3400 },
      { line: stAt('# Velocity', '- Velocity =', '- Last 3 Sprints', 'points left ÷'), say: '<b>Velocity</b> is points Done per Sprint: ' + VEL.join(', ') + ', average ' + VAVG + '. With ' + LEFT + ' points left, forecast a <b>range</b>: ' + FC_LO + '–' + FC_HI + ' Sprints.', run: function (a) {
        a.hide('sm2-st-card sm2-st-ac sm2-st-est ' + ids('sm2-st-p', range(4)) + ' ' + ids('sm2-st-pc', range(4)));
        a.show('sm2-st-vt sm2-st-vel sm2-st-fc');
        VEL.forEach(function (v, k) { a.later(k * 250, function () { a.add('sm2-st-v' + k, 'sm2-grown'); }); });
        a.later(900, function () { a.draw('sm2-st-avg'); });
      }, wait: 4000 },
      { line: stAt('# Sprint burndown', '- Remaining work', '- Flat line'), say: 'A <b>burndown</b> shows points left each day against an ideal line. Days 3–5 are <b>flat</b>: the team was blocked and said so at the Daily.', run: function (a) {
        a.hide('sm2-st-vt sm2-st-vel'); a.show('sm2-st-bt sm2-st-bd sm2-st-lg');
        a.draw('sm2-st-ideal'); a.later(400, function () { a.draw('sm2-st-real'); }); a.later(1200, function () { a.draw('sm2-st-flat'); });
      }, wait: 4000 },
      { line: stAt('# Use with care', '- Points are team', '- A velocity target', '- Forecast a range'), say: 'Use with care: points mean different things in each team, and a velocity <b>target</b> just inflates points. Forecast in ranges.', run: function (a) {
        a.show('sm2-st-care'); a.flash('sm2-st-care'); a.later(500, function () { a.show('sm2-st-moral'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'agile-manifesto': {
      facts: [
        ['Manifesto (2001)', 'written at Snowbird, Utah by 17 practitioners from XP, Scrum, DSDM, Crystal and other “lightweight” methods'],
        ['Four values', 'individuals & interactions, working software, customer collaboration, responding to change, each “over” something still valued'],
        ['Twelve principles', 'e.g. deliver frequently, welcome late change, sustainable pace, simplicity, self-organising teams, regular reflection'],
        ['A mindset, not a method', 'Scrum, Kanban, XP and others are concrete ways to practise the values'],
        ['Feedback loop', 'short releases let users and the team learn early, so mistakes are cheaper to fix']
      ],
      pitfalls: [
        'Treating agile as “no documentation” or “no planning”.',
        'Adopting the rituals (stand-ups, boards) without the values (trust, real feedback).',
        'Calling a project agile while scope, date and cost are all fixed and change is refused.',
        'Assuming agile always beats plan-driven methods, whatever the context.'
      ],
      uses: [
        'Product development where user needs are discovered along the way.',
        'Start-ups and digital services with frequent releases.',
        'Internal tools with users who can try new versions often.',
        'As a lens to review any process: are we getting real feedback early?'
      ],
      interview: [
        { q: 'Does the Agile Manifesto say documentation is bad?', a: 'No. It values working software <b>more</b> than comprehensive documentation, but says the items on the right still have value. Aim for just enough, useful documentation.' },
        { q: 'When would you not choose an agile approach?', a: 'When scope is stable and well understood, change is costly (e.g. some regulated or hardware work), and the customer cannot take part often. A plan-driven or hybrid approach can fit better.' }
      ]
    },
    'scrum': {
      facts: [
        ['Scrum Guide 2020', 'the official, short definition of Scrum by its creators; free to read'],
        ['Accountabilities', 'Product Owner, Scrum Master, Developers: one Scrum Team, usually 10 people or fewer'],
        ['Events', 'the Sprint contains Sprint Planning, Daily Scrum, Sprint Review and Sprint Retrospective'],
        ['Artefacts', 'Product Backlog (Product Goal), Sprint Backlog (Sprint Goal), Increment (Definition of Done)'],
        ['Timeboxes', 'for a 1-month Sprint: Planning ≤ 8 h, Daily 15 min, Review ≤ 4 h, Retro ≤ 3 h; shorter Sprints usually shorter']
      ],
      pitfalls: [
        'The Daily Scrum turns into a status report to a manager.',
        'Undone work counted as “90% done” in the Increment.',
        'New work pushed into the Sprint without the Product Owner, breaking the Sprint Goal.',
        'Skipping the Retrospective, so the team never improves.'
      ],
      uses: [
        'Product teams building features in short, regular cycles.',
        'Projects where stakeholders can review working software every few weeks.',
        'Teams new to agile that want a clear starting structure.',
        'A shared rhythm across several teams working on one product.'
      ],
      interview: [
        { q: 'Who decides whether urgent new work enters a Sprint?', a: 'The Developers own the Sprint Backlog, but they agree changes with the Product Owner. The Sprint Goal is protected; if the goal becomes obsolete, only the Product Owner can cancel the Sprint.' },
        { q: 'What happens to an item that is not Done at the end of a Sprint?', a: 'It is not part of the Increment and is not shown as done. It goes back to the Product Backlog, where the Product Owner re-orders it.' }
      ]
    },
    'kanban': {
      facts: [
        ['Origin', 'kanban (看板, “signboard”) cards in the Toyota Production System; adapted to knowledge work by David J. Anderson (2010)'],
        ['Core practices', 'visualise, limit WIP, manage flow, make policies explicit, feedback loops, improve collaboratively'],
        ['Little’s Law', 'average lead time = average WIP ÷ average throughput (for a stable system)'],
        ['Pull system', 'work is pulled when there is capacity, not pushed when someone has an idea'],
        ['Flow metrics', 'lead time, cycle time, throughput, WIP and the cumulative flow diagram']
      ],
      pitfalls: [
        'A board with no WIP limits: it is a to-do list, not Kanban.',
        'Raising limits every time they hurt instead of fixing the bottleneck.',
        'Hidden work (side requests, support) that never appears on the board.',
        'Using the expedite lane for everything, so nothing is really urgent.'
      ],
      uses: [
        'Support, operations and maintenance teams with unpredictable arrivals.',
        'Teams that release continuously and do not need sprints.',
        'Personal task management (personal Kanban).',
        'Improving an existing process step by step without a big re-organisation.'
      ],
      interview: [
        { q: 'Your team has 12 items in progress and finishes 3 a day. What is the average lead time, and how would you cut it?', a: '12 ÷ 3 = 4 days. Lower WIP (for example to 6) and stop starting new work; at the same throughput lead time drops to about 2 days.' },
        { q: 'How is Kanban different from Scrum?', a: 'Kanban has no fixed sprints or required roles; work flows continuously and WIP limits control it. Scrum uses fixed Sprints, three accountabilities and set events. Many teams combine the two.' }
      ]
    },
    'stories-estimation': {
      facts: [
        ['User story', '“As a … I want … so that …”: a placeholder for a conversation (Card, Conversation, Confirmation)'],
        ['INVEST', 'Independent, Negotiable, Valuable, Estimable, Small, Testable (Bill Wake, 2003)'],
        ['Story points', 'relative size including effort, complexity and doubt; often a modified Fibonacci scale'],
        ['Planning Poker', 'simultaneous reveal avoids anchoring; outliers explain, then re-vote'],
        ['Velocity', 'points Done per Sprint; a planning aid for one team, not a performance score']
      ],
      pitfalls: [
        'Converting points straight into hours or days per person.',
        'Comparing velocity between teams or rewarding higher velocity.',
        'Stories written as technical tasks (“build the DB table”) with no user value.',
        'Giving one exact release date from an average velocity instead of a range.'
      ],
      uses: [
        'Backlog refinement before Sprint Planning.',
        'Release forecasting for product managers and clients.',
        'Spotting trouble mid-Sprint with a burndown chart.',
        'Splitting big stories (epics) until each fits in a Sprint.'
      ],
      interview: [
        { q: 'Velocity was 21, 18 and 24. There are 105 points left. When will you finish?', a: 'Forecast a range: 105 ÷ 24 ≈ 4.4 → 5 Sprints at best, 105 ÷ 18 ≈ 5.8 → 6 Sprints at worst. Say “about 5–6 Sprints” and update it each Sprint.' },
        { q: 'In Planning Poker one person says 3 and another says 13. What do you do?', a: 'Ask both to explain. The gap usually means someone knows a risk or shortcut the others don’t. Discuss, then vote again; split the story if doubt stays high.' }
      ]
    }
  });
})();
