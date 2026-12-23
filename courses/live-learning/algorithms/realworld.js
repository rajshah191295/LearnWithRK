/* Algorithms track — Real-world lessons: hash sets, top-k heaps, LRU caches and tries at work.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below by running the same algorithm as the
 * code panel (with checks that throw if they drift). Each lesson renders complete "frames", so every
 * step sets its own end state and fast-forward (a.instant) lands on the same picture as live playback.
 * Every element id and CSS class is prefixed dal-p- (styles in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dal-p-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var put = function (a, id, html) { var e = a.el(id); if (e && e.innerHTML !== html) a.set(id, html); };
  var on = function (a, id, cls, yes) { a[yes ? 'add' : 'rm'](id, cls); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var moral = function (id, text) { return I(P + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var check = function (ok, what) { if (!ok) throw new Error('algorithms realworld: ' + what); };
  /* play frames [from..to]: the first now, the rest every `gap` ms */
  var play = function (a, render, F, from, to, gap) {
    range(to - from + 1).forEach(function (d) {
      if (!d) render(a, F[from]); else a.later(d * gap, function () { render(a, F[from + d]); });
    });
  };

  var S = [];

  /* ======================= R1. Hash sets at work: dedupe ======================= */
  var HD_IDS = [41, 17, 41, 88, 17, 63], HD_B = 8;
  var HD_FIRST = HD_IDS.map(function (v, k) { return HD_IDS.indexOf(v) === k; });
  var HD_OUT = HD_IDS.filter(function (v, k) { return HD_FIRST[k]; });
  /* slow: out.contains() walks the list from the front */
  var hdSlow = (function () {
    var out = [], total = 0, F = [];
    HD_IDS.forEach(function (id, k) {
      var c = 0, hit = -1;
      for (var j = 0; j < out.length; j++) { c++; if (out[j] === id) { hit = j; break; } }
      total += c;
      if (hit < 0) out.push(id);
      F.push({ mode: 'slow', k: k, cmpN: c, hit: hit, cmp: total, lk: 0, out: out.slice(), seen: [], bk: -1,
        st: hit >= 0 ? 'contains(' + id + ') · compares = ' + c + ' · found → skip'
          : 'contains(' + id + ') · compares = ' + c + ' · not found → add' });
    });
    return F;
  })();
  var HD_CMP = hdSlow[hdSlow.length - 1].cmp;
  /* fast: HashSet with hash(id) = id % 8 and a chain per bucket */
  var HD_POS = {};
  var hdFast = (function () {
    var buckets = range(HD_B).map(function () { return []; }), out = [], seen = [], F = [];
    HD_IDS.forEach(function (id, k) {
      var b = id % HD_B, found = buckets[b].indexOf(id) >= 0;
      if (!found) { HD_POS[k] = [b, buckets[b].length]; buckets[b].push(id); out.push(id); seen.push(k); }
      F.push({ mode: 'fast', k: k, cmpN: 0, hit: -1, cmp: HD_CMP, lk: k + 1, out: out.slice(), seen: seen.slice(), bk: b,
        st: found ? 'hash(' + id + ') = ' + id + ' % 8 = ' + b + ' · found in bucket ' + b + ' → skip'
          : 'hash(' + id + ') = ' + id + ' % 8 = ' + b + ' · new → add to bucket ' + b });
    });
    return F;
  })();
  var HD_INIT = { mode: 'slow', k: -1, cmpN: 0, hit: -1, cmp: 0, lk: 0, out: [], seen: [], bk: -1, st: 'out = [ ]' };
  var HD_FINIT = { mode: 'fast', k: -1, cmpN: 0, hit: -1, cmp: HD_CMP, lk: 0, out: [], seen: [], bk: -1, st: 'seen = { }, out = [ ]' };
  /* the bug report and the decision, computed */
  var HD_RATE = 1e9, HD_HRATE = 1e8, HD_BYTES = 50;
  var hdPairs = function (n) { return n * (n - 1) / 2; };
  var HD_N = [1500000, 3000000];
  var HD_MIN = HD_N.map(function (n) { return Math.round(hdPairs(n) / HD_RATE / 60); });
  var HD_TRIL = (hdPairs(HD_N[1]) / 1e12).toFixed(1);
  var HD_FAST_S = HD_N[1] / HD_HRATE;
  var HD_MB = HD_N[1] * HD_BYTES / 1e6;
  check(HD_CMP === 9 && HD_OUT.join() === '41,17,88,63' && hdFast[5].out.join() === HD_OUT.join(), 'dedupe data');
  check(HD_POS[1][0] === 1 && HD_POS[1][1] === 1, 'dedupe collision');
  check(HD_MIN[0] === 19 && HD_MIN[1] === 75 && HD_TRIL === '4.5' && HD_FAST_S === 0.03 && HD_MB === 150, 'dedupe numbers');

  var hdX = function (k) { return 110 + 62 * k; };
  var hdBX = function (b) { return 40 + 92 * b; };
  var hdRender = function (a, f) {
    HD_IDS.forEach(function (v, j) {
      var id = P + 'hd-s' + j, t = 'gray', dim = false;
      if (f.k >= 0 && j < f.k) { t = HD_FIRST[j] ? 'green' : 'red'; dim = !HD_FIRST[j]; }
      if (j === f.k) t = 'amber';
      tone(a, id, t); on(a, id, 'dim', dim); on(a, id, 'glow', j === f.k);
    });
    range(HD_OUT.length).forEach(function (j) {
      var id = P + 'hd-o' + j;
      a[j < f.out.length ? 'show' : 'hide'](id);
      var t = 'blue';
      if (f.mode === 'slow' && j < f.cmpN) t = 'amber';
      var added = f.k >= 0 && HD_FIRST[f.k];
      if (added && j === f.out.length - 1) t = 'green';
      tone(a, id, t); on(a, id, 'glow', j === f.hit);
    });
    HD_IDS.forEach(function (v, k) {
      if (!HD_FIRST[k]) return;
      var id = P + 'hd-t' + k;
      a[f.seen.indexOf(k) >= 0 ? 'show' : 'hide'](id);
      tone(a, id, k === f.k ? 'green' : f.k >= 0 && HD_IDS[f.k] === v ? 'amber' : 'blue');
      on(a, id, 'glow', f.k >= 0 && HD_IDS[f.k] === v);
    });
    range(HD_B).forEach(function (b) { tone(a, P + 'hd-b' + b, b === f.bk ? 'amber' : 'gray'); });
    put(a, P + 'hd-cmp', String(f.cmp));
    put(a, P + 'hd-lk', String(f.lk));
    put(a, P + 'hd-st-t', f.st);
  };
  var HD_BK = range(HD_B).map(function (b) { return P + 'hd-b' + b; }).join(' ') + ' ' + P + 'hd-hash';
  var HD_TOK = HD_IDS.map(function (v, k) { return HD_FIRST[k] ? P + 'hd-t' + k : ''; }).filter(Boolean).join(' ');

  S.push({
    level: 'pro', id: 'hash-dedupe', title: 'Hash Sets at Work', pillar: 'Hashing', file: 'Dedupe.java',
    tag: 'A slow nightly job gets 4× slower when the data doubles. Swapping a list scan for a <b>HashSet</b> makes it linear.',
    code: [
      '// Parcelo: drop repeated parcel scans',
      'List<Integer> dedupeSlow(int[] scans) {',
      '    List<Integer> out = new ArrayList<>();',
      '    for (int id : scans)',
      '        if (!out.contains(id)) // O(n) scan',
      '            out.add(id);',
      '    return out;            // O(n²) total',
      '}',
      '',
      'List<Integer> dedupeFast(int[] scans) {',
      '    Set<Integer> seen = new HashSet<>();',
      '    List<Integer> out = new ArrayList<>();',
      '    for (int id : scans)',
      '        if (seen.add(id))      // O(1) avg',
      '            out.add(id);',
      '    return out;            // O(n) total',
      '}'
    ].join('\n'),
    html: svg() +
      I(P + 'hd-co', 40, 18, 'Parcelo · nightly dedupe job', { cls: 'dal-p-co' }) +
      I(P + 'hd-sl', 40, 70, 'scans', { cls: 'label' }) +
      HD_IDS.map(function (v, k) { return I(P + 'hd-s' + k, hdX(k), 52, String(v), { w: 52, h: 48, cls: 'cell gray hidden' }); }).join('') +
      I(P + 'hd-ol', 40, 142, 'out', { cls: 'label' }) +
      HD_OUT.map(function (v, j) { return I(P + 'hd-o' + j, hdX(j), 124, String(v), { w: 52, h: 48, cls: 'cell blue hidden' }); }).join('') +
      I(P + 'hd-cost', 540, 28, '<div class="hd">cost so far</div>' +
        '<div class="field"><i>list compares</i><b id="' + P + 'hd-cmp">0</b></div>' +
        '<div class="field"><i>hash lookups</i><b id="' + P + 'hd-lk">0</b></div>', { w: 230, cls: 'card purple hidden' }) +
      I(P + 'hd-hash', 540, 146, 'hash(id) = id % 8', { cls: 'chip big blue hidden' }) +
      range(HD_B).map(function (b) { return I(P + 'hd-b' + b, hdBX(b), 196, String(b), { w: 80, h: 116, cls: 'dal-p-bkt gray hidden' }); }).join('') +
      HD_IDS.map(function (v, k) {
        if (!HD_FIRST[k]) return '';
        var p = HD_POS[k];
        return I(P + 'hd-t' + k, hdBX(p[0]) + 12, 224 + 40 * p[1], String(v), { w: 56, h: 34, cls: 'cell sm blue hidden' });
      }).join('') +
      I(P + 'hd-bug', 110, 192, '<div class="hd">Bug report: the nightly dedupe is too slow</div>' +
        '<div class="field"><i>October · ' + num(HD_N[0]) + ' scans</i><b>≈ ' + HD_MIN[0] + ' min</b></div>' +
        '<div class="field"><i>December · ' + num(HD_N[1]) + ' scans</i><b>≈ ' + HD_MIN[1] + ' min</b></div>' +
        '<p class="dal-p-dl">Twice the scans, about <b>4×</b> the time: the work grows like <b>n²</b>.</p>', { w: 580, cls: 'card red hidden' }) +
      I(P + 'hd-dec', 110, 192, '<div class="hd">Decision for ' + num(HD_N[1]) + ' scans a night</div>' +
        '<div class="field"><i>list.contains (worst case)</i><b>≈ ' + HD_TRIL + ' trillion compares · ' + HD_MIN[1] + ' min</b></div>' +
        '<div class="field"><i>HashSet</i><b>' + num(HD_N[1]) + ' lookups · ≈ ' + HD_FAST_S + ' s</b></div>' +
        '<div class="field"><i>price: extra memory</i><b>≈ ' + HD_MB + ' MB for the set</b></div>', { w: 580, cls: 'card green hidden' }) +
      I(P + 'hd-st', 0, 336, '<span class="chip big" id="' + P + 'hd-st-t">out = [ ]</span>', { w: 800, cls: 'dal-p-st hidden' }) +
      moral('hd-moral', 'Spend memory to save time: a hash lookup is O(1) on average, so dedupe becomes O(n)'),
    steps: [
      { line: [0], say: 'Parcelo couriers sometimes scan a parcel twice. Every night a job drops the repeats: here, 6 scans with 2 repeats.', run: function (a) {
        a.show(HD_IDS.map(function (v, k) { return P + 'hd-s' + k; }).join(' ') + ' ' + P + 'hd-cost ' + P + 'hd-st');
        hdRender(a, HD_INIT);
      }, wait: 2600 },
      { line: [2, 3, 4, 5], say: 'The current code keeps an <code>out</code> list. <code>contains()</code> walks it from the front, so the second 41 is found after 1 compare and skipped.', run: function (a) {
        a.show(P + 'hd-st'); play(a, hdRender, hdSlow, 0, 2, 1100);
      }, wait: 4200 },
      { line: [3, 4, 5], say: 'By the last scan, 6 items have cost <b>' + HD_CMP + '</b> compares. Every new id walks the whole list, and the list keeps growing.', run: function (a) {
        a.show(P + 'hd-st'); play(a, hdRender, hdSlow, 3, 5, 1100);
      }, wait: 4200 },
      { line: [4, 6], say: 'The bug report: scans doubled, and the job went from ' + HD_MIN[0] + ' to <b>' + HD_MIN[1] + ' minutes</b>. Doubling n and getting 4× the time is the fingerprint of O(n²).', run: function (a) {
        hdRender(a, hdSlow[5]); a.hide(P + 'hd-st'); a.show(P + 'hd-bug'); a.flash(P + 'hd-bug', 'shake');
      }, wait: 3800 },
      { line: [9, 10], say: 'The fix: a <code>HashSet</code>. A hash function sends each id straight to one bucket (here simply id % 8), so a check looks in one bucket, not the whole list.', run: function (a) {
        a.hide(P + 'hd-bug'); a.show(HD_BK + ' ' + P + 'hd-st'); a.hide(HD_TOK);
        hdRender(a, HD_FINIT);
      }, wait: 3400 },
      { line: [12, 13, 14], say: '41 goes to bucket 1. 17 lands in bucket 1 too: a <b>collision</b>. The bucket keeps a short chain, so both fit.', run: function (a) {
        a.show(HD_BK); play(a, hdRender, hdFast, 0, 1, 1200);
      }, wait: 3400 },
      { line: [13], say: 'The second 41 hashes to bucket 1 and is found there, so <code>add()</code> returns false and it is skipped. 88 goes to bucket 0.', run: function (a) {
        a.show(HD_BK); play(a, hdRender, hdFast, 2, 3, 1200);
      }, wait: 3400 },
      { line: [13, 14, 15], say: '17 is found in bucket 1; 63 goes to bucket 7. Six scans cost six lookups, and <code>out</code> is the same as before: 41, 17, 88, 63.', run: function (a) {
        a.show(HD_BK); play(a, hdRender, hdFast, 4, 5, 1200);
      }, wait: 3600 },
      { line: [10, 15], say: 'The decision in numbers: about ' + HD_TRIL + ' trillion compares (' + HD_MIN[1] + ' min) against ' + num(HD_N[1]) + ' lookups (well under a second). The price is about ' + HD_MB + ' MB of memory.', run: function (a) {
        hdRender(a, hdFast[5]); a.hide(HD_BK + ' ' + HD_TOK + ' ' + P + 'hd-st'); a.show(P + 'hd-dec');
      }, wait: 4200 },
      { line: [15], say: 'Whenever code asks “have I seen this before?” inside a loop, a hash set is usually the answer.', run: function (a) {
        a.show(P + 'hd-dec ' + P + 'hd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= R2. Top-k with a min-heap ======================= */
  var TK = [12, 45, 7, 31, 58, 22, 40, 9], TK_K = 3;
  var tkFrames = (function () {
    var h = [], gone = [], F = [];
    var up = function (i) { while (i > 0) { var p = (i - 1) >> 1; if (h[p] <= h[i]) break; var t = h[p]; h[p] = h[i]; h[i] = t; i = p; } };
    var down = function (i) {
      for (;;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        if (l < h.length && h[l] < h[m]) m = l;
        if (r < h.length && h[r] < h[m]) m = r;
        if (m === i) return;
        var t = h[m]; h[m] = h[i]; h[i] = t; i = m;
      }
    };
    var add = function (v) { h.push(v); up(h.length - 1); };
    var poll = function () { var top = h[0], last = h.pop(); if (h.length) { h[0] = last; down(0); } return top; };
    TK.forEach(function (p, k) {
      var st;
      if (h.length < TK_K) { add(p); st = 'size < ' + TK_K + ' → add ' + p + ' · root = ' + h[0]; }
      else if (p > h[0]) {
        var old = poll(); gone.push(TK.indexOf(old)); add(p);
        st = p + ' > peek ' + old + ' → poll ' + old + ', add ' + p;
      } else { gone.push(k); st = p + ' ≤ peek ' + h[0] + ' → skip'; }
      F.push({ k: k, h: h.slice(), gone: gone.slice(), st: st });
    });
    return F;
  })();
  var TK_TOP = tkFrames[tkFrames.length - 1].h.slice().sort(function (x, y) { return y - x; });
  var TK_INIT = { k: -1, h: [], gone: [], st: 'heap = [ ]' };
  var TK_N = 50000000, TK_BIGK = 100;
  var TK_SORT = (TK_N * Math.log2(TK_N) / 1e9).toFixed(2);
  var TK_HEAP = (TK_N * Math.log2(TK_BIGK) / 1e9).toFixed(2);
  check(TK_TOP.join() === TK.slice().sort(function (x, y) { return y - x; }).slice(0, TK_K).join() && TK_TOP.join() === '58,45,40', 'top-k result');
  check(tkFrames[2].h[0] === 7 && tkFrames[3].h[0] === 12 && tkFrames[4].h[0] === 31 && tkFrames[7].gone.length === 5, 'top-k frames');
  check(TK_SORT === '1.28' && TK_HEAP === '0.33', 'top-k numbers');

  var tkX = function (k) { return 110 + 62 * k; };
  var TK_SLOT = [[250, 150], [160, 250], [340, 250]];
  var tkRender = function (a, f) {
    TK.forEach(function (v, j) {
      var id = P + 'tk-s' + j, t = 'gray', dim = false;
      if (j < f.k) { t = f.h.indexOf(v) >= 0 ? 'blue' : 'gray'; dim = f.h.indexOf(v) < 0; }
      if (j === f.k) t = 'amber';
      tone(a, id, t); on(a, id, 'dim', dim); on(a, id, 'glow', j === f.k);
    });
    range(TK_K).forEach(function (s) {
      var id = P + 'tk-h' + s, has = s < f.h.length;
      put(a, id, has ? String(f.h[s]) : '');
      on(a, id, P + 'empty', !has);
      tone(a, id, !has ? 'gray' : s === 0 ? 'purple' : 'blue');
      on(a, id, 'glow', has && f.k >= 0 && f.h[s] === TK[f.k]);
    });
    put(a, P + 'tk-pk', f.h.length ? String(f.h[0]) : '–');
    TK.forEach(function (v, j) {
      var id = P + 'tk-d' + j, p = f.gone.indexOf(j);
      if (p < 0) { a.hide(id); return; }
      a.show(id); a.move(id, 466 + 62 * p, 188);
    });
    put(a, P + 'tk-st-t', f.st);
  };

  S.push({
    level: 'pro', id: 'top-k-heap', title: 'Top-K with a Heap', pillar: 'Heaps', file: 'TopK.java',
    tag: 'To show the most-played songs, keep a tiny <b>min-heap</b> of size k instead of sorting millions of rows.',
    code: [
      '// Tunebox: top-k songs, min-heap of size k',
      'List<Integer> topK(int[] plays, int k) {',
      '    var heap = new PriorityQueue<Integer>();',
      '    for (int p : plays) {',
      '        if (heap.size() < k) heap.add(p);',
      '        else if (p > heap.peek()) {',
      '            heap.poll();    // drop the min',
      '            heap.add(p);',
      '        }',
      '    }',
      '    var top = new ArrayList<>(heap);',
      '    top.sort(Collections.reverseOrder());',
      '    return top;             // [58, 45, 40]',
      '}',
      '// sort: O(n log n) · heap: O(n log k)'
    ].join('\n'),
    html: svg(
      wire(P + 'tk-e1', 'M 280 180 L 190 280', { cls: 'edge', marker: 'none' }) +
      wire(P + 'tk-e2', 'M 280 180 L 370 280', { cls: 'edge', marker: 'none' })) +
      I(P + 'tk-co', 40, 18, 'Tunebox · top songs chart', { cls: 'dal-p-co' }) +
      I(P + 'tk-sl', 40, 66, 'plays', { cls: 'label' }) +
      TK.map(function (v, k) {
        return I(P + 'tk-s' + k, tkX(k), 48, String(v), { w: 52, h: 48, cls: 'cell gray hidden' }) +
          I(P + 'tk-i' + k, tkX(k), 104, 's' + (k + 1), { w: 52, cls: 'idx' });
      }).join('') +
      I(P + 'tk-peek', 620, 34, '<div class="hd">heap.peek()</div><b class="dal-p-big" id="' + P + 'tk-pk">–</b>', { w: 160, cls: 'card purple hidden' }) +
      I(P + 'tk-hl', 40, 150, 'min-heap · size ≤ ' + TK_K, { cls: 'label' }) +
      TK_SLOT.map(function (p, s) {
        return I(P + 'tk-h' + s, p[0], p[1], '', { w: 60, h: 60, cls: 'dal-p-hs ' + P + 'empty gray' }) +
          I(P + 'tk-hi' + s, p[0], p[1] + 66, 'heap[' + s + ']', { w: 60, cls: 'dal-p-hi' });
      }).join('') +
      I(P + 'tk-drop', 450, 146, '<div class="hd">not in the top ' + TK_K + '</div><div style="height:44px"></div>', { w: 330, cls: 'card gray hidden' }) +
      TK.map(function (v, k) { return I(P + 'tk-d' + k, 466, 188, String(v), { w: 52, h: 34, cls: 'dal-p-rq red hidden' }); }).join('') +
      I(P + 'tk-res', 450, 250, '<div class="hd">top ' + TK_K + ', sorted for display</div><b class="dal-p-big">' + TK_TOP.join(' · ') + '</b>', { w: 330, cls: 'card green hidden' }) +
      I(P + 'tk-dec', 450, 146, '<div class="hd">Decision: ' + num(TK_N) + ' plays a day, k = ' + TK_BIGK + '</div>' +
        '<p class="dal-p-dl">Sort everything: n log n ≈ <b>' + TK_SORT + ' billion</b> steps, <b>' + num(TK_N) + '</b> items in memory.</p>' +
        '<p class="dal-p-dl">Min-heap: n log k ≈ <b>' + TK_HEAP + ' billion</b> steps at most, <b>' + TK_BIGK + '</b> items in memory.</p>' +
        '<p class="dal-p-dl">Most plays lose to <b>peek()</b> in one compare, so the real cost is lower still.</p>', { w: 330, cls: 'card green hidden' }) +
      I(P + 'tk-st', 0, 340, '<span class="chip big" id="' + P + 'tk-st-t">heap = [ ]</span>', { w: 800, cls: 'dal-p-st hidden' }) +
      moral('tk-moral', 'Top-k: a size-k min-heap — O(n log k) time, O(k) memory'),
    steps: [
      { line: [0, 1, 2], say: 'Tunebox shows the 3 most-played songs. Play counts arrive as a stream, and we keep a <b>min-heap</b> that never holds more than k = 3.', run: function (a) {
        a.show(TK.map(function (v, k) { return P + 'tk-s' + k; }).join(' ') + ' ' + P + 'tk-peek ' + P + 'tk-st ' + P + 'tk-drop');
        a.draw(P + 'tk-e1 ' + P + 'tk-e2');
        tkRender(a, TK_INIT);
      }, wait: 2800 },
      { line: [3, 4], say: '12, 45 and 7 fill the heap. A min-heap keeps the <b>smallest</b> value at the root: 7.', run: function (a) {
        play(a, tkRender, tkFrames, 0, 2, 1000);
      }, wait: 3800 },
      { line: [5, 6, 7], say: '31 is bigger than <code>peek()</code> = 7, so 7 cannot be in the top 3: poll it and add 31. The root is now 12.', run: function (a) {
        tkRender(a, tkFrames[3]);
      }, wait: 3200 },
      { line: [5, 6, 7], say: '58 beats 12: drop 12, add 58. The root, 31, is now the bar every new song must beat.', run: function (a) {
        tkRender(a, tkFrames[4]);
      }, wait: 3200 },
      { line: [5], say: '22 is not above 31. One compare with the root and it is rejected, with no heap work at all.', run: function (a) {
        tkRender(a, tkFrames[5]); a.flash(P + 'tk-h0', 'shake');
      }, wait: 3000 },
      { line: [5, 6, 7], say: '40 beats 31 and takes its place; 9 is rejected. The heap now holds exactly the top 3.', run: function (a) {
        play(a, tkRender, tkFrames, 6, 7, 1300);
      }, wait: 3600 },
      { line: [10, 11, 12], say: 'Sort only the 3 survivors for display: <b>' + TK_TOP.join(', ') + '</b>.', run: function (a) {
        tkRender(a, tkFrames[7]); a.show(P + 'tk-res');
      }, wait: 3000 },
      { line: [14], say: 'At full size the choice is clear: about ' + TK_HEAP + ' billion steps and ' + TK_BIGK + ' items in memory, instead of ' + TK_SORT + ' billion steps and ' + num(TK_N) + ' items.', run: function (a) {
        tkRender(a, tkFrames[7]); a.hide(P + 'tk-drop ' + P + 'tk-res ' + TK.map(function (v, k) { return P + 'tk-d' + k; }).join(' '));
        a.show(P + 'tk-dec');
      }, wait: 4400 },
      { line: [14], say: 'Sorting is still fine when n is small or you need the full ranking. For “just the best k”, use a heap.', run: function (a) {
        a.show(P + 'tk-dec ' + P + 'tk-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= R3. LRU cache ======================= */
  var LR_REQ = ['A', 'B', 'A', 'C', 'A', 'D', 'B', 'A'], LR_KEYS = ['A', 'B', 'C', 'D'];
  var LR_HIT_MS = 2, LR_MISS_MS = 80;
  var lrSim = function (cap) {
    var list = [], hits = 0, F = [];
    LR_REQ.forEach(function (key, k) {
      var at = list.indexOf(key), hit = at >= 0, ev = null;
      if (hit) { list.splice(at, 1); hits++; }
      else if (list.length === cap) ev = list.pop();
      list.unshift(key);
      F.push({ k: k, list: list.slice(), hit: hit, ev: ev, hits: hits, misses: k + 1 - hits });
    });
    return F;
  };
  var lrFrames = lrSim(3), lr4 = lrSim(4);
  var lrAvg = function (f) { return Math.round((f.hits * LR_HIT_MS + f.misses * LR_MISS_MS) / (f.k + 1) * 100) / 100; };
  var lrPct = function (f) { return (Math.round(f.hits / (f.k + 1) * 1000) / 10) + '%'; };
  var LR_END = [lrFrames[7], lr4[7]];
  var LR_AVG = LR_END.map(lrAvg);
  check(LR_END[0].hits === 3 && LR_END[1].hits === 4 && LR_AVG[0] === 50.75 && LR_AVG[1] === 41, 'lru numbers');
  check(lrFrames[5].ev === 'B' && lrFrames[6].ev === 'C' && lrFrames[7].list.join('') === 'ABD', 'lru frames');
  var LR_INIT = { k: -1, list: [], hit: false, ev: null, hits: 0, misses: 0 };

  var lrRX = function (k) { return 120 + 56 * k; };
  var lrSX = function (s) { return 70 + 150 * s; };
  var lrRender = function (a, f) {
    LR_REQ.forEach(function (key, j) {
      var id = P + 'lr-r' + j, t = 'gray';
      var fj = lrFrames[j];
      if (j < f.k) t = fj.hit ? 'green' : 'red';
      if (j === f.k) t = 'amber';
      tone(a, id, t); on(a, id, 'glow', j === f.k);
      var m = P + 'lr-m' + j;
      if (j <= f.k) { a.show(m); put(a, m, fj.hit ? 'hit' : 'miss'); tone(a, m, fj.hit ? 'green' : 'red'); } else a.hide(m);
    });
    var cur = f.k >= 0 ? LR_REQ[f.k] : null;
    LR_KEYS.forEach(function (key, i) {
      var id = P + 'lr-k' + i, pos = f.list.indexOf(key);
      if (pos >= 0) {
        a.show(id); a.move(id, lrSX(pos), 160); a.rm(id, 'dim');
        tone(a, id, key === cur ? (f.hit ? 'green' : 'amber') : 'blue'); on(a, id, 'glow', key === cur);
      } else if (key === f.ev) {
        a.show(id); a.move(id, lrSX(2), 268); tone(a, id, 'red'); a.add(id, 'dim'); a.rm(id, 'glow');
      } else { a.hide(id); a.rm(id, 'glow dim'); }
    });
    a[f.ev ? 'show' : 'hide'](P + 'lr-evl');
    var miss = f.k >= 0 && !f.hit;
    tone(a, P + 'lr-db', miss ? 'amber' : 'gray'); on(a, P + 'lr-db', 'glow', miss);
    put(a, P + 'lr-h', String(f.hits));
    put(a, P + 'lr-x', String(f.misses));
    put(a, P + 'lr-p', f.k >= 0 ? lrPct(f) : '–');
    put(a, P + 'lr-a', f.k >= 0 ? lrAvg(f) + ' ms' : '–');
  };
  var lrBar = function (n, f, avg, tn) {
    return I(P + 'lr-c' + n, 40, n === 3 ? 292 : 332, '<span class="dal-p-cl">capacity ' + n + '</span><span class="dal-p-bar"><i id="' + P + 'lr-cb' + n + '"></i></span>' +
      '<b class="dal-p-cv">' + f.hits + '/' + (f.k + 1) + ' hits · ' + avg + ' ms</b>', { w: 500, h: 32, cls: 'dal-p-cmp ' + tn + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'lru-cache', title: 'LRU Cache', pillar: 'Caching', file: 'PageCache.java',
    tag: 'Keep the most recently used pages in memory and evict the one unused for longest. Then size the cache with numbers.',
    code: [
      '// Shopverse: cache hot product pages',
      'class Lru<K,V> extends LinkedHashMap<K,V> {',
      '    final int cap;',
      '    Lru(int cap) {',
      '        super(16, 0.75f, true); // by access',
      '        this.cap = cap;',
      '    }',
      '    protected boolean removeEldestEntry(',
      '            Map.Entry<K, V> eldest) {',
      '        return size() > cap; // evict LRU',
      '    }',
      '}',
      'var cache = new Lru<String, Page>(3);',
      'Page page(String id) {',
      '    Page p = cache.get(id);  // marks recent',
      '    if (p != null) return p; // hit ~2 ms',
      '    p = db.load(id);         // miss ~80 ms',
      '    cache.put(id, p);        // may evict',
      '    return p;',
      '}'
    ].join('\n'),
    html: svg() +
      I(P + 'lr-co', 40, 16, 'Shopverse · product page cache', { cls: 'dal-p-co' }) +
      I(P + 'lr-rl', 40, 60, 'requests', { cls: 'label' }) +
      LR_REQ.map(function (key, k) {
        return I(P + 'lr-r' + k, lrRX(k), 42, key, { w: 46, h: 46, cls: 'dal-p-rq gray hidden' }) +
          I(P + 'lr-m' + k, lrRX(k) - 4, 96, '&nbsp;', { w: 54, cls: 'dal-p-hm hidden' });
      }).join('') +
      I(P + 'lr-reg', 40, 126, '<span class="region-l">cache · capacity 3 · most recent → least recent</span>', { w: 500, h: 124, cls: 'region' }) +
      range(3).map(function (s) { return I(P + 'lr-sl' + s, lrSX(s), 160, '', { w: 120, h: 70, cls: 'slot' }); }).join('') +
      LR_KEYS.map(function (key, i) {
        return I(P + 'lr-k' + i, lrSX(0), 160, '<b>' + key + '</b><small>/product/' + key + '</small>', { w: 120, h: 70, cls: 'dal-p-kc blue hidden' });
      }).join('') +
      I(P + 'lr-evl', 250, 292, 'evicted →', { cls: 'label hidden' }) +
      I(P + 'lr-db', 586, 28, '<div class="hd">database</div><div class="field"><i>load</i><b>' + LR_MISS_MS + ' ms</b></div>', { w: 190, cls: 'card gray dal-p-nw hidden' }) +
      I(P + 'lr-sc', 586, 128, '<div class="hd">score</div>' +
        '<div class="field"><i>hits</i><b id="' + P + 'lr-h">0</b></div>' +
        '<div class="field"><i>misses</i><b id="' + P + 'lr-x">0</b></div>' +
        '<div class="field"><i>hit rate</i><b id="' + P + 'lr-p">–</b></div>' +
        '<div class="field"><i>avg time</i><b id="' + P + 'lr-a">–</b></div>', { w: 190, cls: 'card purple dal-p-nw hidden' }) +
      I(P + 'lr-in', 40, 270, '<div class="hd">LinkedHashMap(accessOrder = true)</div>' +
        '<div class="field"><i>find a page</i><b>hash map · O(1)</b></div>' +
        '<div class="field"><i>mark as recent, evict oldest</i><b>linked list · O(1)</b></div>', { w: 500, cls: 'card blue hidden' }) +
      I(P + 'lr-cl', 40, 268, 'replay the same ' + LR_REQ.length + ' requests', { cls: 'label hidden' }) +
      lrBar(3, LR_END[0], LR_AVG[0], 'amber') + lrBar(4, LR_END[1], LR_AVG[1], 'green') +
      moral('lr-moral', 'LRU: O(1) get and put; size the cache by measured hit rate and latency'),
    steps: [
      { line: [0, 12], say: 'Shopverse caches product pages. A database load takes ' + LR_MISS_MS + ' ms and a cache hit about ' + LR_HIT_MS + ' ms. The cache holds only <b>3</b> pages.', run: function (a) {
        a.show(LR_REQ.map(function (k, j) { return P + 'lr-r' + j; }).join(' ') + ' ' + P + 'lr-db ' + P + 'lr-sc');
        lrRender(a, LR_INIT);
      }, wait: 3000 },
      { line: [14, 16, 17], say: 'A and B are <b>misses</b>: load each from the database and put it at the front, as the most recent.', run: function (a) {
        play(a, lrRender, lrFrames, 0, 1, 1200);
      }, wait: 3400 },
      { line: [14, 15], say: 'A again: a <b>hit</b>. <code>get()</code> also moves A to the front, because it was just used.', run: function (a) {
        lrRender(a, lrFrames[2]);
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'C is a miss and fills the last slot. A is hit again and jumps back to the front.', run: function (a) {
        play(a, lrRender, lrFrames, 3, 4, 1300);
      }, wait: 3600 },
      { line: [7, 8, 9, 17], say: 'D is a miss and the cache is full, so the <b>least recently used</b> page, B, is evicted.', run: function (a) {
        lrRender(a, lrFrames[5]); a.flash(P + 'lr-k1', 'shake');
      }, wait: 3400 },
      { line: [16, 17], say: 'B is requested right after it was evicted: another miss, and this time C is pushed out.', run: function (a) {
        lrRender(a, lrFrames[6]); a.flash(P + 'lr-k2', 'shake');
      }, wait: 3400 },
      { line: [14, 15], say: 'A is hit a third time. Final score: ' + LR_END[0].hits + ' hits of ' + LR_REQ.length + ' = ' + lrPct(LR_END[0]) + ', ' + LR_AVG[0] + ' ms per request on average.', run: function (a) {
        lrRender(a, lrFrames[7]);
      }, wait: 3400 },
      { line: [1, 4, 14], say: 'Under the hood a hash map finds a page in O(1), and a linked list keeps the use order, so marking and evicting are O(1) too.', run: function (a) {
        lrRender(a, lrFrames[7]); a.show(P + 'lr-in');
      }, wait: 3600 },
      { line: [12], say: 'Should we buy more memory? Replay the same log with capacity 4: ' + LR_END[1].hits + ' of ' + LR_REQ.length + ' hit (' + lrPct(LR_END[1]) + ') and the average drops to <b>' + LR_AVG[1] + ' ms</b>.', run: function (a) {
        lrRender(a, lrFrames[7]); a.hide(P + 'lr-in'); a.show(P + 'lr-cl ' + P + 'lr-c3 ' + P + 'lr-c4');
        a.css(P + 'lr-cb3', 'width', (LR_END[0].hits / LR_REQ.length * 100) + '%');
        a.css(P + 'lr-cb4', 'width', (LR_END[1].hits / LR_REQ.length * 100) + '%');
      }, wait: 4000 },
      { line: [12], say: 'Measure the hit rate on a real request log before you pick a size: each extra slot costs memory, each miss costs latency.', run: function (a) {
        a.show(P + 'lr-cl ' + P + 'lr-c3 ' + P + 'lr-c4 ' + P + 'lr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= R4. Trie autocomplete ======================= */
  var TR_WORDS = ['car', 'card', 'care', 'cat', 'dog', 'dot'], TR_Q = 'car', TR_MISS = 'cx';
  /* build the trie: nodes in insertion order, node 0 is the root */
  var TR = (function () {
    var nodes = [{ ch: '', parent: -1, depth: 0, kids: {}, word: false, pre: '' }], birth = [];
    TR_WORDS.forEach(function (w, wi) {
      var n = 0;
      w.split('').forEach(function (ch) {
        if (nodes[n].kids[ch] === undefined) {
          nodes.push({ ch: ch, parent: n, depth: nodes[n].depth + 1, kids: {}, word: false, pre: nodes[n].pre + ch, wi: wi });
          nodes[n].kids[ch] = nodes.length - 1;
        }
        n = nodes[n].kids[ch];
      });
      nodes[n].word = true;
    });
    /* layout: leaves evenly spaced in DFS order, parents centred over their children */
    var leaf = 0;
    var place = function (i) {
      var ks = Object.keys(nodes[i].kids).sort().map(function (c) { return nodes[i].kids[c]; });
      if (!ks.length) nodes[i].x = 70 + 80 * leaf++;
      else { ks.forEach(place); nodes[i].x = (nodes[ks[0]].x + nodes[ks[ks.length - 1]].x) / 2; }
      nodes[i].y = 46 + 68 * nodes[i].depth;
    };
    place(0);
    return nodes;
  })();
  var trWalk = function (q) {
    var path = [0], n = 0;
    for (var i = 0; i < q.length; i++) {
      var nx = TR[n].kids[q[i]];
      if (nx === undefined) return { path: path, ok: false, lookups: i + 1 };
      path.push(nx); n = nx;
    }
    return { path: path, ok: true, lookups: q.length };
  };
  var trBelow = function (n) {
    var out = [], walk = function (i) {
      if (TR[i].word) out.push(i);
      Object.keys(TR[i].kids).sort().forEach(function (c) { walk(TR[i].kids[c]); });
    };
    walk(n); return out;
  };
  var TR_CMP = TR_WORDS.map(function (w) {
    var c = 0;
    for (var i = 0; i < TR_Q.length && i < w.length; i++) { c++; if (w[i] !== TR_Q[i]) break; }
    return c;
  });
  var TR_TOTAL = TR_CMP.reduce(function (s, c) { return s + c; }, 0);
  var TR_LETTERS = TR_WORDS.join('').length, TR_NODES = TR.length - 1;
  var TR_W = trWalk(TR_Q), TR_WM = trWalk(TR_MISS);
  var TR_SUG = trBelow(TR_W.path[TR_W.path.length - 1]);
  var TR_NAMES = 200000, TR_KPS = 200, TR_CALLS = TR_NAMES * TR_KPS;
  check(TR_TOTAL === 14 && TR_LETTERS === 20 && TR_NODES === 10, 'trie counts');
  check(TR_W.ok && TR_W.lookups === 3 && !TR_WM.ok && TR_WM.lookups === 2, 'trie walks');
  check(TR_SUG.map(function (i) { return TR[i].pre; }).join() === 'car,card,care', 'trie suggestions');
  check(TR_CALLS === 40000000, 'trie scale');

  var TR_ALLN = range(TR.length).map(function (i) { return P + 'tn' + i; }).join(' ');
  var TR_ALLE = range(TR.length).slice(1).map(function (i) { return P + 'te' + i; }).join(' ');
  var TR_ENDS = range(TR.length).filter(function (i) { return TR[i].word; });
  var TR_LIST = range(TR_WORDS.length).map(function (k) { return P + 'tr-w' + k; }).join(' ') + ' ' + P + 'tr-wl ' + P + 'tr-tot';
  /* walk state: typed prefix, highlighted path, suggestions */
  var trRender = function (a, q, path, sug, lookups) {
    range(TR.length).forEach(function (i) {
      var inP = path.indexOf(i) >= 0, inS = sug.indexOf(i) >= 0;
      tone(a, P + 'tn' + i, inP ? 'amber' : inS ? 'green' : TR[i].word ? 'blue' : 'gray');
      on(a, P + 'tn' + i, 'glow', inP && i === path[path.length - 1]);
      if (i) on(a, P + 'te' + i, P + 'hot', inP && path.indexOf(TR[i].parent) >= 0);
    });
    put(a, P + 'tr-qt', q || '&nbsp;');
    put(a, P + 'tr-hops', String(lookups));
    put(a, P + 'tr-sg', sug.length ? sug.map(function (i) { return '<span class="chip green">' + TR[i].pre + '</span>'; }).join('') : '<span class="chip gray">[ ]</span>');
  };
  var trRow = function (a, k, shown) {
    var id = P + 'tr-w' + k, ok = TR_WORDS[k].indexOf(TR_Q) === 0;
    put(a, P + 'tr-wc' + k, shown ? 'compares: ' + TR_CMP[k] : '&nbsp;');
    tone(a, id, shown ? (ok ? 'green' : 'red') : 'gray');
  };

  S.push({
    level: 'pro', id: 'trie-autocomplete', title: 'Trie Autocomplete', pillar: 'Tries', file: 'Suggest.java',
    tag: 'A search box that scans every name on every keystroke does not scale. A <b>trie</b> walks only the letters typed.',
    code: [
      '// before: each key scanned every name',
      '//   names.filter(n -> n.startsWith(p))',
      'class Node {',
      '    Map<Character, Node> kids =',
      '        new HashMap<>();',
      '    boolean word;   // a name ends here',
      '}',
      'void insert(Node root, String name) {',
      '    Node n = root;',
      '    for (char ch : name.toCharArray())',
      '        n = n.kids.computeIfAbsent(',
      '                ch, c -> new Node());',
      '    n.word = true;',
      '}',
      'List<String> suggest(Node root, String p) {',
      '    Node n = root;',
      '    for (char ch : p.toCharArray()) {',
      '        n = n.kids.get(ch);',
      '        if (n == null) return List.of();',
      '    }',
      '    List<String> out = new ArrayList<>();',
      '    collect(n, p, out);   // names below n',
      '    return out;',
      '}'
    ].join('\n'),
    html: svg(TR.map(function (t, i) {
      if (!i) return '';
      var p = TR[t.parent];
      return wire(P + 'te' + i, 'M ' + p.x + ' ' + (p.y + 20) + ' L ' + t.x + ' ' + (t.y - 20), { cls: P + 'te', marker: 'none' });
    }).join('')) +
      I(P + 'tr-co', 40, 16, 'Quickcart · search box', { cls: 'dal-p-co' }) +
      I(P + 'tr-q', 500, 30, 'prefix: <b id="' + P + 'tr-qt">' + TR_Q + '</b>', { w: 280, cls: 'chip big purple hidden' }) +
      I(P + 'tr-wl', 60, 50, 'names: List&lt;String&gt;', { cls: 'label hidden' }) +
      TR_WORDS.map(function (w, k) {
        return I(P + 'tr-w' + k, 60, 76 + 38 * k, w + '<span id="' + P + 'tr-wc' + k + '">&nbsp;</span>', { w: 360, h: 32, cls: 'dal-p-row gray hidden' });
      }).join('') +
      I(P + 'tr-tot', 60, 314, 'character compares: <b>' + TR_TOTAL + '</b>', { cls: 'chip big red hidden' }) +
      TR.map(function (t, i) {
        return I(P + 'tn' + i, t.x - 20, t.y - 20, i ? t.ch : 'root', { w: 40, h: 40, cls: 'dal-p-tn gray hidden' + (i ? '' : ' ' + P + 'root') });
      }).join('') +
      I(P + 'tr-sc', 500, 90, '<div class="hd">at full size</div>' +
        '<div class="field"><i>names</i><b>' + num(TR_NAMES) + '</b></div>' +
        '<div class="field"><i>keystrokes / s</i><b>' + num(TR_KPS) + '</b></div>' +
        '<div class="field"><i>name checks / s</i><b>' + num(TR_CALLS) + '</b></div>', { w: 280, cls: 'card red hidden' }) +
      I(P + 'tr-st', 500, 90, '<div class="hd">trie</div>' +
        '<div class="field"><i>letters in ' + TR_WORDS.length + ' names</i><b>' + TR_LETTERS + '</b></div>' +
        '<div class="field"><i>trie nodes</i><b>' + TR_NODES + '</b></div>' +
        '<div class="field"><i>node lookups</i><b id="' + P + 'tr-hops">0</b></div>', { w: 280, cls: 'card blue hidden' }) +
      I(P + 'tr-sug', 500, 250, '<div class="hd">suggest(prefix)</div><div class="dal-p-sug" id="' + P + 'tr-sg"></div>', { w: 280, cls: 'card green hidden' }) +
      I(P + 'tr-dec', 500, 90, '<div class="hd">Decision</div>' +
        '<p class="dal-p-dl">List scan: <b>' + num(TR_NAMES) + '</b> name checks per keystroke.</p>' +
        '<p class="dal-p-dl">Trie: prefix length + results, about <b>' + (TR_W.lookups + TR_SUG.length) + '</b> steps for “' + TR_Q + '”.</p>' +
        '<p class="dal-p-dl">Price: more memory, one node per new letter.</p>', { w: 280, cls: 'card green hidden' }) +
      moral('tr-moral', 'Trie lookup: O(prefix length + results), no matter how many names'),
    steps: [
      { line: [0, 1], say: 'Quickcart suggests product names as you type. Today the names sit in a plain list, and every keystroke checks all of them.', run: function (a) {
        a.show(TR_LIST + ' ' + P + 'tr-q'); a.hide(P + 'tr-tot');
        range(TR_WORDS.length).forEach(function (k) { trRow(a, k, false); });
        put(a, P + 'tr-qt', TR_Q);
      }, wait: 2800 },
      { line: [1], say: 'For “car” the scan compares letter by letter: <b>' + TR_TOTAL + '</b> character compares for just 6 names, and dog and dot never had a chance.', run: function (a) {
        a.show(TR_LIST);
        range(TR_WORDS.length).forEach(function (k) { a.later(k * 380, function () { trRow(a, k, true); }); });
        a.later(TR_WORDS.length * 380, function () { a.show(P + 'tr-tot'); });
      }, wait: 4000 },
      { line: [0, 1], say: 'In production: ' + num(TR_NAMES) + ' names × ' + TR_KPS + ' keystrokes a second = <b>' + num(TR_CALLS) + '</b> name checks a second. The search servers run hot.', run: function (a) {
        a.show(TR_LIST + ' ' + P + 'tr-sc'); a.flash(P + 'tr-sc', 'shake');
      }, wait: 3800 },
      { line: [7, 8, 9, 10, 11], say: 'A <b>trie</b> stores names letter by letter. Names with the same start share nodes: ' + TR_LETTERS + ' letters become ' + TR_NODES + ' nodes.', run: function (a) {
        a.hide(TR_LIST + ' ' + P + 'tr-sc'); a.show(P + 'tr-st ' + P + 'tn0');
        trRender(a, '', [], [], 0);
        TR_WORDS.forEach(function (w, wi) {
          a.later(wi * 450, function () {
            range(TR.length).forEach(function (i) { if (i && TR[i].wi === wi) { a.show(P + 'tn' + i); a.draw(P + 'te' + i); } });
          });
        });
      }, wait: 4000 },
      { line: [5, 12], say: 'Each node where a name ends is marked <code>word = true</code> (the ring). “car” is a name even though “card” continues below it.', run: function (a) {
        a.show(TR_ALLN); a.draw(TR_ALLE);
        TR_ENDS.forEach(function (i) { a.add(P + 'tn' + i, P + 'end'); });
        trRender(a, '', [], [], 0);
      }, wait: 3400 },
      { line: [15, 16, 17], say: 'The user types “c”: one map lookup moves from the root to the c node.', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_Q.slice(0, 1), TR_W.path.slice(0, 2), [], 1);
      }, wait: 3000 },
      { line: [16, 17], say: '“a”, then “r”: two more lookups reach the car node. The cost is the length of the prefix, not the number of names.', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_Q.slice(0, 2), TR_W.path.slice(0, 3), [], 2);
        a.later(900, function () { trRender(a, TR_Q, TR_W.path, [], TR_W.lookups); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: '<code>collect()</code> walks only the small subtree below car and finds every marked node: <b>car, card, care</b>.', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_Q, TR_W.path, TR_SUG, TR_W.lookups);
      }, wait: 3400 },
      { line: [17, 18], say: 'A typo, “cx”: c exists but has no x child, so <code>get()</code> returns null after ' + TR_WM.lookups + ' lookups and the answer is empty.', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_MISS, TR_WM.path, [], TR_WM.lookups);
        a.flash(P + 'tn1', 'shake');
      }, wait: 3400 },
      { line: [14, 21], say: 'The trade: more memory for the nodes, but each keystroke costs a few steps instead of ' + num(TR_NAMES) + ' name checks.', run: function (a) {
        trRender(a, TR_Q, TR_W.path, TR_SUG, TR_W.lookups);
        a.hide(P + 'tr-st'); a.show(P + 'tr-dec ' + P + 'tr-sug ' + P + 'tr-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hash-dedupe': {
      facts: [
        ['Lookup / insert', '<b>O(1)</b> on average, <b>O(n)</b> worst case if every key collides'],
        ['Dedupe with a set', '<b>O(n)</b> time, <b>O(n)</b> extra memory'],
        ['Dedupe with list.contains', '<b>O(n²)</b> compares in the worst case'],
        ['Java HashMap', 'Resizes at 75% full; long chains turn into small trees (O(log n))']
      ],
      pitfalls: [
        'A key class that overrides <code>equals()</code> but not <code>hashCode()</code> breaks every hash set and map.',
        'Changing a field used by <code>hashCode()</code> after the key is inserted makes it impossible to find.',
        'Iteration order of <code>HashSet</code> is not insertion order — use <code>LinkedHashSet</code> when order matters.',
        'If the data does not fit in memory, a set is the wrong tool: sort and dedupe in passes, or use the database.'
      ],
      uses: [
        'Removing duplicate events, scans or messages (idempotency keys).',
        '“Two-sum” style lookups: have I already seen the value I need?',
        'Counting with <code>HashMap&lt;K, Integer&gt;</code>: word counts, votes, page views.',
        'Joins in databases: a hash join builds a hash table of the smaller side.'
      ],
      interview: [
        { q: 'How does a hash set find an item in O(1)?', a: 'It computes the key’s hash, maps it to a bucket index, and only compares the few keys in that bucket. With a good hash and a resize policy, buckets stay short.' },
        { q: 'When would you not use a hash set to dedupe?', a: 'When memory is tight or the data is larger than memory, or when you also need sorted output: sort once (O(n log n)) and drop neighbours that are equal.' }
      ]
    },
    'top-k-heap': {
      facts: [
        ['Top-k with a min-heap', '<b>O(n log k)</b> time, <b>O(k)</b> memory'],
        ['Sort then take k', '<b>O(n log n)</b> time, <b>O(n)</b> memory'],
        ['peek / add / poll', '<b>O(1)</b> / <b>O(log k)</b> / <b>O(log k)</b>'],
        ['Quickselect', '<b>O(n)</b> average for the k-th item, but needs all data in memory']
      ],
      pitfalls: [
        'Using a <i>max</i>-heap of everything for top-k: it holds all n items. For the k largest, keep a <i>min</i>-heap of size k.',
        'Forgetting that the heap’s iteration order is not sorted — sort the k survivors before display.',
        'Ties: decide the tie-break rule (e.g. by id) in the comparator, or the chart flickers between runs.'
      ],
      uses: [
        'Leaderboards, trending items, “most active users” dashboards.',
        'Streaming data where n is unknown or endless.',
        'Merging k sorted lists (heap of the k list heads).',
        'Search engines: keep the best k scored documents.'
      ],
      interview: [
        { q: 'Why a min-heap to find the k largest values?', a: 'The root is the smallest of the current top k, so one compare tells you whether a new value belongs. If it does, you replace the root in O(log k).' },
        { q: 'How would you find the top k across 10 servers?', a: 'Each server computes its own top k, then a coordinator merges the 10 × k candidates with one more heap. Fine for exact top-k when each server holds complete counts per item.' }
      ]
    },
    'lru-cache': {
      facts: [
        ['get / put', '<b>O(1)</b> with a hash map + doubly linked list'],
        ['Memory', '<b>O(capacity)</b>'],
        ['Average latency', 'hit rate × hit time + miss rate × miss time'],
        ['Java', '<code>LinkedHashMap(cap, 0.75f, true)</code> + <code>removeEldestEntry</code>']
      ],
      pitfalls: [
        '<code>LinkedHashMap</code> is not thread-safe: wrap it or use a concurrent cache library in servers.',
        'A single large scan (a nightly report) can flush the whole LRU cache of its hot pages.',
        'Caching without expiry serves stale data after an update; add a time-to-live or invalidate on write.',
        'Choosing capacity by guesswork — replay a real request log and measure the hit rate.'
      ],
      uses: [
        'Web and API response caches, product and profile pages.',
        'Database buffer pools and operating-system page caches.',
        'CPU caches (in hardware, approximations of LRU).',
        'CDN edge caches and image thumbnail caches.'
      ],
      interview: [
        { q: 'Design an LRU cache with O(1) get and put.', a: 'A hash map from key to a node in a doubly linked list. On get, move the node to the front; on put, insert at the front and remove the tail node when over capacity.' },
        { q: 'When does LFU beat LRU?', a: 'When some items are popular over a long time but not requested in short bursts. LRU would evict them after a burst of one-off requests; LFU keeps them by counting uses.' }
      ]
    },
    'trie-autocomplete': {
      facts: [
        ['Find a prefix', '<b>O(m)</b> for a prefix of length m'],
        ['Suggest', '<b>O(m + size of the subtree)</b>, usually capped at the top few'],
        ['Insert a word', '<b>O(length)</b>'],
        ['Memory', 'Up to one node per letter stored; shared prefixes save space']
      ],
      pitfalls: [
        'A <code>HashMap</code> per node is heavy; for small alphabets an array of 26 children or a compressed (radix) trie is lighter.',
        'Returning every match for a one-letter prefix can be huge — cap the results or store the top few per node.',
        'Case and accents: normalise names (lower-case, strip accents) before insert and lookup.'
      ],
      uses: [
        'Search-box autocomplete and spell checking.',
        'IP routing tables (longest prefix match).',
        'Word games and dictionary lookups.',
        'Fast filtering by prefix in phone contacts or command palettes.'
      ],
      interview: [
        { q: 'Trie or sorted array with binary search for prefix search?', a: 'A sorted array can find the first name ≥ the prefix in O(log n) and read forward; it is smaller in memory. A trie gives O(m) per keystroke and makes incremental typing and per-node top-k caching easy.' },
        { q: 'How do you rank suggestions?', a: 'Store a popularity score with each word and keep the best few word ids at each node, so a keystroke returns ranked results without walking the whole subtree.' }
      ]
    }
  });
})();
