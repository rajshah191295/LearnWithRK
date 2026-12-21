/* Data Structures track — advanced lessons (binary heap, AVL rotations, trie).
 * Appended by the engine after the core lessons. Stage 800 x 450; step `line` is 0-indexed. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var edge = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire xd-edge ' + (cls || '') + '" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '" pathLength="1"/>';
  };
  var range = function (a, b) { var r = []; for (var k = a; k < b; k++) r.push(k); return r; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); a.add(ids, t); };

  var S = [];

  /* ======================= 1. Binary Heap ======================= */
  var HT = [[270, 50], [150, 120], [390, 120], [90, 190], [210, 190], [330, 190], [450, 190], [60, 255]];
  var HAX = function (k) { return 100 + k * 58; }, HAY = 300;
  var H_INIT = [3, 5, 8, 9, 6, 10, 12, 2];   /* 2 waits at index 7 (hidden) until it is inserted */
  var H_ALL = [2, 3, 5, 6, 8, 9, 10, 12];
  var hv = function (v) { return 'hn' + v + ' ha' + v; };
  var hAll = H_ALL.map(hv).join(' ');
  var hPlace = function (a, arr) {
    arr.forEach(function (v, k) { a.move('hn' + v, HT[k][0] - 22, HT[k][1] - 22); a.move('ha' + v, HAX(k), HAY); });
  };
  var hIdx = function (a, i, n) {
    var kids = [2 * i + 1, 2 * i + 2].filter(function (c) { return c < n; });
    a.set('hi', String(i));
    a.set('hp', i > 0 ? String((i - 1) >> 1) : 'none');
    a.set('hk', kids.length ? kids.join(', ') : 'none');
  };
  S.push({
    id: 'heap', title: '二分ヒープ', pillar: '木 · 優先度付きキュー', file: 'MinHeap.java',
    tag: '<b>配列</b>に詰め込まれた完全木です。最小の要素は常にインデックス 0 にあります。',
    code: [
      '// parent (i-1)/2 · kids 2i+1, 2i+2',
      'void insert(int x) {',
      '    a[n] = x; int i = n++;',
      '    while (i > 0 && a[i] < a[(i-1)/2]) {',
      '        swap(i, (i-1)/2);',
      '        i = (i-1)/2;',
      '    }',
      '}',
      'int extractMin() {',
      '    int min = a[0];',
      '    a[0] = a[--n]; int i = 0;',
      '    while (2*i+1 < n) {',
      '        int c = 2*i+1;',
      '        if (c+1 < n && a[c+1] < a[c]) c++;',
      '        if (a[i] <= a[c]) break;',
      '        swap(i, c); i = c;',
      '    }',
      '    return min;',
      '}'
    ].join('\n'),
    html: svg(range(1, 8).map(function (k) {
      var p = HT[(k - 1) >> 1], c = HT[k];
      return edge('he' + k, p[0], p[1], c[0], c[1]);
    }).join('')) +
      range(0, 8).map(function (k) {
        return I('hs' + k, HAX(k), HAY, '', { cls: 'xd-slot hidden' }) +
          I('hx' + k, HAX(k), HAY + 50, '[' + k + ']', { cls: 'xd-ix hidden' });
      }).join('') +
      I('hal', 52, HAY + 13, 'a[ ]', { cls: 'label hidden' }) +
      H_INIT.map(function (v, k) {
        return I('hn' + v, HT[k][0] - 22, HT[k][1] - 22, String(v), { cls: 'card xd-hn blue hidden' }) +
          I('ha' + v, HAX(k), HAY, String(v), { cls: 'card xd-cell blue hidden' });
      }).join('') +
      I('hm', 560, 60, '<div class="hd">index math</div>' +
        '<div class="field"><i>ノード i</i><b id="hi">1</b></div>' +
        '<div class="field"><i>親 (i-1)/2</i><b id="hp">0</b></div>' +
        '<div class="field"><i>子 2i+1, 2i+2</i><b id="hk">3, 4</b></div>', { w: 220, cls: 'card xd-math purple hidden' }) +
      I('hsize', 560, 212, 'n = <b id="hnv">7</b>', { cls: 'chip big gray hidden' }) +
      I('hsw', 560, 262, '交換 3 回 = 木の高さ', { cls: 'badge amber hidden' }) +
      I('hres', 560, 262, 'extractMin() → <b>2</b>', { cls: 'chip big green hidden' }) +
      moral(392, 'ヒープ：peek は O(1)、insert と extractMin は O(log n)'),
    steps: [
      { line: 0, say: '最小ヒープは、配列にレベル順で格納された<b>完全</b>木です。すべての親は子以下の値を持ちます。', run: function (a) {
        a.show(range(0, 8).map(function (k) { return 'hs' + k + ' hx' + k; }).join(' ') + ' hal hsize');
        a.show([3, 5, 8, 9, 6, 10, 12].map(hv).join(' '));
        a.draw(range(1, 7).map(function (k) { return 'he' + k; }).join(' '));
      }, wait: 2600 },
      { line: 0, say: 'ポインタは不要です：ノード <code>i</code> の子は <b>2i+1, 2i+2</b>、親は <b>(i-1)/2</b> にあります。', run: function (a) {
        a.show('hm'); hIdx(a, 1, 7);
        tone(a, hv(5), 'amber'); tone(a, hv(9) + ' ' + hv(6), 'green'); tone(a, hv(3), 'purple');
      }, wait: 3000 },
      { line: 2, say: '<code>insert(2)</code> は次の空きスロット <code>a[7]</code> に値を置くため、木は完全木のまま保たれます。', run: function (a) {
        tone(a, hAll, 'blue'); tone(a, hv(2), 'amber'); a.add(hv(2), 'glow');
        a.show(hv(2)); a.flash(hv(2)); a.draw('he7'); a.set('hnv', '8'); hIdx(a, 7, 8);
      }, wait: 2400 },
      { line: [3, 4, 5], say: '<b>シフトアップ</b>：2 が親より小さい間、交換を続けます。9、5、3 の順に下へ移動します。', run: function (a) {
        var st = [[3, 5, 8, 2, 6, 10, 12, 9], [3, 2, 8, 5, 6, 10, 12, 9], [2, 3, 8, 5, 6, 10, 12, 9]], ii = [3, 1, 0];
        st.forEach(function (s, j) {
          a.later(500 + j * 1000, function () { hPlace(a, s); hIdx(a, ii[j], 8); });
        });
        a.later(3400, function () { a.show('hsw'); a.flash('hsw'); });
      }, wait: 4600 },
      { line: [9, 10], say: '<code>extractMin()</code> は根を取り出し、<b>最後</b>の要素（9）をその位置に移します。', run: function (a) {
        a.hide('hsw'); a.rm(hv(2), 'glow'); tone(a, hv(2), 'blue');
        a.send('hn2', 'hres', '2', 'ok'); a.hide(hv(2)); a.rm('he7', 'drawn');
        a.show('hres'); a.set('hnv', '7');
        a.later(800, function () {
          hPlace(a, [9, 3, 8, 5, 6, 10, 12]); tone(a, hv(9), 'amber'); a.add(hv(9), 'glow'); hIdx(a, 0, 7);
        });
      }, wait: 2800 },
      { line: [12, 13, 15], say: '<b>シフトダウン</b>：9 は<b>小さいほう</b>の子である 3 と交換し、新しい親が両方の子以下になるようにします。', run: function (a) {
        tone(a, hv(3), 'green');
        a.later(1000, function () { hPlace(a, [3, 9, 8, 5, 6, 10, 12]); tone(a, hv(3), 'blue'); hIdx(a, 1, 7); });
      }, wait: 2600 },
      { line: [13, 15], say: 'インデックス 1 では子は 5 と 6 です。9 は小さいほうの 5 と交換します。', run: function (a) {
        tone(a, hv(5), 'green');
        a.later(1000, function () { hPlace(a, [3, 5, 8, 9, 6, 10, 12]); tone(a, hv(5), 'blue'); hIdx(a, 3, 7); });
      }, wait: 2600 },
      { line: [11, 17], say: 'インデックス 3 では <code>2i+1 = 7</code> が n 未満ではありません。9 は葉なので停止し、<b>2</b> を返します。', run: function (a) {
        a.rm(hv(9), 'glow'); tone(a, hv(9), 'blue'); a.flash('hres');
      }, wait: 2600 },
      { say: '最小値は常に <code>a[0]</code> にあります。修正のたびに、根から葉への経路を 1 本たどるだけです。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. AVL Rotations ======================= */
  var AP = { root: [300, 70], L: [150, 160], R: [450, 160], RL: [375, 250], RR: [525, 250], RLL: [338, 340], RLR: [412, 340] };
  var AV = [10, 20, 30, 25, 27];
  var aFirst = { 10: 'root', 20: 'R', 30: 'RR', 25: 'RL', 27: 'RLR' };
  /* st = { value: [position, parentValue | null, balanceFactor] } */
  var aLay = function (a, st) {
    Object.keys(st).forEach(function (v) {
      var s = st[v], p = AP[s[0]], b = s[2], txt = b > 0 ? '+' + b : String(b);
      a.show('av' + v); a.move('av' + v, p[0] - 22, p[1] - 22);
      if (a.el('ab' + v).textContent !== txt) a.set('ab' + v, txt);
      tone(a, 'ab' + v, Math.abs(b) > 1 ? 'red' : 'gray');
      tone(a, 'av' + v, Math.abs(b) > 1 ? 'red' : 'blue');
      var e = a.el('ae' + v);
      if (s[1] === null) { a.rm('ae' + v, 'drawn'); return; }
      var q = AP[st[s[1]][0]], d = 'M ' + q[0] + ' ' + q[1] + ' L ' + p[0] + ' ' + p[1];
      if (e.getAttribute('d') !== d || !e.classList.contains('drawn')) {
        a.rm('ae' + v, 'drawn');
        a.later(650, function () { e.setAttribute('d', d); a.draw('ae' + v); });
      }
    });
  };
  var aCard = function (a, node, bf, cs, fix) {
    [['acn', node], ['acb', bf], ['acc', cs], ['acf', fix]].forEach(function (f) {
      if (a.el(f[0]).textContent !== f[1]) a.set(f[0], f[1]);
    });
  };
  var aAll = AV.map(function (v) { return 'av' + v; }).join(' ');
  S.push({
    id: 'avl', title: 'AVL 木の回転', pillar: '木 · 自己平衡', file: 'Avl.java',
    tag: '挿入後に<b>回転</b>して、どの枝も他より 2 段以上高くならないようにする BST です。',
    code: [
      'int bf(Node n) {     // must stay in -1..1',
      '    return h(n.left) - h(n.right);',
      '}',
      'Node rotateLeft(Node x) {',
      '    Node y = x.right;',
      '    x.right = y.left;',
      '    y.left = x;',
      '    update(x); update(y);   // heights',
      '    return y;               // new root',
      '}',
      '// rotateRight(x) is the mirror image',
      'Node rebalance(Node n) {  // after insert',
      '    update(n);',
      '    if (bf(n) < -1) {         // right-heavy',
      '        if (bf(n.right) > 0)  // R-L case',
      '            n.right = rotateRight(n.right);',
      '        return rotateLeft(n);',
      '    }',
      '    if (bf(n) > 1) {          // left-heavy',
      '        if (bf(n.left) < 0)   // L-R case',
      '            n.left = rotateLeft(n.left);',
      '        return rotateRight(n);',
      '    }',
      '    return n;',
      '}'
    ].join('\n'),
    html: svg(AV.map(function (v) {
      return '<path id="ae' + v + '" class="wire xd-edge" d="M 0 0 L 0 0" pathLength="1"/>';
    }).join('')) +
      AV.map(function (v) {
        var p = AP[aFirst[v]];
        return I('av' + v, p[0] - 22, p[1] - 22, '<b>' + v + '</b><span class="xd-bf gray" id="ab' + v + '">0</span>', { cls: 'card xd-tn blue hidden' });
      }).join('') +
      I('ac', 576, 56, '<div class="hd">rebalance()</div>' +
        '<div class="field"><i>ノード</i><b id="acn">10</b></div>' +
        '<div class="field"><i>bf</i><b id="acb">-2</b></div>' +
        '<div class="field"><i>ケース</i><b id="acc">R-R</b></div>' +
        '<div class="field"><i>修正</i><b id="acf">?</b></div>', { w: 210, cls: 'card xd-math purple hidden' }) +
      I('aseq', 576, 250, '<span class="label">insert</span> ' + AV.map(function (v) {
        return '<span class="chip" id="ao' + v + '">' + v + '</span>';
      }).join(' '), { w: 210, cls: 'row hidden', style: 'align-items:center;' }) +
      I('aio', 576, 330, '中間順：10 20 25 27 30', { cls: 'chip green hidden' }) +
      moral(392, 'AVL：挿入ごとに 1 回の単回転または二重回転で、高さを O(log n) に保つ'),
    steps: [
      { line: [0, 1, 2], say: 'AVL 木は、すべてのノードの<b>平衡係数</b> h(左) − h(右) が −1〜1 に収まる BST です。', run: function (a) {
        a.show('aseq'); tone(a, 'ao10 ao20', 'green');
        aLay(a, { 10: ['root', null, -1], 20: ['R', 10, 0] });
      }, wait: 2800 },
      { line: [12, 13], say: '30 を挿入：ノード 10 の平衡係数が <b>−2</b> になり、右-右と一直線に右へ偏っています。', run: function (a) {
        tone(a, 'ao30', 'green');
        aLay(a, { 10: ['root', null, -2], 20: ['R', 10, -1], 30: ['RR', 20, 0] });
        a.add('av10', 'glow'); a.flash('av10', 'shake');
        a.show('ac'); aCard(a, '10', '-2', 'R-R', '?');
      }, wait: 2800 },
      { line: [4, 5, 6, 16], say: '単回転：<code>rotateLeft(10)</code> で 20 が根に持ち上がり、10 はその左の子になります。', run: function (a) {
        a.rm('av10', 'glow'); aCard(a, '10', '-2', 'R-R', 'rotateLeft(10)');
        aLay(a, { 20: ['root', null, 0], 10: ['L', 20, 0], 30: ['R', 20, 0] });
      }, wait: 3000 },
      { line: 23, say: '25 を挿入：平衡係数はすべて −1〜1 に収まっているため、回転は不要です。', run: function (a) {
        tone(a, 'ao25', 'green'); aCard(a, '30', '+1', 'balanced', 'none');
        aLay(a, { 20: ['root', null, -1], 10: ['L', 20, 0], 30: ['R', 20, 1], 25: ['RL', 30, 0] });
      }, wait: 2600 },
      { line: [18, 19], say: '27 を挿入：最も下にある不均衡なノードは 30（+2）で、その左の子 25 は<b>右</b>に傾いています。ジグザグです。', run: function (a) {
        tone(a, 'ao27', 'green'); aCard(a, '30', '+2', 'L-R', '?');
        aLay(a, { 20: ['root', null, -2], 10: ['L', 20, 0], 30: ['R', 20, 2], 25: ['RL', 30, -1], 27: ['RLR', 25, 0] });
        a.add('av30', 'glow'); a.flash('av30', 'shake');
      }, wait: 3200 },
      { line: 20, say: '二重回転のパート 1：<code>rotateLeft(25)</code> でジグザグを左-左の直線に整えます。', run: function (a) {
        aCard(a, '30', '+2', 'L-R', 'rotateLeft(25)');
        aLay(a, { 20: ['root', null, -2], 10: ['L', 20, 0], 30: ['R', 20, 2], 27: ['RL', 30, 1], 25: ['RLL', 27, 0] });
        a.add('av30', 'glow');
      }, wait: 3000 },
      { line: 21, say: 'パート 2：<code>rotateRight(30)</code> で 27 が持ち上がり、20 を含むすべてのノードが範囲内に戻ります。', run: function (a) {
        a.rm(aAll, 'glow'); aCard(a, '30', '+2', 'L-R', 'rotateRight(30)');
        aLay(a, { 20: ['root', null, -1], 10: ['L', 20, 0], 27: ['R', 20, 0], 25: ['RL', 27, 0], 30: ['RR', 27, 0] });
      }, wait: 3000 },
      { say: '回転は O(1) のポインタ操作であり、中間順（ソート済み）の並びはそのまま保たれます。', run: function (a) {
        a.show('aio'); a.flash('aio'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Trie ======================= */
  var TP = { '': [300, 50], c: [200, 120], ca: [200, 190], cat: [140, 260], car: [260, 260], card: [260, 330],
    d: [440, 120], 'do': [440, 190], dog: [440, 260], cx: [90, 190] };
  var TPATHS = ['c', 'ca', 'cat', 'car', 'card', 'd', 'do', 'dog'];
  var nid = function (p) { return 'n_' + p; }, eid = function (p) { return 'e_' + p; };
  var tAll = TPATHS.map(nid).join(' ') + ' n_';
  var tEdges = TPATHS.map(eid).join(' ');
  var tPtr = function (a, p) { a.show('tp'); a.move('tp', TP[p][0] - 72, TP[p][1] - 11); };
  var tWord = function (a, w, j) {
    a.text('tkw', w.split('').map(function (ch, k) { return k === j ? '<b class="xd-on">' + ch + '</b>' : '<span>' + ch + '</span>'; }).join(''));
  };
  var tIns = function (word, fresh) {
    return function (a) {
      a.text('tkh', 'insert("' + word + '")'); a.show('tk'); tWord(a, word, -1); tPtr(a, '');
      a.rm(tAll, 'glow');
      word.split('').forEach(function (ch, j) {
        var p = word.slice(0, j + 1);
        a.later(600 + j * 750, function () {
          tWord(a, word, j); a.rm(tAll, 'glow');
          if (fresh.indexOf(p) >= 0) { a.show(nid(p)); a.draw(eid(p)); a.flash(nid(p)); }
          a.add(nid(p), 'glow'); tPtr(a, p);
        });
      });
      a.later(600 + word.length * 750, function () {
        a.rm(tAll, 'glow'); tWord(a, word, -1);
        tone(a, nid(word), 'green'); a.add(nid(word), 'xd-end'); a.flash(nid(word));
        a.show('w-' + word);
      });
    };
  };
  var tFind = function (a, word) {
    a.text('tkh', 'find("' + word + '")'); tWord(a, word, -1); tPtr(a, '');
    a.rm(tAll, 'glow'); a.rm(tEdges, 'xd-hot');
  };
  S.push({
    id: 'trie', title: 'トライ木', pillar: '木 · 接頭辞', file: 'Trie.java',
    tag: '単語は<b>接頭辞</b>を共有します。1 文字につき 1 ノードなので、検索のコストは単語の長さで決まります。',
    code: [
      'class TrieNode {',
      '    TrieNode[] next = new TrieNode[26];',
      '    boolean end;      // a word ends here',
      '}',
      'void insert(String w) {',
      '    TrieNode n = root;',
      '    for (char ch : w.toCharArray()) {',
      '        int k = ch - \'a\';',
      '        if (n.next[k] == null)',
      '            n.next[k] = new TrieNode();',
      '        n = n.next[k];',
      '    }',
      '    n.end = true;',
      '}',
      'TrieNode find(String prefix) {',
      '    TrieNode n = root;',
      '    for (char ch : prefix.toCharArray()) {',
      '        n = n.next[ch - \'a\'];',
      '        if (n == null) return null;',
      '    }',
      '    return n;   // words below n match',
      '}'
    ].join('\n'),
    html: svg(TPATHS.map(function (p) {
      var q = TP[p.slice(0, -1)], c = TP[p];
      return edge(eid(p), q[0], q[1], c[0], c[1]);
    }).join('') + edge('e_cx', TP.c[0], TP.c[1], TP.cx[0], TP.cx[1], 'xd-miss')) +
      I('n_', TP[''][0] - 20, TP[''][1] - 20, '', { cls: 'card xd-tr gray hidden' }) +
      I('troot', TP[''][0] + 30, TP[''][1] - 9, 'root', { cls: 'label hidden' }) +
      TPATHS.map(function (p) {
        return I(nid(p), TP[p][0] - 20, TP[p][1] - 20, p.slice(-1), { cls: 'card xd-tr blue hidden' });
      }).join('') +
      I('n_cx', TP.cx[0] - 20, TP.cx[1] - 20, 'o', { cls: 'card xd-tr xd-ghost red hidden' }) +
      I('tp', TP[''][0] - 72, TP[''][1] - 11, 'n ▶', { w: 44, cls: 'xd-ptr amber hidden' }) +
      I('tk', 560, 60, '<div class="hd" id="tkh">insert()</div><div class="xd-word" id="tkw"></div>', { w: 220, cls: 'card purple hidden' }) +
      I('tws', 560, 168, '<span class="label">words</span> ' + ['cat', 'car', 'card', 'dog'].map(function (w) {
        return '<span class="chip green hidden" id="w-' + w + '">' + w + '</span>';
      }).join(' '), { w: 220, cls: 'row hidden', style: 'align-items:center;' }) +
      I('tres', 560, 250, '<div class="hd">find("ca") → 一致</div><div class="row">' +
        ['car', 'card', 'cat'].map(function (w) { return '<span class="chip green">' + w + '</span>'; }).join('') +
        '</div>', { w: 220, cls: 'card green hidden' }) +
      I('tnull', 560, 262, '"o" へのリンクなし → null', { cls: 'badge red hidden' }) +
      moral(392, 'トライ木：挿入と検索のコストは単語数ではなく O(単語の長さ)'),
    steps: [
      { line: [0, 1, 2, 3], say: 'トライ木のノードは、文字ごとに 1 つの子へのリンクと <code>end</code> フラグを持ちます。根は文字を持ちません。', run: function (a) {
        a.show('n_ troot tws'); a.flash('n_');
      }, wait: 2600 },
      { line: [8, 9, 10], say: '<code>insert("cat")</code>：まだリンクがないため、各文字が新しいノードを作成します。', run: tIns('cat', ['c', 'ca', 'cat']), wait: 4000 },
      { line: [8, 10, 12], say: '<code>insert("car")</code> は接頭辞 c-a を<b>共有</b>し、ノード r を 1 つ追加するだけです。', run: tIns('car', ['car']), wait: 4000 },
      { line: [10, 9, 12], say: '<code>insert("card")</code> は car を延長します。car もまだ単語なので、r は <code>end</code> フラグを保持します。', run: tIns('card', ['card']), wait: 4600 },
      { line: [8, 9, 10], say: '<code>insert("dog")</code> は何も共有しないため、根から新しい枝を始めます。', run: tIns('dog', ['d', 'do', 'dog']), wait: 4000 },
      { line: [16, 17, 18], say: '<code>find("ca")</code> は 1 文字につき 1 つのリンクをたどります：格納されている単語の数にかかわらず 2 ホップです。', run: function (a) {
        tFind(a, 'ca');
        [['c', 0], ['ca', 1]].forEach(function (s) {
          a.later(600 + s[1] * 750, function () { tWord(a, 'ca', s[1]); a.rm(tAll, 'glow'); a.add(nid(s[0]), 'glow'); a.add(eid(s[0]), 'xd-hot'); tPtr(a, s[0]); });
        });
      }, wait: 2800 },
      { line: 20, say: 'そのノードより下のすべての単語は接頭辞を共有しているため、オートコンプリートは <b>car, card, cat</b> を返します。', run: function (a) {
        tWord(a, 'ca', -1); a.rm(tAll, 'glow');
        a.add('n_car n_card n_cat', 'glow'); a.add('e_car e_card e_cat', 'xd-hot');
        a.add('n_d n_do n_dog e_d e_do e_dog', 'dim'); a.show('tres'); a.flash('tres');
      }, wait: 3200 },
      { line: [17, 18], say: '<code>find("cow")</code>：ノード c には <b>o</b> へのリンクがないため、探索は早期に <code>null</code> で終了します。', run: function (a) {
        a.hide('tres'); a.rm('n_d n_do n_dog e_d e_do e_dog', 'dim');
        tFind(a, 'cow');
        a.later(600, function () { tWord(a, 'cow', 0); a.add('n_c', 'glow'); a.add('e_c', 'xd-hot'); tPtr(a, 'c'); });
        a.later(1350, function () {
          tWord(a, 'cow', 1); a.show('n_cx'); a.draw('e_cx'); a.flash('n_cx', 'shake'); a.show('tnull');
        });
      }, wait: 3200 },
      { say: '検索は文字の経路を 1 本たどるだけです。共有される接頭辞は 1 回だけ格納されます。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
