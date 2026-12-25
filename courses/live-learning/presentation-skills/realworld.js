/* Presentation Skills track: Real-world lessons (level 'pro'): a client pitch, presenting in Japan, and
 * when things go wrong on the day. Stage is 800 x 450 px; NOTES panel lines are found by fixed keys (N.at).
 * Every step paints its full end state; every number on stage comes from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Classes and ids start with psk (CSS: realworld.css).
 * People, companies and figures are fictional examples. Business customs vary by company; the Japan
 * lesson describes common patterns, not rules. */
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

  /* ======================= 10. Pitching to a Client ======================= */
  (function () {
    var K = kit('psk4a-'), it = K.it;
    var N = notes('client-pitch', [
      ['h', '# Pitching to a Client'],
      ['h1', 'PaperKite → Hoshizora Foods, 45 minutes'],
      ['', ''],
      ['di', '# Before: discovery'],
      ['di1', '- Who decides, who uses it, who can block it?'],
      ['di2', '- What does each person worry about?'],
      ['', ''],
      ['op', '# Open with their situation'],
      ['op1', '- Their problem, in their words'],
      ['op2', '- Check: “Did we get this right?”'],
      ['', ''],
      ['tm', '# Plan the time'],
      ['tm1', '- Talk for about half; leave the rest for discussion'],
      ['', ''],
      ['vl', '# Value and options'],
      ['vl1', '- Show the value math they can check'],
      ['vl2', '- Two or three options, one clear recommendation'],
      ['', ''],
      ['pr', '# Proof and risks'],
      ['pr1', '- Answer each concern with evidence'],
      ['pr2', '- Name the risks and your plan for them'],
      ['', ''],
      ['nx', '# Next step'],
      ['nx1', '- Small, dated, with an owner on each side'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Their problem first, a clear recommendation, a concrete next step']
    ]);
    var PLAN = [['Their situation', 5], ['Approach and proof', 12], ['Options and price', 8], ['Discussion', 20]];
    var SLOT = PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
    var TALK = SLOT - PLAN[3][1];
    var STORES = 20, HOURS = 1.5, DAYS = 300, RATE = 1500;
    var HRS = STORES * HOURS * DAYS, VALUE = HRS * RATE / 1e6;
    var OPTS = [['A', 'Stock app only', 6.0], ['B', 'App, store tablets and training', 9.5], ['C', 'B plus demand forecasting', 14.0]];
    var REC = 1, PAYM = Math.round(OPTS[REC][2] / VALUE * 12);
    if (SLOT !== 45 || TALK !== 25 || Math.round(PLAN[3][1] / SLOT * 100) !== 44 || HRS !== 9000 || VALUE !== 13.5 || PAYM !== 8) throw new Error('client-pitch: data drifted');
    var PEOPLE = [['Ms Ito', 'COO, decides', 'amber'], ['Mr Kato', 'IT lead', 'blue'], ['Ms Hara', 'Store operations', 'purple']];
    var WORRY = ['Is the payback real?', 'Will it work with our tills?', 'Can part-timers use it?'];
    var ANSWER = [fmt('Payback in about {0} months', PAYM), 'Same till link runs at a similar chain', '15-minute training video, tested in a store'];
    var html = '';
    PEOPLE.forEach(function (p, k) {
      html += it('f' + k, 34 + k * 96, 30, FIG + '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 64, cls: 'psk-fig ' + p[2] });
      html += it('w' + k, 20 + k * 96, 132, WORRY[k], { w: 90, cls: 'psk-box psk4a-bub ' + p[2] });
    });
    var PX = 440 / SLOT;
    html += it('plan', 316, 22, '<div class="hd">' + fmt('The {0}-minute plan', SLOT) + '</div><div class="psk4a-bar">' +
      PLAN.map(function (p, k) { var w = Math.round(p[1] * PX); return '<div class="psk4a-seg psk4a-s' + k + '" style="width:' + w + 'px">' + fmt('{0} min', p[1]) + '</div>'; }).join('') +
      '</div><div class="psk4a-legend">' + PLAN.map(function (p, k) { return '<span><i class="psk4a-s' + k + '"></i>' + p[0] + '</span>'; }).join('') + '</div>', { w: 464, cls: 'card gray' });
    html +=
      it('sit', 20, 206, '<div class="hd">Slide 1: your situation</div>“Each store spends <b>2 hours a day</b> counting stock by hand.” <span class="psk-cap">Ms Hara, discovery call</span>' +
        '<div class="psk4a-check">Did we get this right?</div>', { w: 280, cls: 'card green' }) +
      it('val', 316, 120, '<div class="hd">Value they can check</div>' +
        fmt('{0} stores × {1} h saved × {2} days = <b>{3} h</b> a year × ¥{4} = <b>¥{5}M</b>', STORES, HOURS, DAYS, HRS.toLocaleString('en-US'), RATE.toLocaleString('en-US'), VALUE.toFixed(1)), { w: 464, cls: 'card blue' });
    OPTS.forEach(function (o, k) {
      html += it('o' + k, 316 + k * 158, 222, '<div class="hd">' + fmt('Option {0}', o[0]) + '</div>' + o[1] + '<div class="psk4a-price">' + fmt('¥{0}M', o[2].toFixed(1)) + '</div>', { w: 148, cls: 'card gray psk4a-opt' });
    });
    html +=
      it('rec', 316 + REC * 158 + 14, 198, 'We recommend', { cls: 'psk-tag green' }) +
      it('risk', 20, 342, '<b>Risk:</b> December is the busy season → start in February, after it.', { w: 280, cls: 'psk-box amber' }) +
      it('next', 316, 342, '<b>Next step:</b> 2-store pilot for 6 weeks, decision on 30 June · Owners: Ms Ito and Leo (PaperKite)', { w: 464, cls: 'psk-box purple' }) +
      I('psk4a-moral', 0, 398, moralHtml('Their problem first, a clear recommendation, a concrete next step'), { w: 800, cls: 'moral hidden' });
    var FIGS = 'f0 f1 f2', WS = 'w0 w1 w2', OS = 'o0 o1 o2';
    var worries = function (a, solved) {
      PEOPLE.forEach(function (p, k) {
        a.text('psk4a-w' + k, solved ? '✓ ' + ANSWER[k] : WORRY[k]);
        a.rm('psk4a-w' + k, TONES); a.add('psk4a-w' + k, solved ? 'green' : p[2]);
      });
    };
    var opts = function (a, rec) {
      OPTS.forEach(function (o, k) { a.rm('psk4a-o' + k, TONES + ' psk4a-dim'); a.add('psk4a-o' + k, rec && k === REC ? 'green' : 'gray'); if (rec && k !== REC) a.add('psk4a-o' + k, 'psk4a-dim'); });
    };
    S.push({
      level: 'pro', id: 'client-pitch', title: 'Pitching to a Client', pillar: 'Sales', file: 'client-pitch.md',
      tag: 'Build the pitch around <b>each person’s concern</b>, show value they can check, recommend one option and leave with a dated next step.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'PaperKite pitches a store-stock app to Hoshizora Foods: 45 minutes with three people who each care about something different.', run: function (a) {
          K.paint(a, FIGS);
        }, wait: 3600 },
        { line: N.at('di', 'di1', 'di2'), say: 'Discovery calls before the pitch showed what each person <b>worries</b> about. The deck is built around those worries, not around PaperKite.', run: function (a) {
          K.paint(a, FIGS + ' ' + WS); worries(a, false);
        }, wait: 3800 },
        { line: N.at('op', 'op1', 'op2'), say: 'The pitch opens with <b>their situation</b>, quoted from Ms Hara, and a check: “Did we get this right?” Now they correct or confirm it.', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit'); worries(a, false); a.flash('psk4a-sit');
        }, wait: 3800 },
        { line: N.at('tm', 'tm1'), say: fmt('The {0} minutes are planned: PaperKite talks for {1}, and <b>{2} minutes</b>, almost half, are for discussion.', SLOT, TALK, PLAN[3][1]), run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan'); worries(a, false);
        }, wait: 3800 },
        { line: N.at('vl', 'vl1'), say: fmt('The value math is simple enough to check in the room: {0} hours a year, worth about <b>¥{1}M</b>.', HRS.toLocaleString('en-US'), VALUE.toFixed(1)), run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val'); worries(a, false); a.flash('psk4a-val');
        }, wait: 3800 },
        { line: N.at('vl2'), say: 'Three options with a clear <b>recommendation</b>. B fits their goal; A and C show what less or more would cost.', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec ' + OS); worries(a, false); opts(a, true);
        }, wait: 3800 },
        { line: N.at('pr', 'pr1'), say: fmt('Each worry gets an answer with <b>proof</b>: payback in about {0} months, a till link already running elsewhere, a short training video.', PAYM), run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec ' + OS); worries(a, true); opts(a, true);
        }, wait: 4000 },
        { line: N.at('pr2'), say: 'They name the <b>risk</b> before the client does: December is the busy season, so the start moves to February.', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec risk ' + OS); worries(a, true); opts(a, true);
        }, wait: 3600 },
        { line: N.at('nx', 'nx1'), say: 'They leave with a <b>small, dated next step</b>: a 2-store pilot, a decision date and an owner on each side.', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec risk next ' + OS); worries(a, true); opts(a, true); a.flash('psk4a-next');
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: 'A pitch is a conversation about their problem. <b>Their problem first, a clear recommendation, a concrete next step.</b>', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec risk next moral ' + OS); worries(a, true); opts(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 11. Presenting in Japan ======================= */
  (function () {
    var K = kit('psk4b-'), it = K.it;
    var N = notes('japan-presenting', [
      ['h', '# Presenting in Japan'],
      ['h1', 'Common patterns; every company is different'],
      ['', ''],
      ['nm', '# Nemawashi (根回し)'],
      ['nm1', '- Talk to each key person before the meeting'],
      ['nm2', '- Change the plan in private, not in the room'],
      ['', ''],
      ['ma', '# Materials (資料)'],
      ['ma1', '- A detailed handout, in Japanese, sent early'],
      ['ma2', '- Conclusion first (PREP: point, reason, example, point)'],
      ['', ''],
      ['mt', '# The meeting'],
      ['mt1', '- Business cards (名刺) with new attendees'],
      ['mt2', '- Often confirms a decision; no surprises'],
      ['mt3', '- Few questions in the room is not a “no”'],
      ['', ''],
      ['rg', '# Ringi (稟議)'],
      ['rg1', '- A written proposal approved up the chain'],
      ['rg2', '- Plan weeks for it in your timeline'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- The meeting confirms what nemawashi built']
    ]);
    /* org chart of Kawase Logistics: [key, label, x, y] */
    var ORG = [
      ['ex', 'Director (役員)', 150, 30],
      ['dh', 'Division head (本部長)', 150, 102],
      ['it', 'IT manager (部長)', 40, 174],
      ['fi', 'Finance manager (部長)', 290, 174],
      ['sc', 'Section chief (課長) Mr Endo', 40, 246]
    ];
    var NW = 160;
    var RINGI = ['sc', 'it', 'dh', 'ex'];
    var WEEKS = [['Nemawashi', 3], ['Meeting', 1], ['Ringi', 2]];
    var TOTAL = WEEKS.reduce(function (s, w) { return s + w[1]; }, 0);
    if (TOTAL !== 6 || RINGI.length !== 4 || ORG.length !== 5) throw new Error('japan-presenting: data drifted');
    var pos = {}; ORG.forEach(function (o) { pos[o[0]] = o; });
    var mid = function (k) { return [pos[k][2] + NW / 2, pos[k][3] + 20]; };
    var line = function (id, f, t) { var p = mid(f), q = mid(t); return LL.wire('psk4b-' + id, 'M' + p[0] + ' ' + (p[1] + 20) + ' L' + q[0] + ' ' + (q[1] - 20), { marker: 'none' }); };
    var html = LL.svg(line('l0', 'ex', 'dh') + line('l1', 'dh', 'it') + line('l2', 'dh', 'fi') + line('l3', 'it', 'sc'));
    ORG.forEach(function (o) { html += it(o[0], o[2], o[3], o[1], { w: NW, h: 40, cls: 'psk-box gray psk4b-node' }); });
    html +=
      it('log', 460, 22, '<div class="hd">Priya’s nemawashi notes</div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n0"><span>Mr Endo</span><b>Supports it; worried about budget timing</b></div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n1"><span>IT</span><b>Wants a security review first</b></div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n2"><span>Finance</span><b>Split the cost over two fiscal years</b></div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n3"><span>Plan change</span><b>Phase 2 moves to April (new fiscal year)</b></div>', { w: 320, cls: 'card blue' }) +
      it('mat', 460, 200, '<span class="chip blue">Japanese handout, sent 3 days early</span> <span class="chip blue">Conclusion first</span>', { w: 320, cls: 'psk4b-chips' }) +
      it('meet', 460, 270, '<b>The meeting:</b> cards exchanged, plan presented, no surprises. Few questions in the room.', { w: 320, cls: 'psk-box green' }) +
      it('qa', 460, 270, '<b>Next day:</b> three questions arrive by email through Mr Endo. Priya answers in writing.', { w: 320, cls: 'psk-box purple' }) +
      it('doc', 206, 248, '<b>稟議書</b> Ringi', { w: 74, cls: 'psk-box amber psk4b-doc' }) +
      it('tl', 20, 346, '<div class="psk4b-bar">' + WEEKS.map(function (w, k) {
        return '<div class="psk4b-wk psk4b-w' + k + '" style="flex:' + w[1] + '">' + fmt('{0}: {1} wk', w[0], w[1]) + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'psk4b-tlx' }) +
      it('tot', 20, 316, fmt('{0} weeks to approval', TOTAL), { cls: 'psk-tag amber' }) +
      I('psk4b-moral', 0, 398, moralHtml('The meeting confirms what nemawashi built'), { w: 800, cls: 'moral hidden' });
    var NODES = ORG.map(function (o) { return o[0]; }).join(' ');
    var LINES = 'l0 l1 l2 l3';
    var node = function (a, k, t) { a.rm('psk4b-' + k, TONES); a.add('psk4b-' + k, t); };
    var notesUpTo = function (a, n) { for (var j = 0; j < 4; j++) { if (j < n) a.rm('psk4b-n' + j, 'psk4b-off'); else a.add('psk4b-n' + j, 'psk4b-off'); } };
    var tones = function (a, map) { ORG.forEach(function (o) { node(a, o[0], map[o[0]] || 'gray'); }); };
    var GREEN_ALL = { ex: 'green', dh: 'green', it: 'green', fi: 'green', sc: 'green' };
    var stamps = function (a, n) {
      RINGI.forEach(function (k, j) { if (j < n) a.add('psk4b-' + k, 'psk4b-stamp'); else a.rm('psk4b-' + k, 'psk4b-stamp'); });
      var at = pos[RINGI[Math.max(0, Math.min(n, RINGI.length) - 1)]];
      a.move('psk4b-doc', at[2] + NW + 6, at[3] + 2);
    };
    var base = function (a) { a.draw(K.P(LINES)); };
    S.push({
      level: 'pro', id: 'japan-presenting', title: 'Presenting in Japan', pillar: 'Japan', file: 'japan-presenting.md',
      tag: 'Nemawashi before the meeting, detailed materials sent early, and time for the <b>ringi</b>: how many Japanese companies decide.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Priya from Sakura Systems proposes a cloud move to Kawase Logistics. In many Japanese companies, the big meeting <b>confirms</b> a decision rather than makes it.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES); base(a); tones(a, {}); notesUpTo(a, 0); stamps(a, 0);
        }, wait: 4000 },
        { line: N.at('nm', 'nm1'), say: '<b>Nemawashi</b> first: one-to-one talks before the meeting. Mr Endo, her counterpart, supports the idea but worries about budget timing.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log'); base(a); tones(a, { sc: 'green' }); notesUpTo(a, 1);
        }, wait: 4000 },
        { line: N.at('nm1'), say: 'With Mr Endo, she visits the IT and finance managers. IT wants a security review; finance wants the cost split over two fiscal years.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log'); base(a); tones(a, { sc: 'green', it: 'amber', fi: 'amber' }); notesUpTo(a, 3);
        }, wait: 4000 },
        { line: N.at('nm2'), say: 'Kawase’s fiscal year starts in April, as at many Japanese companies. Priya moves phase 2 there and adds the review, <b>in private</b>, before the meeting.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log'); base(a); tones(a, { sc: 'green', it: 'green', fi: 'green', dh: 'green' }); notesUpTo(a, 4);
        }, wait: 4200 },
        { line: N.at('ma', 'ma1', 'ma2'), say: 'Materials: a <b>detailed handout in Japanese</b>, sent days early, because many attendees read it closely beforehand. The slides start with the conclusion.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat'); base(a); tones(a, { sc: 'green', it: 'green', fi: 'green', dh: 'green' }); notesUpTo(a, 4);
        }, wait: 4000 },
        { line: N.at('mt', 'mt1', 'mt2'), say: 'At the meeting she exchanges business cards with new attendees and presents. Thanks to nemawashi, there are <b>no surprises</b> in the room.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat meet'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4);
        }, wait: 4000 },
        { line: N.at('mt3'), say: 'Few questions came in the room, and that was not a no. The next day, questions arrive through Mr Endo, and she answers <b>in writing</b>.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4);
        }, wait: 4000 },
        { line: N.at('rg', 'rg1'), say: 'Then the <b>ringi</b>: a written proposal that goes up the chain, each manager adding a stamp or an e-approval.', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa doc'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4);
          stamps(a, 1); a.later(700, function () { stamps(a, 2); }); a.later(1400, function () { stamps(a, 3); }); a.later(2100, function () { stamps(a, 4); });
        }, wait: 4200 },
        { line: N.at('rg2'), say: fmt('{0} weeks from the first talk to approval. It feels slow, but by then everyone has already agreed, so there is less pushback later.', TOTAL), run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa doc tl tot'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4); stamps(a, 4);
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: 'Talk to people early, send detailed materials, read silence with care, plan for the ringi. <b>The meeting confirms what nemawashi built.</b>', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa doc tl tot moral'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4); stamps(a, 4);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. When Things Go Wrong ======================= */
  (function () {
    var K = kit('psk4c-'), it = K.it;
    var N = notes('when-it-goes-wrong', [
      ['h', '# When Things Go Wrong'],
      ['h1', 'Something will fail one day; plan for it'],
      ['', ''],
      ['bf', '# Before: a backup for each risk'],
      ['bf1', '- Projector or laptop → PDF on a USB stick and online'],
      ['bf2', '- Live demo → a recorded video of it'],
      ['bf3', '- Time cut → the one-slide version'],
      ['', ''],
      ['du', '# During: stay calm, say it, switch'],
      ['du1', '- Name it in one line, then switch'],
      ['du2', '- Don’t apologise for minutes; keep going'],
      ['du3', '- Keep talking to the people, not the laptop'],
      ['', ''],
      ['hq', '# Hard questions'],
      ['hq1', '- Agree with what is true; correct what is not'],
      ['hq2', '- Offer to go deeper after the session'],
      ['', ''],
      ['af', '# After'],
      ['af1', '- Follow up on every promise within a day'],
      ['af2', '- Add what failed to your checklist'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Plan B before the talk, calm words during it']
    ]);
    var TALK = 20;
    /* [minute, what failed, backup, seconds lost] */
    var INC = [[3, 'Projector: no signal', 'PDF from USB on the venue laptop', 40], [9, 'Live demo: server error', 'Recorded demo video', 20], [15, 'Host: “3 minutes left”', 'One-slide version', 0]];
    var LOST = INC.reduce(function (s, i) { return s + i[3]; }, 0);
    if (LOST !== 60 || INC.length !== 3 || INC[2][0] + 3 >= TALK) throw new Error('when-it-goes-wrong: data drifted');
    var X0 = 20, TW = 760, mx = function (m) { return Math.round(X0 + m / TALK * TW); };
    var html = it('risks', 20, 22, '<div class="hd">Ken’s backup plan</div>' +
      INC.map(function (i, k) { return '<div class="psk-row"><span>' + ['Projector or laptop', 'Live demo', 'Time cut'][k] + '</span><b>' + ['PDF on USB and online', 'Recorded video', 'One-slide version'][k] + '</b></div>'; }).join('') +
      '<div class="psk-row"><span>Wi-Fi</span><b>Offline copy, phone hotspot</b></div>', { w: 330, cls: 'card blue' });
    html += it('tl', X0, 280, '<div class="psk4c-axis"></div>' + [0, 5, 10, 15, 20].map(function (m) {
      return '<span class="psk4c-tk" style="left:' + Math.round(m / TALK * 100) + '%">' + fmt('{0} min', m) + '</span>';
    }).join(''), { w: TW, h: 40, cls: 'psk4c-tl' });
    INC.forEach(function (i, k) {
      html += it('x' + k, mx(i[0]) - 7, 283, '', { w: 14, h: 14, cls: 'psk4c-dot red' });
      html += it('e' + k, Math.min(800 - 196, Math.max(4, mx(i[0]) - 90)), 186, '<b id="psk4c-et' + k + '">' + fmt('Min {0}: {1}', i[0], i[1]) + '</b><div class="psk-cap" id="psk4c-eb' + k + '"></div>', { w: 180, cls: 'psk-box red psk4c-ev' });
    });
    html +=
      it('say', 370, 22, '“Small hitch with the projector. Let’s carry on from the PDF.”', { w: 200, cls: 'psk-box green psk4c-say' }) +
      it('x3', mx(17) - 7, 283, '', { w: 14, h: 14, cls: 'psk4c-dot amber' }) +
      it('hq', 370, 22, '<b>Q (min 17):</b> “Your last release broke our reports!”<div class="psk-cap" id="psk4c-ha">…</div>', { w: 410, cls: 'psk-box amber' }) +
      it('after', 20, 330, '<b>After:</b> report walkthrough booked the next day · checklist: “bring my own USB-C to HDMI adapter”', { w: 560, cls: 'psk-box purple' }) +
      it('lost', 600, 330, fmt('Time lost: <b>{0} s</b> of {1} min', LOST, TALK), { w: 180, cls: 'psk-box green' }) +
      I('psk4c-moral', 0, 398, moralHtml('Plan B before the talk, calm words during it'), { w: 800, cls: 'moral hidden' });
    var HA = 'You’re right, the March release had a bug in report exports. It was fixed in two days. I’ll walk your team through it after this session.';
    /* events: state per incident: 0 hidden, 1 failed (red), 2 recovered (green) */
    var ev = function (a, states) {
      INC.forEach(function (i, k) {
        var s = states[k] || 0;
        a.rm('psk4c-e' + k + ' psk4c-x' + k, TONES); a.add('psk4c-e' + k + ' psk4c-x' + k, s === 2 ? 'green' : 'red');
        a.text('psk4c-eb' + k, s === 2 ? fmt('→ {0} ({1} s lost)', i[2], i[3]) : 'What now?');
      });
    };
    var shown = function (states) {
      var out = '';
      states.forEach(function (s, k) { if (s) out += ' e' + k + ' x' + k; });
      return out;
    };
    S.push({
      level: 'pro', id: 'when-it-goes-wrong', title: 'When Things Go Wrong', pillar: 'Resilience', file: 'when-it-goes-wrong.md',
      tag: 'Projector dies, demo breaks, time is cut: a <b>backup for each risk</b> and a calm one-liner keep the talk on track.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Ken gives a {0}-minute product demo at a client’s event. The day before, he lists what could fail.', TALK), run: function (a) {
          K.paint(a, 'tl'); ev(a, []);
        }, wait: 3400 },
        { line: N.at('bf', 'bf1', 'bf2', 'bf3'), say: 'Each risk gets a <b>backup</b>: the deck as a PDF on a USB stick and online, a recorded demo, a one-slide version, an offline copy.', run: function (a) {
          K.paint(a, 'tl risks'); ev(a, []); a.flash('psk4c-risks');
        }, wait: 4000 },
        { line: N.at('du'), say: fmt('Minute {0}: the projector shows no signal. Ken has seconds to decide.', INC[0][0]), run: function (a) {
          K.paint(a, 'tl risks' + shown([1])); ev(a, [1]);
        }, wait: 3200 },
        { line: N.at('du1', 'du2'), say: fmt('He names it in one line and switches to the PDF on the venue laptop: <b>{0} s</b> lost, no long apology.', INC[0][3]), run: function (a) {
          K.paint(a, 'tl risks say' + shown([2])); ev(a, [2]);
        }, wait: 3800 },
        { line: N.at('bf2', 'du3'), say: fmt('Minute {0}: the live demo hits a server error. He plays the <b>recorded demo</b> and keeps talking to the room, not to the laptop.', INC[1][0]), run: function (a) {
          K.paint(a, 'tl risks say' + shown([2, 1])); ev(a, [2, 1]); a.later(1500, function () { ev(a, [2, 2]); });
        }, wait: 4200 },
        { line: N.at('bf3'), say: fmt('Minute {0}: the host signals three minutes left. Ken jumps to his <b>one-slide version</b> and makes his ask.', INC[2][0]), run: function (a) {
          K.paint(a, 'tl risks' + shown([2, 2, 1])); ev(a, [2, 2, 1]); a.later(1400, function () { ev(a, [2, 2, 2]); });
        }, wait: 4000 },
        { line: N.at('hq', 'hq1', 'hq2'), say: 'Minute 17, a hard question in public. He <b>agrees with what is true</b>, corrects what is not, and offers a follow-up.', run: function (a) {
          K.paint(a, 'tl risks hq x3' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', '…');
          a.later(1200, function () { a.text('psk4c-ha', HA); });
        }, wait: 4600 },
        { line: N.at('af', 'af1', 'af2'), say: 'After the talk he books the walkthrough for the next day, and adds “bring my own adapter” to his checklist.', run: function (a) {
          K.paint(a, 'tl risks hq x3 after' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', HA);
        }, wait: 3800 },
        { line: N.at('bf', 'du'), say: fmt('Three failures cost him <b>{0} seconds</b>. Without a plan B, the same day could have ended the demo.', LOST), run: function (a) {
          K.paint(a, 'tl risks hq x3 after lost' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', HA); a.flash('psk4c-lost');
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: 'Things will go wrong one day. <b>Plan B before the talk, calm words during it.</b>', run: function (a) {
          K.paint(a, 'tl risks hq x3 after lost moral' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', HA);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-pitch': {
      facts: [
        ['Discovery', 'Calls or workshops before the pitch to learn the client’s problem, goals and people'],
        ['Stakeholders', 'The decision maker, the users and the people who could block it, such as IT'],
        ['Value case', 'Simple math the client can check: time or money saved per year'],
        ['Options with a recommendation', 'Two or three choices at different prices, and the one you advise'],
        ['Next step', 'A small, dated commitment such as a pilot, with an owner on each side']
      ],
      pitfalls: [
        'Opening with your company history and logo slide.',
        'One option only: the client can only say yes or no.',
        'Value claims the client cannot check.',
        'Hiding risks until the contract stage.',
        'Talking for the whole slot and leaving no time for discussion.'
      ],
      uses: [
        'Proposals and competitive pitches for consulting or IT projects.',
        'Internal pitches for budget from another department.',
        'Renewal meetings where the client compares you with others.'
      ],
      interview: [
        { q: 'How do you prepare a client pitch?', a: 'I run discovery to learn who decides, who uses it and what each person worries about. I open with their situation in their words, show value they can check, offer two or three options with a recommendation, answer each concern with proof, name the risks, and propose a dated next step.' },
        { q: 'Why offer more than one option?', a: 'It turns a yes-or-no choice into “which one?”, shows the trade-offs openly, and lets the client choose the level of investment that fits, while my recommendation guides them.' }
      ]
    },
    'japan-presenting': {
      facts: [
        ['根回し nemawashi', 'Informal one-to-one talks to build agreement before a formal meeting'],
        ['稟議 ringi', 'A written proposal circulated for approval by managers up the chain, often with stamps or e-approvals'],
        ['資料 shiryō', 'Meeting materials; detailed handouts are common and often read before the meeting'],
        ['名刺交換 meishi kōkan', 'The exchange of business cards, usually at the start of a first meeting'],
        ['PREP', 'Point, reason, example, point: a conclusion-first pattern widely taught in Japanese business writing'],
        ['Fiscal year', 'Many Japanese companies and the government use an April–March fiscal year']
      ],
      pitfalls: [
        'Bringing a new idea to the formal meeting with no nemawashi: people cannot agree in public without preparation.',
        'Reading silence as agreement, or as rejection: check later, one to one.',
        'Sending only a slide deck with a few words when readers expect detail.',
        'Pushing for a decision in the room when the company decides through the ringi.',
        'Treating these patterns as fixed rules: start-ups and foreign-owned firms in Japan may work differently.'
      ],
      uses: [
        'Proposals to Japanese clients and partners.',
        'Internal proposals inside a Japanese company.',
        'Planning project timelines that include approval steps.'
      ],
      interview: [
        { q: 'You must win approval for a project at a Japanese client. How do you plan it?', a: 'I map the decision chain with my counterpart, hold nemawashi talks with each key person, adjust the plan to their concerns before the meeting, send a detailed Japanese handout in advance, present conclusion first, follow up on questions in writing, and plan time for the ringi.' },
        { q: 'Nobody asked questions after your presentation in Tokyo. What do you do?', a: 'I do not assume agreement. I ask my counterpart for feedback afterwards, offer to answer questions by email, and check one to one with the key people.' }
      ]
    },
    'when-it-goes-wrong': {
      facts: [
        ['Plan B', 'A prepared fallback for each likely failure: PDF, recorded demo, one-slide version'],
        ['One-liner', 'A short, calm sentence that names the problem and moves on'],
        ['Recorded demo', 'A video of the demo working, used when the live system fails'],
        ['Agree and correct', 'Accept the true part of a criticism, correct the rest with facts'],
        ['Checklist', 'A list you update after every talk with what went wrong']
      ],
      pitfalls: [
        'Fixing the problem on stage for minutes while the room waits.',
        'Long apologies that make a small problem feel big.',
        'Arguing with a critic in public.',
        'Promising a follow-up and forgetting it.',
        'A live demo with no recording as a backup.'
      ],
      uses: [
        'Conference talks and client events with unknown equipment.',
        'Live product demos.',
        'Town-hall meetings where hard questions are likely.'
      ],
      interview: [
        { q: 'Your live demo crashes in front of a client. What do you do?', a: 'I say it in one calm line, switch to the recorded demo I prepared, and keep explaining the value to the people. Afterwards I offer a live session once it is fixed and find out what failed.' },
        { q: 'Someone criticises your product in front of the room. How do you respond?', a: 'I listen to the end, agree with what is true, correct what is not with facts, and offer to go into detail after the session so the talk can continue.' }
      ]
    }
  });
})();
