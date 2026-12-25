/* History of Computing & AI track: Foundations lessons (level 'core'):
 * counting machines and the carry, Babbage's method of differences, Turing's tape machine.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes() below), so translated notes stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items, every value and position is
 * set again), so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css). Example people and companies are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `shown` among `all`, hide the rest */
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  /* draw exactly the wires in `shown` among `all` */
  var wires = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `shown` among `all` */
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. From Counting Boards to Calculating Machines ======================= */
  var cN = notes('counting-machines', [
    ['t', '# 指から機械へ'],
    ['a1', '- 刻み目や計算盤で数を記録した'],
    ['a2', '- そろばん: 玉を使い、1本の桁棒が1桁'],
    ['b0', ''],
    ['h1', '# 難しいのは繰り上がり'],
    ['c1', '- 1本の桁で 9 + 1: その桁を0に戻し、次の桁を1つ進める'],
    ['b1', ''],
    ['h2', '# 機械式計算機'],
    ['m1', '- 1623年 シッカート:「計算時計」(設計、現存せず)'],
    ['m2', '- 1642年 パスカル: パスカリーヌは歯車で足し算をする'],
    ['m3', '- 1670年代 ライプニッツ: 段付き歯車で掛け算'],
    ['m4', '- 1820年 アリスモメーター: 特許。1850年代から量産'],
    ['b2', ''],
    ['h3', '# 掛け算 = 足し算のくり返し'],
    ['x1', '- ハンドルを3回まわす: 478 + 478 + 478'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 計算の歴史は、繰り上がりの自動化から始まった']
  ]);
  /* Pascaline: 478 + 256, one digit at a time, the carry ripples into the next wheel */
  var C_A = [4, 7, 8], C_B = [2, 5, 6], C_PLACE = ['100s', '10s', '1s'];
  var cSt = C_A.slice(), C_STATES = [C_A.slice()], C_LOG = [];
  for (var cp = 2; cp >= 0; cp--) {
    var cBefore = cSt[cp], cSum = cBefore + C_B[cp], cCarry = cSum >= 10;
    cSt[cp] = cSum % 10;
    if (cCarry) cSt[cp - 1] += 1;
    C_LOG.push([cp, cBefore, C_B[cp], cSum, cSt[cp], cCarry]);
    C_STATES.push(cSt.slice());
  }
  var cNum = function (d) { return d.reduce(function (s, v) { return s * 10 + v; }, 0); };
  var C_RES = cNum(cSt);
  var C_MUL = [1, 2, 3].map(function (k) { return k * cNum(C_A); });
  if (C_RES !== 734 || C_RES !== cNum(C_A) + cNum(C_B) || !C_LOG[0][5] || !C_LOG[1][5] || C_LOG[2][5] ||
      cSt.some(function (v) { return v > 9; }) || C_MUL[2] !== 1434) throw new Error('counting-machines: data drifted');

  /* soroban geometry: 4 rods (1000s .. 1s) */
  var SR_X = [56, 120, 184, 248], SR_BW = 50;
  var srHeaven = function (on) { return on ? 82 : 52; };
  var srEarth = function (j, on) { return 114 + j * 22 + (on ? 0 : 34); };
  var SR_BEADS = [];
  SR_X.forEach(function (x, r) { SR_BEADS.push('hcx-a-h' + r); range(4).forEach(function (j) { SR_BEADS.push('hcx-a-e' + r + j); }); });
  var soro = function (a, digits) {
    digits.forEach(function (d, r) {
      var x = SR_X[r] - SR_BW / 2;
      a.move('hcx-a-h' + r, x, srHeaven(d >= 5));
      if (d >= 5) a.add('hcx-a-h' + r, 'hcx-act'); else a.rm('hcx-a-h' + r, 'hcx-act');
      range(4).forEach(function (j) {
        var act = j < d % 5;
        a.move('hcx-a-e' + r + j, x, srEarth(j, act));
        if (act) a.add('hcx-a-e' + r + j, 'hcx-act'); else a.rm('hcx-a-e' + r + j, 'hcx-act');
      });
    });
  };
  var C_W = ids('hcx-a-w', 3), C_WX = [330, 418, 506];
  var wheels = function (a, st) { st.forEach(function (d, k) { a.text('hcx-a-w' + k, String(d)); }); };
  var C_LR = ids('hcx-a-l', 3);
  var C_TL = ids('hcx-a-t', 4);
  var C_TL_Y = [26, 112, 198, 284];
  var C_TLD = [['1623', 'シッカート:「計算時計」(現存せず)', 'gray'], ['1642', 'パスカル: 足して繰り上げる歯車', 'amber'],
    ['1670s', 'ライプニッツ: 段付き歯車で掛け算も', 'blue'], ['1820', 'アリスモメーター: 広く売れた最初の事務用計算機', 'green']];
  var SORO = ['hcx-a-frm', 'hcx-a-beam'].concat(ids('hcx-a-rod', 4), SR_BEADS);
  var C_ALL = SORO.concat(['hcx-a-frm', 'hcx-a-read', 'hcx-a-cy1', 'hcx-a-cy2', 'hcx-a-wh', 'hcx-a-in', 'hcx-a-c0', 'hcx-a-c1', 'hcx-a-log', 'hcx-a-res',
    'hcx-a-mul', 'hcx-a-tla', 'hcx-a-moral']).concat(C_W, C_TL, ids('hcx-a-td', 4), ids('hcx-a-wl', 3));
  var cPaint = function (a, shown, st, logN, sor) {
    paint(a, C_ALL, shown.indexOf('hcx-a-frm') >= 0 ? shown + ' ' + SORO.join(' ') : shown);
    wheels(a, st);
    mark(a, C_LR, C_LR.slice(0, logN).join(' '), 'hcx-new');
    a.css(C_LR.slice(logN), 'display', 'none');
    a.css(C_LR.slice(0, logN), 'display', 'flex');
    soro(a, sor);
  };
  S.push({
    level: 'core', id: 'counting-machines', title: '計算盤から計算機械へ', pillar: '機械式', file: 'counting.md',
    tag: '最初の計算機械は、算数の難しい一歩を自動化しました。<b>繰り上がり</b>です。',
    code: cN.code,
    html:
      I('hcx-a-frm', 20, 40, '', { w: 264, h: 216, cls: 'hcx-frm hidden' }) +
      SR_X.map(function (x, r) {
        return I('hcx-a-rod' + r, x - 2, 46, '', { w: 4, h: 204, cls: 'hcx-rod hidden' }) +
          I('hcx-a-h' + r, x - SR_BW / 2, srHeaven(false), '', { w: SR_BW, cls: 'hcx-bead hidden' }) +
          range(4).map(function (j) { return I('hcx-a-e' + r + j, x - SR_BW / 2, srEarth(j, false), '', { w: SR_BW, cls: 'hcx-bead hidden' }); }).join('');
      }).join('') +
      I('hcx-a-beam', 26, 104, '', { w: 252, cls: 'hcx-beam hidden' }) +
      I('hcx-a-read', 20, 264, '<b>1000 · 100 · 10 · 1</b><small id="hcx-a-rv">478 を表す</small>', { w: 264, cls: 'hcx-box amber hcx-c hidden' }) +
      I('hcx-a-cy1', 150, 6, '繰り上がり → 10の位', { w: 120, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-cy2', 22, 6, '繰り上がり → 100の位', { w: 120, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-wh', 316, 8, 'パスカリーヌ式の歯車', { w: 262, cls: 'hcx-cap hcx-c hidden' }) +
      C_WX.map(function (x, k) {
        return I('hcx-a-w' + k, x, 52, '0', { w: 64, h: 64, cls: 'hcx-cell hcx-wheel amber hidden' }) +
          I('hcx-a-wl' + k, x, 122, C_PLACE[k], { w: 64, cls: 'hcx-lab hidden' });
      }).join('') +
      I('hcx-a-c0', 466, 24, '← +1', { w: 56, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-c1', 378, 24, '← +1', { w: 56, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-in', 316, 146, '入力: + 256', { w: 262, cls: 'hcx-tag blue hidden' }) +
      I('hcx-a-log', 316, 186, '<div class="hd">1桁ずつ</div>' + C_LOG.map(function (l, k) {
        return '<div class="hcx-row" id="hcx-a-l' + k + '"><span>' + C_PLACE[l[0]] + '</span><b>' +
          (l[5] ? f('{0} + {1} = {2} → {3}、1繰り上げ', l[1], l[2], l[3], l[4]) : f('{0} + {1} = {2}', l[1], l[2], l[3])) + '</b></div>';
      }).join(''), { w: 262, cls: 'hcx-box amber hidden' }) +
      I('hcx-a-res', 316, 330, f('478 + 256 = <b>{0}</b>', C_RES), { w: 262, cls: 'hcx-tag green hidden' }) +
      I('hcx-a-mul', 20, 40, '<div class="hd">ハンドルの回転 = 足し算のくり返し</div>' + C_MUL.map(function (v, k) {
        return '<div class="hcx-row"><span>' + f('{0} 回目', k + 1) + '</span><b>' + v + '</b></div>';
      }).join('') + '<small>' + f('478 × 3 = {0}、足し算だけで', C_MUL[2]) + '</small>', { w: 264, cls: 'hcx-box blue hidden' }) +
      I('hcx-a-tla', 610, 20, '', { w: 3, h: 350, cls: 'hcx-axis hidden' }) +
      C_TLD.map(function (e, k) {
        return I('hcx-a-td' + k, 604, C_TL_Y[k] + 4, '', { cls: 'hcx-dot ' + e[2] + ' hidden' }) +
          I('hcx-a-t' + k, 628, C_TL_Y[k], '<b>' + e[0] + '</b>' + e[1], { w: 166, cls: 'hcx-ev ' + e[2] + ' hidden' });
      }).join('') +
      moral('hcx-a-moral', '計算の歴史は、繰り上がりの自動化から始まった'),
    steps: [
      { line: cN.at('t', 'a1', 'a2'), say: '機械の前、人は<b>計算盤</b>やそろばんで数を扱いました。日本のそろばんでは1本の桁棒が1桁で、上の玉が5、下の玉が1つ1です。これは <b>478</b> を表しています。', run: function (a) {
        cPaint(a, 'hcx-a-frm hcx-a-read', C_STATES[0], 0, [0, 4, 7, 8]);
        a.text('hcx-a-rv', '478 を表す');
      }, wait: 4200 },
      { line: cN.at('h1', 'c1'), say: '手で 256 を足します。1の位で 8 + 6 は9を超えるので、その桁を戻して次の桁の玉を1つ上げます。この動きが<b>繰り上がり</b>で、人が間違えやすい所です。', run: function (a) {
        cPaint(a, 'hcx-a-frm hcx-a-read hcx-a-cy1 hcx-a-cy2', C_STATES[0], 0, [0, 7, 3, 4]);
        a.text('hcx-a-rv', '2回の繰り上がりで 734');
        a.flash('hcx-a-cy1 hcx-a-cy2');
      }, wait: 4200 },
      { line: cN.at('h2', 'm2'), say: '<b>1642年</b>、ブレーズ・パスカルは1桁に1つの歯車を並べた箱を作りました。数を回して入れると歯車が回ります。同じ 478 を3つの歯車で表します。', run: function (a) {
        cPaint(a, 'hcx-a-frm hcx-a-read hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in', C_STATES[0], 0, [0, 4, 7, 8]);
        a.text('hcx-a-rv', '478 を表す');
      }, wait: 3800 },
      { line: cN.at('m2', 'c1'), say: '1の位の歯車に 6 を入れます。9を過ぎて <b>4</b> に戻り、小さなレバーが10の位の歯車を1つ進めます。機械が自分で繰り上げるのです。', run: function (a) {
        cPaint(a, 'hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in hcx-a-c0 hcx-a-log', C_STATES[1], 1, [0, 4, 7, 8]);
        a.add('hcx-a-w2', 'hcx-on'); a.rm('hcx-a-w0 hcx-a-w1', 'hcx-on');
        a.flash('hcx-a-c0');
      }, wait: 4000 },
      { line: cN.at('m2', 'c1'), say: '10の位の歯車に 5 を入れます: 8 + 5 = 13 なので <b>3</b> を表示し、100の位へ繰り上げます。', run: function (a) {
        cPaint(a, 'hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in hcx-a-c1 hcx-a-log', C_STATES[2], 2, [0, 4, 7, 8]);
        a.add('hcx-a-w1', 'hcx-on'); a.rm('hcx-a-w0 hcx-a-w2', 'hcx-on');
        a.flash('hcx-a-c1');
      }, wait: 3800 },
      { line: cN.at('m2'), say: f('100の位に 2 を入れます。今回は繰り上がりなし。歯車は <b>{0}</b> を表しています。繰り上がりを人が覚えておく必要は一度もありませんでした。', C_RES), run: function (a) {
        cPaint(a, 'hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in hcx-a-log hcx-a-res', C_STATES[3], 3, [0, 4, 7, 8]);
        a.add('hcx-a-w0', 'hcx-on'); a.rm('hcx-a-w1 hcx-a-w2', 'hcx-on');
        a.flash('hcx-a-res');
      }, wait: 3800 },
      { line: cN.at('m3', 'h3', 'x1'), say: f('掛け算は足し算のくり返しです。ライプニッツの<b>段付き歯車</b>なら、ハンドル1回転で数をまるごと1回足せます。3回転で 478 × 3 = <b>{0}</b>。', C_MUL[2]), run: function (a) {
        cPaint(a, 'hcx-a-mul hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-log hcx-a-res', C_STATES[3], 3, [0, 4, 7, 8]);
        a.rm(C_W, 'hcx-on');
        a.flash('hcx-a-mul');
      }, wait: 4200 },
      { line: cN.at('m1', 'm2', 'm3', 'm4'), say: '200年にわたる機械: シッカートの設計、パスカルの歯車、ライプニッツの段付き歯車、そして1850年代から事務所が次々に買った<b>アリスモメーター</b>です。', run: function (a) {
        cPaint(a, 'hcx-a-mul hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-log hcx-a-res hcx-a-tla ' +
          C_TL.join(' ') + ' ' + ids('hcx-a-td', 4).join(' '), C_STATES[3], 3, [0, 4, 7, 8]);
        a.rm(C_W, 'hcx-on');
      }, wait: 4200 },
      { line: cN.at('h4', 'k1'), say: 'どれも同じことをしました。間違えやすい<b>繰り上がり</b>を人の手から取り上げたのです。今のコンピュータも繰り上がりをしています。1秒に何十億回も。', run: function (a) {
        cPaint(a, 'hcx-a-mul hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-log hcx-a-res hcx-a-tla ' +
          C_TL.join(' ') + ' ' + ids('hcx-a-td', 4).join(' ') + ' hcx-a-moral', C_STATES[3], 3, [0, 4, 7, 8]);
        a.rm(C_W, 'hcx-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Babbage, Lovelace and the Engine Idea ======================= */
  var dN = notes('difference-engine', [
    ['t', '# バベッジが機関を求めた理由'],
    ['a1', '- 印刷された数表は人のミスだらけだった'],
    ['a2', '- 1822年: 数表を計算して印刷する階差機関'],
    ['b0', ''],
    ['h1', '# 階差法'],
    ['d1', '- f(n) = n² + n + 41 : 値は 41, 43, 47, 53 …'],
    ['d2', '- 1階の差は 2, 4, 6 …、2階の差はいつも 2'],
    ['d3', '- だから新しい値は足し算2回で求まる'],
    ['b1', ''],
    ['h2', '# 解析機関 (1834年〜)'],
    ['e1', '- ストア (記憶) + ミル (演算) + パンチカード'],
    ['e2', '- カードはジャカード織機から借りた'],
    ['b2', ''],
    ['h3', '# エイダ・ラブレス (1843年)'],
    ['l1', '- 注釈にベルヌーイ数を計算する手順を書いた'],
    ['l2', '- 数だけでなく記号も扱えると見抜いた'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 難しい計算を、くり返せる単純な手順に分ける']
  ]);
  var dF = function (n) { return n * n + n + 41; };
  /* the engine: three columns; each crank turn adds D2 into D1 and D1 into V */
  var D_START = 2;                                     /* engine set up after f(0..2) are known */
  var dCols = [dF(D_START), dF(D_START + 1) - dF(D_START), 2];
  var D_TURNS = [dCols.slice()];
  for (var dt = 0; dt < 3; dt++) {
    dCols = [dCols[0] + dCols[1], dCols[1] + dCols[2], dCols[2]];
    D_TURNS.push(dCols.slice());
  }
  var D_TABLE = range(7).map(dF);
  D_TURNS.forEach(function (c, k) { if (c[0] !== dF(D_START + k)) throw new Error('difference-engine: engine and formula disagree'); });
  if (D_TABLE.join(',') !== '41,43,47,53,61,71,83' || D_TURNS[3][0] !== 71 || D_TURNS[3][1] !== 12) throw new Error('difference-engine: data drifted');
  var D_COL = ids('hcx-b-c', 3), D_TR = ids('hcx-b-r', 7);
  var D_ALL = ['hcx-b-bad', 'hcx-b-f', 'hcx-b-df', 'hcx-b-crank', 'hcx-b-tab', 'hcx-b-ae', 'hcx-b-st', 'hcx-b-mi', 'hcx-b-cd', 'hcx-b-pr',
    'hcx-b-ada', 'hcx-b-sym', 'hcx-b-moral'].concat(D_COL, ids('hcx-b-cl', 3));
  var D_W = ['hcx-b-w0', 'hcx-b-w1', 'hcx-b-w2', 'hcx-b-w3'];
  var dPaint = function (a, shown, turn, rows, w) {
    paint(a, D_ALL, shown);
    wires(a, D_W, w || '');
    var c = D_TURNS[turn];
    c.forEach(function (v, k) { a.text('hcx-b-c' + k, String(v)); });
    D_TR.forEach(function (r, k) { a.css(r, 'display', k < rows ? 'flex' : 'none'); });
    mark(a, D_TR, rows > 3 ? D_TR[rows - 1] : '', 'hcx-new');
  };
  var D_CX = [40, 150, 260];
  S.push({
    level: 'core', id: 'difference-engine', title: 'バベッジ、ラブレス、そして機関の構想', pillar: '機関', file: 'engines.md',
    tag: 'バベッジは難しい計算を、機械にできる<b>足し算のくり返し</b>に変えました。ラブレスは、それがもっと多くのことをできると見抜きました。',
    code: dN.code,
    html:
      svg(wire('hcx-b-w0', 'M 186 300 L 236 300', {}) + wire('hcx-b-w1', 'M 346 300 L 396 300', {}) +
        wire('hcx-b-w2', 'M 458 268 L 458 248 L 291 248 L 291 266', {}) + wire('hcx-b-w3', 'M 458 324 L 458 348', {})) +
      I('hcx-b-bad', 20, 20, '<div class="hd">手作りの数表、1810年代</div><div class="hcx-row"><span>n = 3</span><b>53</b></div>' +
        '<div class="hcx-row hcx-bad"><span>n = 4</span><b>16 ✗ (正しくは 61)</b></div><small>書き写しと組版のミス</small>', { w: 250, cls: 'hcx-box red hidden' }) +
      I('hcx-b-f', 290, 20, '<div class="hd">f(n) = n² + n + 41</div><small>手計算では1つの値に掛け算1回と足し算2回</small>', { w: 250, cls: 'hcx-box blue hidden' }) +
      I('hcx-b-df', 290, 96, '<div class="hcx-row"><span>値</span><b>41 · 43 · 47 · 53</b></div>' +
        '<div class="hcx-row"><span>1階の差</span><b>2 · 4 · 6</b></div><div class="hcx-row"><span>2階の差</span><b>2 · 2</b></div>', { w: 250, cls: 'hcx-box blue hidden' }) +
      D_CX.map(function (x, k) {
        return I('hcx-b-c' + k, x, 210, '0', { w: 90, h: 60, cls: 'hcx-cell ' + ['green', 'blue', 'purple'][k] + ' hidden' }) +
          I('hcx-b-cl' + k, x - 10, 274, ['値', '1階の差', '2階の差'][k], { w: 110, cls: 'hcx-lab hidden' });
      }).join('') +
      I('hcx-b-crank', 20, 304, '1回転ごと: 値 + 1階の差 → 値、1階の差 + 2階の差 → 1階の差', { w: 330, cls: 'hcx-tag amber hidden' }) +
      I('hcx-b-tab', 580, 20, '<div class="hd">印刷される数表</div>' + D_TABLE.map(function (v, k) {
        return '<div class="hcx-row" id="hcx-b-r' + k + '"><span>' + f('n = {0}', k) + '</span><b>' + v + '</b></div>';
      }).join(''), { w: 190, cls: 'hcx-box green hidden' }) +
      I('hcx-b-ae', 20, 172, '解析機関の設計', { w: 500, cls: 'hcx-cap hcx-c hidden' }) +
      I('hcx-b-cd', 40, 270, '<b>パンチカード</b><small>プログラム</small>', { w: 146, cls: 'hcx-box amber hcx-c hidden' }) +
      I('hcx-b-mi', 236, 270, '<b>ミル</b><small>計算をする</small>', { w: 110, cls: 'hcx-box red hcx-c hidden' }) +
      I('hcx-b-st', 396, 270, '<b>ストア</b><small>1,000個の数を予定</small>', { w: 124, cls: 'hcx-box blue hcx-c hidden' }) +
      I('hcx-b-pr', 396, 352, '<b>印刷機</b>', { w: 124, cls: 'hcx-box gray hcx-c hidden' }) +
      I('hcx-b-ada', 20, 20, '<div class="hd">エイダ・ラブレス、注釈G (1843年)</div><small>機関でベルヌーイ数を計算する手順書。最初に公表されたプログラムとよく呼ばれる</small>', { w: 250, cls: 'hcx-box purple hidden' }) +
      I('hcx-b-sym', 290, 20, '<div class="hd">彼女のより大きな考え</div><small>音符のような記号もルールに従うなら、機関はそれも扱える</small>', { w: 250, cls: 'hcx-box purple hidden' }) +
      moral('hcx-b-moral', '難しい計算を、くり返せる単純な手順に分ける'),
    steps: [
      { line: dN.at('t', 'a1'), say: '船、銀行、技術者は印刷された数の<b>表</b>に頼っていました。人が手で計算して組版したので、ミスはあちこちにありました。', run: function (a) {
        dPaint(a, 'hcx-b-bad', 0, 0);
        a.flash('hcx-b-bad');
      }, wait: 3600 },
      { line: dN.at('h1', 'd1'), say: '1つの表を例にします: <b>f(n) = n² + n + 41</b>。手計算では値ごとに掛け算が必要で、遅く、間違えやすいのです。', run: function (a) {
        dPaint(a, 'hcx-b-bad hcx-b-f', 0, 0);
      }, wait: 3600 },
      { line: dN.at('d1', 'd2'), say: '各値を次の値から引くと、差は 2, 4, 6。もう一度引くと、いつも <b>2</b>。どんな多項式でも、ある段の差は一定になります。', run: function (a) {
        dPaint(a, 'hcx-b-bad hcx-b-f hcx-b-df', 0, 0);
        a.flash('hcx-b-df');
      }, wait: 4000 },
      { line: dN.at('a2', 'd3'), say: f('バベッジの<b>階差機関</b> (1822年) は段ごとに1つの列を持ちます。最初の値から設定します: 値 {0}、1階の差 {1}、2階の差 {2}。', D_TURNS[0][0], D_TURNS[0][1], D_TURNS[0][2]), run: function (a) {
        dPaint(a, 'hcx-b-f hcx-b-df hcx-b-c0 hcx-b-c1 hcx-b-c2 hcx-b-cl0 hcx-b-cl1 hcx-b-cl2 hcx-b-crank hcx-b-tab', 0, 3);
      }, wait: 4000 },
      { line: dN.at('d3'), say: f('ハンドルを1回まわすと、値は {0} + {1} = <b>{2}</b>、1階の差は {3} になります。足し算2回、掛け算なし。値はそのまま印刷機へ。', D_TURNS[0][0], D_TURNS[0][1], D_TURNS[1][0], D_TURNS[1][1]), run: function (a) {
        dPaint(a, 'hcx-b-f hcx-b-df hcx-b-c0 hcx-b-c1 hcx-b-c2 hcx-b-cl0 hcx-b-cl1 hcx-b-cl2 hcx-b-crank hcx-b-tab', 1, 4);
        a.flash('hcx-b-c0 hcx-b-c1');
      }, wait: 4200 },
      { line: dN.at('d3'), say: f('もう一度: <b>{0}</b>、さらに <b>{1}</b>。どれも式と一致し、機械は数字を書き間違えません。', D_TURNS[2][0], D_TURNS[3][0]), run: function (a) {
        dPaint(a, 'hcx-b-f hcx-b-df hcx-b-c0 hcx-b-c1 hcx-b-c2 hcx-b-cl0 hcx-b-cl1 hcx-b-cl2 hcx-b-crank hcx-b-tab', 3, 6);
        a.flash('hcx-b-c0');
      }, wait: 4000 },
      { line: dN.at('h2', 'e1', 'e2'), say: '次にバベッジは汎用の機械を考えました。<b>解析機関</b>です。ジャカード織機から借りたパンチカードがプログラムを与え、<b>ミル</b>が計算し、<b>ストア</b>が数を保ちます。', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-tab', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w3');
      }, wait: 4400 },
      { line: dN.at('e1'), say: 'ミルはストアから結果を読み戻し、それによって次のカードを選べます。プログラム、処理装置、記憶、出力: 1世紀早い現代のコンピュータの設計図です。完成はしませんでした。', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-tab', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w2 hcx-b-w3');
        a.flash('hcx-b-mi hcx-b-st');
      }, wait: 4400 },
      { line: dN.at('h3', 'l1', 'l2'), say: '<b>1843年</b>、エイダ・ラブレスは機関についての注釈を発表し、ベルヌーイ数の完全な手順を示しました。ルールに従う記号なら何でも扱えることも見抜きました。', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-ada hcx-b-sym', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w2 hcx-b-w3');
      }, wait: 4400 },
      { line: dN.at('h4', 'k1'), say: '残った考え: 難しい問題を、機械が間違えずにくり返せる多くの<b>単純な手順</b>に分けること。今もそれがプログラミングです。', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-ada hcx-b-sym hcx-b-moral', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w2 hcx-b-w3');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Turing's Machine on a Tape ======================= */
  var tN = notes('turing-machine', [
    ['t', '# 1936年: そもそも何が計算できるのか?'],
    ['a1', '- アラン・チューリングはテープとヘッドを持つ機械を考えた'],
    ['a2', '- 各マスに記号が1つ。ヘッドが1マスを読み書きする'],
    ['b0', ''],
    ['h1', '# ルール表が動かす'],
    ['r1', '- (状態, 読んだ記号) → 書く, 動く, 次の状態'],
    ['b1', ''],
    ['h2', '# 例: 2進数に1を足す'],
    ['e1', '- 右端まで進み、左へ繰り上がりを戻す'],
    ['e2', '- 1 を読む: 0 を書いて繰り上げ続ける。0 か空白: 1 を書いて停止'],
    ['b2', ''],
    ['h3', '# なぜ大事か'],
    ['w1', '- 万能機械: 1台でどんなルール表も実行できる'],
    ['w2', '- どの機械にも答えられない問いがある (停止問題)'],
    ['w3', '- アロンゾ・チャーチも同じ年に同じ限界に達した'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- コンピュータはルールに従う。ソフトウェアがそのルール']
  ]);
  /* rule table: [state, read, write, move, next] ; '_' = blank */
  var T_RULES = [
    ['right', '0', '0', 'R', 'right'], ['right', '1', '1', 'R', 'right'], ['right', '_', '_', 'L', 'carry'],
    ['carry', '1', '0', 'L', 'carry'], ['carry', '0', '1', '-', 'halt'], ['carry', '_', '1', '-', 'halt']
  ];
  var T_LEN = 8, T_OFF = 2, T_IN = '1011';
  var tTape = range(T_LEN).map(function (k) { return k >= T_OFF && k < T_OFF + T_IN.length ? T_IN[k - T_OFF] : '_'; });
  var tHead = T_OFF, tState = 'right', T_SNAP = [{ tape: tTape.slice(), head: tHead, state: tState, rule: -1 }];
  for (var tg = 0; tg < 50 && tState !== 'halt'; tg++) {
    var tR = -1;
    for (var tj = 0; tj < T_RULES.length; tj++) if (T_RULES[tj][0] === tState && T_RULES[tj][1] === tTape[tHead]) tR = tj;
    if (tR < 0) throw new Error('turing-machine: no rule');
    tTape[tHead] = T_RULES[tR][2];
    tHead += T_RULES[tR][3] === 'R' ? 1 : T_RULES[tR][3] === 'L' ? -1 : 0;
    tState = T_RULES[tR][4];
    T_SNAP.push({ tape: tTape.slice(), head: tHead, state: tState, rule: tR });
  }
  var T_OUT = tTape.join('').replace(/_/g, '');
  /* snapshots: 0 start, 4 at the blank, 5 turned left, 6 and 7 carrying, 8 halted */
  var T_MOVES = T_SNAP.length - 1;
  if (T_OUT !== '1100' || T_SNAP.length !== 9 || parseInt(T_OUT, 2) !== parseInt(T_IN, 2) + 1 || T_SNAP[4].state !== 'right' || T_SNAP[5].state !== 'carry') throw new Error('turing-machine: data drifted');
  var T_CX = function (k) { return 40 + k * 62; };
  var T_CELL = ids('hcx-c-t', T_LEN), T_RR = ids('hcx-c-r', T_RULES.length);
  var T_ALL = ['hcx-c-head', 'hcx-c-st', 'hcx-c-rules', 'hcx-c-cnt', 'hcx-c-res', 'hcx-c-uni', 'hcx-c-ut', 'hcx-c-halt', 'hcx-c-ch', 'hcx-c-moral'].concat(T_CELL);
  var T_ST_LABEL = { right: '状態: right', carry: '状態: carry', halt: '状態: halt' };
  var tPaint = function (a, shown, snap, note) {
    paint(a, T_ALL, shown);
    var s = T_SNAP[snap];
    s.tape.forEach(function (v, k) { a.text('hcx-c-t' + k, v === '_' ? '' : v); });
    mark(a, T_CELL, 'hcx-c-t' + s.head, 'hcx-on');
    a.move('hcx-c-head', T_CX(s.head) - 16, 128);
    a.text('hcx-c-st', T_ST_LABEL[s.state]);
    tone(a, 'hcx-c-st', s.state === 'halt' ? 'green' : s.state === 'carry' ? 'red' : 'blue');
    mark(a, T_RR, s.rule >= 0 ? 'hcx-c-r' + s.rule : '', 'hcx-on');
    a.text('hcx-c-cnt', note || '');
  };
  S.push({
    level: 'core', id: 'turing-machine', title: 'チューリングのテープ機械', pillar: '理論', file: 'turing.md',
    tag: 'テープ、ヘッド、小さな<b>ルール表</b>があれば、コンピュータにできる計算はすべてできます。',
    code: tN.code,
    html:
      I('hcx-c-st', 40, 16, '状態: right', { w: 150, cls: 'hcx-tag blue hidden' }) +
      I('hcx-c-cnt', 210, 16, '', { w: 340, cls: 'hcx-cap hidden' }) +
      range(T_LEN).map(function (k) { return I('hcx-c-t' + k, T_CX(k), 64, '', { w: 54, h: 54, cls: 'hcx-cell blue hidden' }); }).join('') +
      I('hcx-c-head', T_CX(T_OFF) - 16, 128, '▲ ヘッド', { w: 86, cls: 'hcx-tag amber hidden' }) +
      I('hcx-c-rules', 40, 160, '<div class="hd">ルール表</div>' +
        '<div class="hcx-row"><span>状態 · 読む</span><b>書く · 動く · 次</b></div>' + T_RULES.map(function (r, k) {
          return '<div class="hcx-row" id="hcx-c-r' + k + '"><span>' + r[0] + ' · ' + r[1] + '</span><b>' + r[2] + ' · ' + r[3] + ' · ' + r[4] + '</b></div>';
        }).join(''), { w: 300, cls: 'hcx-box gray hidden' }) +
      I('hcx-c-res', 380, 160, f('1011 (11) + 1 = <b>{0}</b> ({1})', T_OUT, parseInt(T_OUT, 2)), { w: 260, cls: 'hcx-tag green hidden' }) +
      I('hcx-c-uni', 380, 210, '<div class="hd">万能機械</div><small>テープに別の機械のルール表とデータを持ち、その機械を1ステップずつ再現する</small>', { w: 260, cls: 'hcx-box purple hidden' }) +
      I('hcx-c-ut', 380, 330, 'ルール + データを1本のテープに = プログラム内蔵', { w: 260, cls: 'hcx-tag purple hidden' }) +
      I('hcx-c-halt', 652, 160, '<div class="hd">停止問題</div><small>どんなプログラムと入力についても止まるかどうかを判定できるルール表はない</small>', { w: 140, cls: 'hcx-box red hidden' }) +
      I('hcx-c-ch', 652, 344, 'チャーチ、1936年: 同じ限界', { w: 140, cls: 'hcx-tag gray hidden' }) +
      moral('hcx-c-moral', 'コンピュータはルールに従う。ソフトウェアがそのルール'),
    steps: [
      { line: tN.at('t', 'a1', 'a2'), say: '<b>1936年</b>、アラン・チューリングは「そもそも何が計算できるのか」を問いました。答えは想像上の機械です。マスが並んだテープと、1マスずつ読み書きするヘッドです。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head ' + T_CELL.join(' '), 0, 'テープには 1011 (2進数で11)');
      }, wait: 4200 },
      { line: tN.at('h1', 'r1'), say: '短い<b>ルール表</b>が機械を動かします。各行は「この状態でこの記号を読んだら、何かを書き、動き、状態を変える」と言うだけです。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 0, 'テープには 1011 (2進数で11)');
      }, wait: 4000 },
      { line: tN.at('h2', 'e1'), say: '課題: 1 を足す。状態 <b>right</b> では、ヘッドは 0 と 1 を変えずに右へ進み、空白を読むまで続けます。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 4, '右へ4回移動');
      }, wait: 3800 },
      { line: tN.at('e1', 'r1'), say: '空白で、ルールは「1つ左へ戻り、状態 <b>carry</b> に変える」と言います。ヘッドは最後の桁の上にいます。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 5, '空白を発見: 引き返す');
      }, wait: 3600 },
      { line: tN.at('e2'), say: 'carry で 1 を読んだら、<b>0</b> を書いて左へ繰り上げを続けます。そろばんの 9 + 1 とまったく同じです。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 6, '1 → 0、繰り上げ続行');
      }, wait: 3600 },
      { line: tN.at('e2'), say: 'また 1: 0 を書いて、もう一度左へ。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 7, '1 → 0、繰り上げ続行');
      }, wait: 3200 },
      { line: tN.at('e2'), say: f('carry で 0 を読んだら、<b>1</b> を書いて停止。テープは {0}、つまり 11 + 1 = 12 です。6行の表で {1} ステップ。理解はまったく必要ありません。', T_OUT, T_MOVES), run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res ' + T_CELL.join(' '), 8, '停止');
        a.flash('hcx-c-res');
      }, wait: 4200 },
      { line: tN.at('h3', 'w1'), say: 'チューリングの大きな一歩: <b>万能機械</b>は、別の機械のルールを自分のテープから読み、それを実行します。1台の機械でどんなプログラムも。すべての汎用コンピュータの土台となる考えです。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res hcx-c-uni hcx-c-ut ' + T_CELL.join(' '), 8, '停止');
      }, wait: 4400 },
      { line: tN.at('w2', 'w3'), say: '彼は限界も証明しました。すべてのプログラムについて止まるかどうかを判定できるプログラムはありません。アロンゾ・チャーチも同じ年に別の方法で同じ結論に達しました。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res hcx-c-uni hcx-c-ut hcx-c-halt hcx-c-ch ' + T_CELL.join(' '), 8, '停止');
      }, wait: 4400 },
      { line: tN.at('h4', 'k1'), say: 'つまりコンピュータは、速くて忠実な<b>ルールの実行者</b>です。何ができるかは、与えるルール、つまりソフトウェアで決まります。', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res hcx-c-uni hcx-c-ut hcx-c-halt hcx-c-ch hcx-c-moral ' + T_CELL.join(' '), 8, '停止');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'counting-machines': {
      facts: [['そろばん', '日本の計算具。各桁棒に、はりの上に5の玉が1つ、下に1の玉が4つ'],
        ['パスカリーヌ (1642年)', 'ブレーズ・パスカルの加算機。各歯車が次の歯車へ繰り上がりを渡す'],
        ['段付き歯車', '長さの違う歯を持つライプニッツの円筒。1回転で選んだ数字を足せる。200年間計算機に使われた'],
        ['アリスモメーター', 'トマ・ド・コルマーの計算機。1820年に特許。初めて大量に作られ売られた']],
      pitfalls: ['計算機は電子式から始まったと考えること: 機械式は約1世紀前から事務所で使われていた。',
        'そろばんを過去の道具とみなすこと: 日本では今も教えられ、上達した人は玉を思い浮かべて暗算する。'],
      uses: ['2進数の加算器を説明するとき: 繰り上がりの問題は同じで、記号が10ではなく2つなだけです。',
        '走行距離計や古いメーターを読むとき: これも繰り上がりの歯車です。'],
      interview: [{ q: '機械式の足し算で、繰り上がりが難しいのはなぜですか?', a: '1桁ずつは簡単ですが、繰り上がりは多くの桁に連鎖します (999 + 1)。機械は歯車から歯車へ確実に渡す必要があり、パスカルはおもり付きのレバーで解決しました。' }]
    },
    'difference-engine': {
      facts: [['階差法', 'd次の多項式では d階の差が一定なので、足し算だけで表を作れる'],
        ['階差機関 第2号', 'バベッジの後期の設計。ロンドンの科学博物館が設計図どおりに作り、計算部は1991年に動いた'],
        ['解析機関', 'ストア、ミル、パンチカードのプログラム、条件分岐を持つ汎用の設計。完成せず'],
        ['注釈G', 'ベルヌーイ数の手順を書いたエイダ・ラブレスの1843年の注釈']],
      pitfalls: ['バベッジが動くコンピュータを作ったと言うこと: 解析機関は彼の生涯で完成しなかった。',
        'ラブレスを「最初のプログラマー」だけで語ること: より独創的なのは、機械が数だけでなくどんな記号も扱えると考えた点。'],
      uses: ['差分は今も数値計算や数列の簡単なチェックの土台です。',
        'コンピュータの構造を説明するとき、ストアとミルはそのまま記憶装置と処理装置に対応します。'],
      interview: [{ q: '階差機関はどうやって掛け算を避けるのですか?', a: '値とその差を列に持ち、1回転ごとに各差を上の列に足します。そのため多項式の新しい値は足し算だけで求まります。' }]
    },
    'turing-machine': {
      facts: [['チューリングマシン', 'テープ + ヘッド + 状態 + ルール表。あらゆるアルゴリズムにできることのモデル'],
        ['万能チューリングマシン', 'テープに書かれた他のどんな機械も実行できる機械'],
        ['停止問題', 'すべてのプログラムと入力について、止まるかどうかを判定できるアルゴリズムはない'],
        ['チャーチ=チューリングのテーゼ', '実際に計算できるものはすべてチューリングマシンで計算できる (定理ではなくテーゼ)']],
      pitfalls: ['チューリングマシンがハードウェアとして作られたと考えること: 数学的なモデルです。',
        '停止問題を「コードが止まるかは絶対に分からない」と読むこと: 1つのプログラムなら分かることも多い。1つの方法ですべてのプログラムについては分からない。'],
      uses: ['「チューリング完全」は、計算できるものは何でも計算できる言語やシステムを指します (表計算ソフトや一部のゲームも)。',
        '決定不能性は、完全な静的解析やウイルス検出が存在しえない理由です。ツールは近似するしかありません。'],
      interview: [{ q: 'チューリング完全とはどういう意味ですか?', a: '十分な記憶と時間があれば、どんなチューリングマシンも再現できるシステムです。ほとんどのプログラミング言語はそうですが、ふつうの正規表現は違います。' }]
    }
  });
})();
