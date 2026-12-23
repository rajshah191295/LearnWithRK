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
    A: { label: '“Hi” を入力', t: 'blue' },
    B: { label: '“ there” を入力', t: 'green' },
    C: { label: 'すべて太字に', t: 'purple' },
    D: { label: '“!” を入力', t: 'amber' },
    E: { label: '“ :)” を入力', t: 'gray' }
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
    level: 'pro', id: 'dst-undo-redo', title: 'エディタの Undo と Redo', pillar: '実務でのスタック', file: 'History.java',
    tag: 'ノートアプリ <b>Inkpad</b> は、undo と redo を<b>2 つのスタック</b>で実装し、新しい編集のたびに redo を消去し、履歴に上限を設けています。',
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
        '<div class="field"><i>直前の操作</i><b id="' + P + 'ur-act">–</b></div>', { w: 330, cls: 'card blue hidden' }) +
      ['undo', 'redo'].map(function (s) {
        return I(P + 'ur-t' + s, UR_TUBE[s], 110, '', { w: 170, h: UR_BOT - 110, cls: 'dds-p-tube hidden' }) +
          I(P + 'ur-l' + s, UR_TUBE[s], 82, (s === 'undo' ? 'undo スタック' : 'redo スタック') +
            ' · <b id="' + P + 'ur-n' + s.charAt(0) + '">0</b>', { w: 170, cls: 'label dds-p-tl hidden' });
      }).join('') +
      UR_KEYS.map(function (k) {
        return I(P + 'ur-' + k, UR_TUBE.undo + 7, urY(0), UR_OPS[k].label, { w: 156, cls: 'card dds-p-plate ' + UR_OPS[k].t + ' hidden' });
      }).join('') +
      I(P + 'ur-bug', 20, 196, '<div class="hd">バグ #212 · Inkpad v1</div>' +
        '<p class="dds-p-p">v1 には <code>redo.clear()</code> がありませんでした。そのため redo が、一度も見たことのないテキストに「太字」を再適用し、ノートが壊れました。</p>',
        { w: 330, cls: 'card red hidden' }) +
      I(P + 'ur-mem', 20, 196, '<div class="hd">履歴 ' + UR_REAL_LIMIT + ' ステップ分</div>' +
        '<div class="field"><i>完全なコピー · ' + UR_SNAP_KB + ' KB ずつ</i><b>' + fmt(UR_SNAP_TOTAL) + ' KB</b></div>' +
        '<div class="field"><i>Edit オブジェクト · 約' + UR_EDIT_B + ' B ずつ</i><b>' + fmt(UR_EDIT_TOTAL) + ' B</b></div>',
        { w: 330, cls: 'card green dds-p-math hidden' }) +
      moral('ur-moral', 392, '2 つのスタックで undo も redo も O(1)。新しい編集で redo を消去'),
    steps: [
      { line: [1, 2], say: 'Inkpad は 2 つのスタックを持ちます。<b>undo</b> には行った編集が、<b>redo</b> には取り消した編集が入ります。', run: function (a) {
        a.show(pid(['ur-doc', 'ur-tundo', 'ur-tredo', 'ur-lundo', 'ur-lredo']));
        urPaint(a, 0, '–');
      }, wait: 2600 },
      { line: [5, 6, 7], say: '各編集は 1 回適用され、undo スタックに push されます：“Hi” を入力、“ there” を入力、そして太字。', run: function (a) {
        [1, 2, 3].forEach(function (n, j) {
          a.later(j * 700, function () { urPaint(a, n, 'perform: ' + UR_OPS[UR_ST[n].last].label); });
        });
      }, wait: 3200 },
      { line: [14, 15, 16], say: '<code>undo()</code> は一番上の編集（太字）を pop して元に戻し、redo スタックに push します。', run: function (a) {
        a.send(P + 'ur-C', P + 'ur-tredo', 'undo');
        urPaint(a, 4, 'undo: ' + UR_OPS.C.label);
      }, wait: 2800 },
      { line: [14, 15, 16], say: 'もう一度 undo：“ there” が元に戻され、redo 側へ移ります。redo スタックは取り消した内容を映し出します。', run: function (a) {
        urPaint(a, 5, 'undo: ' + UR_OPS.B.label);
      }, wait: 2600 },
      { line: [20, 21, 22], say: '<code>redo()</code> は redo から “ there” を pop して再び適用し、undo に push し直します。', run: function (a) {
        urPaint(a, 6, 'redo: ' + UR_OPS.B.label);
      }, wait: 2600 },
      { line: [7], say: 'ここでユーザーが “!” を入力します。新しい編集は履歴の新しい分岐を始めるので、<code>redo.clear()</code> が「太字」を捨てます。', run: function (a) {
        a.hide(P + 'ur-bug');
        urPaint(a, 7, 'perform: ' + UR_OPS.D.label);
      }, wait: 3000 },
      { line: [7], say: 'Inkpad v1 はこの行を省いていました。バグ #212：redo が、一度も見たことのないテキストに「太字」を再適用し、ノートを壊しました。', run: function (a) {
        a.show(P + 'ur-bug'); a.flash(P + 'ur-bug', 'shake');
      }, wait: 3200 },
      { line: [3, 8, 9], say: '履歴には上限があります（ここでは <code>LIMIT = 3</code>、アプリでは ' + UR_REAL_LIMIT + ' 件）。4 つ目の編集で、最も古い “Hi” が <code>removeLast()</code> によって底から押し出されます。', run: function (a) {
        a.hide(P + 'ur-bug');
        urPaint(a, 8, 'perform: ' + UR_OPS.E.label);
      }, wait: 3400 },
      { line: [0], say: 'なぜコピーではなく編集を保存するのでしょうか？ ' + UR_REAL_LIMIT + ' 回分のコピーは ' + UR_SNAP_KB + ' KB のノートなら合計 ' + fmt(UR_SNAP_TOTAL) + ' KB。 ' + UR_REAL_LIMIT + ' 個の小さな Edit オブジェクトなら約 ' + fmt(UR_EDIT_TOTAL) + ' バイトです。', run: function (a) {
        a.hide(P + 'ur-bug'); a.show(P + 'ur-mem'); a.flash(P + 'ur-mem');
      }, wait: 3600 },
      { line: [7], say: 'push、pop、clear はどれも安価なので、どれだけ長く入力しても undo は即座に動きます。', run: function (a) {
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
    a.text(P + 'bk-v', phase >= 2 || (phase === 1 && !res.okF) ? (ok ? '予約済み' : '却下') : '…');
    tone(a, P + 'bk-v', phase >= 2 || (phase === 1 && !res.okF) ? (ok ? 'green' : 'red') : null);
    tone(a, id, phase === 0 ? 'amber' : phase === 1 ? (res.okF ? 'amber' : 'red') : ok ? 'green' : 'red');
  };

  S.push({
    level: 'pro', id: 'dst-booking-intervals', title: '重複のない予約', pillar: '順序付きマップ', file: 'RoomBook.java',
    tag: '<b>Deskly</b> は会議室の予約リクエストを、すべての予約ではなく、ソート済みマップ内の 2 つの<b>隣</b>とだけ照合します。',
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
      I(P + 'bk-rl', 6, BK_REQ_Y + 12, 'リクエスト', { w: 62, cls: 'label dds-p-rl hidden' }) +
      I(P + 'bk-rlane', BK_X0, BK_REQ_Y, '', { w: BK_X1 - BK_X0, h: 42, cls: 'dds-p-lane dds-p-lane2 hidden' }) +
      I(P + 'bk-rq', bkX(720), BK_REQ_Y + 4, '', { w: 80, h: 34, cls: 'dds-p-bar amber hidden' }) +
      I(P + 'bk-kl', 6, BK_KEY_Y + 6, 'TreeMap のキー', { w: 150, cls: 'label hidden' }) +
      I(P + 'bk-card', 20, 236, '<div class="hd" id="' + P + 'bk-h">book()</div>' +
        '<div class="field"><i>floorEntry(start)</i><b id="' + P + 'bk-f">–</b></div>' +
        '<div class="field"><i>ceilingEntry(start)</i><b id="' + P + 'bk-c">–</b></div>' +
        '<div class="field"><i>結果</i><b id="' + P + 'bk-v">…</b></div>', { w: 370, cls: 'card purple dds-p-math hidden' }) +
      I(P + 'bk-cost', 410, 236, '<div class="hd">リクエストあたりのコスト · 1 部屋、1 年分</div>' +
        '<div class="field"><i>予約件数 n</i><b>' + fmt(BK_YEAR) + '</b></div>' +
        '<div class="field"><i>v1：全予約を走査</i><b>' + fmt(BK_YEAR) + ' 回の確認</b></div>' +
        '<div class="field"><i>floor + ceiling：2 × ⌈log₂ n⌉</i><b>' + BK_FAST + ' ステップ</b></div>', { w: 370, cls: 'card green dds-p-math hidden' }) +
      moral('bk-moral', 398, 'ソート済みマップ + floor/ceiling = O(log n) で重なりをチェック'),
    steps: [
      { line: [0, 1, 2], say: 'Deskly は各部屋の予約を、開始から終了への <code>TreeMap</code> に、開始時刻順にソートして格納します。今日の Maple 室の予約は ' + BK0.length + ' 件です。', run: function (a) {
        a.show(pid(['bk-room', 'bk-lane', 'bk-kl']) + ' ' + pid(range(10).map(function (h) { return 'bk-h' + h; })));
        bkLay(a, BK0); a.hide(P + 'bk5 ' + P + 'bkk5');
      }, wait: 2800 },
      { line: [4], say: 'リクエスト ' + span(BK_REQ[0]) + ' が届きます。予約は半開区間 <b>[start, end)</b> なので、接しているだけの会議は衝突しません。', run: function (a) {
        a.show(pid(['bk-rl', 'bk-rlane', 'bk-card']));
        bkReq(a, 0, BK0, 0);
      }, wait: 2800 },
      { line: [5, 6, 7, 8], say: '<code>floorEntry(12:00)</code> は、12:00 以前に始まる予約を見つけます： ' + span(BK0[BK_R[0].f]) + '。終了は 12:00 ちょうどで、それより後ではないので衝突しません。', run: function (a) {
        bkReq(a, 0, BK0, 1);
      }, wait: 3200 },
      { line: [9, 10, 11], say: '<code>ceilingEntry(12:00)</code> は次の予約を見つけます： ' + span(BK0[BK_R[0].c]) + '。開始は 13:00 で、こちらの終了より前ではないので衝突しません。', run: function (a) {
        bkReq(a, 0, BK0, 2);
      }, wait: 3200 },
      { line: [12, 13], say: '両隣とも問題ないので、<code>put()</code> が O(log n) で格納します。これで Maple の予約は ' + BK1.length + ' 件です。', run: function (a) {
        bkReq(a, 0, BK0, 2);
        a.hide(P + 'bk-rq'); a.show(P + 'bk5 ' + P + 'bkk5'); a.flash(P + 'bk5');
        bkLay(a, BK1);
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'リクエスト ' + span(BK_REQ[1]) + '：直前の予約は 14:00 に終わります（問題なし）が、次の予約は 15:30 より前の 15:00 に始まります。却下です。', run: function (a) {
        bkLay(a, BK1);
        bkReq(a, 1, BK1, 2);
        a.flash(P + 'bk-rq', 'shake');
      }, wait: 3400 },
      { line: [5, 6, 7, 8], say: 'リクエスト ' + span(BK_REQ[2]) + '：直前の予約は ' + span(BK1[BK_R[2].f]) + 'で、9:30 を過ぎても続きます。最初のチェックで却下されます。', run: function (a) {
        bkLay(a, BK1);
        bkReq(a, 2, BK1, 1);
        a.flash(P + 'bk-rq', 'shake');
      }, wait: 3200 },
      { line: [5, 9], say: '格納済みの予約同士は決して重ならないので、衝突し得るのは新しい開始時刻の両隣だけです。それより離れたものは確認する必要がありません。', run: function (a) {
        bkLay(a, BK1);
        bkReq(a, 2, BK1, 2);
        a.add(P + 'bk' + BK1[BK_R[2].f][2] + ' ' + P + 'bk' + BK1[BK_R[2].c][2], 'glow');
        BK1.forEach(function (b, i) { if (i !== BK_R[2].f && i !== BK_R[2].c) a.add(P + 'bk' + b[2], 'dim'); });
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19], say: 'Deskly v1 はすべての予約を走査していました。1 部屋 1 年分（n = ' + fmt(BK_YEAR) + '）なら、リクエストごとに ' + fmt(BK_YEAR) + ' 回のチェックです。floor + ceiling なら ' + BK_FAST + ' ステップで、約 ' + BK_GAIN + '分の 1 の作業量です。', run: function (a) {
        a.rm(bkAll, 'dim glow');
        a.show(P + 'bk-cost'); a.flash(P + 'bk-cost');
      }, wait: 3600 },
      { line: [12], say: '区間を開始時刻でソートしておき、両隣の 2 つだけを確認しましょう。', run: function (a) {
        a.show(P + 'bk-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Choosing a structure (Parcelo) ======================= */
  var CH_N = 100000, CH_K = 50, CH_LG = lg2(CH_N);
  var CH_COLS = [
    { k: 'al', name: 'ArrayList', sub: '未ソート' },
    { k: 'hm', name: 'HashMap', sub: 'キー：ID' },
    { k: 'pq', name: 'PriorityQueue', sub: 'キー：期限' },
    { k: 'tm', name: 'TreeMap', sub: 'キー：期限' }
  ];
  /* steps per operation for each structure; rows in display order */
  var CH_ROWS = [
    { k: 'find', label: '追跡 ID で検索', cost: [CH_N / 2, 1, CH_N / 2, CH_N / 2], perSec: 3000 },
    { k: 'urgent', label: '最も急ぎの荷物を表示', cost: [CH_N, CH_N, 1, CH_LG], perSec: 1500 },
    { k: 'range', label: '14:00–15:00 が期限の荷物を順に', cost: [CH_N, CH_N, CH_N, CH_LG + CH_K], perSec: 500 }
  ];
  var CH_ADD = { k: 'add', label: '荷物を追加', cost: [1, 1, CH_LG, CH_LG], perSec: 100 };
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
    level: 'pro', id: 'dst-choosing', title: 'データ構造の選び方', pillar: 'トレードオフ', file: 'ParcelIndex.java',
    tag: '<b>Parcelo</b> は読み取りごとのステップ数を数え、すべてに勝つものはないと確かめたうえで、同じ荷物に対して<b>3 つのインデックス</b>を持ちます。',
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
      CH_ROWS.concat([{ label: '最も遅い読み取り' }, CH_ADD]).map(function (r, i) {
        return I(P + 'ch-r' + i, 20, CH_RY[i], r.label, { w: 202, h: 34, cls: 'dds-p-rowh ' + (i === 3 ? 'dds-p-worst ' : '') + (i === 4 ? 'dds-p-write ' : '') + 'hidden' }) +
          range(4).map(function (j) {
            return I(chCell(i, j), CH_X0 + j * CH_CW, CH_RY[i], '–', { w: CH_CW - 8, h: 34, cls: 'dds-p-cell gray hidden' });
          }).join('');
      }).join('') +
      I(P + 'ch-design', 20, 274, '<div class="hd">Parcelo の設計：1 つの荷物に 3 つのインデックス</div><div class="row">' +
        CH_WIN.map(function (j) { return '<span class="chip green">' + CH_COLS[j].name + ' ' + CH_COLS[j].sub + '</span>'; }).join('') +
        '</div>', { w: 440, cls: 'card green dds-p-chips hidden' }) +
      I(P + 'ch-load', 474, 274, '<div class="hd">毎秒のステップ数（実トラフィック）</div>' +
        '<div class="field"><i>3 つのインデックス</i><b id="' + P + 'ch-l3">' + fmt(CH_LOAD3) + '</b></div>' +
        '<div class="field"><i>' + CH_COLS[CH_BEST1].name + ' のみ</i><b>' + fmt(CH_SINGLE[CH_BEST1]) + '</b></div>',
        { w: 306, cls: 'card purple dds-p-math hidden' }) +
      moral('ch-moral', 398, '最も多く実行する操作を数え、それからデータ構造を選ぶか組み合わせる'),
    steps: [
      { line: [0], say: 'Parcelo は ' + fmt(CH_N) + ' 個の稼働中の荷物を追跡しています。アプリには 3 種類の読み取りが必要です。それぞれについて、各データ構造のステップ数を数えましょう。', run: function (a) {
        a.show(P + 'ch-n ' + pid(range(4).map(function (j) { return 'ch-h' + j; })) + ' ' + pid(range(3).map(function (r) { return 'ch-r' + r; })));
        range(3).forEach(function (r) { a.show(chRowCells(r)); });
      }, wait: 2800 },
      { line: [1, 2, 8, 9], say: '追跡 ID で検索：リストやヒープは走査が必要で、平均 ' + fmt(CH_N / 2) + ' ステップかかります。HashMap はバケットに直接ジャンプするので、約 1 ステップです。', run: function (a) {
        chUpTo(a, 0); chFill(a, 0, CH_ROWS[0].cost, CH_WIN[0]);
      }, wait: 3200 },
      { line: [3, 4, 11, 12], say: '最も急ぎの荷物を表示：ヒープは期限が最も早いものを根に保つので、<code>peek()</code> は 1 ステップです。TreeMap は ' + CH_LG + 'ステップ、他は全 ' + fmt(CH_N) + '.', run: function (a) {
        chUpTo(a, 1); chFill(a, 1, CH_ROWS[1].cost, CH_WIN[1]);
      }, wait: 3400 },
      { line: [5, 6, 14, 15, 16], say: '14:00–15:00 が期限の荷物を順に：<code>subMap</code> は 1 回下までたどり（' + CH_LG + '）、続いて ' + CH_K + ' 件の結果を読みます。合計 ' + (CH_LG + CH_K) + ' ステップです。残りは走査が必要です。', run: function (a) {
        chUpTo(a, 2); chFill(a, 2, CH_ROWS[2].cost, CH_WIN[2]);
      }, wait: 3400 },
      { line: [0], say: 'どの列もすべての行では勝てません。どのデータ構造にも、コストが ' + fmt(Math.min.apply(null, CH_WORST)) + ' ステップ以上になる読み取りがあります。', run: function (a) {
        chUpTo(a, 3);
        a.show(P + 'ch-r3'); chFill(a, 3, CH_WORST, -1);
        a.flash(chRowCells(3), 'shake');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6], say: 'そこで Parcelo は、同じ荷物オブジェクトに対して<b>3 つのインデックス</b>を持ち、各読み取りをそれが速いデータ構造に振り分けます。', run: function (a) {
        chUpTo(a, 3); chFill(a, 3, CH_WORST, -1);
        range(3).forEach(function (r) { a.add(chCell(r, CH_WIN[r]), 'glow'); });
        a.show(P + 'ch-design'); a.flash(P + 'ch-design');
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 21], say: '代償は書き込みで払います：<code>add()</code> は 3 つすべてを更新するので、1 ステップではなく 1 + ' + CH_LG + ' + ' + CH_LG + ' = ' + CH_WRITE3 + ' ステップになり、さらに 3 つのインデックス分のメモリも必要です。', run: function (a) {
        a.show(P + 'ch-r4');
        chFill(a, 4, CH_ADD.cost, -1);
        CH_WIN.forEach(function (j) { tone(a, chCell(4, j), 'amber'); a.add(chCell(4, j), 'glow'); });
      }, wait: 3400 },
      { line: [23], say: '実トラフィックは毎秒 ' + fmt(CH_ROWS[0].perSec + CH_ROWS[1].perSec + CH_ROWS[2].perSec) + ' 回の読み取りと ' + CH_ADD.perSec + ' 回の書き込みです。3 つのインデックスなら ' + fmt(CH_LOAD3) + ' ステップ、対して最良の単一データ構造では ' + fmt(CH_SINGLE[CH_BEST1]) + ' ステップです。', run: function (a) {
        a.show(P + 'ch-load'); a.flash(P + 'ch-load');
      }, wait: 3800 },
      { line: [17], say: '書き込みの多いログなら、選択は変わります。まず自分の操作の組み合わせを測定しましょう。', run: function (a) {
        a.show(P + 'ch-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Memory vs speed (Metrix) ======================= */
  var MS_N = 10000000, MS_LIMIT = 128, MB = 1000000, MS_LINE = 64;
  var MS_LAY = [
    { k: 'arr', name: 'int[]', parts: '生の int 4', bpe: 4 },
    { k: 'al', name: 'ArrayList&lt;Integer&gt;', parts: '参照 4 + Integer 16', bpe: 4 + 16 },
    { k: 'll', name: 'LinkedList&lt;Integer&gt;', parts: 'ノード 24 + Integer 16', bpe: 24 + 16 }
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
    level: 'pro', id: 'dst-memory-speed', title: 'メモリと速度', pillar: 'トレードオフ', file: 'SeenIds.java',
    tag: '<b>Metrix</b> は<b>値あたりのバイト数</b>を数えて 1,000 万個の ID を 128 MB のポッドに収め、ソートと引き換えに高速な検索を得ます。',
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
      I(P + 'ms-ll', MS_BX + msW(MS_LIMIT) - 70, 26, 'Pod 上限 ' + MS_LIMIT + ' MB', { w: 140, cls: 'dds-p-liml hidden' }) +
      MS_LAY.map(function (l, i) { return msBar(i, l.name, l.bpe + ' B（値あたり）', l.mb, i === 0 ? 'green' : 'red'); }).join('') +
      msBar(3, 'HashSet&lt;Integer&gt;', 'ノード + ボックス + テーブル', MS_HASH_MB, 'red') +
      I(P + 'ms-pc', 20, 240, '<div class="hd" id="' + P + 'ms-ph">int[]</div>' +
        '<div class="field"><i>値あたりのバイト数</i><b id="' + P + 'ms-pb">4 B</b></div>' +
        '<div class="field"><i>64 B のキャッシュラインに入る値の数</i><b id="' + P + 'ms-pl">16</b></div>', { w: 340, cls: 'card blue dds-p-math hidden' }) +
      I(P + 'ms-q', 380, 240, '<div class="hd">seen(id)? · ' + fmt(MS_QPS) + ' 回呼び出し / 秒</div>' +
        '<div class="field" id="' + P + 'ms-q0"><i>int[] を走査</i><b>' + fmt(MS_N) + ' ステップ</b></div>' +
        '<div class="field" id="' + P + 'ms-q1"><i>HashSet&lt;Integer&gt;</i><b>約 1 ステップ · ' + MS_HASH_MB + ' MB</b></div>' +
        '<div class="field" id="' + P + 'ms-q2"><i>ソート済み int[] + 二分探索</i><b>' + MS_LG + ' ステップ · +0 MB</b></div>', { w: 400, cls: 'card purple dds-p-math dds-p-opts hidden' }) +
      moral('ms-moral', 398, 'まず値あたりのバイト数を数える：ボックスとポインタがメモリを何倍にも増やす'),
    steps: [
      { line: [0, 1], say: 'Metrix は、今日見たデバイス ID ' + fmt(MS_N) + ' 個をメモリに保持します。ポッドが強制終了される上限は ' + MS_LIMIT + ' MB です。', run: function (a) {
        a.show(P + 'ms-ll'); a.draw(P + 'ms-lim');
      }, wait: 2600 },
      { line: [2, 3], say: '<code>int[]</code> は 4 バイトの生の値を隙間なく並べて格納します： ' + fmt(MS_N) + ' × 4 B = ' + MS_LAY[0].mb + ' MB。収まります。', run: function (a) {
        msShow(a, 0, MS_LAY[0].mb); a.show(P + 'ms-pc'); msLine(a, 0);
      }, wait: 2800 },
      { line: [4, 5], say: '<code>ArrayList&lt;Integer&gt;</code> は値ごとに、16 バイトの <code>Integer</code> ボックスへの 4 バイトの参照を持ちます：1 値あたり 20 B、合計 ' + MS_LAY[1].mb + ' MB。上限を超えます。', run: function (a) {
        msShow(a, 1, MS_LAY[1].mb); msLine(a, 1); a.flash(P + 'ms-b1', 'shake');
      }, wait: 3200 },
      { line: [6], say: '<code>LinkedList&lt;Integer&gt;</code> は値ごとに 24 バイトのノードが加わります：1 値あたり 40 B、合計 ' + MS_LAY[2].mb + ' MB です。', run: function (a) {
        msShow(a, 2, MS_LAY[2].mb); msLine(a, 2); a.flash(P + 'ms-b2', 'shake');
      }, wait: 2800 },
      { line: [3, 5, 6], say: '速度はメモリに従います。64 バイトのキャッシュラインには int が ' + MS_LAY[0].perLine + ' 個入りますが、多くても ' + MS_LAY[1].perLine + ' 個のボックス化値、または ' + MS_LAY[2].perLine + ' しか入らないため、リストの走査でははるかに多くのメモリを読むことになります。', run: function (a) {
        msLine(a, 0); tone(a, P + 'ms-pc', 'green'); a.flash(P + 'ms-pc');
      }, wait: 3600 },
      { line: [8, 9, 10, 11, 12], say: '次はクエリです：<code>seen(id)</code> が毎秒 ' + fmt(MS_QPS) + ' 回呼ばれます。配列を走査すると、1 回の呼び出しで最大 ' + fmt(MS_N) + ' ステップかかります。', run: function (a) {
        a.show(P + 'ms-q'); a.show(P + 'ms-q0'); a.hide(P + 'ms-q1 ' + P + 'ms-q2');
        tone(a, P + 'ms-q0', 'red');
      }, wait: 3000 },
      { line: [14], say: '<code>HashSet&lt;Integer&gt;</code> は約 1 ステップで答えますが、ノード、ボックス、テーブルに約 ' + MS_HASH_MB + ' MB です。', run: function (a) {
        a.show(P + 'ms-q1'); tone(a, P + 'ms-q1', 'red');
        msShow(a, 3, MS_HASH_MB); a.flash(P + 'ms-b3', 'shake');
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20], say: '<code>int[]</code> をその場で 1 回ソートし、あとは二分探索します：⌈log₂ ' + fmt(MS_N) + '⌉ = ' + MS_LG + ' ステップで、追加のメモリは不要です。', run: function (a) {
        a.show(P + 'ms-q2'); tone(a, P + 'ms-q2', 'green'); a.add(P + 'ms-q2', 'glow'); a.flash(P + 'ms-q2');
        a.add(P + 'ms-b0', 'glow');
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'Metrix はソート済み配列を採用しました：毎秒 ' + fmt(MS_QPS * MS_LG) + ' ステップを ' + MS_LAY[0].mb + ' MB 内で処理します。ハッシュセットなら ' + MS_HASH_MB + ' MB が必要でした。', run: function (a) {
        a.show(P + 'ms-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dst-undo-redo': {
      facts: [
        ['perform / undo / redo', 'それぞれ <b>O(1)</b>：スタックごとに push か pop を 1 回'],
        ['新しい編集', 'redo スタックを消去：古い「未来」はもうテキストに合わない'],
        ['履歴の上限', '<code>ArrayDeque.removeLast()</code> が最も古い編集を O(1) で削除'],
        ['Command パターン', '各編集は <code>apply()</code> と <code>revert()</code> を持つオブジェクト'],
        ['メモリ', '編集は変更点だけを保存し、完全なスナップショットは毎回文書全体を保存する']
      ],
      pitfalls: [
        '新しい編集で <code>redo.clear()</code> を忘れると、redo が本来の対象ではないテキストに変更を適用してしまいます。',
        '正確に元に戻せない編集（たとえば元の書式を記録し忘れたもの）は、undo を黙って壊します。apply してから revert すると同じ文書に戻ることをテストしましょう。',
        '<code>ArrayDeque</code> ではなく <code>java.util.Stack</code> を使うこと。同期化されていて遅く、底からの削除も安価にはできません。',
        '上限がないと、長いセッションではすべての編集がいつまでもメモリに残ります。'
      ],
      uses: [
        'テキスト、画像、デザインのエディタ。スプレッドシートの undo。',
        '「戻る」「進む」のステップを持つフォームウィザード。',
        'ブラウザの履歴：「戻る」と「進む」も同じ 2 スタックの考え方です。'
      ],
      interview: [
        { q: '新しい編集で redo スタックが消去されるのはなぜですか？', a: 'redo の編集は古いバージョンのテキストに対して作られたものです。新しい編集で文書が分岐した後にそれらを再適用すると、文書が壊れるおそれがあります。' },
        { q: '履歴を O(1) で N 件に制限するにはどうしますか？', a: 'undo スタックに両端キュー（deque）を使います。先頭に push し、サイズが N を超えたら <code>removeLast()</code> を呼んで最も古いものを削除します。' },
        { q: 'スナップショットとコマンドのどちらにしますか？', a: 'コマンド（小さな編集オブジェクト）のほうがメモリははるかに少なく済みます。スナップショットは、編集を元に戻すのが難しい場合により単純で安全です。多くのアプリは両者を組み合わせます（たとえば 50 編集ごとにスナップショット）。' }
      ]
    },
    'dst-booking-intervals': {
      facts: [
        ['格納', '<code>TreeMap&lt;start, end&gt;</code>、start でソート'],
        ['重なりの判定', '区間 [s1, e1) と [s2, e2) は <code>s1 &lt; e2 &amp;&amp; s2 &lt; e1</code> のとき重なる'],
        ['高速なチェック', '<code>floorEntry(start)</code> と <code>ceilingEntry(start)</code>：それぞれ O(log n)'],
        ['低速なチェック', 'すべての予約を走査：O(n)'],
        ['半開区間', '[start, end) なら、12:00 に終わる会議の次の会議を 12:00 に始められる']
      ],
      pitfalls: [
        '閉区間と半開区間を混在させること。[start, end] では、連続する 2 つの会議が衝突してしまいます。',
        '直前の予約だけを確認すること。次の予約に食い込むリクエストを見逃します（逆も同様）。',
        '両隣を見る方法は、格納済みの区間が決して重ならないことが前提です。重なりを許すカレンダーには区間木を使いましょう。',
        '2 人のユーザーが同時に予約する場合：チェックと <code>put</code> は一体で実行する必要があります（ロックやデータベースの制約）。'
      ],
      uses: [
        '会議室、ホテルの宿泊、診察の予約、レンタカー。',
        '空きアドレス範囲と使用中アドレス範囲を管理するメモリアロケータ。',
        '範囲の開始で検索する IP アドレス範囲やファイアウォールのルール。'
      ],
      interview: [
        { q: '両隣の 2 つだけで十分なのはなぜですか？', a: '格納済みの予約は重ならず、開始時刻でソートされています。そのため floor エントリより前のものはそれより前に終わり、ceiling エントリより後のものはそれより後に始まります。' },
        { q: 'リクエストあたりのコストはどれくらいですか？', a: 'O(log n) の検索 2 回と O(log n) の挿入です。走査なら O(n) です。' },
        { q: '会議のリストに対して必要な部屋の数を求めるにはどうしますか？', a: '開始時刻でソートし、終了時刻の最小ヒープを保ちます。ヒープの最大サイズが答えです（またはソートした開始点と終了点を順に走査します）。' }
      ]
    },
    'dst-choosing': {
      facts: [
        ['HashMap', 'キーによる get / put ≈ O(1)。順序なし'],
        ['PriorityQueue', 'peek O(1)。add / poll O(log n)。検索 O(n)'],
        ['TreeMap', 'get / put / floor / ceiling O(log n)。範囲走査 O(log n + k)'],
        ['ArrayList', 'インデックス参照 O(1)。末尾追加は償却 O(1)。検索 O(n)'],
        ['複数のインデックス', 'クエリごとに読み取りは高速。書き込みのたびに全インデックスを更新']
      ],
      pitfalls: [
        '最も多く実行する操作を数えずに、習慣で選ぶこと（「とりあえずリスト」）。',
        '複数のインデックスを持ちながら、削除や変更の際にその 1 つを更新し忘れること。',
        '<code>PriorityQueue</code> や <code>TreeMap</code> がソートに使うフィールドを、オブジェクトが中にある間に変更すること。データ構造が不正になります。いったん削除し、変更してから追加し直しましょう。',
        'Big-O は定数を隠します。数十個程度の要素なら、単純なリストの走査が最速なことも多いです。'
      ],
      uses: [
        'ID と優先度の両方で検索する必要があるオーダーブック、配車・配送システム、スケジューラ。',
        '複数のインデックスを持つデータベースのテーブル：ストレージレベルでの同じ考え方。',
        'HashMap と、追い出し順を管理するリストやヒープを組み合わせたキャッシュ。'
      ],
      interview: [
        { q: 'データ構造はどのように選びますか？', a: '操作を列挙し、それぞれがどれくらいの頻度で、どれだけのデータに対して実行されるかを見積もり、メモリに収まる中で合計コストが最も低いデータ構造（または組み合わせ）を選びます。' },
        { q: 'インデックスを 1 つ増やすと何がかかりますか？', a: 'インデックス用のメモリと、整合性を保つために挿入・更新・削除のたびに発生する追加の作業です。' },
        { q: 'TreeMap は多くの操作が O(log n) なのに、TreeMap だけを使わないのはなぜですか？', a: 'TreeMap は 1 つのキーでしかソートされません。他のキーによる検索は全走査になるため、2 つ目のインデックスが必要です。' }
      ]
    },
    'dst-memory-speed': {
      facts: [
        ['int', '4 B。<code>long</code> / <code>double</code> は 8 B'],
        ['Integer オブジェクト', '圧縮参照を使う 64 ビット JVM で ≈ 16 B'],
        ['資料', '圧縮参照（ヒープが約 32 GB 未満）なら 4 B、それ以外は 8 B'],
        ['LinkedList のノード', '≈ 24 B（ヘッダー + item、next、prev）+ ボックス化された値'],
        ['キャッシュライン', '64 B：連続したデータなら、読み込んだバイトをすべて使える']
      ],
      pitfalls: [
        'プリミティブ配列で済むのに、大きな数値コレクションをボックス化すること（<code>List&lt;Integer&gt;</code>）。',
        'O(1) なら速いと思い込むこと。ボックス化した 1,000 万個の値のハッシュセットは、そもそもメモリに収まらないかもしれません。',
        'メモリを推測で見積もること。ヒープダンプや JOL などのツールで確認しましょう。',
        '他のコードが元の順序を前提にしているのに、共有配列をその場でソートすること。'
      ],
      uses: [
        '数百万個の数値をメモリに保持するテレメトリ、分析、ゲームエンジン。',
        'ボックス化を避けるプリミティブコレクションのライブラリ（たとえば int から int へのハッシュマップ）。',
        '読み取り専用のルックアップテーブルには、ソート済み配列と二分探索。'
      ],
      interview: [
        { q: '<code>int[]</code> のほうが <code>LinkedList&lt;Integer&gt;</code> より速く走査できるのはなぜですか？', a: '1 つの連続したブロックなので、キャッシュライン 1 本で有用な値が 16 個届き、CPU はプリフェッチもできます。リストは散らばったノードとボックスへのポインタをたどります。' },
        { q: 'ソート済み配列のほうがハッシュセットより優れているのはどんなときですか？', a: 'データが読み取り専用か、ほとんど変化せず、メモリが厳しいときです。二分探索は追加のメモリなしで O(log n) です。' },
        { q: 'n 個の値を持つ <code>HashSet&lt;Integer&gt;</code> はどれくらいのメモリを使いますか？', a: '値あたりおよそ 48 B（32 B のノードと 16 B のボックス）に加え、n / 0.75 を超える 2 のべき乗のサイズを持つ 4 B スロットのテーブルです。' }
      ]
    }
  });
})();
