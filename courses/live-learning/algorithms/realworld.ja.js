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
        st: hit >= 0 ? 'contains(' + id + ') · 比較 = ' + c + ' · 発見 → スキップ'
          : 'contains(' + id + ') · 比較 = ' + c + ' · 未発見 → 追加' });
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
        st: found ? 'hash(' + id + ') = ' + id + ' % 8 = ' + b + ' · バケットで発見: ' + b + ' → スキップ'
          : 'hash(' + id + ') = ' + id + ' % 8 = ' + b + ' · 新規 → 追加先バケット: ' + b });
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
    level: 'pro', id: 'hash-dedupe', title: 'ハッシュセットの実践', pillar: 'ハッシュ', file: 'Dedupe.java',
    tag: 'データが 2 倍になると 4 倍遅くなる夜間ジョブ。リストの走査を <b>HashSet</b> に置き換えると線形になります。',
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
      I(P + 'hd-co', 40, 18, 'Parcelo · 夜間の重複除去ジョブ', { cls: 'dal-p-co' }) +
      I(P + 'hd-sl', 40, 70, 'スキャン', { cls: 'label' }) +
      HD_IDS.map(function (v, k) { return I(P + 'hd-s' + k, hdX(k), 52, String(v), { w: 52, h: 48, cls: 'cell gray hidden' }); }).join('') +
      I(P + 'hd-ol', 40, 142, 'out', { cls: 'label' }) +
      HD_OUT.map(function (v, j) { return I(P + 'hd-o' + j, hdX(j), 124, String(v), { w: 52, h: 48, cls: 'cell blue hidden' }); }).join('') +
      I(P + 'hd-cost', 540, 28, '<div class="hd">これまでのコスト</div>' +
        '<div class="field"><i>リストの比較</i><b id="' + P + 'hd-cmp">0</b></div>' +
        '<div class="field"><i>ハッシュ検索</i><b id="' + P + 'hd-lk">0</b></div>', { w: 230, cls: 'card purple hidden' }) +
      I(P + 'hd-hash', 540, 146, 'hash(id) = id % 8', { cls: 'chip big blue hidden' }) +
      range(HD_B).map(function (b) { return I(P + 'hd-b' + b, hdBX(b), 196, String(b), { w: 80, h: 116, cls: 'dal-p-bkt gray hidden' }); }).join('') +
      HD_IDS.map(function (v, k) {
        if (!HD_FIRST[k]) return '';
        var p = HD_POS[k];
        return I(P + 'hd-t' + k, hdBX(p[0]) + 12, 224 + 40 * p[1], String(v), { w: 56, h: 34, cls: 'cell sm blue hidden' });
      }).join('') +
      I(P + 'hd-bug', 110, 192, '<div class="hd">バグ報告：夜間の重複除去が遅すぎる</div>' +
        '<div class="field"><i>10 月 · ' + num(HD_N[0]) + ' スキャン</i><b>≈ ' + HD_MIN[0] + ' 分</b></div>' +
        '<div class="field"><i>12 月 · ' + num(HD_N[1]) + ' スキャン</i><b>≈ ' + HD_MIN[1] + ' 分</b></div>' +
        '<p class="dal-p-dl">スキャンは 2 倍、時間は約 <b>4 倍</b>：作業量は <b>n²</b> のように増えています。</p>', { w: 580, cls: 'card red hidden' }) +
      I(P + 'hd-dec', 110, 192, '<div class="hd">判断：1 晩 ' + num(HD_N[1]) + ' スキャンの場合</div>' +
        '<div class="field"><i>list.contains（最悪の場合）</i><b>≈ ' + HD_TRIL + ' 兆回の比較 · ' + HD_MIN[1] + ' 分</b></div>' +
        '<div class="field"><i>HashSet</i><b>' + num(HD_N[1]) + ' 回の検索 · ≈ ' + HD_FAST_S + ' s</b></div>' +
        '<div class="field"><i>代償：追加メモリ</i><b>≈ ' + HD_MB + ' MB（セット用）</b></div>', { w: 580, cls: 'card green hidden' }) +
      I(P + 'hd-st', 0, 336, '<span class="chip big" id="' + P + 'hd-st-t">out = [ ]</span>', { w: 800, cls: 'dal-p-st hidden' }) +
      moral('hd-moral', 'メモリを使って時間を節約：ハッシュ検索は平均 O(1) なので、重複除去は O(n) になる'),
    steps: [
      { line: [0], say: 'Parcelo の配達員は、同じ荷物を 2 回スキャンすることがあります。毎晩、ジョブが重複を取り除きます。ここでは 6 件のスキャンに重複が 2 件あります。', run: function (a) {
        a.show(HD_IDS.map(function (v, k) { return P + 'hd-s' + k; }).join(' ') + ' ' + P + 'hd-cost ' + P + 'hd-st');
        hdRender(a, HD_INIT);
      }, wait: 2600 },
      { line: [2, 3, 4, 5], say: '現在のコードは <code>out</code> リストを持っています。<code>contains()</code> は先頭からたどるので、2 回目の 41 は 1 回の比較で見つかり、スキップされます。', run: function (a) {
        a.show(P + 'hd-st'); play(a, hdRender, hdSlow, 0, 2, 1100);
      }, wait: 4200 },
      { line: [3, 4, 5], say: '最後のスキャンまでに、6 件で <b>' + HD_CMP + '</b> 回の比較がかかりました。新しい id はリスト全体をたどり、しかもリストは伸び続けます。', run: function (a) {
        a.show(P + 'hd-st'); play(a, hdRender, hdSlow, 3, 5, 1100);
      }, wait: 4200 },
      { line: [4, 6], say: 'バグ報告：スキャン数が 2 倍になり、ジョブの所要時間が ' + HD_MIN[0] + ' 分から <b>' + HD_MIN[1] + ' 分</b>になりました。n が 2 倍で時間が 4 倍になるのは、O(n²) の典型的な兆候です。', run: function (a) {
        hdRender(a, hdSlow[5]); a.hide(P + 'hd-st'); a.show(P + 'hd-bug'); a.flash(P + 'hd-bug', 'shake');
      }, wait: 3800 },
      { line: [9, 10], say: '解決策は <code>HashSet</code> です。ハッシュ関数が各 id を 1 つのバケットへ直接送るので（ここでは単純に id % 8）、確認はリスト全体ではなく 1 つのバケットだけを見ます。', run: function (a) {
        a.hide(P + 'hd-bug'); a.show(HD_BK + ' ' + P + 'hd-st'); a.hide(HD_TOK);
        hdRender(a, HD_FINIT);
      }, wait: 3400 },
      { line: [12, 13, 14], say: '41 はバケット 1 へ。17 もバケット 1 に入ります：<b>衝突</b>です。バケットは短いチェーンを持つので、両方とも入ります。', run: function (a) {
        a.show(HD_BK); play(a, hdRender, hdFast, 0, 1, 1200);
      }, wait: 3400 },
      { line: [13], say: '2 回目の 41 はバケット 1 にハッシュされ、そこで見つかるので、<code>add()</code> は false を返してスキップされます。88 はバケット 0 へ。', run: function (a) {
        a.show(HD_BK); play(a, hdRender, hdFast, 2, 3, 1200);
      }, wait: 3400 },
      { line: [13, 14, 15], say: '17 はバケット 1 で見つかり、63 はバケット 7 へ。6 件のスキャンで検索は 6 回、<code>out</code> は以前と同じ 41、17、88、63 です。', run: function (a) {
        a.show(HD_BK); play(a, hdRender, hdFast, 4, 5, 1200);
      }, wait: 3600 },
      { line: [10, 15], say: '判断を数字で：約 ' + HD_TRIL + ' 兆回の比較（' + HD_MIN[1] + ' 分）に対して ' + num(HD_N[1]) + ' 回の検索（1 秒を大きく下回る）。代償は約 ' + HD_MB + ' MB のメモリです。', run: function (a) {
        hdRender(a, hdFast[5]); a.hide(HD_BK + ' ' + HD_TOK + ' ' + P + 'hd-st'); a.show(P + 'hd-dec');
      }, wait: 4200 },
      { line: [15], say: 'ループの中でコードが「これは前に見たか？」と問うときは、たいていハッシュセットが答えです。', run: function (a) {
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
      if (h.length < TK_K) { add(p); st = 'サイズ < ' + TK_K + ' → 追加 ' + p + ' · ルート = ' + h[0]; }
      else if (p > h[0]) {
        var old = poll(); gone.push(TK.indexOf(old)); add(p);
        st = p + ' > peek ' + old + ' → 取り出し ' + old + '、追加 ' + p;
      } else { gone.push(k); st = p + ' ≤ peek ' + h[0] + ' → スキップ'; }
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
    level: 'pro', id: 'top-k-heap', title: 'ヒープによるトップ K', pillar: 'ヒープ', file: 'TopK.java',
    tag: '最も再生された曲を表示するには、数百万行をソートする代わりに、サイズ k の小さな<b>最小ヒープ</b>を保ちます。',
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
      I(P + 'tk-co', 40, 18, 'Tunebox · 人気曲チャート', { cls: 'dal-p-co' }) +
      I(P + 'tk-sl', 40, 66, '再生数', { cls: 'label' }) +
      TK.map(function (v, k) {
        return I(P + 'tk-s' + k, tkX(k), 48, String(v), { w: 52, h: 48, cls: 'cell gray hidden' }) +
          I(P + 'tk-i' + k, tkX(k), 104, 's' + (k + 1), { w: 52, cls: 'idx' });
      }).join('') +
      I(P + 'tk-peek', 620, 34, '<div class="hd">heap.peek()</div><b class="dal-p-big" id="' + P + 'tk-pk">–</b>', { w: 160, cls: 'card purple hidden' }) +
      I(P + 'tk-hl', 40, 150, '最小ヒープ · サイズ ≤ ' + TK_K, { cls: 'label' }) +
      TK_SLOT.map(function (p, s) {
        return I(P + 'tk-h' + s, p[0], p[1], '', { w: 60, h: 60, cls: 'dal-p-hs ' + P + 'empty gray' }) +
          I(P + 'tk-hi' + s, p[0], p[1] + 66, 'heap[' + s + ']', { w: 60, cls: 'dal-p-hi' });
      }).join('') +
      I(P + 'tk-drop', 450, 146, '<div class="hd">圏外: トップ ' + TK_K + '</div><div style="height:44px"></div>', { w: 330, cls: 'card gray hidden' }) +
      TK.map(function (v, k) { return I(P + 'tk-d' + k, 466, 188, String(v), { w: 52, h: 34, cls: 'dal-p-rq red hidden' }); }).join('') +
      I(P + 'tk-res', 450, 250, '<div class="hd">上位 ' + TK_K + '（表示用にソート）</div><b class="dal-p-big">' + TK_TOP.join(' · ') + '</b>', { w: 330, cls: 'card green hidden' }) +
      I(P + 'tk-dec', 450, 146, '<div class="hd">判断：1 日 ' + num(TK_N) + ' 再生、k = ' + TK_BIGK + '</div>' +
        '<p class="dal-p-dl">全部ソート：n log n ≈ <b>' + TK_SORT + ' × 10 億</b> ステップ、メモリ上に <b>' + num(TK_N) + '</b> 件。</p>' +
        '<p class="dal-p-dl">最小ヒープ：n log k ≈ <b>' + TK_HEAP + ' × 10 億</b> ステップ以下、メモリ上に <b>' + TK_BIGK + '</b> 件。</p>' +
        '<p class="dal-p-dl">ほとんどの再生数は 1 回の比較で <b>peek()</b> に負けるので、実際のコストはさらに低くなります。</p>', { w: 330, cls: 'card green hidden' }) +
      I(P + 'tk-st', 0, 340, '<span class="chip big" id="' + P + 'tk-st-t">heap = [ ]</span>', { w: 800, cls: 'dal-p-st hidden' }) +
      moral('tk-moral', 'トップ k：サイズ k の最小ヒープ — 時間 O(n log k)、メモリ O(k)'),
    steps: [
      { line: [0, 1, 2], say: 'Tunebox は最も再生された 3 曲を表示します。再生数はストリームとして届き、要素が k = 3 個を超えない<b>最小ヒープ</b>を保ちます。', run: function (a) {
        a.show(TK.map(function (v, k) { return P + 'tk-s' + k; }).join(' ') + ' ' + P + 'tk-peek ' + P + 'tk-st ' + P + 'tk-drop');
        a.draw(P + 'tk-e1 ' + P + 'tk-e2');
        tkRender(a, TK_INIT);
      }, wait: 2800 },
      { line: [3, 4], say: '12、45、7 でヒープが埋まります。最小ヒープは<b>最小</b>の値をルートに保ちます：7 です。', run: function (a) {
        play(a, tkRender, tkFrames, 0, 2, 1000);
      }, wait: 3800 },
      { line: [5, 6, 7], say: '31 は <code>peek()</code> = 7 より大きいので、7 はトップ 3 に入れません：7 を取り出し、31 を追加します。ルートは 12 になりました。', run: function (a) {
        tkRender(a, tkFrames[3]);
      }, wait: 3200 },
      { line: [5, 6, 7], say: '58 は 12 に勝ちます：12 を除き、58 を追加します。ルートの 31 が、新しい曲が超えるべき基準になりました。', run: function (a) {
        tkRender(a, tkFrames[4]);
      }, wait: 3200 },
      { line: [5], say: '22 は 31 を上回りません。ルートとの 1 回の比較で却下され、ヒープの操作はまったく発生しません。', run: function (a) {
        tkRender(a, tkFrames[5]); a.flash(P + 'tk-h0', 'shake');
      }, wait: 3000 },
      { line: [5, 6, 7], say: '40 は 31 に勝って入れ替わり、9 は却下されます。ヒープにはちょうどトップ 3 が入っています。', run: function (a) {
        play(a, tkRender, tkFrames, 6, 7, 1300);
      }, wait: 3600 },
      { line: [10, 11, 12], say: '表示用に、残った 3 つだけをソートします：<b>' + TK_TOP.join(', ') + '</b>.', run: function (a) {
        tkRender(a, tkFrames[7]); a.show(P + 'tk-res');
      }, wait: 3000 },
      { line: [14], say: 'フルサイズでは結論は明らかです：約 ' + TK_HEAP + ' × 10 億ステップ、メモリ上に ' + TK_BIGK + ' 件で済みます。ソートなら ' + TK_SORT + ' × 10 億ステップ、メモリ上に ' + num(TK_N) + ' 件です。', run: function (a) {
        tkRender(a, tkFrames[7]); a.hide(P + 'tk-drop ' + P + 'tk-res ' + TK.map(function (v, k) { return P + 'tk-d' + k; }).join(' '));
        a.show(P + 'tk-dec');
      }, wait: 4400 },
      { line: [14], say: 'n が小さいときや全順位が必要なときは、ソートでも問題ありません。「上位 k 件だけ」ならヒープを使いましょう。', run: function (a) {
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
      if (j <= f.k) { a.show(m); put(a, m, fj.hit ? 'ヒット' : 'ミス'); tone(a, m, fj.hit ? 'green' : 'red'); } else a.hide(m);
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
    return I(P + 'lr-c' + n, 40, n === 3 ? 292 : 332, '<span class="dal-p-cl">容量 ' + n + '</span><span class="dal-p-bar"><i id="' + P + 'lr-cb' + n + '"></i></span>' +
      '<b class="dal-p-cv">' + f.hits + '/' + (f.k + 1) + ' ヒット · ' + avg + ' ms</b>', { w: 500, h: 32, cls: 'dal-p-cmp ' + tn + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'lru-cache', title: 'LRU キャッシュ', pillar: 'キャッシュ', file: 'PageCache.java',
    tag: '最近使ったページをメモリに保ち、最も長く使われていないページを追い出します。そのうえで、キャッシュのサイズを数字で決めます。',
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
      I(P + 'lr-co', 40, 16, 'Shopverse · 商品ページのキャッシュ', { cls: 'dal-p-co' }) +
      I(P + 'lr-rl', 40, 60, 'リクエスト', { cls: 'label' }) +
      LR_REQ.map(function (key, k) {
        return I(P + 'lr-r' + k, lrRX(k), 42, key, { w: 46, h: 46, cls: 'dal-p-rq gray hidden' }) +
          I(P + 'lr-m' + k, lrRX(k) - 4, 96, '&nbsp;', { w: 54, cls: 'dal-p-hm hidden' });
      }).join('') +
      I(P + 'lr-reg', 40, 126, '<span class="region-l">キャッシュ · 容量 3 · 最近 → 古い</span>', { w: 500, h: 124, cls: 'region' }) +
      range(3).map(function (s) { return I(P + 'lr-sl' + s, lrSX(s), 160, '', { w: 120, h: 70, cls: 'slot' }); }).join('') +
      LR_KEYS.map(function (key, i) {
        return I(P + 'lr-k' + i, lrSX(0), 160, '<b>' + key + '</b><small>/product/' + key + '</small>', { w: 120, h: 70, cls: 'dal-p-kc blue hidden' });
      }).join('') +
      I(P + 'lr-evl', 250, 292, '追い出し →', { cls: 'label hidden' }) +
      I(P + 'lr-db', 586, 28, '<div class="hd">データベース</div><div class="field"><i>読み込み</i><b>' + LR_MISS_MS + ' ms</b></div>', { w: 190, cls: 'card gray dal-p-nw hidden' }) +
      I(P + 'lr-sc', 586, 128, '<div class="hd">スコア</div>' +
        '<div class="field"><i>ヒット</i><b id="' + P + 'lr-h">0</b></div>' +
        '<div class="field"><i>ミス</i><b id="' + P + 'lr-x">0</b></div>' +
        '<div class="field"><i>ヒット率</i><b id="' + P + 'lr-p">–</b></div>' +
        '<div class="field"><i>平均時間</i><b id="' + P + 'lr-a">–</b></div>', { w: 190, cls: 'card purple dal-p-nw hidden' }) +
      I(P + 'lr-in', 40, 270, '<div class="hd">LinkedHashMap(accessOrder = true)</div>' +
        '<div class="field"><i>ページを探す</i><b>ハッシュマップ · O(1)</b></div>' +
        '<div class="field"><i>最近使用に更新・最古を追い出し</i><b>連結リスト · O(1)</b></div>', { w: 500, cls: 'card blue hidden' }) +
      I(P + 'lr-cl', 40, 268, '同じログを再生 · ' + LR_REQ.length + ' 件のリクエスト', { cls: 'label hidden' }) +
      lrBar(3, LR_END[0], LR_AVG[0], 'amber') + lrBar(4, LR_END[1], LR_AVG[1], 'green') +
      moral('lr-moral', 'LRU：get と put は O(1)。キャッシュのサイズは実測のヒット率とレイテンシで決める'),
    steps: [
      { line: [0, 12], say: 'Shopverse は商品ページをキャッシュしています。データベースからの読み込みは ' + LR_MISS_MS + ' ms、キャッシュヒットは約 ' + LR_HIT_MS + ' ms です。キャッシュに入るのは <b>3</b> ページだけです。', run: function (a) {
        a.show(LR_REQ.map(function (k, j) { return P + 'lr-r' + j; }).join(' ') + ' ' + P + 'lr-db ' + P + 'lr-sc');
        lrRender(a, LR_INIT);
      }, wait: 3000 },
      { line: [14, 16, 17], say: 'A と B は<b>ミス</b>です。それぞれデータベースから読み込み、最も新しいものとして先頭に置きます。', run: function (a) {
        play(a, lrRender, lrFrames, 0, 1, 1200);
      }, wait: 3400 },
      { line: [14, 15], say: '再び A：<b>ヒット</b>です。<code>get()</code> は、使われたばかりの A を先頭へ移動もします。', run: function (a) {
        lrRender(a, lrFrames[2]);
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'C はミスで、最後の枠を埋めます。A は再びヒットし、先頭に戻ります。', run: function (a) {
        play(a, lrRender, lrFrames, 3, 4, 1300);
      }, wait: 3600 },
      { line: [7, 8, 9, 17], say: 'D はミスでキャッシュは満杯なので、<b>最も長く使われていない</b>ページである B が追い出されます。', run: function (a) {
        lrRender(a, lrFrames[5]); a.flash(P + 'lr-k1', 'shake');
      }, wait: 3400 },
      { line: [16, 17], say: 'B は追い出された直後に要求されます：またミスで、今回は C が押し出されます。', run: function (a) {
        lrRender(a, lrFrames[6]); a.flash(P + 'lr-k2', 'shake');
      }, wait: 3400 },
      { line: [14, 15], say: 'A が 3 回目のヒット。最終結果： ' + LR_END[0].hits + ' ヒット / ' + LR_REQ.length + ' = ' + lrPct(LR_END[0]) + ', ' + LR_AVG[0] + ' ms（1 リクエストあたりの平均）。', run: function (a) {
        lrRender(a, lrFrames[7]);
      }, wait: 3400 },
      { line: [1, 4, 14], say: '内部では、ハッシュマップがページを O(1) で見つけ、連結リストが使用順を保つので、更新と追い出しも O(1) です。', run: function (a) {
        lrRender(a, lrFrames[7]); a.show(P + 'lr-in');
      }, wait: 3600 },
      { line: [12], say: 'メモリを増やすべきでしょうか？同じログを容量 4 で再生すると、 ' + LR_END[1].hits + ' / ' + LR_REQ.length + ' がヒット（' + lrPct(LR_END[1]) + '）し、平均は <b>' + LR_AVG[1] + ' ms</b>。', run: function (a) {
        lrRender(a, lrFrames[7]); a.hide(P + 'lr-in'); a.show(P + 'lr-cl ' + P + 'lr-c3 ' + P + 'lr-c4');
        a.css(P + 'lr-cb3', 'width', (LR_END[0].hits / LR_REQ.length * 100) + '%');
        a.css(P + 'lr-cb4', 'width', (LR_END[1].hits / LR_REQ.length * 100) + '%');
      }, wait: 4000 },
      { line: [12], say: 'サイズを決める前に、実際のリクエストログでヒット率を測りましょう。枠を 1 つ増やすごとにメモリを使い、ミスのたびにレイテンシがかかります。', run: function (a) {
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
    put(a, P + 'tr-wc' + k, shown ? '比較: ' + TR_CMP[k] : '&nbsp;');
    tone(a, id, shown ? (ok ? 'green' : 'red') : 'gray');
  };

  S.push({
    level: 'pro', id: 'trie-autocomplete', title: 'トライ木によるオートコンプリート', pillar: 'トライ木', file: 'Suggest.java',
    tag: 'キー入力のたびにすべての名前を走査する検索ボックスはスケールしません。<b>トライ木</b>は入力された文字だけをたどります。',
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
      I(P + 'tr-co', 40, 16, 'Quickcart · 検索ボックス', { cls: 'dal-p-co' }) +
      I(P + 'tr-q', 500, 30, '接頭辞: <b id="' + P + 'tr-qt">' + TR_Q + '</b>', { w: 280, cls: 'chip big purple hidden' }) +
      I(P + 'tr-wl', 60, 50, '名前: List&lt;String&gt;', { cls: 'label hidden' }) +
      TR_WORDS.map(function (w, k) {
        return I(P + 'tr-w' + k, 60, 76 + 38 * k, w + '<span id="' + P + 'tr-wc' + k + '">&nbsp;</span>', { w: 360, h: 32, cls: 'dal-p-row gray hidden' });
      }).join('') +
      I(P + 'tr-tot', 60, 314, '文字の比較: <b>' + TR_TOTAL + '</b>', { cls: 'chip big red hidden' }) +
      TR.map(function (t, i) {
        return I(P + 'tn' + i, t.x - 20, t.y - 20, i ? t.ch : 'root', { w: 40, h: 40, cls: 'dal-p-tn gray hidden' + (i ? '' : ' ' + P + 'root') });
      }).join('') +
      I(P + 'tr-sc', 500, 90, '<div class="hd">フルサイズでは</div>' +
        '<div class="field"><i>名前の数</i><b>' + num(TR_NAMES) + '</b></div>' +
        '<div class="field"><i>キー入力 / 秒</i><b>' + num(TR_KPS) + '</b></div>' +
        '<div class="field"><i>名前チェック / 秒</i><b>' + num(TR_CALLS) + '</b></div>', { w: 280, cls: 'card red hidden' }) +
      I(P + 'tr-st', 500, 90, '<div class="hd">トライ木</div>' +
        '<div class="field"><i>文字数 · ' + TR_WORDS.length + ' 個の名前</i><b>' + TR_LETTERS + '</b></div>' +
        '<div class="field"><i>トライ木のノード数</i><b>' + TR_NODES + '</b></div>' +
        '<div class="field"><i>ノード検索</i><b id="' + P + 'tr-hops">0</b></div>', { w: 280, cls: 'card blue hidden' }) +
      I(P + 'tr-sug', 500, 250, '<div class="hd">suggest(prefix)</div><div class="dal-p-sug" id="' + P + 'tr-sg"></div>', { w: 280, cls: 'card green hidden' }) +
      I(P + 'tr-dec', 500, 90, '<div class="hd">判断</div>' +
        '<p class="dal-p-dl">リスト走査：キー入力ごとに <b>' + num(TR_NAMES) + '</b> 件の名前チェック。</p>' +
        '<p class="dal-p-dl">トライ木：接頭辞の長さ + 結果数で約 <b>' + (TR_W.lookups + TR_SUG.length) + '</b> ステップ。対象は “' + TR_Q + '”.</p>' +
        '<p class="dal-p-dl">代償：メモリが増える（新しい文字ごとに 1 ノード）。</p>', { w: 280, cls: 'card green hidden' }) +
      moral('tr-moral', 'トライ木の検索：名前がいくつあっても O(接頭辞の長さ + 結果数)'),
    steps: [
      { line: [0, 1], say: 'Quickcart は入力に合わせて商品名を候補表示します。現在、名前は単純なリストに入っていて、キー入力のたびに全件を確認します。', run: function (a) {
        a.show(TR_LIST + ' ' + P + 'tr-q'); a.hide(P + 'tr-tot');
        range(TR_WORDS.length).forEach(function (k) { trRow(a, k, false); });
        put(a, P + 'tr-qt', TR_Q);
      }, wait: 2800 },
      { line: [1], say: '“car” に対して、走査は 1 文字ずつ比較します：名前わずか 6 件で <b>' + TR_TOTAL + '</b> 回の文字比較。しかも dog と dot は最初から候補になり得ませんでした。', run: function (a) {
        a.show(TR_LIST);
        range(TR_WORDS.length).forEach(function (k) { a.later(k * 380, function () { trRow(a, k, true); }); });
        a.later(TR_WORDS.length * 380, function () { a.show(P + 'tr-tot'); });
      }, wait: 4000 },
      { line: [0, 1], say: '本番環境では： ' + num(TR_NAMES) + ' 件の名前 × 毎秒 ' + TR_KPS + ' 回のキー入力 = 毎秒 <b>' + num(TR_CALLS) + '</b> 件の名前チェック。検索サーバーは高負荷です。', run: function (a) {
        a.show(TR_LIST + ' ' + P + 'tr-sc'); a.flash(P + 'tr-sc', 'shake');
      }, wait: 3800 },
      { line: [7, 8, 9, 10, 11], say: '<b>トライ木</b>は名前を 1 文字ずつ格納します。先頭が同じ名前はノードを共有します： ' + TR_LETTERS + ' 文字 → ' + TR_NODES + ' ノード。', run: function (a) {
        a.hide(TR_LIST + ' ' + P + 'tr-sc'); a.show(P + 'tr-st ' + P + 'tn0');
        trRender(a, '', [], [], 0);
        TR_WORDS.forEach(function (w, wi) {
          a.later(wi * 450, function () {
            range(TR.length).forEach(function (i) { if (i && TR[i].wi === wi) { a.show(P + 'tn' + i); a.draw(P + 'te' + i); } });
          });
        });
      }, wait: 4000 },
      { line: [5, 12], say: '名前が終わるノードには <code>word = true</code> の印（リング）を付けます。“car” の下に “card” が続いていても、“car” は名前です。', run: function (a) {
        a.show(TR_ALLN); a.draw(TR_ALLE);
        TR_ENDS.forEach(function (i) { a.add(P + 'tn' + i, P + 'end'); });
        trRender(a, '', [], [], 0);
      }, wait: 3400 },
      { line: [15, 16, 17], say: 'ユーザーが “c” を入力：マップを 1 回引くだけで、ルートから c ノードへ移動します。', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_Q.slice(0, 1), TR_W.path.slice(0, 2), [], 1);
      }, wait: 3000 },
      { line: [16, 17], say: '“a”、続いて “r”：さらに 2 回の検索で car ノードに着きます。コストは名前の数ではなく、接頭辞の長さです。', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_Q.slice(0, 2), TR_W.path.slice(0, 3), [], 2);
        a.later(900, function () { trRender(a, TR_Q, TR_W.path, [], TR_W.lookups); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: '<code>collect()</code> は car の下の小さな部分木だけをたどり、印の付いたノードをすべて見つけます：<b>car、card、care</b>。', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_Q, TR_W.path, TR_SUG, TR_W.lookups);
      }, wait: 3400 },
      { line: [17, 18], say: 'タイプミスの “cx”：c はありますが x の子がないので、<code>get()</code> は ' + TR_WM.lookups + ' 回の検索の後で null を返し、答えは空になります。', run: function (a) {
        a.show(P + 'tr-sug');
        trRender(a, TR_MISS, TR_WM.path, [], TR_WM.lookups);
        a.flash(P + 'tn1', 'shake');
      }, wait: 3400 },
      { line: [14, 21], say: 'トレードオフ：ノードのためにメモリは増えますが、キー入力 1 回のコストは ' + num(TR_NAMES) + ' 件の名前チェックではなく数ステップです。', run: function (a) {
        trRender(a, TR_Q, TR_W.path, TR_SUG, TR_W.lookups);
        a.hide(P + 'tr-st'); a.show(P + 'tr-dec ' + P + 'tr-sug ' + P + 'tr-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hash-dedupe': {
      facts: [
        ['検索 / 挿入', '平均 <b>O(1)</b>、すべてのキーが衝突すると最悪 <b>O(n)</b>'],
        ['セットで重複除去', '時間 <b>O(n)</b>、追加メモリ <b>O(n)</b>'],
        ['list.contains で重複除去', '最悪の場合 <b>O(n²)</b> 回の比較'],
        ['Java の HashMap', '75% 埋まるとリサイズ。長いチェーンは小さな木に変わる（O(log n)）']
      ],
      pitfalls: [
        '<code>equals()</code> をオーバーライドして <code>hashCode()</code> をオーバーライドしないキークラスは、あらゆるハッシュセットやマップを壊します。',
        'キーを挿入した後で <code>hashCode()</code> に使われるフィールドを変更すると、そのキーは見つからなくなります。',
        '<code>HashSet</code> の反復順は挿入順ではありません — 順序が重要なら <code>LinkedHashSet</code> を使いましょう。',
        'データがメモリに収まらないなら、セットは不適切な道具です：ソートして複数パスで重複除去するか、データベースを使いましょう。'
      ],
      uses: [
        '重複したイベント、スキャン、メッセージの除去（冪等性キー）。',
        '「Two-sum」型の検索：必要な値をすでに見たか？',
        '<code>HashMap&lt;K, Integer&gt;</code> での集計：単語数、投票、ページビュー。',
        'データベースの結合：ハッシュ結合は小さい側のハッシュテーブルを作ります。'
      ],
      interview: [
        { q: 'ハッシュセットはどのようにして O(1) で要素を見つけますか？', a: 'キーのハッシュを計算してバケットのインデックスに対応付け、そのバケット内の少数のキーだけを比較します。良いハッシュとリサイズ方針があれば、バケットは短く保たれます。' },
        { q: '重複除去にハッシュセットを使わないのはどんなときですか？', a: 'メモリが限られているとき、データがメモリより大きいとき、またはソート済みの出力も必要なときです：1 回ソートし（O(n log n)）、隣り合う等しい要素を取り除きます。' }
      ]
    },
    'top-k-heap': {
      facts: [
        ['最小ヒープによるトップ k', '時間 <b>O(n log k)</b>、メモリ <b>O(k)</b>'],
        ['ソートしてから k 件取る', '時間 <b>O(n log n)</b>、メモリ <b>O(n)</b>'],
        ['peek / add / poll', '<b>O(1)</b> / <b>O(log k)</b> / <b>O(log k)</b>'],
        ['クイックセレクト', 'k 番目の要素なら平均 <b>O(n)</b>、ただし全データがメモリに必要']
      ],
      pitfalls: [
        'トップ k に全要素の<i>最大</i>ヒープを使うこと：n 個すべてを保持してしまいます。上位 k 件には、サイズ k の<i>最小</i>ヒープを保ちましょう。',
        'ヒープの反復順がソートされていないことを忘れること — 表示前に残った k 件をソートしましょう。',
        '同点：コンパレータで同点時のルール（例：id 順）を決めないと、実行のたびにチャートがちらつきます。'
      ],
      uses: [
        'ランキング、トレンド項目、「最もアクティブなユーザー」のダッシュボード。',
        'n が不明または無限のストリーミングデータ。',
        'k 個のソート済みリストのマージ（k 個のリストの先頭のヒープ）。',
        '検索エンジン：スコアの高い上位 k 件の文書を保つ。'
      ],
      interview: [
        { q: 'k 個の最大値を見つけるのに最小ヒープを使うのはなぜですか？', a: 'ルートは現在のトップ k の中で最小なので、1 回の比較で新しい値が入るべきかが分かります。入るなら、O(log k) でルートを置き換えます。' },
        { q: '10 台のサーバーにまたがるトップ k はどう求めますか？', a: '各サーバーが自分のトップ k を計算し、コーディネーターが 10 × k 個の候補をもう 1 つのヒープでマージします。各サーバーが項目ごとの完全な集計を持っていれば、正確なトップ k が得られます。' }
      ]
    },
    'lru-cache': {
      facts: [
        ['get / put', 'ハッシュマップ + 双方向連結リストで <b>O(1)</b>'],
        ['メモリ', '<b>O(容量)</b>'],
        ['平均レイテンシ', 'ヒット率 × ヒット時間 + ミス率 × ミス時間'],
        ['Java', '<code>LinkedHashMap(cap, 0.75f, true)</code> + <code>removeEldestEntry</code>']
      ],
      pitfalls: [
        '<code>LinkedHashMap</code> はスレッドセーフではありません：サーバーではラップするか、並行キャッシュライブラリを使いましょう。',
        '1 回の大きな走査（夜間レポート）で、LRU キャッシュからホットなページがすべて押し出されることがあります。',
        '有効期限のないキャッシュは、更新後に古いデータを返します。TTL を設定するか、書き込み時に無効化しましょう。',
        '容量を当て推量で選ぶこと — 実際のリクエストログを再生し、ヒット率を測りましょう。'
      ],
      uses: [
        'Web や API のレスポンスキャッシュ、商品ページやプロフィールページ。',
        'データベースのバッファプールと OS のページキャッシュ。',
        'CPU キャッシュ（ハードウェアで LRU を近似）。',
        'CDN のエッジキャッシュと画像サムネイルのキャッシュ。'
      ],
      interview: [
        { q: 'get と put が O(1) の LRU キャッシュを設計してください。', a: 'キーから双方向連結リストのノードへのハッシュマップを使います。get ではノードを先頭へ移動し、put では先頭に挿入し、容量を超えたら末尾のノードを削除します。' },
        { q: 'LFU が LRU に勝るのはどんなときですか？', a: '長期間にわたって人気があるものの、短い集中的なリクエストはない項目があるときです。LRU は単発のリクエストが集中した後でそれらを追い出してしまいますが、LFU は使用回数を数えて保持します。' }
      ]
    },
    'trie-autocomplete': {
      facts: [
        ['接頭辞を探す', '長さ m の接頭辞で <b>O(m)</b>'],
        ['候補表示', '<b>O(m + 部分木のサイズ)</b>、通常は上位数件に制限'],
        ['単語を挿入', '<b>O(長さ)</b>'],
        ['メモリ', '格納する文字ごとに最大 1 ノード。共通の接頭辞で容量を節約']
      ],
      pitfalls: [
        'ノードごとの <code>HashMap</code> は重いです。小さなアルファベットなら、26 個の子の配列や圧縮（radix）トライ木のほうが軽量です。',
        '1 文字の接頭辞で一致をすべて返すと膨大になることがあります — 結果を制限するか、ノードごとに上位数件を保存しましょう。',
        '大文字小文字とアクセント：挿入と検索の前に名前を正規化しましょう（小文字化、アクセント除去）。'
      ],
      uses: [
        '検索ボックスのオートコンプリートとスペルチェック。',
        'IP ルーティングテーブル（最長一致検索）。',
        'ワードゲームと辞書の検索。',
        '電話の連絡先やコマンドパレットでの接頭辞による高速な絞り込み。'
      ],
      interview: [
        { q: '接頭辞検索にはトライ木と、ソート済み配列 + 二分探索のどちらを使いますか？', a: 'ソート済み配列は、接頭辞以上となる最初の名前を O(log n) で見つけて前へ読み進められ、メモリも小さく済みます。トライ木はキー入力ごとに O(m) で、逐次入力やノードごとのトップ k のキャッシュが容易です。' },
        { q: '候補の順位はどう付けますか？', a: '各単語に人気スコアを持たせ、各ノードに上位数件の単語 id を保存します。そうすればキー入力のたびに、部分木全体をたどらずに順位付きの結果を返せます。' }
      ]
    }
  });
})();
