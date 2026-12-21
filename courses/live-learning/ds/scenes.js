/* Data Structures track — every structure is a looping, code-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a plain tree edge (no arrow head) that can be drawn like a wire */
  var edge = function (id, x1, y1, x2, y2) {
    return '<path id="' + id + '" class="wire edge" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '" pathLength="1"/>';
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return p + k; }).join(' '); };

  var S = [];

  /* ======================= 1. Array ======================= */
  var AX = function (k) { return 112 + k * 84; }, AY = 165;
  var vals = [7, 3, 9, 4, 6];
  S.push({
    id: 'array', title: 'Array', pillar: 'Linear · indexed', file: 'ArrayDemo.java',
    tag: 'Same-size boxes in one <b>contiguous</b> block — instant access by index, costly inserts.',
    code: [
      'int[] arr = new int[7];',
      'int size = 5;      // 7 3 9 4 6',
      '',
      'int x = arr[3];    // O(1) jump',
      '',
      '// insert 5 at index 2',
      'for (int i = size; i > 2; i--)',
      '    arr[i] = arr[i - 1];',
      'arr[2] = 5;',
      'size++;'
    ].join('\n'),
    html: svg() +
      range(7).map(function (k) {
        return I('s' + k, AX(k), AY, '0', { cls: 'ds-slot hidden' }) +
          I('i' + k, AX(k), AY + 82, '[' + k + ']', { cls: 'ds-idx hidden' }) +
          I('ad' + k, AX(k), AY - 22, '@' + (1000 + 4 * k), { cls: 'ds-addr hidden' });
      }).join('') +
      vals.map(function (v, k) { return I('v' + k, AX(k), AY, String(v), { cls: 'card ds-val blue hidden' }); }).join('') +
      I('nv', AX(2), 62, '5', { cls: 'card ds-val amber hidden' }) +
      I('ptr', AX(3), 112, 'arr[3] ▼', { w: 72, cls: 'ds-ptr amber hidden' }) +
      I('size', AX(0), 300, 'size = <b id="sz">5</b>', { cls: 'chip big gray hidden' }) +
      I('fx', 300, 304, 'address = 1000 + 3 × 4 = 1012', { cls: 'badge amber hidden' }) +
      I('xv', 560, 300, 'x = <b>4</b>', { cls: 'chip big green hidden' }) +
      I('shifts', 300, 304, '0 shifts', { cls: 'badge red hidden' }) +
      moral(392, 'Arrays: O(1) access by index, O(n) insert in the middle'),
    steps: [
      { line: 0, say: 'An array is one <b>contiguous</b> block: same-size boxes side by side, numbered from <b>0</b>.', run: function (a) {
        a.show(ids('s', range(7)) + ' ' + ids('i', range(7)));
      }, wait: 2400 },
      { line: 1, say: 'It holds five values; the last two slots are still free.', run: function (a) {
        a.show(ids('v', range(5)) + ' size');
      }, wait: 2000 },
      { line: 3, say: '<code>arr[3]</code>: address = start + 3 × 4 bytes, so it jumps <b>straight there</b> — O(1).', run: function (a) {
        a.show(ids('ad', range(7)) + ' ptr fx'); a.flash('ptr');
        a.later(700, function () { a.add('v3', 'amber glow'); a.send('v3', 'xv', '4', 'ok'); });
        a.later(1400, function () { a.show('xv'); a.flash('xv'); });
      }, wait: 3000 },
      { line: 5, say: 'Now insert <b>5</b> at index 2 — but slot 2 is already taken.', run: function (a) {
        a.hide('ptr fx xv'); a.rm('v3', 'amber glow'); a.show('nv'); a.flash('nv');
      }, wait: 2000 },
      { line: [6, 7], say: 'Every element from index 2 on must <b>shift right</b>, starting from the end.', run: function (a) {
        a.text('shifts', '0 shifts'); a.show('shifts');
        [4, 3, 2].forEach(function (k, j) {
          a.later(300 + j * 750, function () {
            a.move('v' + k, AX(k + 1), AY); a.text('s' + k, String(vals[k])); a.text('shifts', (j + 1) + ' shift' + (j ? 's' : '')); a.flash('shifts');
          });
        });
      }, wait: 3200 },
      { line: 8, say: 'Slot 2 still holds a stale copy of 9 — overwrite it with <b>5</b>.', run: function (a) {
        a.move('nv', AX(2), AY);
      }, wait: 1800 },
      { line: 9, say: 'Size becomes 6. The insert cost one move per shifted element: <b>O(n)</b>.', run: function (a) {
        a.set('sz', '6'); a.rm('nv', 'amber'); a.add('nv', 'blue');
      }, wait: 2400 },
      { say: 'Fast to read by index, slow to insert in the middle.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Stack ======================= */
  var PY = [298, 242, 186], PX = 315;
  S.push({
    id: 'stack', title: 'Stack', pillar: 'Linear · LIFO', file: 'StackDemo.java',
    tag: 'Add and remove only at the <b>top</b> — the last thing in is the first thing out.',
    code: [
      'Deque<String> stack = new ArrayDeque<>();',
      'stack.push("A");',
      'stack.push("B");',
      'stack.push("C");',
      'stack.peek();   // "C" (stays)',
      'stack.pop();    // "C" (removed)',
      'stack.pop();    // "B"'
    ].join('\n'),
    html: svg() +
      I('tube', 300, 90, '', { w: 200, h: 270, cls: 'ds-tube hidden' }) +
      I('tl', 318, 62, 'push ↓ &nbsp; pop ↑', { cls: 'label hidden' }) +
      ['A', 'B', 'C'].map(function (v, k) {
        return I('p' + v, PX, PY[k], v, { w: 170, cls: 'card ds-plate ' + ['blue', 'green', 'amber'][k] + ' hidden' });
      }).join('') +
      I('top', 506, PY[0] + 12, '◀ top', { cls: 'chip purple hidden' }) +
      I('ret', 40, 200, '<span id="ret-t">peek()</span>', { cls: 'chip big purple hidden' }) +
      I('pl', 590, 104, 'popped', { cls: 'label hidden' }) +
      moral(392, 'Stack = LIFO: Last In, First Out'),
    steps: [
      { line: 0, say: 'A stack is a container that is open only at the <b>top</b>.', run: function (a) { a.show('tube tl'); }, wait: 2000 },
      { line: 1, say: '<code>push("A")</code> drops A onto the stack.', run: function (a) {
        a.spawn('pA', [400, 40]); a.show('top'); a.move('top', 506, PY[0] + 12);
      } },
      { line: 2, say: '<code>push("B")</code> lands on top of A.', run: function (a) {
        a.spawn('pB', [400, 40]); a.move('top', 506, PY[1] + 12);
      } },
      { line: 3, say: '<code>push("C")</code> — C is now the top.', run: function (a) {
        a.spawn('pC', [400, 40]); a.move('top', 506, PY[2] + 12);
      } },
      { line: 4, say: '<code>peek()</code> reads the top element without removing it.', run: function (a) {
        a.add('pC', 'glow'); a.text('ret-t', 'peek() → <b>?</b>'); a.show('ret');
        a.send('pC', 'ret', 'C', 'ok'); a.later(750, function () { a.set('ret-t', 'peek() → <b>C</b>'); });
      }, wait: 2300 },
      { line: 5, say: '<code>pop()</code> removes the top: C was pushed <b>last</b>, so it comes out <b>first</b>.', run: function (a) {
        a.rm('pC', 'glow'); a.show('pl'); a.move('pC', 590, 130); a.move('top', 506, PY[1] + 12);
        a.set('ret-t', 'pop() → <b>C</b>');
      }, wait: 2400 },
      { line: 6, say: 'The next <code>pop()</code> returns B — always the most recent one left.', run: function (a) {
        a.move('pB', 590, 190); a.move('top', 506, PY[0] + 12);
        a.set('ret-t', 'pop() → <b>B</b>');
      }, wait: 2400 },
      { say: 'Think of a stack of plates: you only ever touch the top.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Queue ======================= */
  var QX = function (k) { return 155 + k * 102; }, QY = 180;
  var qTone = { A: 'blue', B: 'green', C: 'amber', D: 'purple' };
  var enq = function (v, k) {
    return function (a) { a.spawn('q' + v, [740, 208]); a.show('pr'); a.move('pr', QX(k), 262); if (k === 0) a.show('pf'); };
  };
  var deq = function (v, prev, nextFront) {
    return function (a) {
      if (prev) a.hide('q' + prev);
      a.move('q' + v, 25, QY); a.add('q' + v, 'dim'); a.move('pf', QX(nextFront), 136);
      a.show('ret'); a.set('ret-t', 'poll() → <b>' + v + '</b>');
    };
  };
  S.push({
    id: 'queue', title: 'Queue', pillar: 'Linear · FIFO', file: 'QueueDemo.java',
    tag: 'Join at the <b>rear</b>, leave from the <b>front</b> — first come, first served.',
    code: [
      'Queue<String> q = new ArrayDeque<>();',
      'q.offer("A");   // enqueue at rear',
      'q.offer("B");',
      'q.offer("C");',
      'q.poll();       // "A" leaves front',
      'q.offer("D");',
      'q.poll();       // "B"'
    ].join('\n'),
    html: svg() +
      I('lane', 140, 165, '', { w: 520, h: 86, cls: 'ds-lane hidden' }) +
      I('outl', 34, 150, '← out', { cls: 'label hidden' }) +
      I('inl', 676, 150, '← in', { cls: 'label hidden' }) +
      ['A', 'B', 'C', 'D'].map(function (v, k) {
        return I('q' + v, QX(k), QY, v, { w: 90, h: 56, cls: 'card ds-plate ' + qTone[v] + ' hidden' });
      }).join('') +
      I('pf', QX(0), 136, 'front ▼', { w: 90, cls: 'ds-ptr green hidden' }) +
      I('pr', QX(0), 262, '▲ rear', { w: 90, cls: 'ds-ptr purple hidden' }) +
      I('ret', 155, 310, '<span id="ret-t">poll()</span>', { cls: 'chip big purple hidden' }) +
      moral(392, 'Queue = FIFO: First In, First Out'),
    steps: [
      { line: 0, say: 'A queue is a line: you join at the <b>rear</b> and leave from the <b>front</b>.', run: function (a) { a.show('lane outl inl'); }, wait: 2200 },
      { line: 1, say: '<code>offer("A")</code> — A is both front and rear.', run: enq('A', 0) },
      { line: 2, say: '<code>offer("B")</code> joins behind A; the <b>rear</b> moves.', run: enq('B', 1) },
      { line: 3, say: '<code>offer("C")</code> joins at the rear.', run: enq('C', 2) },
      { line: 4, say: '<code>poll()</code> serves the <b>front</b>: A arrived first, so A leaves first.', run: deq('A', null, 1), wait: 2400 },
      { line: 5, say: '<code>offer("D")</code> — new arrivals always go to the back.', run: enq('D', 3) },
      { line: 6, say: 'Next <code>poll()</code> returns B; the front pointer moves on to C.', run: deq('B', 'A', 2), wait: 2400 },
      { say: 'Like a checkout line: nobody cuts in, nobody leaves from the back.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Linked List ======================= */
  var NX = [130, 310, 490], NY = 170;
  var node = function (id, x, y, v, tone, hidden) {
    return I(id, x, y, '<span class="nv">' + v + '</span><span class="nx"></span>', { w: 110, cls: 'card ds-node ' + tone + (hidden ? ' hidden' : '') });
  };
  var curAt = function (a, cx) { a.move('cur', cx - 30, 118); };
  S.push({
    id: 'linked-list', title: 'Linked List', pillar: 'Linear · nodes', file: 'LinkedDemo.java',
    tag: 'Nodes chained by <b>next</b> pointers — walk to reach, rewire to insert.',
    code: [
      'class Node {',
      '    int val; Node next;',
      '    Node(int v) { val = v; }',
      '}',
      '// head → 3 → 8 → 5 → null',
      'Node cur = head;',
      'while (cur != null) cur = cur.next;',
      '',
      'Node p = head.next;      // node 8',
      'Node n = new Node(7);',
      'n.next = p.next;',
      'p.next = n;'
    ].join('\n'),
    html: svg(
      wire('wh', 'M 88 195 L 127 195') +
      wire('w12', 'M 215 195 L 307 195') +
      wire('w23', 'M 395 195 L 487 195') +
      wire('w3n', 'M 575 195 L 654 195') +
      wire('wn3', 'M 485 325 C 535 325, 545 290, 545 224', { cls: 'hot-link' }) +
      wire('w2n', 'M 395 195 C 395 250, 430 250, 430 296', { cls: 'hot-link' })) +
      I('head', 30, 181, 'head', { cls: 'chip purple hidden' }) +
      node('n1', NX[0], NY, 3, 'blue', true) +
      node('n2', NX[1], NY, 8, 'blue', true) +
      node('n3', NX[2], NY, 5, 'blue', true) +
      I('nul', 660, 184, 'null', { cls: 'ds-null hidden' }) +
      I('lv', NX[0] + 14, 144, 'val', { cls: 'label hidden' }) +
      I('lnx', NX[0] + 70, 144, 'next', { cls: 'label hidden' }) +
      I('cur', NX[0] + 25, 118, 'cur ▼', { w: 60, cls: 'ds-ptr amber hidden' }) +
      I('pm', NX[1] + 25, 118, 'p ▼', { w: 60, cls: 'ds-ptr purple hidden' }) +
      node('nn', 400, 300, 7, 'green', true) +
      I('nl', 368, 314, 'n', { cls: 'ds-ptr green hidden' }) +
      moral(392, 'Linked list: insert by rewiring, but access means walking from head'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A <b>node</b> holds a value and a <b>next</b> pointer to the node after it.', run: function (a) {
        a.show('n1 lv lnx');
      }, wait: 2400 },
      { line: 4, say: 'Nodes can sit anywhere in memory — the pointers chain them from <b>head</b> to <b>null</b>.', run: function (a) {
        a.hide('lv lnx'); a.show('head n2 n3 nul'); a.draw('wh w12 w23 w3n');
      }, wait: 2600 },
      { line: 5, say: 'To read the list you start at <code>head</code>…', run: function (a) {
        a.show('cur'); a.add('n1', 'amber glow');
      }, wait: 1800 },
      { line: 6, say: '…and follow <code>next</code> one hop at a time. No jumping to index 2: access is <b>O(n)</b>.', run: function (a) {
        [[1, 365], [2, 545], [3, 695]].forEach(function (h, j) {
          a.later(j * 750, function () {
            a.rm('n1 n2 n3', 'amber glow'); curAt(a, h[1]);
            if (h[0] < 3) a.add('n' + (h[0] + 1), 'amber glow'); else a.flash('nul');
          });
        });
      }, wait: 3200 },
      { line: [8, 9], say: 'Insert 7 after 8: create a new node.', run: function (a) {
        a.hide('cur'); a.rm('n1 n2 n3', 'amber glow'); a.show('pm nl'); a.spawn('nn', [430, 430]);
      }, wait: 2000 },
      { line: 10, say: 'First point the new node at 8’s successor (5).', run: function (a) { a.draw('wn3'); }, wait: 2200 },
      { line: 11, say: 'Then redirect 8’s <code>next</code> to the new node. Two pointer changes — nothing shifts.', run: function (a) {
        a.rm('w23', 'drawn'); a.later(400, function () { a.draw('w2n'); });
      }, wait: 2600 },
      { line: 6, say: 'A walk from head now reads 3 → 8 → 7 → 5.', run: function (a) {
        a.hide('pm'); a.show('cur'); curAt(a, 185); a.add('n1', 'amber glow');
        [[365, 'n2'], [455, 'nn'], [545, 'n3']].forEach(function (h, j) {
          a.later(600 + j * 650, function () { a.rm('n1 n2 n3 nn', 'amber glow'); a.add(h[1], 'amber glow'); a.move('cur', h[0] - 30, h[1] === 'nn' ? 352 : 118); });
        });
      }, wait: 3200 },
      { say: 'Cheap inserts once you are there, but getting there means walking.', run: function (a) {
        a.rm('n1 n2 n3 nn', 'amber glow'); a.hide('cur'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Binary Search Tree ======================= */
  var TN = { 50: [400, 70], 30: [240, 160], 70: [560, 160], 20: [160, 250], 40: [320, 250], 60: [480, 250] };
  var parent = { 30: 50, 70: 50, 20: 30, 40: 30, 60: 70 };
  var order = [50, 30, 70, 20, 40, 60];
  var allTn = order.map(function (v) { return 't' + v; }).join(' ');
  var probeAt = function (a, v, txt) {
    var c = TN[v];
    a.text('probe', txt);
    a.move('probe', c[0] < 400 ? c[0] - 175 : c[0] + 35, c[1] - 52);
  };
  var cmp = function (v, at) { return v < at ? v + ' &lt; ' + at + ' → left' : v + ' &gt; ' + at + ' → right'; };
  var pathTo = function (v) { var p = []; while (parent[v]) { v = parent[v]; p.unshift(v); } return p; };
  var insertWalk = function (v) {
    return function (a) {
      var path = pathTo(v);
      a.rm(allTn, 'amber glow'); a.add('o' + v, 'amber');
      a.show('probe');
      path.forEach(function (at, j) {
        a.later(j * 850, function () { a.rm(allTn, 'amber glow'); a.add('t' + at, 'amber glow'); probeAt(a, at, cmp(v, at)); });
      });
      a.later(path.length * 850, function () {
        a.rm(allTn, 'amber glow'); a.hide('probe'); a.show('t' + v); a.draw('e' + v); a.flash('t' + v);
        a.rm('o' + v, 'amber'); a.add('o' + v, 'green');
      });
    };
  };
  S.push({
    id: 'bst', title: 'Binary Search Tree', pillar: 'Tree · ordered', file: 'Bst.java',
    tag: 'Smaller values go <b>left</b>, larger go <b>right</b> — every comparison skips a whole subtree.',
    code: [
      'Node insert(Node r, int v) {',
      '    if (r == null) return new Node(v);',
      '    if (v < r.val)',
      '        r.left = insert(r.left, v);',
      '    else',
      '        r.right = insert(r.right, v);',
      '    return r;',
      '}',
      'boolean has(Node r, int v) {',
      '    if (r == null) return false;',
      '    if (v == r.val) return true;',
      '    return v < r.val ? has(r.left, v)',
      '                     : has(r.right, v);',
      '}'
    ].join('\n'),
    html: svg(order.slice(1).map(function (v) {
      var c = TN[v], p = TN[parent[v]];
      return edge('e' + v, p[0], p[1], c[0], c[1]);
    }).join('')) +
      order.map(function (v) { return I('t' + v, TN[v][0] - 25, TN[v][1] - 25, String(v), { cls: 'card ds-tn blue hidden' }); }).join('') +
      I('probe', 430, 18, '', { w: 140, cls: 'chip ds-probe amber hidden' }) +
      I('seq', 205, 330, '<span class="label">insert order</span> ' +
        order.map(function (v) { return '<span class="chip" id="o' + v + '">' + v + '</span>'; }).join(' '), { cls: 'row hidden', style: 'align-items:center;' }) +
      I('found', 268, 288, '✓ found 40 in 3 comparisons', { cls: 'badge green hidden' }) +
      moral(392, 'BST: each comparison discards half the tree — O(log n) when balanced'),
    steps: [
      { line: [0, 1], say: 'Insert <b>50</b> into an empty tree — it becomes the <b>root</b>.', run: function (a) {
        a.show('seq t50'); a.flash('t50'); a.add('o50', 'green');
      }, wait: 2200 },
      { line: [2, 3], say: 'Insert <b>30</b>: smaller than 50, so it goes <b>left</b>.', run: insertWalk(30), wait: 2400 },
      { line: [4, 5], say: 'Insert <b>70</b>: larger than 50, so it goes <b>right</b>.', run: insertWalk(70), wait: 2400 },
      { line: [2, 3], say: 'Insert <b>20</b>: left of 50, then left of 30.', run: insertWalk(20), wait: 3200 },
      { line: [3, 5], say: 'Insert <b>40</b>: left of 50, then right of 30.', run: insertWalk(40), wait: 3200 },
      { line: [5, 3], say: 'Insert <b>60</b>: right of 50, then left of 70.', run: insertWalk(60), wait: 3200 },
      { line: [10, 11, 12], say: '<code>has(40)</code> follows one path down — the other branches are never visited.', run: function (a) {
        a.show('probe'); a.add('t50', 'amber glow'); probeAt(a, 50, cmp(40, 50));
        a.later(900, function () { a.rm('t50', 'amber glow'); a.add('t50', 'green'); a.add('e30', 'hot'); a.add('t30', 'amber glow'); probeAt(a, 30, cmp(40, 30)); });
        a.later(1800, function () {
          a.rm('t30', 'amber glow'); a.add('t30', 'green'); a.add('e40', 'hot'); a.hide('probe');
          a.add('t40', 'green glow'); a.show('found');
        });
        a.later(1800, function () { a.add('t70 t20 t60', 'ds-off'); a.add('e70 e20 e60', 'dim'); });
      }, wait: 3600 },
      { say: 'Ordered by construction, so search skips whole subtrees.', run: function (a) { a.hide('seq'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Hash Map ======================= */
  var BY = function (k) { return 40 + k * 42; }, BC = function (k) { return BY(k) + 18; };
  var hashTo = function (a, call, code, idx) {
    a.text('call-t', call); a.show('call'); a.flash('call');
    a.rm('b0 b1 b2 b3 b4 b5 b6 b7', 'glow amber'); a.rm('e-cat e-dog e-owl', 'glow');
    a.text('hv1', '—'); a.text('hv2', '—');
    a.send('call', 'hbox', call.replace(/,.*|\)/, '').replace(/^\w+\(/, ''));
    a.later(750, function () { a.set('hv1', code); a.add('hbox', 'glow'); });
    a.later(1300, function () { a.set('hv2', '[' + idx + ']'); });
  };
  S.push({
    id: 'hash-map', title: 'Hash Map', pillar: 'Key → value', file: 'MapDemo.java',
    tag: 'A <b>hash</b> turns the key into a bucket index — jump there instead of searching.',
    code: [
      'Map<String, Integer> m = new HashMap<>();',
      'm.put("cat", 3);',
      'm.put("dog", 5);',
      'm.put("owl", 9);   // collision!',
      'm.get("owl");      // → 9',
      '',
      '// index = hashCode() % 8',
      '// (simplified: Java also mixes bits)'
    ].join('\n'),
    html: svg(
      wire('wb6', 'M 488 ' + BC(6) + ' L 507 ' + BC(6)) +
      wire('wb4', 'M 488 ' + BC(4) + ' L 507 ' + BC(4)) +
      wire('wch', 'M 608 ' + BC(4) + ' L 633 ' + BC(4))) +
      I('bl', 430, 16, 'buckets', { cls: 'label hidden' }) +
      range(8).map(function (k) { return I('b' + k, 430, BY(k), '[' + k + ']', { cls: 'ds-bucket gray hidden' }); }).join('') +
      I('hbox', 190, 160, '<div class="hd">hash(key)</div>' +
        '<div class="field"><span>hashCode()</span><b id="hv1">—</b></div>' +
        '<div class="field"><span>% 8</span><b id="hv2">—</b></div>', { w: 200, cls: 'card ds-hash purple hidden' }) +
      I('call', 24, 200, '<span id="call-t">put()</span>', { cls: 'chip big blue hidden' }) +
      I('e-cat', 510, BY(6) + 3, 'cat = 3', { w: 96, cls: 'card ds-entry green hidden' }) +
      I('e-dog', 510, BY(4) + 3, 'dog = 5', { w: 96, cls: 'card ds-entry green hidden' }) +
      I('e-owl', 636, BY(4) + 3, 'owl = 9', { w: 96, cls: 'card ds-entry green hidden' }) +
      I('coll', 196, 116, '⚠ collision at [4]', { cls: 'badge red hidden' }) +
      I('ret', 24, 262, 'returns <b>9</b>', { cls: 'chip big green hidden' }) +
      moral(392, 'HashMap: hash the key, jump to its bucket — O(1) on average'),
    steps: [
      { line: 0, say: 'A HashMap is an array of <b>buckets</b> plus a <b>hash function</b>.', run: function (a) {
        a.show('bl hbox ' + ids('b', range(8)));
      }, wait: 2200 },
      { line: [1, 6], say: '<code>put("cat", 3)</code>: the key is hashed — 98262 % 8 = <b>6</b>.', run: function (a) {
        hashTo(a, 'put("cat", 3)', '98262', 6);
      }, wait: 2600 },
      { line: 1, say: 'The entry goes straight into bucket <b>6</b> — no searching.', run: function (a) {
        a.send('hbox', 'b6', 'cat'); a.later(750, function () { a.rm('hbox', 'glow'); a.add('b6', 'green'); a.spawn('e-cat', 'b6'); a.draw('wb6'); });
      }, wait: 2200 },
      { line: 2, say: '<code>"dog"</code> hashes to bucket <b>4</b>.', run: function (a) {
        hashTo(a, 'put("dog", 5)', '99644', 4);
        a.later(1900, function () { a.send('hbox', 'b4', 'dog'); });
        a.later(2650, function () { a.rm('hbox', 'glow'); a.add('b4', 'green'); a.spawn('e-dog', 'b4'); a.draw('wb4'); });
      }, wait: 3600 },
      { line: 3, say: '<code>"owl"</code> <i>also</i> lands in bucket 4 — a <b>collision</b>.', run: function (a) {
        hashTo(a, 'put("owl", 9)', '110468', 4);
        a.later(1500, function () { a.rm('b4', 'green'); a.add('b4', 'red'); a.flash('b4', 'shake'); a.show('coll'); });
      }, wait: 2800 },
      { line: 3, say: 'Both are kept: the bucket holds a small <b>chain</b> (a linked list) of entries.', run: function (a) {
        a.rm('hbox', 'glow'); a.hide('coll'); a.rm('b4', 'red'); a.add('b4', 'green');
        a.spawn('e-owl', 'hbox'); a.later(500, function () { a.draw('wch'); });
      }, wait: 2600 },
      { line: 4, say: '<code>get("owl")</code>: hash to bucket 4, then compare keys along the chain — dog ✗, owl ✓.', run: function (a) {
        a.hide('ret');
        hashTo(a, 'get("owl")', '110468', 4);
        a.later(1900, function () { a.rm('hbox', 'glow'); a.add('b4', 'glow'); a.add('e-dog', 'glow'); });
        a.later(2600, function () { a.rm('e-dog', 'glow'); a.add('e-owl', 'glow'); a.send('e-owl', 'ret', '9', 'ok'); });
        a.later(3350, function () { a.show('ret'); a.flash('ret'); });
      }, wait: 4600 },
      { say: 'Hash, jump, done — collisions only add a short walk.', run: function (a) {
        a.rm('b4 e-owl', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.DS_SCENES = S;
})();
