/* Data Structures track — real-world lessons (level 'pro'): undo/redo, room booking,
 * choosing a structure, memory vs speed. Stage 800 x 450; step `line` is 0-indexed.
 * Every number on stage is computed from the fixed data below and checked, and every step
 * sets its end state so fast-forward (a.instant) lands on the same picture as playback.
 * Every class and element id is prefixed dds-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var P = 'dds-p-';
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var pid = function (list) { return list.map(function (x) { return P + x; }).join(' '); };
  /* 1234567 -> "1,234,567" (deterministic, no locale) */
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var lg2 = function (n) { return Math.ceil(Math.log(n) / Math.LN2); };
  var same = function (x, y) { return x.join() === y.join(); };

  var S = [];

  /* ======================= 1. Undo & Redo (two stacks) ======================= */
  var UR_LIMIT = 3, UR_REAL_LIMIT = 100;
  var UR_OPS = {
    A: { label: 'type “Hi”', t: 'blue' },
    B: { label: 'type “ there”', t: 'green' },
    C: { label: 'bold all', t: 'purple' },
    D: { label: 'type “!”', t: 'amber' },
    E: { label: 'type “ :)”', t: 'gray' }
  };
  var UR_KEYS = ['A', 'B', 'C', 'D', 'E'];
  /* the note's text for each sequence of applied edits (keys are edit keys, not text) */
  var UR_DOC = { '': '', A: 'Hi', AB: 'Hi there', ABC: '<b>Hi there</b>', ABD: 'Hi there!', ABDE: 'Hi there! :)' };
  var UR_SCRIPT = [['do', 'A'], ['do', 'B'], ['do', 'C'], ['undo'], ['undo'], ['redo'], ['do', 'D'], ['do', 'E']];
  /* simulate History.java: stacks are listed bottom -> top */
  var UR_ST = (function () {
    var st = { undo: [], redo: [], applied: [], gone: [], last: '' }, out = [JSON.parse(JSON.stringify(st))];
    UR_SCRIPT.forEach(function (c) {
      st.gone = [];
      if (c[0] === 'do') {
        st.applied.push(c[1]); st.undo.push(c[1]);
        st.gone = st.redo.map(function (k) { return [k, 'redo']; }); st.redo = [];
        if (st.undo.length > UR_LIMIT) st.gone.push([st.undo.shift(), 'undo']);
        st.last = c[1];
      } else if (c[0] === 'undo') {
        var u = st.undo.pop();
        if (st.applied.pop() !== u) throw new Error('dst-undo-redo: revert order');
        st.redo.push(u); st.last = u;
      } else {
        var r = st.redo.pop();
        st.applied.push(r); st.undo.push(r); st.last = r;
      }
      out.push(JSON.parse(JSON.stringify(st)));
    });
    return out;
  })();
  if (!same(UR_ST[3].undo, ['A', 'B', 'C']) || !same(UR_ST[5].redo, ['C', 'B']) || !same(UR_ST[6].undo, ['A', 'B']) ||
      !same(UR_ST[7].redo, []) || !same(UR_ST[7].gone[0], ['C', 'redo']) || !same(UR_ST[8].undo, ['B', 'D', 'E']) ||
      !same(UR_ST[8].gone[0], ['A', 'undo']) || UR_DOC[UR_ST[8].applied.join('')] === undefined) throw new Error('dst-undo-redo: data');
  /* memory: full snapshots vs edit objects for a 100-step history */
  var UR_SNAP_KB = 200, UR_EDIT_B = 40;
  var UR_SNAP_TOTAL = UR_REAL_LIMIT * UR_SNAP_KB, UR_EDIT_TOTAL = UR_REAL_LIMIT * UR_EDIT_B;
  if (UR_SNAP_TOTAL !== 20000 || UR_EDIT_TOTAL !== 4000) throw new Error('dst-undo-redo: memory');

  var UR_TUBE = { undo: 390, redo: 600 }, UR_BOT = 306;
  var urY = function (i) { return UR_BOT - 6 - (i + 1) * 52; };
  var urPaint = function (a, n, actLabel) {
    var st = UR_ST[n];
    UR_KEYS.forEach(function (k) {
      var id = P + 'ur-' + k, ui = st.undo.indexOf(k), ri = st.redo.indexOf(k);
      a.rm(id, 'dim glow');
      if (ui >= 0) { a.show(id); a.move(id, UR_TUBE.undo + 7, urY(ui)); }
      else if (ri >= 0) { a.show(id); a.move(id, UR_TUBE.redo + 7, urY(ri)); }
      else {
        var g = st.gone.filter(function (x) { return x[0] === k; })[0];
        if (g) {
          a.move(id, UR_TUBE[g[1]] + 7, UR_BOT + 14); a.add(id, 'dim');
          a.later(900, function () { a.hide(id); });
        } else a.hide(id);
      }
    });
    if (st.last && (st.undo.indexOf(st.last) >= 0 || st.redo.indexOf(st.last) >= 0)) a.add(P + 'ur-' + st.last, 'glow');
    var doc = UR_DOC[st.applied.join('')];
    a.text(P + 'ur-txt', doc ? doc + '<i class="dds-p-caret"></i>' : '<i class="dds-p-caret"></i>');
    a.text(P + 'ur-nu', String(st.undo.length));
    a.text(P + 'ur-nr', String(st.redo.length));
    a.text(P + 'ur-act', actLabel);
  };

  S.push({
    level: 'pro', id: 'dst-undo-redo', title: 'Undo & Redo in an Editor', pillar: 'Stacks at work', file: 'History.java',
    tag: 'The note app <b>Inkpad</b> builds undo and redo from <b>two stacks</b>, clears redo on every new edit, and caps the history.',
    code: [
      '// Edit: apply() and revert() one change',
      'Deque<Edit> undo = new ArrayDeque<>();',
      'Deque<Edit> redo = new ArrayDeque<>();',
      'final int LIMIT = 3;            // app: 100',
      '',
      'void perform(Edit e) {',
      '    e.apply(doc);',
      '    undo.push(e);  redo.clear();',
      '    if (undo.size() > LIMIT)',
      '        undo.removeLast();      // oldest',
      '}',
      '',
      'void undo() {',
      '    if (undo.isEmpty()) return;',
      '    Edit e = undo.pop();',
      '    e.revert(doc);',
      '    redo.push(e);',
      '}',
      'void redo() {',
      '    if (redo.isEmpty()) return;',
      '    Edit e = redo.pop();',
      '    e.apply(doc);',
      '    undo.push(e);',
      '}'
    ].join('\n'),
    html: svg() +
      I(P + 'ur-doc', 20, 40, '<div class="hd">Inkpad · note.txt</div>' +
        '<div class="dds-p-page" id="' + P + 'ur-txt"><i class="dds-p-caret"></i></div>' +
        '<div class="field"><i>last action</i><b id="' + P + 'ur-act">–</b></div>', { w: 330, cls: 'card blue hidden' }) +
      ['undo', 'redo'].map(function (s) {
        return I(P + 'ur-t' + s, UR_TUBE[s], 110, '', { w: 170, h: UR_BOT - 110, cls: 'dds-p-tube hidden' }) +
          I(P + 'ur-l' + s, UR_TUBE[s], 82, (s === 'undo' ? 'undo stack' : 'redo stack') +
            ' · <b id="' + P + 'ur-n' + s.charAt(0) + '">0</b>', { w: 170, cls: 'label dds-p-tl hidden' });
      }).join('') +
      UR_KEYS.map(function (k) {
        return I(P + 'ur-' + k, UR_TUBE.undo + 7, urY(0), UR_OPS[k].label, { w: 156, cls: 'card dds-p-plate ' + UR_OPS[k].t + ' hidden' });
      }).join('') +
      I(P + 'ur-bug', 20, 196, '<div class="hd">Bug #212 · Inkpad v1</div>' +
        '<p class="dds-p-p">v1 had no <code>redo.clear()</code>. Redo then re-applied “bold” to text it had never seen, and the note was corrupted.</p>',
        { w: 330, cls: 'card red hidden' }) +
      I(P + 'ur-mem', 20, 196, '<div class="hd">history of ' + UR_REAL_LIMIT + ' steps</div>' +
        '<div class="field"><i>full copies · ' + UR_SNAP_KB + ' KB each</i><b>' + fmt(UR_SNAP_TOTAL) + ' KB</b></div>' +
        '<div class="field"><i>Edit objects · ~' + UR_EDIT_B + ' B each</i><b>' + fmt(UR_EDIT_TOTAL) + ' B</b></div>',
        { w: 330, cls: 'card green dds-p-math hidden' }) +
      moral('ur-moral', 392, 'Two stacks give undo and redo in O(1); a new edit clears redo'),
    steps: [
      { line: [1, 2], say: 'Inkpad keeps two stacks: <b>undo</b> holds the edits you made, <b>redo</b> holds the edits you took back.', run: function (a) {
        a.show(pid(['ur-doc', 'ur-tundo', 'ur-tredo', 'ur-lundo', 'ur-lredo']));
        urPaint(a, 0, '–');
      }, wait: 2600 },
      { line: [5, 6, 7], say: 'Each edit is applied once and pushed on the undo stack: type “Hi”, type “ there”, then bold.', run: function (a) {
        [1, 2, 3].forEach(function (n, j) {
          a.later(j * 700, function () { urPaint(a, n, 'perform: ' + UR_OPS[UR_ST[n].last].label); });
        });
      }, wait: 3200 },
      { line: [14, 15, 16], say: '<code>undo()</code> pops the top edit (bold), reverts it, and pushes it on the redo stack.', run: function (a) {
        a.send(P + 'ur-C', P + 'ur-tredo', 'undo');
        urPaint(a, 4, 'undo: ' + UR_OPS.C.label);
      }, wait: 2800 },
      { line: [14, 15, 16], say: 'Undo again: “ there” is reverted and moves across. The redo stack mirrors what you took back.', run: function (a) {
        urPaint(a, 5, 'undo: ' + UR_OPS.B.label);
      }, wait: 2600 },
      { line: [20, 21, 22], say: '<code>redo()</code> pops “ there” from redo, applies it again, and pushes it back on undo.', run: function (a) {
        urPaint(a, 6, 'redo: ' + UR_OPS.B.label);
      }, wait: 2600 },
      { line: [7], say: 'Now the user types “!”. A new edit starts a new branch of history, so <code>redo.clear()</code> throws “bold” away.', run: function (a) {
        a.hide(P + 'ur-bug');
        urPaint(a, 7, 'perform: ' + UR_OPS.D.label);
      }, wait: 3000 },
      { line: [7], say: 'Inkpad v1 skipped that line. Bug #212: redo re-applied “bold” to text it never saw and corrupted the note.', run: function (a) {
        a.show(P + 'ur-bug'); a.flash(P + 'ur-bug', 'shake');
      }, wait: 3200 },
      { line: [3, 8, 9], say: 'History is capped (<code>LIMIT = 3</code> here, ' + UR_REAL_LIMIT + ' in the app). A 4th edit pushes the oldest, “Hi”, off the bottom with <code>removeLast()</code>.', run: function (a) {
        a.hide(P + 'ur-bug');
        urPaint(a, 8, 'perform: ' + UR_OPS.E.label);
      }, wait: 3400 },
      { line: [0], say: 'Why store edits, not copies? ' + UR_REAL_LIMIT + ' copies of a ' + UR_SNAP_KB + ' KB note take ' + fmt(UR_SNAP_TOTAL) + ' KB; ' + UR_REAL_LIMIT + ' small Edit objects take about ' + fmt(UR_EDIT_TOTAL) + ' bytes.', run: function (a) {
        a.hide(P + 'ur-bug'); a.show(P + 'ur-mem'); a.flash(P + 'ur-mem');
      }, wait: 3600 },
      { line: [7], say: 'Push, pop and clear are all cheap, so undo stays instant however long you type.', run: function (a) {
        a.show(P + 'ur-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Booking without overlaps (TreeMap floor/ceiling) ======================= */
  var BK_T0 = 540, BK_T1 = 1080, BK_X0 = 76, BK_X1 = 756;
  var bkX = function (t) { return BK_X0 + (t - BK_T0) * (BK_X1 - BK_X0) / (BK_T1 - BK_T0); };
  var hm = function (m) { return Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var span = function (b) { return hm(b[0]) + '–' + hm(b[1]); };
  /* [start, end, element key]; minutes from midnight */
  var BK_INIT = [[540, 600, 0], [630, 720, 1], [780, 840, 2], [900, 990, 3], [1020, 1080, 4]];
  var BK_REQ = [[720, 780], [870, 930], [570, 630]];
  var bkSort = function (l) { return l.slice().sort(function (x, y) { return x[0] - y[0]; }); };
  var bkCheck = function (list, s, e) {
    var f = -1, c = -1;
    list.forEach(function (b, i) { if (b[0] <= s) f = i; if (c < 0 && b[0] >= s) c = i; });
    return { f: f, c: c, okF: f < 0 || list[f][1] <= s, okC: c < 0 || list[c][0] >= e };
  };
  var BK0 = bkSort(BK_INIT);
  var BK_R = [bkCheck(BK0, BK_REQ[0][0], BK_REQ[0][1])];
  var BK1 = bkSort(BK0.concat([[BK_REQ[0][0], BK_REQ[0][1], 5]]));
  BK_R.push(bkCheck(BK1, BK_REQ[1][0], BK_REQ[1][1]), bkCheck(BK1, BK_REQ[2][0], BK_REQ[2][1]));
  /* the slow v1 check: any booking with b.start < end && start < b.end */
  var bkSlow = function (list, s, e) { return list.every(function (b) { return !(b[0] < e && s < b[1]); }); };
  if (!(BK_R[0].okF && BK_R[0].okC) || !(BK_R[1].okF && !BK_R[1].okC) || !(!BK_R[2].okF && BK_R[2].okC) ||
      BK_R[0].f !== 1 || BK_R[0].c !== 2 || BK_R[1].f !== 3 || BK_R[1].c !== 4 || BK_R[2].f !== 0 || BK_R[2].c !== 1 ||
      !bkSlow(BK0, 720, 780) || bkSlow(BK1, 870, 930) || bkSlow(BK1, 570, 630) || BK1.length !== 6) throw new Error('dst-booking-intervals: data');
  var BK_YEAR = 2000, BK_LG = lg2(BK_YEAR), BK_FAST = 2 * BK_LG, BK_GAIN = Math.round(BK_YEAR / BK_FAST);
  if (BK_LG !== 11 || BK_FAST !== 22 || BK_GAIN !== 91) throw new Error('dst-booking-intervals: cost');

  var BK_LANE_Y = 54, BK_REQ_Y = 138, BK_KEY_Y = 192;
  var bkKeyX = function (i) { return 160 + i * 84; };
  var bkAll = range(6).map(function (k) { return P + 'bk' + k + ' ' + P + 'bkk' + k; }).join(' ');
  /* lay out the stored bookings and their sorted TreeMap keys */
  var bkLay = function (a, list) {
    list.forEach(function (b, i) { a.show(P + 'bk' + b[2] + ' ' + P + 'bkk' + b[2]); a.move(P + 'bkk' + b[2], bkKeyX(i), BK_KEY_Y); });
    a.rm(bkAll, 'glow dim');
  };
  /* show request r; phase 0 = request only, 1 = floor checked, 2 = both checked */
  var bkReq = function (a, r, list, phase) {
    var q = BK_REQ[r], res = BK_R[r], id = P + 'bk-rq';
    a.show(id); a.move(id, bkX(q[0]), BK_REQ_Y + 4); a.css(id, 'width', (bkX(q[1]) - bkX(q[0]) - 3) + 'px');
    a.text(id, hm(q[0]));
    a.text(P + 'bk-h', 'book(' + hm(q[0]) + ', ' + hm(q[1]) + ')');
    a.rm(bkAll, 'glow');
    var fb = list[res.f], cb = list[res.c];
    a.text(P + 'bk-f', phase >= 1 ? span(fb) + (res.okF ? ' ✓' : ' ✗') : '–');
    tone(a, P + 'bk-f', phase >= 1 ? (res.okF ? 'green' : 'red') : null);
    a.text(P + 'bk-c', phase >= 2 ? span(cb) + (res.okC ? ' ✓' : ' ✗') : '–');
    tone(a, P + 'bk-c', phase >= 2 ? (res.okC ? 'green' : 'red') : null);
    if (phase === 1) a.add(P + 'bk' + fb[2] + ' ' + P + 'bkk' + fb[2], 'glow');
    if (phase === 2) a.add(P + 'bk' + cb[2] + ' ' + P + 'bkk' + cb[2], 'glow');
    var ok = res.okF && res.okC;
    a.text(P + 'bk-v', phase >= 2 || (phase === 1 && !res.okF) ? (ok ? 'booked' : 'rejected') : '…');
    tone(a, P + 'bk-v', phase >= 2 || (phase === 1 && !res.okF) ? (ok ? 'green' : 'red') : null);
    tone(a, id, phase === 0 ? 'amber' : phase === 1 ? (res.okF ? 'amber' : 'red') : ok ? 'green' : 'red');
  };

  S.push({
    level: 'pro', id: 'dst-booking-intervals', title: 'Booking without Overlaps', pillar: 'Ordered map', file: 'RoomBook.java',
    tag: '<b>Deskly</b> checks a meeting-room request against only its two <b>neighbours</b> in a sorted map, instead of every booking.',
    code: [
      '// start minute -> end minute, by start',
      'TreeMap<Integer, Integer> booked =',
      '    new TreeMap<>();',
      '',
      'boolean book(int start, int end) { // [s,e)',
      '    var prev = booked.floorEntry(start);',
      '    if (prev != null',
      '            && prev.getValue() > start)',
      '        return false;   // prev runs into us',
      '    var next = booked.ceilingEntry(start);',
      '    if (next != null && next.getKey() < end)',
      '        return false;   // we run into next',
      '    booked.put(start, end);     // O(log n)',
      '    return true;',
      '}',
      '// v1 scanned every booking: O(n)',
      'boolean bookSlow(int start, int end) {',
      '    for (var b : booked.entrySet())',
      '        if (b.getKey() < end',
      '                && start < b.getValue())',
      '            return false;',
      '    booked.put(start, end);',
      '    return true;',
      '}'
    ].join('\n'),
    html: svg() +
      I(P + 'bk-room', 6, BK_LANE_Y + 14, 'Maple', { w: 62, cls: 'label dds-p-rl hidden' }) +
      I(P + 'bk-lane', BK_X0, BK_LANE_Y, '', { w: BK_X1 - BK_X0, h: 48, cls: 'dds-p-lane hidden' }) +
      range(10).map(function (h) {
        return I(P + 'bk-h' + h, bkX(BK_T0 + h * 60) - 20, BK_LANE_Y + 54, (9 + h) + ':00', { w: 40, cls: 'dds-p-hr hidden' });
      }).join('') +
      BK0.concat([[BK_REQ[0][0], BK_REQ[0][1], 5]]).map(function (b) {
        return I(P + 'bk' + b[2], bkX(b[0]), BK_LANE_Y + 6, hm(b[0]), { w: bkX(b[1]) - bkX(b[0]) - 3, h: 36, cls: 'dds-p-bar ' + (b[2] === 5 ? 'green' : 'blue') + ' hidden' }) +
          I(P + 'bkk' + b[2], bkKeyX(0), BK_KEY_Y, hm(b[0]), { w: 70, cls: 'chip dds-p-key ' + (b[2] === 5 ? 'green' : 'blue') + ' hidden' });
      }).join('') +
      I(P + 'bk-rl', 6, BK_REQ_Y + 12, 'request', { w: 62, cls: 'label dds-p-rl hidden' }) +
      I(P + 'bk-rlane', BK_X0, BK_REQ_Y, '', { w: BK_X1 - BK_X0, h: 42, cls: 'dds-p-lane dds-p-lane2 hidden' }) +
      I(P + 'bk-rq', bkX(720), BK_REQ_Y + 4, '', { w: 80, h: 34, cls: 'dds-p-bar amber hidden' }) +
      I(P + 'bk-kl', 6, BK_KEY_Y + 6, 'TreeMap keys', { w: 150, cls: 'label hidden' }) +
      I(P + 'bk-card', 20, 236, '<div class="hd" id="' + P + 'bk-h">book()</div>' +
        '<div class="field"><i>floorEntry(start)</i><b id="' + P + 'bk-f">–</b></div>' +
        '<div class="field"><i>ceilingEntry(start)</i><b id="' + P + 'bk-c">–</b></div>' +
        '<div class="field"><i>result</i><b id="' + P + 'bk-v">…</b></div>', { w: 370, cls: 'card purple dds-p-math hidden' }) +
      I(P + 'bk-cost', 410, 236, '<div class="hd">cost per request · one room, one year</div>' +
        '<div class="field"><i>bookings n</i><b>' + fmt(BK_YEAR) + '</b></div>' +
        '<div class="field"><i>v1: scan every booking</i><b>' + fmt(BK_YEAR) + ' checks</b></div>' +
        '<div class="field"><i>floor + ceiling: 2 × ⌈log₂ n⌉</i><b>' + BK_FAST + ' steps</b></div>', { w: 370, cls: 'card green dds-p-math hidden' }) +
      moral('bk-moral', 398, 'Sorted map + floor/ceiling = overlap check in O(log n)'),
    steps: [
      { line: [0, 1, 2], say: 'Deskly stores each room’s bookings in a <code>TreeMap</code> from start to end, kept sorted by start. Room Maple has ' + BK0.length + ' today.', run: function (a) {
        a.show(pid(['bk-room', 'bk-lane', 'bk-kl']) + ' ' + pid(range(10).map(function (h) { return 'bk-h' + h; })));
        bkLay(a, BK0); a.hide(P + 'bk5 ' + P + 'bkk5');
      }, wait: 2800 },
      { line: [4], say: 'A request for ' + span(BK_REQ[0]) + ' arrives. Bookings are half-open, <b>[start, end)</b>, so meetings that only touch do not clash.', run: function (a) {
        a.show(pid(['bk-rl', 'bk-rlane', 'bk-card']));
        bkReq(a, 0, BK0, 0);
      }, wait: 2800 },
      { line: [5, 6, 7, 8], say: '<code>floorEntry(12:00)</code> finds the booking that starts at or before 12:00: ' + span(BK0[BK_R[0].f]) + '. It ends at 12:00, not after, so no clash.', run: function (a) {
        bkReq(a, 0, BK0, 1);
      }, wait: 3200 },
      { line: [9, 10, 11], say: '<code>ceilingEntry(12:00)</code> finds the next booking: ' + span(BK0[BK_R[0].c]) + '. It starts at 13:00, not before our end, so no clash.', run: function (a) {
        bkReq(a, 0, BK0, 2);
      }, wait: 3200 },
      { line: [12, 13], say: 'Both neighbours are clear, so <code>put()</code> stores it in O(log n). Maple now has ' + BK1.length + ' bookings.', run: function (a) {
        bkReq(a, 0, BK0, 2);
        a.hide(P + 'bk-rq'); a.show(P + 'bk5 ' + P + 'bkk5'); a.flash(P + 'bk5');
        bkLay(a, BK1);
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Request ' + span(BK_REQ[1]) + ': the booking before it ends at 14:00 (fine), but the next starts at 15:00, before 15:30. Rejected.', run: function (a) {
        bkLay(a, BK1);
        bkReq(a, 1, BK1, 2);
        a.flash(P + 'bk-rq', 'shake');
      }, wait: 3400 },
      { line: [5, 6, 7, 8], say: 'Request ' + span(BK_REQ[2]) + ': the booking before it, ' + span(BK1[BK_R[2].f]) + ', runs past 9:30. The first check rejects it.', run: function (a) {
        bkLay(a, BK1);
        bkReq(a, 2, BK1, 1);
        a.flash(P + 'bk-rq', 'shake');
      }, wait: 3200 },
      { line: [5, 9], say: 'Stored bookings never overlap each other, so only the two neighbours of the new start can clash. Nothing further away needs a look.', run: function (a) {
        bkLay(a, BK1);
        bkReq(a, 2, BK1, 2);
        a.add(P + 'bk' + BK1[BK_R[2].f][2] + ' ' + P + 'bk' + BK1[BK_R[2].c][2], 'glow');
        BK1.forEach(function (b, i) { if (i !== BK_R[2].f && i !== BK_R[2].c) a.add(P + 'bk' + b[2], 'dim'); });
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19], say: 'Deskly v1 scanned every booking. With a year per room (n = ' + fmt(BK_YEAR) + ') that is ' + fmt(BK_YEAR) + ' checks per request; floor + ceiling need ' + BK_FAST + ' steps, about ' + BK_GAIN + '× less work.', run: function (a) {
        a.rm(bkAll, 'dim glow');
        a.show(P + 'bk-cost'); a.flash(P + 'bk-cost');
      }, wait: 3600 },
      { line: [12], say: 'Keep intervals sorted by start and check just the two neighbours.', run: function (a) {
        a.show(P + 'bk-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Choosing a structure (Parcelo) ======================= */
  var CH_N = 100000, CH_K = 50, CH_LG = lg2(CH_N);
  var CH_COLS = [
    { k: 'al', name: 'ArrayList', sub: 'unsorted' },
    { k: 'hm', name: 'HashMap', sub: 'by id' },
    { k: 'pq', name: 'PriorityQueue', sub: 'by due' },
    { k: 'tm', name: 'TreeMap', sub: 'by due' }
  ];
  /* steps per operation for each structure; rows in display order */
  var CH_ROWS = [
    { k: 'find', label: 'Find by tracking ID', cost: [CH_N / 2, 1, CH_N / 2, CH_N / 2], perSec: 3000 },
    { k: 'urgent', label: 'Show the most urgent', cost: [CH_N, CH_N, 1, CH_LG], perSec: 1500 },
    { k: 'range', label: 'Due 14:00–15:00, in order', cost: [CH_N, CH_N, CH_N, CH_LG + CH_K], perSec: 500 }
  ];
  var CH_ADD = { k: 'add', label: 'Add a parcel', cost: [1, 1, CH_LG, CH_LG], perSec: 100 };
  var argmin = function (l) { var b = 0; l.forEach(function (v, i) { if (v < l[b]) b = i; }); return b; };
  var CH_WIN = CH_ROWS.map(function (r) { return argmin(r.cost); });
  var CH_WORST = CH_COLS.map(function (c, j) { return Math.max.apply(null, CH_ROWS.map(function (r) { return r.cost[j]; })); });
  /* three indexes: each read goes to its winner; a write updates every chosen structure */
  var CH_WRITE3 = CH_WIN.reduce(function (s, j) { return s + CH_ADD.cost[j]; }, 0);
  var chLoad = function (readCost, writeCost) {
    return CH_ROWS.reduce(function (s, r, i) { return s + r.perSec * readCost(i); }, 0) + CH_ADD.perSec * writeCost;
  };
  var CH_LOAD3 = chLoad(function (i) { return CH_ROWS[i].cost[CH_WIN[i]]; }, CH_WRITE3);
  var CH_SINGLE = CH_COLS.map(function (c, j) { return chLoad(function (i) { return CH_ROWS[i].cost[j]; }, CH_ADD.cost[j]); });
  var CH_BEST1 = argmin(CH_SINGLE);
  if (CH_LG !== 17 || same(CH_WIN, [1, 2, 3]) === false || CH_WRITE3 !== 35 || CH_LOAD3 !== 41500 ||
      CH_BEST1 !== 3 || CH_SINGLE[3] !== 150060700 || CH_WORST.some(function (w) { return w < 50000; })) throw new Error('dst-choosing: data');

  var CH_X0 = 230, CH_CW = 136, CH_RY = [66, 106, 146, 186, 226];
  var chCell = function (r, j) { return P + 'ch-c' + r + j; };
  var chRowCells = function (r) { return range(4).map(function (j) { return chCell(r, j); }).join(' '); };
  var chFill = function (a, r, costs, win) {
    costs.forEach(function (v, j) {
      var id = chCell(r, j);
      a.show(id); a.text(id, fmt(v)); a.rm(id, 'glow');
      tone(a, id, j === win ? 'green' : v >= 10000 ? 'red' : 'gray');
      if (j === win) a.add(id, 'glow');
    });
  };
  var chUpTo = function (a, n) {   /* rows 0..n-1 filled, winners not glowing */
    range(3).forEach(function (r) { if (r < n) { chFill(a, r, CH_ROWS[r].cost, CH_WIN[r]); a.rm(chRowCells(r), 'glow'); } });
  };

  S.push({
    level: 'pro', id: 'dst-choosing', title: 'Choosing a Structure', pillar: 'Trade-offs', file: 'ParcelIndex.java',
    tag: '<b>Parcelo</b> counts the steps of each read, finds no single winner, and keeps <b>three indexes</b> over the same parcels.',
    code: [
      'class ParcelIndex {    // n = 100,000 live',
      '  Map<String, Parcel> byId =',
      '    new HashMap<>();',
      '  PriorityQueue<Parcel> byDue =',
      '    new PriorityQueue<>(BY_DUE_TIME);',
      '  TreeMap<Integer, List<Parcel>> slots =',
      '    new TreeMap<>();  // due -> parcels',
      '',
      '  Parcel find(String id) {     // ~1 step',
      '    return byId.get(id);',
      '  }',
      '  Parcel mostUrgent() {        // ~1 step',
      '    return byDue.peek();',
      '  }',
      '  Iterable<List<Parcel>> due(int a, int b) {',
      '    return slots.subMap(a, b).values();',
      '  }                      // log n + k steps',
      '  void add(Parcel p) {        // 1 + 17 + 17',
      '    byId.put(p.id, p);',
      '    byDue.add(p);',
      '    slots.computeIfAbsent(p.due,',
      '        k -> new ArrayList<>()).add(p);',
      '  }',
      '  // remove(p) must update all three, too',
      '}'
    ].join('\n'),
    html: svg() +
      I(P + 'ch-n', 20, 34, 'n = ' + fmt(CH_N) + ' · k = ' + CH_K, { w: 200, cls: 'label dds-p-chn hidden' }) +
      CH_COLS.map(function (c, j) {
        return I(P + 'ch-h' + j, CH_X0 + j * CH_CW, 28, '<b>' + c.name + '</b><small>' + c.sub + '</small>', { w: CH_CW - 8, cls: 'dds-p-colh hidden' });
      }).join('') +
      CH_ROWS.concat([{ label: 'Slowest read' }, CH_ADD]).map(function (r, i) {
        return I(P + 'ch-r' + i, 20, CH_RY[i], r.label, { w: 202, h: 34, cls: 'dds-p-rowh ' + (i === 3 ? 'dds-p-worst ' : '') + (i === 4 ? 'dds-p-write ' : '') + 'hidden' }) +
          range(4).map(function (j) {
            return I(chCell(i, j), CH_X0 + j * CH_CW, CH_RY[i], '–', { w: CH_CW - 8, h: 34, cls: 'dds-p-cell gray hidden' });
          }).join('');
      }).join('') +
      I(P + 'ch-design', 20, 274, '<div class="hd">Parcelo’s design: one parcel, three indexes</div><div class="row">' +
        CH_WIN.map(function (j) { return '<span class="chip green">' + CH_COLS[j].name + ' ' + CH_COLS[j].sub + '</span>'; }).join('') +
        '</div>', { w: 440, cls: 'card green dds-p-chips hidden' }) +
      I(P + 'ch-load', 474, 274, '<div class="hd">steps per second (live traffic)</div>' +
        '<div class="field"><i>three indexes</i><b id="' + P + 'ch-l3">' + fmt(CH_LOAD3) + '</b></div>' +
        '<div class="field"><i>' + CH_COLS[CH_BEST1].name + ' only</i><b>' + fmt(CH_SINGLE[CH_BEST1]) + '</b></div>',
        { w: 306, cls: 'card purple dds-p-math hidden' }) +
      moral('ch-moral', 398, 'Count the operations you run most, then pick or combine structures'),
    steps: [
      { line: [0], say: 'Parcelo tracks ' + fmt(CH_N) + ' live parcels. The app needs three reads; count the steps each structure takes for each one.', run: function (a) {
        a.show(P + 'ch-n ' + pid(range(4).map(function (j) { return 'ch-h' + j; })) + ' ' + pid(range(3).map(function (r) { return 'ch-r' + r; })));
        range(3).forEach(function (r) { a.show(chRowCells(r)); });
      }, wait: 2800 },
      { line: [1, 2, 8, 9], say: 'Find by tracking ID: a list or a heap must scan, ' + fmt(CH_N / 2) + ' steps on average. A HashMap jumps straight to the bucket: about 1.', run: function (a) {
        chUpTo(a, 0); chFill(a, 0, CH_ROWS[0].cost, CH_WIN[0]);
      }, wait: 3200 },
      { line: [3, 4, 11, 12], say: 'Show the most urgent parcel: a heap keeps the earliest at the root, so <code>peek()</code> is 1 step. A TreeMap needs ' + CH_LG + '; the others scan all ' + fmt(CH_N) + '.', run: function (a) {
        chUpTo(a, 1); chFill(a, 1, CH_ROWS[1].cost, CH_WIN[1]);
      }, wait: 3400 },
      { line: [5, 6, 14, 15, 16], say: 'Parcels due 14:00–15:00, in order: <code>subMap</code> walks down once (' + CH_LG + ') then reads the ' + CH_K + ' results, ' + (CH_LG + CH_K) + ' steps. The rest must scan.', run: function (a) {
        chUpTo(a, 2); chFill(a, 2, CH_ROWS[2].cost, CH_WIN[2]);
      }, wait: 3400 },
      { line: [0], say: 'No column wins every row: each structure has a read that costs ' + fmt(Math.min.apply(null, CH_WORST)) + ' steps or more.', run: function (a) {
        chUpTo(a, 3);
        a.show(P + 'ch-r3'); chFill(a, 3, CH_WORST, -1);
        a.flash(chRowCells(3), 'shake');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6], say: 'So Parcelo keeps <b>three indexes</b> over the same parcel objects, and each read goes to the structure that is fast for it.', run: function (a) {
        chUpTo(a, 3); chFill(a, 3, CH_WORST, -1);
        range(3).forEach(function (r) { a.add(chCell(r, CH_WIN[r]), 'glow'); });
        a.show(P + 'ch-design'); a.flash(P + 'ch-design');
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 21], say: 'The price is paid on writes: <code>add()</code> updates all three, 1 + ' + CH_LG + ' + ' + CH_LG + ' = ' + CH_WRITE3 + ' steps instead of 1, plus memory for three indexes.', run: function (a) {
        a.show(P + 'ch-r4');
        chFill(a, 4, CH_ADD.cost, -1);
        CH_WIN.forEach(function (j) { tone(a, chCell(4, j), 'amber'); a.add(chCell(4, j), 'glow'); });
      }, wait: 3400 },
      { line: [23], say: 'Live traffic is ' + fmt(CH_ROWS[0].perSec + CH_ROWS[1].perSec + CH_ROWS[2].perSec) + ' reads and ' + CH_ADD.perSec + ' writes a second: ' + fmt(CH_LOAD3) + ' steps with three indexes, against ' + fmt(CH_SINGLE[CH_BEST1]) + ' for the best single structure.', run: function (a) {
        a.show(P + 'ch-load'); a.flash(P + 'ch-load');
      }, wait: 3800 },
      { line: [17], say: 'A write-heavy log would choose differently. Measure your own mix of operations first.', run: function (a) {
        a.show(P + 'ch-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Memory vs speed (Metrix) ======================= */
  var MS_N = 10000000, MS_LIMIT = 128, MB = 1000000, MS_LINE = 64;
  var MS_LAY = [
    { k: 'arr', name: 'int[]', parts: 'raw int 4', bpe: 4 },
    { k: 'al', name: 'ArrayList&lt;Integer&gt;', parts: 'ref 4 + Integer 16', bpe: 4 + 16 },
    { k: 'll', name: 'LinkedList&lt;Integer&gt;', parts: 'node 24 + Integer 16', bpe: 24 + 16 }
  ];
  MS_LAY.forEach(function (l) { l.mb = l.bpe * MS_N / MB; l.perLine = Math.floor(MS_LINE / l.bpe); });
  /* HashSet<Integer>: one 32 B node + one 16 B Integer per value, plus a power-of-two table of 4 B slots */
  var MS_CAP = 1; while (MS_CAP < MS_N / 0.75) MS_CAP *= 2;
  var MS_HASH_MB = Math.round((MS_N * (32 + 16) + 4 * MS_CAP) / MB);
  var MS_LG = lg2(MS_N), MS_QPS = 1000;
  if (MS_LAY[0].mb !== 40 || MS_LAY[1].mb !== 200 || MS_LAY[2].mb !== 400 || MS_HASH_MB !== 547 || MS_LG !== 24 ||
      MS_LAY[0].perLine !== 16 || MS_LAY[1].perLine !== 3 || MS_LAY[2].perLine !== 1) throw new Error('dst-memory-speed: data');

  var MS_BX = 220, MS_PX = 520 / 560, MS_BY = [58, 100, 142, 184];
  var msW = function (mb) { return Math.round(mb * MS_PX); };
  var msBar = function (i, name, sub, mb, t) {
    var w = msW(mb), vx = MS_BX + w + 8 > 720 ? MS_BX + w - 74 : MS_BX + w + 8;
    return I(P + 'ms-n' + i, 20, MS_BY[i] - 2, '<b>' + name + '</b><small>' + sub + '</small>', { w: 192, cls: 'dds-p-mname hidden' }) +
      I(P + 'ms-b' + i, MS_BX, MS_BY[i], '', { w: 0, h: 30, cls: 'dds-p-mbar ' + t + ' hidden' }) +
      I(P + 'ms-v' + i, vx, MS_BY[i] + 6, fmt(mb) + ' MB', { w: 66, cls: 'dds-p-mval ' + t + ' hidden' });
  };
  var msShow = function (a, i, mb) { a.show(P + 'ms-n' + i + ' ' + P + 'ms-b' + i + ' ' + P + 'ms-v' + i); a.css(P + 'ms-b' + i, 'width', msW(mb) + 'px'); };
  var msLine = function (a, i) {
    var l = MS_LAY[i];
    a.text(P + 'ms-ph', l.name);
    a.text(P + 'ms-pb', l.parts + ' = ' + l.bpe + ' B');
    a.text(P + 'ms-pl', String(l.perLine));
  };

  S.push({
    level: 'pro', id: 'dst-memory-speed', title: 'Memory vs Speed', pillar: 'Trade-offs', file: 'SeenIds.java',
    tag: '<b>Metrix</b> fits 10 million IDs in a 128 MB pod by counting <b>bytes per value</b>, then trades a sort for fast lookups.',
    code: [
      '// Metrix: device IDs seen today',
      'final int N = 10_000_000;  // limit 128 MB',
      '// bytes per value (64-bit JVM)',
      'int[] ids = new int[N];    // 4 B = 40 MB',
      '// List<Integer> boxes every value:',
      '// ArrayList  ref 4 + Integer 16 = 200 MB',
      '// LinkedList node 24 + Integer 16 = 400 MB',
      '',
      '// seen(id)? asked 1,000 times a second',
      'boolean seenScan(int id) {   // N steps',
      '    for (int x : ids)',
      '        if (x == id) return true;',
      '    return false;',
      '}',
      '// HashSet<Integer>: ~1 step, ~547 MB',
      'void prepare() {',
      '    Arrays.sort(ids);      // once, in place',
      '}',
      'boolean seen(int id) {       // 24 steps',
      '    int i = Arrays.binarySearch(ids, id);',
      '    return i >= 0;',
      '}'
    ].join('\n'),
    html: svg('<path id="' + P + 'ms-lim" class="wire dashed dds-p-lim" d="M ' + (MS_BX + msW(MS_LIMIT)) + ' 48 L ' + (MS_BX + msW(MS_LIMIT)) + ' 222" pathLength="1"/>') +
      I(P + 'ms-ll', MS_BX + msW(MS_LIMIT) - 70, 26, 'pod limit ' + MS_LIMIT + ' MB', { w: 140, cls: 'dds-p-liml hidden' }) +
      MS_LAY.map(function (l, i) { return msBar(i, l.name, l.bpe + ' B per value', l.mb, i === 0 ? 'green' : 'red'); }).join('') +
      msBar(3, 'HashSet&lt;Integer&gt;', 'node + box + table', MS_HASH_MB, 'red') +
      I(P + 'ms-pc', 20, 240, '<div class="hd" id="' + P + 'ms-ph">int[]</div>' +
        '<div class="field"><i>bytes per value</i><b id="' + P + 'ms-pb">4 B</b></div>' +
        '<div class="field"><i>values per 64 B cache line</i><b id="' + P + 'ms-pl">16</b></div>', { w: 340, cls: 'card blue dds-p-math hidden' }) +
      I(P + 'ms-q', 380, 240, '<div class="hd">seen(id)? · ' + fmt(MS_QPS) + ' calls a second</div>' +
        '<div class="field" id="' + P + 'ms-q0"><i>scan int[]</i><b>' + fmt(MS_N) + ' steps</b></div>' +
        '<div class="field" id="' + P + 'ms-q1"><i>HashSet&lt;Integer&gt;</i><b>~1 step · ' + MS_HASH_MB + ' MB</b></div>' +
        '<div class="field" id="' + P + 'ms-q2"><i>sorted int[] + binary search</i><b>' + MS_LG + ' steps · +0 MB</b></div>', { w: 400, cls: 'card purple dds-p-math dds-p-opts hidden' }) +
      moral('ms-moral', 398, 'Count bytes per value first: boxes and pointers multiply memory'),
    steps: [
      { line: [0, 1], say: 'Metrix keeps the ' + fmt(MS_N) + ' device IDs seen today in memory. The pod is killed above ' + MS_LIMIT + ' MB.', run: function (a) {
        a.show(P + 'ms-ll'); a.draw(P + 'ms-lim');
      }, wait: 2600 },
      { line: [2, 3], say: '<code>int[]</code> stores raw 4-byte values side by side: ' + fmt(MS_N) + ' × 4 B = ' + MS_LAY[0].mb + ' MB. It fits.', run: function (a) {
        msShow(a, 0, MS_LAY[0].mb); a.show(P + 'ms-pc'); msLine(a, 0);
      }, wait: 2800 },
      { line: [4, 5], say: '<code>ArrayList&lt;Integer&gt;</code> keeps a 4-byte reference to a 16-byte <code>Integer</code> box per value: 20 B each, ' + MS_LAY[1].mb + ' MB. Over the limit.', run: function (a) {
        msShow(a, 1, MS_LAY[1].mb); msLine(a, 1); a.flash(P + 'ms-b1', 'shake');
      }, wait: 3200 },
      { line: [6], say: '<code>LinkedList&lt;Integer&gt;</code> adds a 24-byte node per value: 40 B each, ' + MS_LAY[2].mb + ' MB.', run: function (a) {
        msShow(a, 2, MS_LAY[2].mb); msLine(a, 2); a.flash(P + 'ms-b2', 'shake');
      }, wait: 2800 },
      { line: [3, 5, 6], say: 'Speed follows memory. A 64-byte cache line holds ' + MS_LAY[0].perLine + ' ints, but at best ' + MS_LAY[1].perLine + ' boxed values or ' + MS_LAY[2].perLine + ' linked node, so a scan of the lists reads far more memory.', run: function (a) {
        msLine(a, 0); tone(a, P + 'ms-pc', 'green'); a.flash(P + 'ms-pc');
      }, wait: 3600 },
      { line: [8, 9, 10, 11, 12], say: 'Now the query: <code>seen(id)</code>, ' + fmt(MS_QPS) + ' times a second. Scanning the array costs up to ' + fmt(MS_N) + ' steps per call.', run: function (a) {
        a.show(P + 'ms-q'); a.show(P + 'ms-q0'); a.hide(P + 'ms-q1 ' + P + 'ms-q2');
        tone(a, P + 'ms-q0', 'red');
      }, wait: 3000 },
      { line: [14], say: 'A <code>HashSet&lt;Integer&gt;</code> answers in about 1 step, but its nodes, boxes and table need about ' + MS_HASH_MB + ' MB.', run: function (a) {
        a.show(P + 'ms-q1'); tone(a, P + 'ms-q1', 'red');
        msShow(a, 3, MS_HASH_MB); a.flash(P + 'ms-b3', 'shake');
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20], say: 'Sort the <code>int[]</code> once, in place, then binary search: ⌈log₂ ' + fmt(MS_N) + '⌉ = ' + MS_LG + ' steps, and no extra memory.', run: function (a) {
        a.show(P + 'ms-q2'); tone(a, P + 'ms-q2', 'green'); a.add(P + 'ms-q2', 'glow'); a.flash(P + 'ms-q2');
        a.add(P + 'ms-b0', 'glow');
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'Metrix ships the sorted array: ' + fmt(MS_QPS * MS_LG) + ' steps a second inside ' + MS_LAY[0].mb + ' MB, instead of ' + MS_HASH_MB + ' MB for the hash set.', run: function (a) {
        a.show(P + 'ms-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dst-undo-redo': {
      facts: [
        ['perform / undo / redo', '<b>O(1)</b> each: one push or pop per stack'],
        ['New edit', 'Clears the redo stack: the old “future” no longer fits the text'],
        ['History cap', '<code>ArrayDeque.removeLast()</code> drops the oldest edit in O(1)'],
        ['Command pattern', 'Each edit is an object with <code>apply()</code> and <code>revert()</code>'],
        ['Memory', 'Edits store only what changed; full snapshots store the whole document each time']
      ],
      pitfalls: [
        'Forgetting <code>redo.clear()</code> on a new edit lets redo apply changes to text they were never made for.',
        'An edit that cannot be reverted exactly (e.g. it forgot the old formatting) breaks undo silently. Test apply then revert gives back the same document.',
        'Using <code>java.util.Stack</code> instead of <code>ArrayDeque</code>: it is synchronized and slower, and it cannot drop from the bottom cheaply.',
        'Without a cap, a long session keeps every edit in memory forever.'
      ],
      uses: [
        'Text, image and design editors; spreadsheet undo.',
        'Form wizards with Back and Forward steps.',
        'Browser history: back and forward are the same two-stack idea.'
      ],
      interview: [
        { q: 'Why does a new edit clear the redo stack?', a: 'Redo edits were made for the old version of the text. After a new edit the document has branched, so re-applying them could corrupt it.' },
        { q: 'How do you cap history at N edits in O(1)?', a: 'Use a deque as the undo stack: push on the front, and when the size passes N call <code>removeLast()</code> to drop the oldest.' },
        { q: 'Snapshots or commands?', a: 'Commands (small edit objects) use far less memory. Snapshots are simpler and safer when edits are hard to reverse; many apps mix them, e.g. a snapshot every 50 edits.' }
      ]
    },
    'dst-booking-intervals': {
      facts: [
        ['Store', '<code>TreeMap&lt;start, end&gt;</code>, sorted by start'],
        ['Overlap test', 'Intervals [s1, e1) and [s2, e2) overlap when <code>s1 &lt; e2 &amp;&amp; s2 &lt; e1</code>'],
        ['Fast check', '<code>floorEntry(start)</code> and <code>ceilingEntry(start)</code>: O(log n) each'],
        ['Slow check', 'Scan every booking: O(n)'],
        ['Half-open', '[start, end) lets a meeting end at 12:00 and the next start at 12:00']
      ],
      pitfalls: [
        'Mixing closed and half-open intervals: with [start, end] two back-to-back meetings clash.',
        'Checking only the previous booking misses a request that runs into the next one (and the other way round).',
        'The neighbour trick needs stored intervals that never overlap. For calendars that allow overlaps, use an interval tree.',
        'Two users booking at once: the check and the <code>put</code> must run together (a lock or a database constraint).'
      ],
      uses: [
        'Meeting rooms, hotel nights, doctor appointments, car rentals.',
        'Memory allocators that track free and used address ranges.',
        'IP address ranges and firewall rules looked up by the range start.'
      ],
      interview: [
        { q: 'Why are only two neighbours enough?', a: 'Stored bookings do not overlap and are sorted by start, so anything before the floor entry ends before it, and anything after the ceiling entry starts after it.' },
        { q: 'What is the cost per request?', a: 'Two O(log n) lookups plus an O(log n) insert, against O(n) for a scan.' },
        { q: 'How would you find the number of rooms needed for a list of meetings?', a: 'Sort by start and keep a min-heap of end times; the largest heap size is the answer (or sweep over sorted start and end points).' }
      ]
    },
    'dst-choosing': {
      facts: [
        ['HashMap', 'Get / put by key ≈ O(1); no order'],
        ['PriorityQueue', 'peek O(1); add / poll O(log n); search O(n)'],
        ['TreeMap', 'get / put / floor / ceiling O(log n); range scan O(log n + k)'],
        ['ArrayList', 'Index O(1); append amortized O(1); search O(n)'],
        ['Several indexes', 'Fast reads for each query; every write updates all of them']
      ],
      pitfalls: [
        'Picking by habit (“just use a list”) instead of counting the operations you run most.',
        'Keeping several indexes but forgetting to update one of them on remove or change.',
        'Changing a field that a <code>PriorityQueue</code> or <code>TreeMap</code> sorts by while the object is inside: the structure is now wrong. Remove, change, then add back.',
        'Big-O hides constants: for a few dozen items a plain list scan is often fastest.'
      ],
      uses: [
        'Order books, dispatch systems and schedulers that need lookup by id and by priority.',
        'Database tables with several indexes: the same idea at storage level.',
        'Caches that combine a HashMap with a list or heap for eviction order.'
      ],
      interview: [
        { q: 'How do you choose a data structure?', a: 'List the operations, estimate how often each runs and on how much data, then pick the structure (or combination) with the lowest total cost that fits in memory.' },
        { q: 'What does an extra index cost?', a: 'Memory for the index, and extra work on every insert, update and delete to keep it in step.' },
        { q: 'Why not use only a TreeMap, since it is O(log n) for many things?', a: 'It is sorted by one key. Lookups by any other key still need a full scan, so a second index is needed.' }
      ]
    },
    'dst-memory-speed': {
      facts: [
        ['int', '4 B; <code>long</code> / <code>double</code> 8 B'],
        ['Integer object', '≈ 16 B on a 64-bit JVM with compressed references'],
        ['Reference', '4 B with compressed refs (heaps under ~32 GB), else 8 B'],
        ['LinkedList node', '≈ 24 B (header + item, next, prev) plus the boxed value'],
        ['Cache line', '64 B: contiguous data uses every byte it loads']
      ],
      pitfalls: [
        'Boxing large numeric collections (<code>List&lt;Integer&gt;</code>) when a primitive array would do.',
        'Assuming O(1) means fast: a hash set of 10 million boxed values may not fit in memory at all.',
        'Measuring memory by guess; check with a heap dump or a tool such as JOL.',
        'Sorting a shared array in place when other code expects the original order.'
      ],
      uses: [
        'Telemetry, analytics and game engines that keep millions of numbers in memory.',
        'Primitive collections libraries (for example int-to-int hash maps) that avoid boxing.',
        'Sorted arrays with binary search for read-only lookup tables.'
      ],
      interview: [
        { q: 'Why is <code>int[]</code> faster to scan than <code>LinkedList&lt;Integer&gt;</code>?', a: 'It is one contiguous block, so each cache line brings 16 useful values and the CPU can prefetch. The list chases pointers to scattered nodes and boxes.' },
        { q: 'When is a sorted array better than a hash set?', a: 'When the data is read-only or changes rarely and memory is tight: binary search is O(log n) with no extra memory.' },
        { q: 'How much memory does a <code>HashSet&lt;Integer&gt;</code> of n values use?', a: 'Roughly 48 B per value (a 32 B node and a 16 B box) plus a table of 4 B slots sized to a power of two above n / 0.75.' }
      ]
    }
  });
})();
