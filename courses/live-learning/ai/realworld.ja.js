/* AI & Machine Learning track — REAL-WORLD lessons (level 'pro'): a churn threshold decision,
 * a bookshop recommender, debugging a leaky model, and choosing a model to ship.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python
 * would print), with a check that throws if they drift. Every step sets its end state, so a
 * fast-forward (a.instant) lands on the same picture as playback.
 * CSS lives in realworld.css; every class and id is prefixed `dai-p-`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var f2 = function (v) { return v.toFixed(2); };
  var f3 = function (v) { return v.toFixed(3); };
  var usd = function (v) { return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US'); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var td = function (id, w, html, cls) {
    return '<span class="dai-p-td' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  /* a horizontal bar row: label | track | value; the fill width is set with a.css */
  var barRow = function (id, x, y, w, label, tn) {
    return I(id, x, y, '<span class="dai-p-bl">' + label + '</span><span class="dai-p-track"><i id="' + id + 'f"></i></span>' +
      '<b class="dai-p-bv" id="' + id + 'v">–</b>', { w: w, h: 22, cls: 'dai-p-brow ' + tn + ' hidden' });
  };
  var setBar = function (a, id, frac, val) {
    a.show(id);
    a.css(id + 'f', 'width', (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + '%');
    a.set(id + 'v', val);
  };

  var S = [];

  /* ======================= 1. Churn model: choosing the threshold ======================= */
  var CH_P = [0.92, 0.85, 0.78, 0.71, 0.64, 0.55, 0.48, 0.41, 0.33, 0.26, 0.18, 0.09];
  var CH_Y = [1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0];
  var CH_OFFER = 10, CH_SAVED = 120, CH_WORKS = 0.5, CH_GAIN = CH_SAVED * CH_WORKS;
  var CH_T = [0.7, 0.5, 0.3, 0];          /* bar order on stage (high to low) */
  var CH_VISIT = [1, 0, 2, 3];            /* the order the lesson tries them in: 0.5, 0.7, 0.3, all */
  var chEval = function (t) {
    var call = CH_P.map(function (p) { return p >= t; });
    var n = call.filter(Boolean).length, tp = 0, tn = 0;
    call.forEach(function (c, i) { if (c && CH_Y[i]) tp++; if (!c && !CH_Y[i]) tn++; });
    return { t: t, call: call, n: n, tp: tp, prec: tp / n, rec: tp / 5, acc: (tp + tn) / CH_P.length, profit: CH_GAIN * tp - CH_OFFER * n };
  };
  var CH_M = CH_T.map(chEval);
  var CH_LEFT = CH_Y.filter(Boolean).length;
  var CH_BASE = (CH_P.length - CH_LEFT) / CH_P.length;
  var CH_BEST = CH_M.reduce(function (b, m, k) { return m.profit > CH_M[b].profit ? k : b; }, 0);
  var CH_MAXP = Math.max.apply(null, CH_M.map(function (m) { return m.profit; }));
  if (CH_LEFT !== 5 || CH_GAIN !== 60 || pct(CH_BASE) !== '58%' ||
      CH_M.map(function (m) { return m.profit; }).join() !== '140,180,210,180' ||
      CH_M.map(function (m) { return m.n + '/' + m.tp; }).join() !== '4/3,6/4,9/5,12/5' ||
      CH_M.map(function (m) { return pct(m.acc); }).join() !== '75%,75%,67%,42%' || CH_BEST !== 2) throw new Error('ai-churn-case: data');

  var CH_ROW0 = 46, CH_PITCH = 27;
  var chLineY = function (m) { return CH_ROW0 + m.n * CH_PITCH - 3; };
  var chTLabel = function (t) { return t ? 'p ≥ ' + t : 'すべて'; };
  var chRow = function (p, i) {
    return I('dai-p-ch-r' + i, 16, CH_ROW0 + i * CH_PITCH,
      td(null, 40, 'M' + String(i + 1).padStart(2, '0'), 'dai-p-id') +
      '<span class="dai-p-sbar"><i style="width:' + Math.round(p * 100) + '%"></i></span>' +
      td(null, 36, f2(p), 'dai-p-num') +
      td('dai-p-ch-y' + i, 62, CH_Y[i] ? '離脱' : '継続', 'dai-p-out hidden') +
      td('dai-p-ch-o' + i, 96, '–', 'dai-p-tag hidden'),
      { w: 384, h: 23, cls: 'dai-p-tr gray hidden' });
  };
  var CH_ROWS = range(CH_P.length).map(function (i) { return 'dai-p-ch-r' + i; });
  var CH_TAG = [['', null], ['解約者を捕捉', 'green'], ['無駄なオファー', 'amber'], ['解約者を見逃し', 'red']];
  var chSet = function (a, k) {
    var m = CH_M[k];
    a.show('dai-p-ch-thr dai-p-ch-met');
    a.move('dai-p-ch-thr', 10, chLineY(m));
    a.set('dai-p-ch-tl', chTLabel(m.t));
    CH_P.forEach(function (p, i) {
      var c = m.call[i], y = CH_Y[i];
      var tg = c && y ? 1 : c ? 2 : y ? 3 : 0;
      var id = 'dai-p-ch-o' + i;
      if (tg) { a.show(id); a.text(id, CH_TAG[tg][0]); tone(a, id, CH_TAG[tg][1]); } else a.hide(id);
      if (c) a.add('dai-p-ch-r' + i, 'dai-p-on'); else a.rm('dai-p-ch-r' + i, 'dai-p-on');
    });
    a.set('dai-p-ch-mt', chTLabel(m.t));
    a.set('dai-p-ch-mn', String(m.n));
    a.set('dai-p-ch-mc', m.tp + ' / ' + CH_LEFT);
    a.set('dai-p-ch-mp', pct(m.prec));
    a.set('dai-p-ch-mr', pct(m.rec));
    a.set('dai-p-ch-ma', pct(m.acc));
    a.set('dai-p-ch-mm', usd(m.profit));
    setBar(a, 'dai-p-ch-b' + k, m.profit / CH_MAXP, usd(m.profit));
  };

  S.push({
    level: 'pro', id: 'ai-churn-case', title: '解約予測モデル：しきい値の選び方', pillar: 'ケーススタディ', file: 'churn_offer.py',
    tag: '解約予測モデルが出すのは確率です。<b>誰にオファーを送るか</b>はビジネスが決めます。正解率が最も高いしきい値ではなく、最も利益が出るしきい値を選びます。',
    code: [
      'import numpy as np',
      '# Lumora Fitness: 12 members scored by the model',
      'p = np.array([.92, .85, .78, .71, .64, .55,',
      '              .48, .41, .33, .26, .18, .09])',
      'y = np.array([1,1,0,1,0,1,0,1,0,0,0,0])  # 1 = left',
      'T = [0.7, 0.5, 0.3, 0.0]        # thresholds to try',
      'OFFER = 10      # $ per member contacted',
      'SAVED = 120     # $ kept if a leaver stays',
      'WORKS = 0.5     # the offer works half the time',
      'gain = SAVED * WORKS    # $60 per leaver caught',
      '',
      'def evaluate(t):',
      '    call = p >= t',
      '    n = call.sum()',
      '    tp = (call & (y == 1)).sum()',
      '    tn = (~call & (y == 0)).sum()',
      '    return dict(contacted=n, caught=tp,',
      '                precision=tp / n, recall=tp / y.sum(),',
      '                accuracy=(tp + tn) / len(y),',
      '                profit=gain * tp - OFFER * n)',
      'for t in T:',
      '    print(t, evaluate(t))',
      'best = max(T, key=lambda t: evaluate(t)["profit"])',
      'print("offer if p >=", best)    # 0.3 -> $210'
    ].join('\n'),
    html: svg() +
      I('dai-p-ch-hdr', 16, 22, td(null, 40, 'id', 'dai-p-id') + '<span class="dai-p-sbar dai-p-ghost">解約確率</span>' +
        td(null, 36, '') + td(null, 62, '実際') + td(null, 96, '結果'), { w: 384, h: 20, cls: 'dai-p-tr dai-p-head hidden' }) +
      CH_P.map(chRow).join('') +
      I('dai-p-ch-thr', 10, chLineY(CH_M[1]), '<b class="dai-p-tlab" id="dai-p-ch-tl">p ≥ 0.5</b>', { w: 432, h: 2, cls: 'dai-p-thr hidden' }) +
      I('dai-p-ch-econ', 456, 20, '<div class="hd">引き留めオファー · 数値</div>' +
        '<div class="field"><i>オファーの費用</i><b>' + usd(CH_OFFER) + ' / 会員</b></div>' +
        '<div class="field"><i>引き留めた解約者の価値</i><b>' + usd(CH_SAVED) + '</b></div>' +
        '<div class="field"><i>オファーが効く</i><b>' + pct(CH_WORKS) + ' の確率</b></div>' +
        '<div class="field"><i>捕捉した解約者 1 人あたり</i><b>' + usd(CH_GAIN) + '</b></div>', { w: 328, cls: 'card amber hidden' }) +
      I('dai-p-ch-form', 456, 20, '利益 = ' + usd(CH_GAIN) + ' × 捕捉数 − ' + usd(CH_OFFER) + ' × 連絡数', { w: 328, cls: 'dai-p-formula amber hidden' }) +
      I('dai-p-ch-ver', 456, 20, 'オファーを送る条件：p ≥ ' + CH_T[CH_BEST] + ': ' + usd(CH_M[CH_BEST].profit), { w: 328, cls: 'dai-p-verdict green hidden' }) +
      I('dai-p-ch-met', 456, 62, '<div class="hd">evaluate(<span id="dai-p-ch-mt">p ≥ 0.5</span>)</div>' +
        '<div class="field"><i>連絡数</i><b id="dai-p-ch-mn">–</b></div>' +
        '<div class="field"><i>捕捉した解約者</i><b id="dai-p-ch-mc">–</b></div>' +
        '<div class="field"><i>適合率</i><b id="dai-p-ch-mp">–</b></div>' +
        '<div class="field"><i>再現率</i><b id="dai-p-ch-mr">–</b></div>' +
        '<div class="field"><i>正解率</i><b id="dai-p-ch-ma">–</b></div>' +
        '<div class="field dai-p-key"><i>利益</i><b id="dai-p-ch-mm">–</b></div>', { w: 328, cls: 'card blue dai-p-tight hidden' }) +
      CH_T.map(function (t, k) { return barRow('dai-p-ch-b' + k, 456, 296 + k * 24, 328, chTLabel(t), 'blue'); }).join('') +
      moral('dai-p-ch-moral', 398, 'しきい値は正解率ではなく、ビジネスの数値で選ぶ'),
    steps: [
      { line: [1, 2, 3, 5], say: 'Lumora Fitness は解約予測モデルで 12 人の会員をスコア付けしました。リスクの高い順に並んでいます。', run: function (a) {
        a.show('dai-p-ch-hdr');
        CH_ROWS.forEach(function (id, i) { a.later(i * 90, function () { a.show(id); }); });
      }, wait: 2600 },
      { line: [4], say: '1 か月後、事実がわかりました：<b>' + CH_LEFT + ' / 12 人が解約</b>。「誰も解約しない」と答えるだけのモデルでも、正解率はすでに ' + pct(CH_BASE) + ' です。', run: function (a) {
        CH_P.forEach(function (p, i) { a.show('dai-p-ch-y' + i); tone(a, 'dai-p-ch-r' + i, CH_Y[i] ? 'red' : 'gray'); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'オファー 1 件のコストは ' + usd(CH_OFFER) + '。解約しそうな会員を 1 人引き留める価値は ' + usd(CH_SAVED) + '、オファーが効くのは半分なので、捕捉した解約者 1 人あたりの価値は <b>' + usd(CH_GAIN) + '</b>.', run: function (a) {
        a.show('dai-p-ch-econ');
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15, 16, 17, 18, 19], say: 'まずデフォルトのしきい値 0.5 から：連絡数 ' + CH_M[1].n + '、捕捉した解約者数 ' + CH_M[1].tp + ' / 5 人。利益 <b>' + usd(CH_M[1].profit) + '</b>.', run: function (a) {
        a.hide('dai-p-ch-econ'); a.show('dai-p-ch-form');
        chSet(a, 1);
      }, wait: 3200 },
      { line: [20, 21], say: '0.7 に上げると：オファーは ' + CH_M[0].n + ' 件だけですが、解約者を 1 人取り逃します。利益は <b>' + usd(CH_M[0].profit) + '</b> に下がります：解約者の見逃しは、無駄なオファーより高くつきます。', run: function (a) {
        chSet(a, 0);
      }, wait: 3200 },
      { line: [20, 21], say: '0.3 に下げると： ' + CH_M[2].n + ' 件のオファーで解約者を<b>5 人全員</b>捕捉します。利益は <b>' + usd(CH_M[2].profit) + '</b> に上がります。一方で、正解率は次の値に下がります： ' + pct(CH_M[2].acc) + '.', run: function (a) {
        chSet(a, 2);
      }, wait: 3200 },
      { line: [20, 21], say: '全員に連絡：捕捉は 5 人のままですが、7 件のオファーが無駄になります。利益は再び下がって <b>' + usd(CH_M[3].profit) + '</b>.', run: function (a) {
        chSet(a, 3);
      }, wait: 3000 },
      { line: [22], say: '比較：利益は <b>p ≥ 0.3</b> で最大です。正解率で選んでいれば 0.5 か 0.7（どちらも ' + pct(CH_M[1].acc) + '）になり、得られたはずの利益を逃していました。', run: function (a) {
        chSet(a, CH_BEST);
        a.add('dai-p-ch-b' + CH_BEST, 'glow');
      }, wait: 3200 },
      { line: [22, 23], say: '決定：p ≥ 0.3 の会員にオファーを送ります。オファーのコストや会員の価値は変わるので、しきい値は毎月見直します。', run: function (a) {
        a.hide('dai-p-ch-form'); a.show('dai-p-ch-ver');
        tone(a, 'dai-p-ch-met', 'green');
      }, wait: 3200 },
      { line: [23], say: 'モデルは人を順位付けし、どこで線を引くかはコストと利益が決める', run: function (a) {
        a.rm('dai-p-ch-b' + CH_BEST, 'glow');
        a.show('dai-p-ch-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Recommender for a bookshop ======================= */
  var RC_BOOKS = ['Python', 'Viz', 'Stats', 'DL', 'Cook', 'Garden'];
  var RC_USERS = ['Ana', 'Ben', 'Chen', 'Dana', 'Eli', 'Fay', 'Gia'];
  var RC_R = [[1, 1, 1, 0, 0, 0], [1, 1, 0, 1, 0, 0], [0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 1, 1], [1, 0, 0, 0, 1, 0], [0, 0, 1, 0, 1, 0]];
  var RC_N = RC_BOOKS.length;
  var rcCol = function (j) { return RC_R.map(function (r) { return r[j]; }); };
  var rcCos = function (x, y) {
    var d = 0, nx = 0, ny = 0;
    x.forEach(function (v, i) { d += v * y[i]; nx += v * v; ny += y[i] * y[i]; });
    return d / Math.sqrt(nx * ny);
  };
  var RC_S = range(RC_N).map(function (i) { return range(RC_N).map(function (j) { return i === j ? 0 : rcCos(rcCol(i), rcCol(j)); }); });
  var RC_POP = range(RC_N).map(function (j) { return rcCol(j).reduce(function (s, v) { return s + v; }, 0); });
  var rcTop = function (sc, k) {
    return range(RC_N).sort(function (x, y) { return sc[y] - sc[x] || x - y; }).slice(0, k);
  };
  var rcScore = function (own) {
    return range(RC_N).map(function (j) { return own[j] ? -1 : own.reduce(function (s, v, i) { return s + v * RC_S[i][j]; }, 0); });
  };
  var rcPopular = function (own, k) { return rcTop(RC_POP.map(function (v, j) { return own[j] ? -1 : v; }), k); };
  var rcRecommend = function (own, k) {
    if (!own.some(Boolean)) return rcPopular(own, k);
    return rcTop(rcScore(own), k);
  };
  var RC_GUS = [1, 1, 0, 0, 0, 0];
  var RC_GSC = rcScore(RC_GUS);
  var RC_GREC = rcRecommend(RC_GUS, 2), RC_GPOP = rcPopular(RC_GUS, 2);
  var RC_TEST = [ /* customer, books owned, the next book they bought */
    { who: 'Gus', own: [1, 1, 0, 0, 0, 0], next: 3 }, { who: 'Hal', own: [1, 0, 1, 0, 0, 0], next: 1 },
    { who: 'Ivy', own: [0, 0, 0, 0, 0, 1], next: 4 }, { who: 'Jo', own: [0, 0, 1, 1, 0, 0], next: 1 },
    { who: 'Kim', own: [1, 0, 0, 1, 0, 0], next: 4 }
  ];
  var RC_HITS = RC_TEST.map(function (t) {
    return [rcRecommend(t.own, 2).indexOf(t.next) >= 0, rcPopular(t.own, 2).indexOf(t.next) >= 0];
  });
  var rcRate = function (c) { return RC_HITS.filter(function (h) { return h[c]; }).length / RC_TEST.length; };
  var RC_RATE = [rcRate(0), rcRate(1)];
  var RC_COLD = rcRecommend([0, 0, 0, 0, 0, 0], 2);
  var rcScoreTxt0 = function (j) {
    return RC_GUS.map(function (v, i) { return v ? f3(RC_S[i][j]) : null; }).filter(function (v) { return v !== null; }).join(' + ');
  };
  var RC_CAND = [2, 3, 4, 5];               /* the books Gus does not own */
  var RC_MAXS = Math.max.apply(null, RC_CAND.map(function (j) { return RC_GSC[j]; }));
  if (f2(RC_S[1][3]) !== '0.82' || f2(RC_S[0][3]) !== '0.41' || f3(RC_GSC[3]) !== '1.225' || f3(RC_GSC[2]) !== '1.000' || rcScoreTxt0(3) !== '0.408 + 0.816' ||
      RC_GREC.join() !== '3,2' || RC_GPOP.join() !== '4,2' || RC_POP.join() !== '3,3,3,2,4,2' ||
      RC_RATE.join() !== '0.8,0.6' || RC_COLD.join() !== '4,0' ||
      RC_CAND.some(function (j) { return RC_GUS[j]; })) throw new Error('ai-recommender: data');

  var RC_X = 20, RC_Y = 20, RC_NW = 52, RC_CW = 46, RC_RH = 26;
  var rcCellId = function (u, j) { return 'dai-p-rc-c' + u + j; };
  var rcMatrix = function () {
    var h = '<div class="dai-p-mx-row dai-p-mx-head"><span class="dai-p-mx-name"></span>' +
      RC_BOOKS.map(function (b, j) { return '<span class="dai-p-mx-cell" id="dai-p-rc-h' + j + '">' + b + '</span>'; }).join('') + '</div>';
    RC_R.forEach(function (r, u) {
      h += '<div class="dai-p-mx-row"><span class="dai-p-mx-name">' + RC_USERS[u] + '</span>' + r.map(function (v, j) {
        return '<span class="dai-p-mx-cell' + (v ? ' dai-p-mx-on' : '') + '" id="' + rcCellId(u, j) + '">' + (v ? '1' : '·') + '</span>';
      }).join('') + '</div>';
    });
    h += '<div class="dai-p-mx-row dai-p-mx-pop hidden" id="dai-p-rc-pop"><span class="dai-p-mx-name">購入者</span>' +
      RC_POP.map(function (v, j) { return '<span class="dai-p-mx-cell" id="dai-p-rc-p' + j + '">' + v + '</span>'; }).join('') + '</div>';
    return h;
  };
  var rcColIds = function (j) { return range(RC_R.length).map(function (u) { return rcCellId(u, j); }).concat(['dai-p-rc-h' + j]); };
  var RC_CELLS = [].concat.apply([], range(RC_N).map(rcColIds));
  var rcScoreTxt = rcScoreTxt0;
  var RC_TROWS = RC_TEST.map(function (t, k) { return 'dai-p-rc-t' + k; });

  S.push({
    level: 'pro', id: 'ai-recommender', title: '書店のレコメンダー', pillar: 'ケーススタディ', file: 'recommend.py',
    tag: 'Pagewise Books は<b>似た購入者が買ったもの</b>から次の本を提案し、人気順のベースラインと比べて検証し、新規顧客にはベストセラーで代替します。',
    code: [
      'import numpy as np',
      'BOOKS = ["Python", "Viz", "Stats", "DL", "Cook", "Garden"]',
      'R = np.array(load("buys.csv"))   # 7 people x 6 books',
      'def cosine(a, b):',
      '    return a @ b / np.sqrt((a @ a) * (b @ b))',
      'S = np.array([[cosine(R[:, i], R[:, j]) * (i != j)',
      '               for j in range(6)] for i in range(6)])',
      '',
      'def recommend(owned, k=2):',
      '    if owned.sum() == 0:      # cold start',
      '        return popular(owned, k)',
      '    score = owned @ S         # sum of similarities',
      '    score[owned == 1] = -1    # skip owned books',
      '    return list(np.argsort(-score, kind="stable")[:k])',
      'def popular(owned, k=2):',
      '    pop = R.sum(axis=0) * 1.0     # buyers per book',
      '    pop[owned == 1] = -1',
      '    return list(np.argsort(-pop, kind="stable")[:k])',
      '',
      'gus = np.array([1, 1, 0, 0, 0, 0])   # Python, Viz',
      'print(recommend(gus))     # [3, 2] = DL, Stats',
      'TEST = load("next_buys.csv")    # 5 held-out people',
      'hit = lambda f: np.mean([nxt in f(o) for o, nxt in TEST])',
      'print(hit(recommend), hit(popular))   # 0.8 0.6'
    ].join('\n'),
    html: svg() +
      I('dai-p-rc-mx', RC_X, RC_Y, rcMatrix(), { w: RC_NW + RC_N * RC_CW + 16, cls: 'dai-p-mx hidden' }) +
      I('dai-p-rc-sim', 20, 284, '<div class="hd">cosine(Viz, DL)</div>' +
        '<div class="field"><i>両方を購入</i><b>2 人</b></div>' +
        '<div class="field"><i>2 / √(3 × 2)</i><b>' + f2(RC_S[1][3]) + '</b></div>', { w: 360, cls: 'card purple hidden' }) +
      I('dai-p-rc-gus', 410, 40, '<div class="hd">Gus の購入済み：Python, Viz</div>' +
        RC_CAND.map(function (j) {
          return '<div class="dai-p-sc" id="dai-p-rc-s' + j + '"><span class="dai-p-sn">' + RC_BOOKS[j] + '</span>' +
            '<span class="dai-p-st"><i id="dai-p-rc-s' + j + 'f"></i></span>' +
            '<small id="dai-p-rc-s' + j + 'x">–</small><b id="dai-p-rc-s' + j + 'v">–</b></div>';
        }).join('') +
        '<div class="dai-p-pick hidden" id="dai-p-rc-pick">おすすめ： ' + RC_GREC.map(function (j) { return RC_BOOKS[j]; }).join(', ') + '</div>',
        { w: 374, cls: 'card blue hidden' }) +
      I('dai-p-rc-popc', 410, 262, '<div class="hd">ベースライン · popular()</div>' +
        '<div class="field"><i>Gus が未購入のベストセラー</i><b>' + RC_GPOP.map(function (j) { return RC_BOOKS[j]; }).join(', ') + '</b></div>' +
        '<div class="field"><i>理由</i><b>Cook: ' + RC_POP[4] + ' 人の購入者</b></div>', { w: 374, cls: 'card amber hidden' }) +
      I('dai-p-rc-tbl', 410, 40, '<div class="hd">ホールドアウトテスト · 次の本は上位 2 件に入ったか？</div>' +
        '<div class="dai-p-tr dai-p-head">' + td(null, 44, 'ユーザー') + td(null, 96, '購入済み') + td(null, 56, '次の本') +
        td(null, 50, '類似') + td(null, 52, '人気') + '</div>' +
        RC_TEST.map(function (t, k) {
          return '<div class="dai-p-tr gray hidden" id="dai-p-rc-t' + k + '">' + td(null, 44, t.who, 'dai-p-id') +
            td(null, 96, t.own.map(function (v, j) { return v ? RC_BOOKS[j] : null; }).filter(Boolean).join(', ')) +
            td(null, 56, RC_BOOKS[t.next]) +
            td(null, 50, RC_HITS[k][0] ? '✓' : '✗', 'dai-p-mark ' + (RC_HITS[k][0] ? 'green' : 'red')) +
            td(null, 52, RC_HITS[k][1] ? '✓' : '✗', 'dai-p-mark ' + (RC_HITS[k][1] ? 'green' : 'red')) + '</div>';
        }).join(''), { w: 374, cls: 'card gray hidden' }) +
      barRow('dai-p-rc-b0', 410, 262, 374, '類似', 'blue') +
      barRow('dai-p-rc-b1', 410, 290, 374, '人気', 'amber') +
      I('dai-p-rc-cold', 410, 40, '<div class="hd">コールドスタート · Lea、購入履歴なし</div>' +
        '<div class="field"><i>類似度スコア</i><b>すべて 0</b></div>' +
        '<div class="field"><i>popular() で代替</i><b>' + RC_COLD.map(function (j) { return RC_BOOKS[j]; }).join(', ') + '</b></div>', { w: 374, cls: 'card purple hidden' }) +
      moral('dai-p-rc-moral', 398, '似た購入者から推薦し、ベースラインと比べて検証し、新規ユーザーに備える'),
    steps: [
      { line: [1, 2], say: 'Pagewise Books には購入行列があります：<b>顧客 7 人 × 本 6 冊</b>で、1 は「購入済み」を意味します。', run: function (a) {
        a.show('dai-p-rc-mx');
      }, wait: 2600 },
      { line: [3, 4, 5, 6], say: '2 冊の本は、<b>同じ人</b>が買うときに似ているとみなします。Viz と DL には共通の購入者が 2 人います：コサイン = <b>' + f2(RC_S[1][3]) + '</b>.', run: function (a) {
        a.add(rcColIds(1).concat(rcColIds(3)), 'dai-p-hl');
        a.show('dai-p-rc-sim');
      }, wait: 3000 },
      { line: [19], say: '新規顧客の <b>Gus</b> は Python と Viz を購入しました。残りの 4 冊のうち、どれを見せるべきでしょうか？', run: function (a) {
        a.rm(RC_CELLS, 'dai-p-hl');
        a.add(rcColIds(0).concat(rcColIds(1)), 'dai-p-hl');
        a.show('dai-p-rc-gus');
      }, wait: 2800 },
      { line: [8, 11, 12], say: '各本のスコアは、Gus の本との類似度の合計です。DL = ' + rcScoreTxt(3) + ' = <b>' + f3(RC_GSC[3]) + '</b>.', run: function (a) {
        RC_CAND.forEach(function (j) {
          a.set('dai-p-rc-s' + j + 'x', rcScoreTxt(j));
          a.set('dai-p-rc-s' + j + 'v', f3(RC_GSC[j]));
          a.css('dai-p-rc-s' + j + 'f', 'width', (RC_GSC[j] / RC_MAXS * 100).toFixed(1) + '%');
        });
      }, wait: 3200 },
      { line: [13, 20], say: '上位 2 冊は <b>DL と Stats</b>：Gus と好みが似た人たちが買った本です。', run: function (a) {
        a.show('dai-p-rc-pick');
        RC_GREC.forEach(function (j) { a.add('dai-p-rc-s' + j, 'dai-p-win'); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17], say: '必ず単純な<b>ベースライン</b>と比較します。ベストセラー方式なら、購入者が最も多い <b>Cook</b> を Gus に最初に見せます。', run: function (a) {
        a.show('dai-p-rc-pop dai-p-rc-popc');
        a.add('dai-p-rc-p4', 'dai-p-hl');
      }, wait: 3000 },
      { line: [21, 22], say: 'オフラインテスト：取り分けておいた 5 人の顧客について、<b>次に買った本</b>がわかっています。それは各手法の上位 2 件に入っていたでしょうか？', run: function (a) {
        a.hide('dai-p-rc-gus dai-p-rc-popc');
        a.rm(RC_CELLS.concat(['dai-p-rc-p4']), 'dai-p-hl');
        a.show('dai-p-rc-tbl');
        RC_TROWS.forEach(function (id, k) { a.later(k * 160, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: [23], say: 'ヒット率：似た購入者方式 <b>' + pct(RC_RATE[0]) + '</b>、ベストセラー方式 <b>' + pct(RC_RATE[1]) + '</b>。モデルには使う価値がありますが、その差は本番の A/B テストで確かめるべき程度です。', run: function (a) {
        RC_TROWS.forEach(function (id) { a.show(id); });
        setBar(a, 'dai-p-rc-b0', RC_RATE[0], pct(RC_RATE[0]));
        setBar(a, 'dai-p-rc-b1', RC_RATE[1], pct(RC_RATE[1]));
      }, wait: 3200 },
      { line: [8, 9, 10], say: '<b>コールドスタート</b>：Lea はまだ何も買っていないので、類似度スコアはすべて 0 です。コードはベストセラーに切り替えます。', run: function (a) {
        a.hide('dai-p-rc-tbl'); a.show('dai-p-rc-cold');
      }, wait: 3000 },
      { line: [23], say: 'レコメンダーはプロダクト：類似アイテムのスコア、超えるべきベースライン、新規ユーザーへの備え', run: function (a) {
        a.show('dai-p-rc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Debugging a too-good model (target leakage) ======================= */
  /* [late payments before applying, collection calls, defaulted?] */
  var LK = {
    train: [[0, 0, 0], [1, 0, 0], [3, 2, 1], [0, 0, 0], [2, 1, 1], [1, 0, 0], [2, 1, 1], [1, 3, 1]],
    test: [[3, 1, 1], [0, 0, 0], [2, 2, 1], [1, 0, 0], [2, 0, 0], [1, 0, 0]],
    live: [[3, 0, 1], [0, 0, 0], [2, 0, 1], [1, 0, 0], [1, 0, 1], [0, 0, 0]]
  };
  var LK_FEAT = ['late', 'calls'];
  var lkPred = function (rule, r) { return r[rule.f] >= rule.t ? 1 : 0; };
  var lkScore = function (rule, rows) { return rows.filter(function (r) { return lkPred(rule, r) === r[2]; }).length / rows.length; };
  var lkCaught = function (rule, rows) { return rows.filter(function (r) { return r[2] && lkPred(rule, r); }).length; };
  var lkFit = function (rows, feats) {
    var best = null;
    feats.forEach(function (f) {
      for (var t = 1; t < 5; t++) {
        var rule = { f: f, t: t }, acc = lkScore(rule, rows);
        if (!best || acc > best.acc) best = { f: f, t: t, acc: acc };
      }
    });
    return best;
  };
  var LK_LEAKY = lkFit(LK.train, [0, 1]), LK_FIXED = lkFit(LK.train, [0]);
  var LK_RES = [LK_LEAKY, LK_FIXED].map(function (r) { return [lkScore(r, LK.test), lkScore(r, LK.live)]; });
  var LK_DEF = LK.live.filter(function (r) { return r[2]; }).length;
  var LK_C = [lkCaught(LK_LEAKY, LK.live), lkCaught(LK_FIXED, LK.live)];
  if (LK_LEAKY.f !== 1 || LK_LEAKY.t !== 1 || LK_LEAKY.acc !== 1 || LK_FIXED.f !== 0 || LK_FIXED.t !== 2 || LK_FIXED.acc !== 0.875 ||
      LK_RES.map(function (r) { return r.map(pct).join('/'); }).join() !== '100%/50%,83%/83%' || LK_DEF !== 3 || LK_C.join() !== '0,2' ||
      LK.live.some(function (r) { return r[1] !== 0; })) throw new Error('ai-leakage-debug: data');

  var LK_SET = { train: '学習 · 融資 8 件', test: 'テスト · 融資 6 件', live: '本番 · 新規申込 6 件' };
  var LK_PFX = { train: 'L', test: 'T', live: 'A' };
  var lkRule = function (r) { return LK_FEAT[r.f] + ' ≥ ' + r.t; };
  var LK_ROW0 = 74, LK_PITCH = 29;
  var LK_COLS = [['i', 50], ['l', 52], ['c', 52], ['a', 70], ['p', 80], ['o', 30]];
  var lkCell = function (k, c) { return 'dai-p-lk-r' + k + c; };
  var LK_SLOTS = range(8).map(function (k) { return 'dai-p-lk-r' + k; });
  var LK_CALLS = range(8).map(function (k) { return lkCell(k, 'c'); }).concat(['dai-p-lk-hc']);
  var yn = function (v) { return v ? 'はい' : 'いいえ'; };
  var lkTable = function (a, set, rule) {
    var rows = LK[set];
    a.show('dai-p-lk-title dai-p-lk-head');
    a.set('dai-p-lk-title', LK_SET[set]);
    LK_SLOTS.forEach(function (id, k) {
      var r = rows[k];
      if (!r) { a.hide(id); return; }
      a.show(id);
      a.text(lkCell(k, 'i'), LK_PFX[set] + (k + 1));
      a.text(lkCell(k, 'l'), String(r[0]));
      a.text(lkCell(k, 'c'), String(r[1]));
      a.text(lkCell(k, 'a'), yn(r[2]));
      if (rule) {
        var p = lkPred(rule, r), ok = p === r[2];
        a.text(lkCell(k, 'p'), yn(p));
        a.text(lkCell(k, 'o'), ok ? '✓' : '✗');
        tone(a, id, ok ? 'green' : 'red');
      } else {
        a.text(lkCell(k, 'p'), '–'); a.text(lkCell(k, 'o'), '');
        tone(a, id, 'gray');
      }
    });
  };
  var lkModel = function (a, rule, feats) {
    a.show('dai-p-lk-model');
    a.set('dai-p-lk-mf', feats);
    a.set('dai-p-lk-mr', lkRule(rule));
    a.set('dai-p-lk-ma', pct(rule.acc));
  };

  S.push({
    level: 'pro', id: 'ai-leakage-debug', title: '良すぎるモデルのデバッグ', pillar: 'デバッグ', file: 'leak_check.py',
    tag: '融資モデルがテストで 100% を記録したのに、本番では失敗します。原因は<b>ターゲットリーケージ</b>：結果が出た<b>後</b>にしかわからない特徴量です。',
    code: [
      '# Kestrel Loans: predict default when someone applies',
      'train = load("loans_train.csv")     # 8 loans',
      'test = load("loans_test.csv")       # 6 loans',
      'FEATURES = ["late", "calls"]   # calls = collection calls',
      'def score(rule, rows):',
      '    f, t = rule[:2]',
      '    hits = [(r[f] >= t) == r["default"] for r in rows]',
      '    return sum(hits) / len(rows)',
      '',
      'def fit_stump(rows, features):',
      '    best = None',
      '    for f in features:',
      '        for t in range(1, 5):',
      '            acc = score((f, t), rows)',
      '            if best is None or acc > best[2]:',
      '                best = (f, t, acc)',
      '    return best',
      '',
      'rule = fit_stump(train, FEATURES)   # (\'calls\', 1, 1.0)',
      'print(score(rule, test))            # 1.0  too good?',
      '# calls come AFTER a loan goes bad',
      'live = load("applications_q3.csv")  # calls == 0 for all',
      'print(score(rule, live))            # 0.5, catches 0 of 3',
      'rule = fit_stump(train, ["late"])   # (\'late\', 2, 0.875)',
      'print(score(rule, test), score(rule, live))  # .83 .83'
    ].join('\n'),
    html: svg() +
      I('dai-p-lk-title', 20, 22, LK_SET.train, { cls: 'dai-p-ttl hidden' }) +
      I('dai-p-lk-head', 20, 48, LK_COLS.map(function (c, j) {
        return td(c[0] === 'c' ? 'dai-p-lk-hc' : null, c[1], ['融資', 'late', 'calls', '債務不履行', '予測', ''][j]);
      }).join(''), { w: 400, h: 20, cls: 'dai-p-tr dai-p-head hidden' }) +
      LK_SLOTS.map(function (id, k) {
        return I(id, 20, LK_ROW0 + k * LK_PITCH, LK_COLS.map(function (c) {
          return td(lkCell(k, c[0]), c[1], '–', c[0] === 'i' ? 'dai-p-id' : c[0] === 'o' ? 'dai-p-mark' : 'dai-p-num');
        }).join(''), { w: 400, h: 25, cls: 'dai-p-tr gray hidden' });
      }).join('') +
      I('dai-p-lk-time', 20, 316, '<div class="dai-p-steps">' +
        '<span class="dai-p-now">申込：ここで予測</span><span>融資実行</span><span>支払い遅延</span>' +
        '<span class="dai-p-late">督促電話</span><span>債務不履行</span></div>', { w: 400, cls: 'dai-p-time hidden' }) +
      I('dai-p-lk-model', 440, 20, '<div class="hd">fit_stump(train)</div>' +
        '<div class="field"><i>特徴量</i><b id="dai-p-lk-mf">–</b></div>' +
        '<div class="field"><i>最良のルール</i><b id="dai-p-lk-mr">–</b></div>' +
        '<div class="field"><i>学習データでの正解率</i><b id="dai-p-lk-ma">–</b></div>', { w: 344, cls: 'card purple dai-p-tight hidden' }) +
      I('dai-p-lk-check', 440, 20, '<div class="hd">リーケージのチェックリスト</div>' +
        '<p class="dai-p-li">すべての特徴量が判断時点でわかっているか？</p>' +
        '<p class="dai-p-li">ランダムではなく、時間や顧客で分割する</p>' +
        '<p class="dai-p-li">スケーラーやエンコーダーは学習データだけで当てはめる</p>' +
        '<p class="dai-p-li">ほぼ完璧なスコアはバグ報告として扱う</p>', { w: 344, cls: 'card green dai-p-list hidden' }) +
      I('dai-p-lk-acc', 440, 168, '<div class="hd">正解率</div>', { w: 344, h: 150, cls: 'card gray hidden' }) +
      barRow('dai-p-lk-b0', 452, 198, 320, 'リークあり · テスト', 'red') +
      barRow('dai-p-lk-b1', 452, 226, 320, 'リークあり · 本番', 'red') +
      barRow('dai-p-lk-b2', 452, 254, 320, '修正後 · テスト', 'green') +
      barRow('dai-p-lk-b3', 452, 282, 320, '修正後 · 本番', 'green') +
      I('dai-p-lk-caught', 440, 328, '<div class="field"><i>本番で捕捉した債務不履行者</i><b id="dai-p-lk-cv">–</b></div>', { w: 344, cls: 'card red hidden' }) +
      moral('dai-p-lk-moral', 398, '話がうますぎる？　各特徴量がいつわかるかを問う'),
    steps: [
      { line: [0, 19, 22], say: 'Kestrel Loans の債務不履行予測モデルは、テストセットで <b>100%</b> を記録しました。本番稼働から 3 か月、捕捉した債務不履行者は <b>0 / ' + LK_DEF + '</b> 人です。', run: function (a) {
        a.show('dai-p-lk-acc dai-p-lk-caught');
        setBar(a, 'dai-p-lk-b0', LK_RES[0][0], pct(LK_RES[0][0]));
        setBar(a, 'dai-p-lk-b1', LK_RES[0][1], pct(LK_RES[0][1]));
        a.set('dai-p-lk-cv', LK_C[0] + ' / ' + LK_DEF);
      }, wait: 3200 },
      { line: [1, 3], say: '学習データから始めます：過去の支払い遅延、<b>督促電話</b>、そして融資が債務不履行になったかどうか。', run: function (a) {
        lkTable(a, 'train', null);
      }, wait: 2800 },
      { line: [9, 10, 11, 12, 13, 14, 15, 16, 18], say: '<code>fit_stump</code> はすべての特徴量としきい値を試します。「late ≥ 2」の正解率は ' + pct(LK_FIXED.acc) + '。一方「calls ≥ 1」は<b>完璧</b>なので、こちらが選ばれます。', run: function (a) {
        lkModel(a, LK_LEAKY, 'late, calls');
        lkTable(a, 'train', LK_LEAKY);
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 19], say: 'テスト用の 6 件の融資でも、再び完璧です：<b>' + pct(LK_RES[0][0]) + '</b>。ランダム分割では、このバグは見つけられません。', run: function (a) {
        lkTable(a, 'test', LK_LEAKY);
      }, wait: 2800 },
      { line: [20], say: '各列がいつ<b>わかる</b>のかを問います。督促電話は支払いが止まってから始まるので、申込の時点ではまだ存在しません。', run: function (a) {
        a.show('dai-p-lk-time');
        tone(a, LK_CALLS, 'red'); a.add(LK_CALLS, 'dai-p-leak');
      }, wait: 3200 },
      { line: [21, 22], say: '本番では申込者全員が calls = 0 なので、モデルは全員を「債務不履行なし」と予測します。正解率 <b>' + pct(LK_RES[0][1]) + '</b>、捕捉した債務不履行者 <b>0 / ' + LK_DEF + '</b>.', run: function (a) {
        lkTable(a, 'live', LK_LEAKY);
        tone(a, LK_CALLS, 'red'); a.add(LK_CALLS, 'dai-p-leak');
      }, wait: 3200 },
      { line: [23], say: '修正：申込時点でわかる情報だけで学習します。最良のルールは <b>late ≥ 2</b> になり、学習データでの正解率は ' + pct(LK_FIXED.acc) + ' です。', run: function (a) {
        a.hide('dai-p-lk-time');
        a.rm(LK_CALLS, 'dai-p-leak'); tone(a, ['dai-p-lk-hc'], null);
        lkModel(a, LK_FIXED, 'late');
        lkTable(a, 'train', LK_FIXED);
      }, wait: 3000 },
      { line: [24], say: '正直なモデルのスコアは、テストで <b>' + pct(LK_RES[1][0]) + '</b>、本番で <b>' + pct(LK_RES[1][1]) + '</b>。捕捉できたのは ' + LK_C[1] + ' / ' + LK_DEF + '。低くても、本当の値です。', run: function (a) {
        lkTable(a, 'live', LK_FIXED);
        setBar(a, 'dai-p-lk-b2', LK_RES[1][0], pct(LK_RES[1][0]));
        setBar(a, 'dai-p-lk-b3', LK_RES[1][1], pct(LK_RES[1][1]));
        a.set('dai-p-lk-cv', LK_C[1] + ' / ' + LK_DEF);
        tone(a, 'dai-p-lk-caught', 'green');
      }, wait: 3200 },
      { line: [20], say: 'モデルレビューのたびに<b>リーケージのチェックリスト</b>を使い、次回はリリース前に見つけられるようにします。', run: function (a) {
        a.hide('dai-p-lk-model'); a.show('dai-p-lk-check');
      }, wait: 3000 },
      { line: [24], say: '本番と一致するスコアは、一致しない完璧なスコアに勝る', run: function (a) {
        a.show('dai-p-lk-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Choosing a model to ship ======================= */
  var CM = [
    { name: 'logreg', auc: 0.81, ms: 2, cost: 40, explain: true },
    { name: 'boosted', auc: 0.88, ms: 9, cost: 120, explain: true },
    { name: 'neural', auc: 0.89, ms: 65, cost: 900, explain: false }
  ];
  var CM_MAXMS = 50, CM_MUST = true, CM_VPP = 150, CM_BASE = CM[0];
  var cmPass = function (m) { return [m.ms <= CM_MAXMS, m.explain || !CM_MUST]; };
  var cmOk = function (m) { var p = cmPass(m); return p[0] && p[1]; };
  var cmGain = function (m) { return Math.round((m.auc - CM_BASE.auc) * 100 * CM_VPP); };
  var cmNet = function (m) { return Math.round((m.auc - CM_BASE.auc) * 100 * CM_VPP - (m.cost - CM_BASE.cost)); };
  var CM_NET = CM.map(cmNet);
  var CM_PICK = CM.reduce(function (b, m, k) { return cmOk(m) && (b < 0 || CM_NET[k] > CM_NET[b]) ? k : b; }, -1);
  var CM_AUCTOP = CM.reduce(function (b, m, k) { return m.auc > CM[b].auc ? k : b; }, 0);
  var CM_MAXNET = Math.max.apply(null, CM_NET);
  if (CM_NET.join() !== '0,970,340' || CM.map(cmOk).join() !== 'true,true,false' || CM_PICK !== 1 || CM_AUCTOP !== 2 ||
      cmGain(CM[1]) !== 1050 || cmGain(CM[2]) !== 1200) throw new Error('ai-choose-model: data');

  var CM_W = [['n', 110], ['a', 70], ['m', 82], ['c', 96], ['e', 96], ['g', 160], ['v', 90]];
  var cmCells = function (m, k) {
    var v = [m.name, f2(m.auc), m.ms + ' ms', usd(m.cost), m.explain ? 'はい' : 'いいえ', '–', '–'];
    return CM_W.map(function (c, j) { return td('dai-p-cm-' + k + c[0], c[1], v[j], j ? 'dai-p-num' : 'dai-p-id'); }).join('');
  };
  var CM_ROWS = CM.map(function (m, k) { return 'dai-p-cm-r' + k; });
  var cmGate = function (a, k, upto) {
    var p = cmPass(CM[k]);
    var fail = !p[0] ? '遅すぎる' : upto > 1 && !p[1] ? '理由を示せない' : '';
    if (!p[0] && upto > 1 && !p[1]) fail = '遅い、理由を示せない';
    a.set('dai-p-cm-' + k + 'g', fail ? '✗ ' + fail : '✓ 合格');
    tone(a, 'dai-p-cm-' + k + 'g', fail ? 'red' : 'green');
    tone(a, CM_ROWS[k], fail ? 'red' : 'gray');
    if (fail) a.add(CM_ROWS[k], 'dai-p-out-row'); else a.rm(CM_ROWS[k], 'dai-p-out-row');
  };
  var cmValue = function (a, k) {
    a.set('dai-p-cm-' + k + 'v', (CM_NET[k] > 0 ? '+' : '') + usd(CM_NET[k]));
    setBar(a, 'dai-p-cm-b' + k, CM_NET[k] / CM_MAXNET, (CM_NET[k] > 0 ? '+' : '') + usd(CM_NET[k]) + ' / 月');
  };

  S.push({
    level: 'pro', id: 'ai-choose-model', title: 'リリースするモデルの選び方', pillar: '決定', file: 'choose_model.py',
    tag: '最も精度の高いモデルが正解とは限りません。まず<b>絶対条件</b>を当てはめ、残ったモデルがそれぞれ生む<b>金額</b>を比較します。',
    code: [
      '# Harbor Insurance: flag risky claims for review',
      '#   name        AUC  p95 ms  $/month  explainable',
      'MODELS = [("logreg",  0.81,  2,   40, True),',
      '          ("boosted", 0.88,  9,  120, True),',
      '          ("neural",  0.89, 65,  900, False)]',
      '# all three measured on the same held-out month',
      'MAX_MS = 50            # the claim screen must stay fast',
      'MUST_EXPLAIN = True    # reviewers must see the reasons',
      'VALUE_PER_POINT = 150  # $ a month per +0.01 AUC',
      'base = MODELS[0]       # simplest model = baseline',
      '',
      'def passes(m):',
      '    _, auc, ms, cost, explain = m',
      '    return ms <= MAX_MS and (explain or not MUST_EXPLAIN)',
      '',
      'def net_value(m):      # $ a month vs the baseline',
      '    gain = (m[1] - base[1]) * 100 * VALUE_PER_POINT',
      '    return round(gain - (m[3] - base[3]))',
      '',
      'for m in MODELS:',
      '    print(m[0], passes(m), net_value(m))',
      '# logreg True 0 | boosted True 970 | neural False 340',
      'ok = [m for m in MODELS if passes(m)]',
      'pick = max(ok, key=net_value)[0]     # "boosted"'
    ].join('\n'),
    html: svg() +
      I('dai-p-cm-req', 20, 20, '<div class="hd">要件 · 保険金請求のトリアージ</div>' +
        '<div class="field"><i>p95 レイテンシ</i><b>≤ ' + CM_MAXMS + ' ms</b></div>' +
        '<div class="field"><i>フラグごとの理由</i><b>必須</b></div>' +
        '<div class="field"><i>+0.01 AUC の価値</i><b>' + usd(CM_VPP) + ' / 月</b></div>', { w: 360, cls: 'card amber dai-p-tight hidden' }) +
      I('dai-p-cm-auc', 404, 20, '<div class="hd">AUC だけを見ると</div>' +
        '<p class="dai-p-li">neural ' + f2(CM[2].auc) + ' &gt; boosted ' + f2(CM[1].auc) + ' &gt; logreg ' + f2(CM[0].auc) + '</p>' +
        '<p class="dai-p-li">首位の差はわずか 0.01</p>', { w: 376, cls: 'card gray hidden' }) +
      I('dai-p-cm-dec', 404, 20, '<div class="hd">判断</div>' +
        '<p class="dai-p-li"><b>boosted</b> をリリース：+' + usd(CM_NET[1]) + ' / 月</p>' +
        '<p class="dai-p-li">logreg はフォールバックとして残す</p>' +
        '<p class="dai-p-li">コストやデータが変わったら見直す</p>', { w: 376, cls: 'card green hidden' }) +
      I('dai-p-cm-head', 20, 172, CM_W.map(function (c, j) {
        return td('dai-p-cm-h' + c[0], c[1], ['モデル', 'AUC', 'p95', 'コスト / 月', '説明可能', 'ゲート', '純価値'][j]);
      }).join(''), { w: 760, h: 20, cls: 'dai-p-tr dai-p-head hidden' }) +
      CM.map(function (m, k) { return I(CM_ROWS[k], 20, 196 + k * 32, cmCells(m, k), { w: 760, h: 27, cls: 'dai-p-tr gray hidden' }); }).join('') +
      CM.map(function (m, k) { return barRow('dai-p-cm-b' + k, 20, 300 + k * 26, 520, m.name, k === 2 ? 'gray' : k === 1 ? 'green' : 'blue'); }).join('') +
      I('dai-p-cm-ghost', 552, 352, 'ゲートを無視した場合', { cls: 'dai-p-note hidden' }) +
      moral('dai-p-cm-moral', 398, 'まずゲート、次に月あたりの価値：元が取れるモデルを選ぶ'),
    steps: [
      { line: [0, 6, 7, 8], say: 'Harbor Insurance は、リスクの高い保険金請求にフラグを立てるモデルを求めています。まず、精度向上の価値も含めて<b>要件</b>を書き出します。', run: function (a) {
        a.show('dai-p-cm-req');
      }, wait: 3000 },
      { line: [1, 2, 9], say: '最も単純な候補、<b>ロジスティック回帰</b>から始めます。高速で安価なので、これがベースラインになります。', run: function (a) {
        a.show('dai-p-cm-head ' + CM_ROWS[0]);
      }, wait: 2800 },
      { line: [3, 4, 5], say: 'より強力な 2 つの候補を<b>同じホールドアウト月</b>で測定しました：ブースティング木とニューラルネットワークです。', run: function (a) {
        a.show(CM_ROWS[1]);
        a.later(300, function () { a.show(CM_ROWS[2]); });
      }, wait: 2800 },
      { line: [1, 2, 3, 4], say: 'AUC だけで順位を付けると、<b>ニューラルネットワーク</b>がわずか 0.01 差で勝ちます。', run: function (a) {
        a.show('dai-p-cm-auc');
        a.add(['dai-p-cm-ha'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'a'; })), 'dai-p-hl');
        a.add(CM_ROWS[CM_AUCTOP], 'glow');
      }, wait: 2800 },
      { line: [6, 11, 12, 13], say: 'ゲート 1：p95 レイテンシは ≤ ' + CM_MAXMS + ' ms でなければなりません。ニューラルネットワークは <b>' + CM[2].ms + ' ms</b> かかるので不合格です。', run: function (a) {
        a.rm(CM_ROWS, 'glow');
        a.rm(['dai-p-cm-ha'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'a'; })), 'dai-p-hl');
        a.add(['dai-p-cm-hm', 'dai-p-cm-hg'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'm'; })), 'dai-p-hl');
        CM.forEach(function (m, k) { cmGate(a, k, 1); });
      }, wait: 3000 },
      { line: [7, 13], say: 'ゲート 2：レビュー担当者は、請求にフラグが立った<b>理由</b>を確認できなければなりません。ロジスティック回帰とブースティング木は理由を示せますが、このニューラルネットワークは示せません。', run: function (a) {
        a.rm(['dai-p-cm-hm'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'm'; })), 'dai-p-hl');
        a.add(['dai-p-cm-he', 'dai-p-cm-hg'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'e'; })), 'dai-p-hl');
        CM.forEach(function (m, k) { cmGate(a, k, 2); });
      }, wait: 3200 },
      { line: [15, 16, 17, 19, 20], say: '次はお金です。boosted の改善は 7 ポイント × ' + usd(CM_VPP) + ' = ' + usd(cmGain(CM[1])) + '、そこから ' + usd(CM[1].cost - CM_BASE.cost) + ' の追加運用コストを引いて：<b>+' + usd(CM_NET[1]) + ' / 月</b>。', run: function (a) {
        a.rm(['dai-p-cm-he'].concat(CM.map(function (m, k) { return 'dai-p-cm-' + k + 'e'; })), 'dai-p-hl');
        a.add(['dai-p-cm-hv', 'dai-p-cm-hg'], 'dai-p-hl');
        cmValue(a, 0); cmValue(a, 1);
      }, wait: 3400 },
      { line: [21], say: '仮にゲートを無視しても、ニューラルネットワークは GPU の費用で改善分の大半を失います： ' + usd(cmGain(CM[2])) + ' − ' + usd(CM[2].cost - CM_BASE.cost) + ' = わずか <b>+' + usd(CM_NET[2]) + '</b>.', run: function (a) {
        cmValue(a, 2);
        a.show('dai-p-cm-ghost');
      }, wait: 3200 },
      { line: [22, 23], say: '決定：<b>ブースティング木</b>をリリースします。ロジスティック回帰はフォールバックとしてすぐ使えるようにしておき、いつこの選択を見直すかを書き残します。', run: function (a) {
        a.hide('dai-p-cm-auc'); a.show('dai-p-cm-dec');
        a.rm(['dai-p-cm-hv', 'dai-p-cm-hg'], 'dai-p-hl');
        tone(a, CM_ROWS[CM_PICK], 'green'); a.add(CM_ROWS[CM_PICK], 'glow');
      }, wait: 3200 },
      { line: [23], say: 'モデル選択はビジネス上の判断：まず絶対条件、次に価値 − コスト', run: function (a) {
        a.rm(CM_ROWS[CM_PICK], 'glow');
        a.show('dai-p-cm-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-churn-case': {
      facts: [
        ['しきい値', 'モデルが出すのは確率で、しきい値がそれを行動に変える。0.5 はデフォルトにすぎない'],
        ['期待利益', '<code>gain × caught − cost × contacted</code>。しきい値ごとにホールドアウトデータで計算する'],
        ['損益分岐点', 'スコアが十分に校正されていれば、<code>p × gain &gt; cost</code> のとき行動する。ここでは p &gt; 10 / 60 ≈ 0.17'],
        ['適合率と再現率', 'しきい値を上げると連絡は少なく確実に（適合率）、下げると見逃す解約者が減る（再現率）']
      ],
      pitfalls: [
        '2 種類の誤りのコストが大きく違うのに、正解率が最大になるしきい値を選ぶこと。',
        '報告に使うのと同じ小さなサンプルでしきい値を調整すること。別の検証セットか、複数か月分のデータを使いましょう。',
        'オファーが行動を変えうることを忘れること。オファーを送らない対照群を設けて、実際の改善幅を測りましょう。'
      ],
      uses: [
        '引き留めオファー、不正の審査、営業リード：スコアで誰に手間のかかる対応をするかを決める場面すべて。',
        '処理能力の上限：チームが 1 日に 100 人しか電話できないなら、固定のしきい値ではなくスコア上位 100 人を選ぶ。',
        '月次の見直し：価格、オファーのコスト、モデルが変わったら利益曲線を計算し直す。'
      ],
      interview: [
        { q: '解約防止キャンペーンの分類しきい値はどう選びますか？', a: '各結果に価値を付け（オファーのコスト、引き留めた顧客の価値、オファーが効く確率）、ホールドアウトデータで複数のしきい値について期待利益を計算し、最大になるものを選びます。そのうえで対照実験で確認します。' },
        { q: '正解率が低いしきい値のほうが良いことがあるのはなぜですか？', a: '正解率はすべての間違いを同じに数えるからです。解約者の見逃しが無駄なオファーよりはるかに高くつくなら、誤検知を増やしてでも解約者を多く捕捉したほうが、正解率は下がっても利益は上がります。' },
        { q: '校正（キャリブレーション）はしきい値とどう関係しますか？', a: 'スコア 0.3 が本当に 30% の確率を意味するなら、コストの比から直接しきい値を決められます。スコアが校正されていなければ、校正する（Platt スケーリング、アイソトニック回帰）か、しきい値を経験的に選びます。' }
      ]
    },
    'ai-recommender': {
      facts: [
        ['アイテムベースのフィルタリング', 'ユーザーがすでに持っているアイテムとの類似度でアイテムを採点する。類似度は共通の購入者から求める'],
        ['コサイン類似度', 'アイテムの列どうしの <code>a·b / (‖a‖ ‖b‖)</code>。1 = 常に一緒に買われる、0 = 一緒に買われない'],
        ['ベースライン', '最も人気のあるアイテム：簡単に作れて手ごわいことが多いので、どのモデルもこれと比較する'],
        ['Hit rate @ k（ヒット率）', '次の購入が上位 k 件の提案に入っていたテストユーザーの割合']
      ],
      pitfalls: [
        'モデルがすでに見た購入でテストすること。代わりに、各ユーザーの後の購入を取り分けておきましょう。',
        'ベストセラーだけを推薦すること：人気アイテムがロングテールを締め出し、全員が同じリストを見ることになります。',
        'コールドスタートを無視すること：新規ユーザーや新規アイテムには履歴がないので、代替策（人気順、コンテンツベース、質問）を用意しましょう。'
      ],
      uses: [
        'ショップ、ストリーミングサービス、ニュースサイト：「この商品を買った人はこんな商品も買っています」。',
        '社内ツール：関連するドキュメント、チケット、講座の提案。',
        '大規模なカタログ：完全な類似度行列の代わりに、アイテムベクトルに対する近似最近傍探索を使う。'
      ],
      interview: [
        { q: 'アイテムベースとユーザーベースの協調フィルタリング、どちらを使いますか？', a: 'アイテムベースのほうが通常は安定しています。アイテムはユーザーより変化が少なく、数も少ないことが多いので、類似度表を事前に計算できるからです。ユーザーベースは個人の新しい好みに速く追従しますが、大規模になるとコストが高くなります。' },
        { q: 'レコメンダーをオフラインとオンラインでどう評価しますか？', a: 'オフライン：後のインタラクションを取り分けておき、人気順のベースラインと比べて上位 k 件のヒット率、適合率、NDCG を測ります。オンライン：クリック、購入、売上で A/B テストを行います。オフラインでの改善がそのまま本番に持ち越されるとは限らないからです。' },
        { q: 'コールドスタートにはどう対処しますか？', a: '新規ユーザーには人気や話題のアイテムを見せるか、いくつか好みを尋ねます。新規アイテムには、十分なインタラクションがたまるまでコンテンツの特徴量（カテゴリ、テキスト、埋め込み）を使います。' }
      ]
    },
    'ai-leakage-debug': {
      facts: [
        ['ターゲットリーケージ', '結果が出た後にしか得られない情報、または結果から導かれた情報を含む特徴量'],
        ['学習データとテストデータの混入', '同じ顧客、重複した行、未来のデータが分割の両側にあること'],
        ['症状', 'オフラインのスコアが予想よりはるかに良く、その後本番で大きく落ちる'],
        ['ポイントインタイムのデータ', '各学習行を、判断の時点で存在した値だけから作る']
      ],
      pitfalls: [
        '時系列データをランダムに分割し、モデルが未来のデータで学習してしまうこと。',
        '分割の前に、データセット全体でスケーラー、エンコーダー、特徴量選択を当てはめること。',
        '「督促状況」や「返金理由」など、事後に担当者が入力する項目を使うこと。'
      ],
      uses: [
        '信用、不正、解約のモデル：多くの項目が結果の後に更新される分野。',
        '医療モデル：医師がすでにその病気を疑っているときにだけ指示される検査。',
        'あらゆるモデルレビュー：特徴量ごとに「この値はいつわかるのか？」と問う。'
      ],
      interview: [
        { q: 'モデルのオフライン AUC が 99% でした。最初に何を確認しますか？', a: 'リーケージです：特徴量を重要度順に並べて、それぞれがいつわかるのかを問い、ID や結果の後の項目がないかを探し、分割をまたぐ重複を確認し、時間や顧客で分割し直します。' },
        { q: 'ターゲットリーケージと、学習データとテストデータの混入の違いは何ですか？', a: 'ターゲットリーケージは、答えを含んでしまった特徴量です。混入は、テスト用の例やそれに近いコピーが学習中に見えてしまうことです。どちらもオフラインのスコアを実際より良く見せます。' },
        { q: 'パイプラインでリーケージをどう防ぎますか？', a: 'ポイントインタイムの特徴量スナップショットを使い、当てはめの前に分割し、前処理をモデルのパイプラインに入れて学習データだけで当てはめ、後の期間で検証します。' }
      ]
    },
    'ai-choose-model': {
      facts: [
        ['絶対条件（ハードゲート）', 'スコアに関係なくモデルを除外する、レイテンシ、メモリ、説明可能性、プライバシー、予算の制限'],
        ['まずベースライン', '最初に単純なモデルを測る。複雑さを増やすなら、その分のコストに見合うだけ上回らなければならない'],
        ['1 ポイントあたりの価値', 'ビジネスオーナーと一緒に指標の改善をお金や時間に換算し、運用コストを差し引く'],
        ['同じテストセット', '候補は同一のホールドアウトデータで比較する。できれば後の期間のデータで']
      ],
      pitfalls: [
        '上位モデルの差がテストセットのノイズより小さいのに、リーダーボードの順位で選ぶこと。',
        '本番の負荷下での p95 ではなく、ノート PC でレイテンシを測ること。',
        '保守のコストを忘れること：再学習の時間、GPU の費用、運用し続けるためにチームに必要なスキル。'
      ],
      uses: [
        'モデルレビュー会議：候補、ゲート、正味の価値をまとめた 1 ページの表。',
        'トラフィック、ハードウェア価格、規制が変わったときの再評価。',
        '障害やドリフトに備えて、単純なモデルをフォールバックとして残す。'
      ],
      interview: [
        { q: 'モデル A は精度が 1 ポイント高いものの、コストは 10 倍です。どう決めますか？', a: 'まず絶対条件（レイテンシ、説明可能性、予算）を確認します。次に、精度の改善をビジネス価値に換算し、保守も含めた追加コストと比べます。すべてのゲートを通過したもののうち、正味の価値が最も高いものを選びます。' },
        { q: '単純なベースラインを本番に残しておくのはなぜですか？', a: '複雑なモデルが本当に価値を生んでいるかがわかり、説明しやすく、メインのモデルが故障したりドリフトしたりしたときの安全なフォールバックになるからです。' },
        { q: '平均ではなく p95 レイテンシを見るのはなぜですか？', a: 'ユーザーが体感するのは遅いリクエストだからです。平均は長い裾を隠しますが、p95 は「リクエストの 95% がこの値より速い」ことを示します。' }
      ]
    }
  });
})();
