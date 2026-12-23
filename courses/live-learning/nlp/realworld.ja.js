/* NLP track — REAL-WORLD lessons (level 'pro') at the fictional shop Kestrel Goods:
 * routing support tickets with a confidence threshold, mining product reviews by aspect,
 * multilingual help-centre search, and redacting personal data before sharing chat logs.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python
 * would print), with a check that throws if they drift. Every step sets its end state, so a
 * fast-forward (a.instant) lands on the same picture as playback.
 * CSS lives in realworld.css; every class and id is prefixed `dnl-p-`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dnl-p-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return P + p + k; }).join(' '); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var f2 = function (v) { return v.toFixed(2); };
  var pr = function (v) { return v.toFixed(2).replace(/^0/, ''); };
  var thou = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Routing support tickets ======================= */
  var TEAM = [{ n: 'billing', t: 'amber' }, { n: 'shipping', t: 'blue' }, { n: 'tech', t: 'purple' }];
  /* 10 labelled validation tickets, sorted by model confidence: p = predicted team, y = true team */
  var TK = [
    { x: '注文 5521 で二重に請求された', p: 0, y: 0, c: 0.97 },
    { x: '荷物が配送所で止まっている', p: 1, y: 1, c: 0.94 },
    { x: '決済画面でアプリが落ちる', p: 2, y: 2, c: 0.92 },
    { x: '返金がまだ届かない', p: 0, y: 0, c: 0.90 },
    { x: '追跡番号に何も表示されない', p: 1, y: 1, c: 0.86 },
    { x: 'プロモコードが通らない', p: 2, y: 0, c: 0.81 },
    { x: 'リセット後にログインできない', p: 2, y: 2, c: 0.77 },
    { x: '配送先住所を変更したい', p: 1, y: 1, c: 0.72 },
    { x: '請求書の税番号が間違っている', p: 2, y: 0, c: 0.61 },
    { x: 'カードが拒否され、その後アプリが固まった', p: 0, y: 2, c: 0.54 }
  ];
  var TR_HUMAN = 1, TR_MISS = 12, TR_N = 1000;
  var TR_TS = [0.5, 0.7, 0.85, 0.9];
  var TR_ACC = TK.filter(function (r) { return r.p === r.y; }).length / TK.length;
  var TR = TR_TS.map(function (t) {
    var auto = TK.filter(function (r) { return r.c >= t; });
    var wrong = auto.filter(function (r) { return r.p !== r.y; }).length;
    var k = TR_N / TK.length, human = (TK.length - auto.length) * k;
    return { t: t, n: auto.length, wrong: wrong, acc: wrong === 0 ? 1 : (auto.length - wrong) / auto.length,
      human: human, miss: wrong * k, cost: human * TR_HUMAN + wrong * k * TR_MISS };
  });
  var TR_BEST = TR.reduce(function (b, r, i) { return r.cost < TR[b].cost ? i : b; }, 0);
  var TR_MAX = Math.max.apply(null, TR.map(function (r) { return r.cost; }));
  if (TR_ACC !== 0.7 || TR.map(function (r) { return r.cost; }).join() !== '3600,1400,500,600' ||
      TR.map(function (r) { return r.n; }).join() !== '10,8,5,4' || TR_BEST !== 2) throw new Error('np-ticket-routing: data');

  var TR_Y0 = 50, TR_DY = 30;
  var trLineY = function (n) { return TR_Y0 + n * TR_DY - 4; };
  var trRow = function (r, k) {
    return I(P + 'tr-r' + k, 20, TR_Y0 + k * TR_DY,
      '<b class="dnl-p-tid">T' + (k + 1) + '</b><span class="dnl-p-tx">' + r.x + '</span>' +
      '<i class="dnl-p-team" id="' + P + 'tr-p' + k + '">–</i>' +
      '<span class="dnl-p-cf" id="' + P + 'tr-c' + k + '">–</span>' +
      '<span class="dnl-p-res" id="' + P + 'tr-o' + k + '"></span>', { w: 470, h: 26, cls: 'dnl-p-row gray hidden' });
  };
  var trBar = function (r, i) {
    var id = P + 'tr-b' + i;
    return I(id, 0, 0, '<span class="dnl-p-bl">t = ' + f2(r.t) + '</span><span class="dnl-p-track"><i id="' + id + 'f"></i></span>' +
      '<b class="dnl-p-bv">' + thou(r.cost) + '</b>', { w: 244, h: 22, cls: 'dnl-p-brow gray hidden', style: 'position:relative;left:0;top:0;' });
  };
  var trSetT = function (a, i) {
    var r = TR[i];
    a.show(P + 'tr-line'); a.move(P + 'tr-line', 14, trLineY(r.n));
    a.text(P + 'tr-lt', 't = ' + f2(r.t));
    TK.forEach(function (row, k) {
      var id = P + 'tr-r' + k;
      if (k < r.n) { a.rm(id, 'dnl-p-hum'); tone(a, id, row.p === row.y ? 'green' : 'red'); }
      else { a.add(id, 'dnl-p-hum'); tone(a, id, 'gray'); }
    });
    a.show(P + 'tr-card');
    a.set(P + 'tr-ft', f2(r.t));
    a.set(P + 'tr-fa', r.n + ' / ' + TK.length + ' · ' + pct(r.n / TK.length));
    a.set(P + 'tr-fc', pct(r.acc));
    a.set(P + 'tr-fh', thou(r.human) + ' 件');
    a.set(P + 'tr-fm', thou(r.miss) + ' 件');
    a.set(P + 'tr-fx', thou(r.cost) + ' 分');
    tone(a, P + 'tr-fc', r.acc >= 0.95 ? 'green' : 'red');
    a.show(P + 'tr-bars');
    TR.forEach(function (q, j) {
      if (j <= i) { a.show(P + 'tr-b' + j); a.css(P + 'tr-b' + j + 'f', 'width', (q.cost / TR_MAX * 100).toFixed(1) + '%'); }
      else a.hide(P + 'tr-b' + j);
      a.rm(P + 'tr-b' + j, 'dnl-p-now');
    });
    a.add(P + 'tr-b' + i, 'dnl-p-now');
  };

  S.push({
    level: 'pro', id: 'np-ticket-routing', title: 'サポートチケットの振り分け', pillar: '自動化', file: 'route.py',
    tag: 'テキスト分類器には<b>確信</b>のあるチケットだけを振り分けさせ、確信度のしきい値は分単位の<b>コスト</b>で選びます。',
    code: [
      '# Kestrel Goods: route support tickets',
      'TEAMS = ["billing", "shipping", "tech"]',
      'HUMAN = 1   # min to triage by hand',
      'MISS = 12   # min lost per misroute',
      '',
      '# val: 10 labelled tickets, last week',
      'P = model.predict_proba(val.text)',
      'val["pred"] = P.argmax(axis=1)',
      'val["conf"] = P.max(axis=1)',
      'print((val.pred == val.team).mean())',
      '# 0.7',
      'def route(conf, t):',
      '    return "auto" if conf >= t else "human"',
      '',
      'def cost(val, t, n=1000):',
      '    auto = val[val.conf >= t]',
      '    wrong = (auto.pred != auto.team).sum()',
      '    k = n / len(val)          # scale up',
      '    human = (len(val) - len(auto)) * k',
      '    return human * HUMAN + wrong * k * MISS',
      '',
      'TS = [0.5, 0.7, 0.85, 0.9]',
      'print([cost(val, t) for t in TS])',
      '# [3600, 1400, 500, 600] minutes',
      'best = min(TS, key=lambda t: cost(val, t))'
    ].join('\n'),
    html: svg() +
      I(P + 'tr-hd', 20, 26, '<b class="dnl-p-tid">id</b><span class="dnl-p-tx">チケット本文</span>' +
        '<i class="dnl-p-team">モデルの判定</i><span class="dnl-p-cf">確信度</span><span class="dnl-p-res">正誤</span>',
        { w: 470, h: 20, cls: 'dnl-p-row dnl-p-head hidden' }) +
      TK.map(trRow).join('') +
      I(P + 'tr-all', 20, 356, 'モデル単独：<b>' + Math.round(TR_ACC * TK.length) + ' / ' + TK.length + ' 件正解 = ' + pct(TR_ACC) + '</b>',
        { cls: 'label hidden' }) +
      I(P + 'tr-line', 14, trLineY(TK.length), '<span id="' + P + 'tr-lt">t</span><em>自動 ↑ · 人 ↓</em>',
        { w: 482, cls: 'dnl-p-line hidden' }) +
      I(P + 'tr-card', 512, 26, '<div class="hd">route(conf, t) · 1,000 件あたり</div>' +
        '<div class="field"><i>しきい値 t</i><b id="' + P + 'tr-ft">–</b></div>' +
        '<div class="field"><i>自動振り分け</i><b id="' + P + 'tr-fa">–</b></div>' +
        '<div class="field"><i>自動分の正解率</i><b id="' + P + 'tr-fc">–</b></div>' +
        '<div class="field"><i>人による仕分け</i><b id="' + P + 'tr-fh">–</b></div>' +
        '<div class="field"><i>誤振り分け</i><b id="' + P + 'tr-fm">–</b></div>' +
        '<div class="field"><i>スタッフの作業時間</i><b id="' + P + 'tr-fx">–</b></div>', { w: 268, cls: 'card blue dnl-p-kv hidden' }) +
      I(P + 'tr-bars', 512, 240, '<div class="hd">1,000 件あたりのスタッフ作業時間（分）</div>' + TR.map(trBar).join(''),
        { w: 268, cls: 'card purple dnl-p-bars hidden' }) +
      moral('tr-moral', 398, '確信のあるものは自動化し、迷うものは人に回す'),
    steps: [
      { line: [0, 1, 5], say: 'Kestrel Goods には 1 日に約 1,200 件のサポートチケットが届きます。担当者が 1 件ずつ <b>billing</b>（請求）、<b>shipping</b>（配送）、<b>tech</b>（技術）に振り分けています。これは先週のラベル付きチケット 10 件です。', run: function (a) {
        a.show(P + 'tr-hd');
        TK.forEach(function (r, k) { a.later(k * 90, function () { a.show(P + 'tr-r' + k); }); });
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'テキスト分類器は各チケットに<b>チーム</b>と<b>確信度</b>（最上位クラスの確率）を付けます。', run: function (a) {
        TK.forEach(function (r, k) {
          a.set(P + 'tr-p' + k, TEAM[r.p].n); tone(a, P + 'tr-p' + k, TEAM[r.p].t);
          a.set(P + 'tr-c' + k, pr(r.c));
        });
      }, wait: 2800 },
      { line: [9, 10], say: '本当のチームと比べると、正解は <b>' + pct(TR_ACC) + '</b>。すべてのチケットを自動化するには誤振り分けが多すぎます。', run: function (a) {
        TK.forEach(function (r, k) {
          var ok = r.p === r.y;
          a.text(P + 'tr-o' + k, ok ? '✓' : '✗'); tone(a, P + 'tr-o' + k, ok ? 'green' : 'red');
        });
        a.show(P + 'tr-all');
      }, wait: 2800 },
      { line: [2, 3, 11, 12, 14, 15, 16, 17, 18, 19], say: '誤振り分け 1 件のコストは約 <b>12 分</b>、人による仕分けは <b>1 分</b>です。t = 0.50 ではすべてのチケットが自動になります：1,000 件あたりの誤振り分け ' + thou(TR[0].miss) + ' 件 = <b>' + thou(TR[0].cost) + ' 分</b>。', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 0);
      }, wait: 3400 },
      { line: [11, 12, 15, 16, 18], say: 't を 0.70 に上げると、最も自信のない 2 件が人に回ります。まだ誤振り分けされるのはプロモコードのチケットだけです：<b>' + thou(TR[1].cost) + ' 分</b>。', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 1);
      }, wait: 3000 },
      { line: [11, 12, 15, 16, 18], say: 't = 0.85 では、自動のチケットはすべて正解です。半分が人に回ります：<b>' + thou(TR[2].cost) + ' 分</b>。', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 2);
      }, wait: 3000 },
      { line: [11, 12, 18, 19], say: 't = 0.90 でも正確さは同じですが、人の対応が必要なチケットが 1 件増えます：<b>' + thou(TR[3].cost) + ' 分</b>。高ければ良いとは限りません。', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 3);
      }, wait: 3000 },
      { line: [21, 22, 23, 24], say: 'コストが最も低いものを選びます：<b>t = ' + f2(TR[TR_BEST].t) + '</b>。1,000 件あたりのスタッフ作業時間は ' + thou(TR[TR_BEST].cost) + ' 分です（すべて自動なら ' + thou(TR[0].cost) + ' 分）。', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, TR_BEST);
        TR.forEach(function (q, j) { a.show(P + 'tr-b' + j); a.css(P + 'tr-b' + j + 'f', 'width', (q.cost / TR_MAX * 100).toFixed(1) + '%'); });
        tone(a, P + 'tr-b' + TR_BEST, 'green');
      }, wait: 3400 },
      { line: [24], say: '10 件のチケットはあくまでスケッチです。数百件のラベル付きチケットでしきい値を確かめ、毎月見直しましょう。', run: function (a) {
        a.show(P + 'tr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Mining product reviews by aspect ======================= */
  var RV_POS = ['fast', 'great'];
  var RV_NEG = ['leak', 'leaks', 'stiff', 'cracked', 'slow'];
  var RV_NOT = ['not', 'never', 'no'];
  var RV_ASP = { boils: 'speed', heats: 'speed', lid: 'lid', price: 'price', delivery: 'delivery' };
  var RV_KEYS = ['lid', 'delivery', 'speed', 'price'];
  /* each review: star rating and its clauses; w = the clause's words (fixed keys, not display text) */
  var RV = [
    { s: 5, c: [{ x: 'boils fast', w: ['boils', 'fast'] }, { x: 'great price', w: ['great', 'price'] }] },
    { s: 4, c: [{ x: 'lid leaks', w: ['lid', 'leaks'] }, { x: 'heats fast', w: ['heats', 'fast'] }] },
    { s: 5, c: [{ x: 'great price', w: ['great', 'price'] }, { x: 'delivery was slow', w: ['delivery', 'was', 'slow'] }] },
    { s: 4, c: [{ x: 'lid is stiff', w: ['lid', 'is', 'stiff'] }, { x: 'boils fast', w: ['boils', 'fast'] }] },
    { s: 2, c: [{ x: 'lid cracked', w: ['lid', 'cracked'] }, { x: 'delivery was slow', w: ['delivery', 'was', 'slow'] }] },
    { s: 4, c: [{ x: 'lid does not leak', w: ['lid', 'does', 'not', 'leak'] }, { x: 'great price', w: ['great', 'price'] }] }
  ];
  var rvPol = function (words, useNot) {
    var s = 0, flip = 1;
    words.forEach(function (w) {
      if (useNot && RV_NOT.indexOf(w) >= 0) flip = -1;
      else if (RV_POS.indexOf(w) >= 0) { s += flip; flip = 1; }
      else if (RV_NEG.indexOf(w) >= 0) { s -= flip; flip = 1; }
    });
    return s;
  };
  var rvAsp = function (words) {
    for (var i = 0; i < words.length; i++) if (RV_ASP[words[i]]) return RV_ASP[words[i]];
    return null;
  };
  var rvTable = function (useNot) {
    var t = {};
    RV_KEYS.forEach(function (k) { t[k] = { p: 0, n: 0 }; });
    RV.forEach(function (r) {
      r.c.forEach(function (c) {
        var asp = rvAsp(c.w), s = rvPol(c.w, useNot);
        if (!asp) return;
        if (s > 0) t[asp].p++;
        if (s < 0) t[asp].n++;
      });
    });
    return t;
  };
  var RV_AVG = RV.reduce(function (s, r) { return s + r.s; }, 0) / RV.length;
  var RV_HI = RV.filter(function (r) { return r.s >= 4; }).length;
  var RV_T = [rvTable(false), rvTable(true)];
  var RV_NEGALL = RV_KEYS.reduce(function (s, k) { return s + RV_T[1][k].n; }, 0);
  var RV_ALERT = RV_KEYS.filter(function (k) {
    var n = RV_T[1][k].p + RV_T[1][k].n;
    return n >= 3 && RV_T[1][k].n / n > 0.5;
  });
  var RV_LIDN = RV_T[1].lid.p + RV_T[1].lid.n;
  if (RV_AVG !== 4 || RV_HI !== 5 || RV_T[0].lid.n !== 4 || RV_T[0].lid.p !== 0 || RV_T[1].lid.n !== 3 || RV_T[1].lid.p !== 1 ||
      RV_T[1].delivery.n !== 2 || RV_T[1].speed.p !== 3 || RV_T[1].price.p !== 3 || RV_NEGALL !== 5 ||
      RV_ALERT.join() !== 'lid') throw new Error('np-review-analysis: data');
  var RV_FIX = [5, 0];                     /* review 6, clause 1: "lid does not leak" */
  var RV_ASPT = { lid: 'red', delivery: 'amber', speed: 'blue', price: 'purple' };

  var rvStars = function (s) { return '★★★★★'.slice(0, s) + '<span class="dnl-p-off">' + '★★★★★'.slice(s) + '</span>'; };
  var rvRow = function (r, k) {
    return I(P + 'rv-r' + k, 20, 40 + k * 52, '<span class="dnl-p-st">' + rvStars(r.s) + '</span>' +
      r.c.map(function (c, j) {
        var asp = rvAsp(c.w);
        return '<span class="dnl-p-cl gray" id="' + P + 'rv-c' + k + j + '"><b>' + c.x + '</b>' +
          '<small class="dnl-p-at ' + (asp ? RV_ASPT[asp] : '') + '">' + (asp || '') + '</small></span>';
      }).join(''), { w: 450, h: 44, cls: 'dnl-p-rev hidden' });
  };
  var rvAspRow = function (k) {
    return '<div class="dnl-p-arow ' + RV_ASPT[k] + '"><b>' + k + '</b>' +
      '<span class="dnl-p-stack"><i class="dnl-p-sp" id="' + P + 'rv-p' + k + '"></i><i class="dnl-p-sn" id="' + P + 'rv-n' + k + '"></i></span>' +
      '<em id="' + P + 'rv-v' + k + '">–</em></div>';
  };
  var rvTone = function (a, useNot) {
    RV.forEach(function (r, k) {
      r.c.forEach(function (c, j) {
        var s = rvPol(c.w, useNot);
        tone(a, P + 'rv-c' + k + j, s > 0 ? 'green' : s < 0 ? 'red' : 'gray');
      });
    });
  };
  var rvFill = function (a, useNot) {
    var t = RV_T[useNot ? 1 : 0];
    a.show(P + 'rv-tab');
    RV_KEYS.forEach(function (k) {
      var n = t[k].p + t[k].n;
      a.css(P + 'rv-p' + k, 'width', (t[k].p / 4 * 100) + '%');
      a.css(P + 'rv-n' + k, 'width', (t[k].n / 4 * 100) + '%');
      a.set(P + 'rv-v' + k, t[k].p + '+ ' + t[k].n + '− / ' + n);
    });
  };

  S.push({
    level: 'pro', id: 'np-review-analysis', title: '商品レビューの分析', pillar: '分析', file: 'aspects.py',
    tag: '平均 4 つ星でも、1 つの部品の不具合が隠れていることがあります。レビューを<b>観点（aspect）</b>に分けてそれぞれをスコア付けし、合計を信用する前に抜き取りで確認します。',
    code: [
      'POS = {"fast", "great"}',
      'NOT = {"not", "never", "no"}',
      'NEG = {"leak", "leaks", "stiff",',
      '       "cracked", "slow"}',
      'ASPECT = {"boils": "speed", "lid": "lid",',
      '    "heats": "speed", "price": "price",',
      '    "delivery": "delivery"}',
      '',
      'def polarity(words):',
      '    s, flip = 0, 1',
      '    for w in words:',
      '        if w in NOT: flip = -1',
      '        elif w in POS: s += flip; flip = 1',
      '        elif w in NEG: s -= flip; flip = 1',
      '    return s',
      'pos, neg = Counter(), Counter()',
      'for review in reviews:     # 6, avg 4.0',
      '    for clause in review.split(","):',
      '        ws = clause.lower().split()',
      '        s = polarity(ws)',
      '        for a in {ASPECT[w] for w in ws',
      '                  if w in ASPECT}:',
      '            pos[a] += s > 0; neg[a] += s < 0',
      'alerts = [a for a in neg if neg[a] >= 3',
      '          and neg[a] > pos[a]]'
    ].join('\n'),
    html: svg() +
      I(P + 'rv-hl', 20, 14, 'Aero kettle · レビュー 6 件', { cls: 'label hidden' }) +
      RV.map(rvRow).join('') +
      I(P + 'rv-avg', 494, 40, '<div class="hd">星評価</div>' +
        '<div class="field"><i>平均</i><b>' + RV_AVG.toFixed(1) + ' ★</b></div>' +
        '<div class="field"><i>4★ 以上</i><b>' + RV_HI + ' / ' + RV.length + '</b></div>', { w: 286, cls: 'card amber hidden' }) +
      I(P + 'rv-alert', 494, 40, '<div class="hd">週次アラートルール</div>' +
        '<div class="field"><i>lid · ' + RV_T[1].lid.n + ' / ' + RV_LIDN + ' 件が否定的</i><b>アラート</b></div>' +
        '<div class="field"><i>delivery · ' + RV_T[1].delivery.n + ' 件の言及</i><b>要監視</b></div>', { w: 286, cls: 'card red dnl-p-kv hidden' }) +
      I(P + 'rv-tab', 494, 170, '<div class="hd">観点 · 肯定 / 否定</div>' + RV_KEYS.map(rvAspRow).join(''),
        { w: 286, cls: 'card blue hidden' }) +
      moral('rv-moral', 398, '観点ごとに数え、数字を信用する前にサンプルを読む'),
    steps: [
      { line: [16], say: 'Kestrel のベストセラー <b>Aero kettle</b> に新しいレビューが 6 件付きました。平均は <b>' + RV_AVG.toFixed(1) + ' つ星</b>で、6 件中 ' + RV_HI + ' 件が 4★ 以上です。問題なさそうに見えます。', run: function (a) {
        a.show(P + 'rv-hl');
        RV.forEach(function (r, k) { a.later(k * 120, function () { a.show(P + 'rv-r' + k); }); });
        a.later(700, function () { a.show(P + 'rv-avg'); });
      }, wait: 3000 },
      { line: [4, 5, 6, 17, 18, 20, 21], say: '各レビューを節に分け、キーワードリストを使って、それぞれの節が話している商品の<b>観点</b>をタグ付けします。', run: function (a) {
        a.add(ids('rv-r', range(6)), 'dnl-p-tagged');
      }, wait: 2800 },
      { line: [0, 2, 3, 8, 9, 10, 12, 13, 14, 19], say: '各節を小さな単語リストでスコア付けします：「fast」や「great」は <b>+1</b>、「leaks」「stiff」「slow」などは <b>−1</b> …', run: function (a) {
        a.add(ids('rv-r', range(6)), 'dnl-p-tagged'); rvTone(a, false);
      }, wait: 2800 },
      { line: [15, 20, 21, 22], say: '観点ごとに数えます。lid（蓋）は <b>' + RV_T[0].lid.n + ' / ' + RV_T[0].lid.n + '</b> 件の言及で否定的です。speed と price はすべて肯定的です。', run: function (a) {
        rvTone(a, false); rvFill(a, false);
      }, wait: 2800 },
      { line: [8, 13], say: '報告する前に<b>サンプルを読み</b>ましょう。“lid does not leak” は褒め言葉なのに、スコアは苦情を示しています。「leak」を数えて「not」を無視したからです。', run: function (a) {
        rvTone(a, false); rvFill(a, false);
        a.add(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'glow');
        a.flash(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'shake');
      }, wait: 3200 },
      { line: [1, 11, 12, 13], say: '修正：<b>否定語</b>が次の感情語を反転させるようにします。この節は肯定になり、lid の行は次のようになります：<b>' + RV_T[1].lid.p + '+ ' + RV_T[1].lid.n + '−</b>.', run: function (a) {
        a.rm(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'glow');
        rvTone(a, true); rvFill(a, true);
        a.flash(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'changed');
      }, wait: 3000 },
      { line: [15, 22], say: '星の平均がこれを隠していました：lid の苦情は <b>' + RV_T[1].lid.n + ' / ' + RV_NEGALL + '</b> 件で、6 件中 4 件のレビューで言及されています。', run: function (a) {
        rvTone(a, true); rvFill(a, true);
        RV.forEach(function (r, k) {
          r.c.forEach(function (c, j) { if (rvAsp(c.w) !== 'lid') a.add(P + 'rv-c' + k + j, 'dim'); });
        });
      }, wait: 3000 },
      { line: [23, 24], say: '週次のルールは、ある観点に苦情が 3 件以上あり、言及の半分超が否定的なときに<b>アラート</b>を出します。lid はアラート。delivery はまだ 2 件なので様子見です。', run: function (a) {
        rvTone(a, true); rvFill(a, true);
        a.rm(ids('rv-c', [0, 1, 2, 3, 4, 5].reduce(function (l, k) { return l.concat([k + '0', k + '1']); }, [])), 'dim');
        a.hide(P + 'rv-avg'); a.show(P + 'rv-alert');
      }, wait: 3200 },
      { line: [23, 24], say: '商品チームが lid についてサプライヤーに問い合わせます。来月、同じスクリプトで修正が効いたかどうかがわかります。', run: function (a) {
        a.show(P + 'rv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Multilingual help-centre search ======================= */
  /* articles and test queries; kw = index words (fixed keys), ang = direction in a 2-D sketch of
     the embedding space (cosine depends only on the angle) */
  var MA = [
    { n: 'returns', kw: ['return', 'an', 'item'], ang: 10, lx: -8, ly: -38 },
    { n: 'track', kw: ['track', 'your', 'parcel'], ang: 60, lx: 60, ly: -10 },
    { n: 'address', kw: ['change', 'delivery', 'address'], ang: 100, lx: 0, ly: -30 },
    { n: 'password', kw: ['reset', 'your', 'password'], ang: 150, lx: 10, ly: -30 }
  ];
  var MQ = [
    { x: 'how do I return an item', l: 'EN', kw: ['how', 'do', 'i', 'return', 'an', 'item'], want: 0, ang: 4 },
    { x: 'where is my parcel', l: 'EN', kw: ['where', 'is', 'my', 'parcel'], want: 1, ang: 52 },
    { x: 'forgot my password', l: 'EN', kw: ['forgot', 'my', 'password'], want: 3, ang: 158 },
    { x: '返品したい', l: 'JA', kw: ['返品したい'], want: 0, ang: 24 },
    { x: '荷物はどこ', l: 'JA', kw: ['荷物はどこ'], want: 1, ang: 82 },
    { x: 'パスワードを忘れた', l: 'JA', kw: ['パスワードを忘れた'], want: 3, ang: 136 }
  ];
  var rad = function (d) { return d * Math.PI / 180; };
  var msCos = function (q, a) { return Math.cos(rad(q.ang - a.ang)); };
  var msKey = function (q) {
    var n = MA.map(function (a) { return a.kw.filter(function (w) { return q.kw.indexOf(w) >= 0; }).length; });
    var m = Math.max.apply(null, n);
    return m ? [n.indexOf(m)] : [];
  };
  var msVec = function (q) {
    return range(MA.length).sort(function (i, j) { return msCos(q, MA[j]) - msCos(q, MA[i]); });
  };
  var msHit = function (f, k) {
    return MQ.filter(function (q) { return f(q).slice(0, k).indexOf(q.want) >= 0; }).length;
  };
  var MS_KW = MQ.map(function (q) { return msKey(q).indexOf(q.want) === 0; });
  var MS_V = MQ.map(function (q) { return msVec(q)[0] === q.want; });
  var MS_H = [msHit(msKey, 1), msHit(msVec, 1), msHit(msVec, 3)];
  var MS_MISS = 4;                                   /* q5 荷物はどこ */
  var MS_C = msVec(MQ[MS_MISS]).map(function (i) { return [i, msCos(MQ[MS_MISS], MA[i])]; });
  if (MS_H.join() !== '3,5,6' || MS_KW.join() !== 'true,true,true,false,false,false' || MS_V.indexOf(false) !== MS_MISS ||
      MS_C[0][0] !== 2 || MS_C[1][0] !== 1 || f2(MS_C[0][1]) !== '0.95' || f2(MS_C[1][1]) !== '0.93') throw new Error('np-multilingual-search: data');

  var MO = [228, 366], MRA = 205, MRQ = 128;
  var mxy = function (ang, r) { return [Math.round(MO[0] + Math.cos(rad(ang)) * r), Math.round(MO[1] - Math.sin(rad(ang)) * r)]; };
  var MS_ROWY = function (k) { return 46 + k * 34; };
  var msRow = function (q, k) {
    return I(P + 'ms-q' + k, 470, MS_ROWY(k), '<b class="dnl-p-qn">q' + (k + 1) + '</b><span class="dnl-p-qt">' + q.x + '</span>' +
      '<i class="dnl-p-lg">' + q.l + '</i><span class="dnl-p-hit" id="' + P + 'ms-k' + k + '">–</span>' +
      '<span class="dnl-p-hit" id="' + P + 'ms-v' + k + '">–</span>', { w: 312, h: 28, cls: 'dnl-p-qrow gray hidden' });
  };
  var msMark = function (a, id, ok) { a.text(id, ok ? '✓' : '✗'); tone(a, id, ok ? 'green' : 'red'); };
  var msKwFill = function (a, rows) { rows.forEach(function (k) { msMark(a, P + 'ms-k' + k, MS_KW[k]); }); };
  var msVecFill = function (a) {
    MQ.forEach(function (q, k) {
      msMark(a, P + 'ms-v' + k, MS_V[k]);
      a.draw(P + 'ms-l' + k);
      tone(a, P + 'ms-l' + k, MS_V[k] ? 'green' : 'red');
    });
  };
  var msTot = function (a, which) {
    a.show(P + 'ms-tot');
    a.set(P + 'ms-tk', MS_H[0] + '/6 · ' + pct(MS_H[0] / 6));
    if (which > 0) a.set(P + 'ms-tv', MS_H[1] + '/6 · ' + pct(MS_H[1] / 6));
  };

  S.push({
    level: 'pro', id: 'np-multilingual-search', title: '多言語ヘルプ検索', pillar: '探索', file: 'search.py',
    tag: 'Kestrel は英語のヘルプページしかないまま日本に進出します。小さなテストセットで<b>キーワード</b>検索と<b>多言語埋め込み</b>検索を測定し、判断します。',
    code: [
      'import numpy as np',
      '# Kestrel help centre: English only',
      'ARTS = ["Return an item",',
      '        "Track your parcel",',
      '        "Change delivery address",',
      '        "Reset your password"]',
      'TESTS = [("how do I return an item", 0),',
      '         ("where is my parcel", 1),',
      '         ("forgot my password", 3),',
      '         ("返品したい", 0), ("荷物はどこ", 1),',
      '         ("パスワードを忘れた", 3)]',
      'def keyword(q):          # word overlap',
      '    qs = set(q.lower().split())',
      '    n = [len(qs & set(a.lower().split()))',
      '         for a in ARTS]',
      '    return [np.argmax(n)] if max(n) else []',
      'A = embed(ARTS)    # multilingual, unit',
      'def vector(q):           # by cosine',
      '    cos = A @ embed([q])[0]',
      '    return list(np.argsort(-cos))',
      '',
      'def hit(search, k=1):',
      '    return np.mean([w in search(q)[:k]',
      '                    for q, w in TESTS])',
      '# keyword .50 · vector .83 · vector@3 1.0'
    ].join('\n'),
    html: svg(
      '<path id="' + P + 'ms-arc" class="dnl-p-arc dnl-p-hide" d="M ' + (MO[0] + MRA) + ' ' + MO[1] + ' A ' + MRA + ' ' + MRA + ' 0 0 0 ' + (MO[0] - MRA) + ' ' + MO[1] + '"/>' +
      '<path id="' + P + 'ms-base" class="dnl-p-arc dnl-p-hide" d="M ' + (MO[0] - MRA - 10) + ' ' + MO[1] + ' L ' + (MO[0] + MRA + 10) + ' ' + MO[1] + '"/>' +
      MA.map(function (m, i) {
        var p = mxy(m.ang, MRA);
        return wire(P + 'ms-ray' + i, 'M ' + MO[0] + ' ' + MO[1] + ' L ' + p[0] + ' ' + p[1], { marker: 'none', cls: 'dnl-p-ray' });
      }).join('') +
      MQ.map(function (q, k) {
        var s = mxy(q.ang, MRQ), e = mxy(MA[msVec(q)[0]].ang, MRA - 9);
        return wire(P + 'ms-l' + k, 'M ' + s[0] + ' ' + s[1] + ' L ' + e[0] + ' ' + e[1], { marker: 'none', cls: 'dnl-p-near' });
      }).join('')
    ) +
      I(P + 'ms-pl', 20, 14, '意味空間 · 埋め込みの 2 次元スケッチ', { cls: 'label hidden' }) +
      MA.map(function (m, i) {
        var p = mxy(m.ang, MRA);
        return I(P + 'ms-a' + i, p[0] - 9, p[1] - 9, '', { w: 18, h: 18, cls: 'dnl-p-dot blue hidden' }) +
          I(P + 'ms-al' + i, p[0] - 45 + m.lx, p[1] + m.ly, m.n, { w: 90, h: 20, cls: 'dnl-p-alab hidden' });
      }).join('') +
      MQ.map(function (q, k) {
        var p = mxy(q.ang, MRQ);
        return I(P + 'ms-d' + k, p[0] - 6, p[1] - 6, '', { w: 12, h: 12, cls: 'dnl-p-dot ' + (q.l === 'EN' ? 'amber' : 'purple') + ' hidden' }) +
          I(P + 'ms-dl' + k, p[0] + 8, p[1] - 20, 'q' + (k + 1), { cls: 'dnl-p-qlab hidden' });
      }).join('') +
      I(P + 'ms-hd', 470, 22, '<b class="dnl-p-qn"></b><span class="dnl-p-qt">テストクエリ</span><i class="dnl-p-lg"></i>' +
        '<span class="dnl-p-hit">kw</span><span class="dnl-p-hit">vec</span>', { w: 312, h: 18, cls: 'dnl-p-qrow dnl-p-head hidden' }) +
      MQ.map(msRow).join('') +
      I(P + 'ms-tot', 470, MS_ROWY(6) + 2, '<b class="dnl-p-qn"></b><span class="dnl-p-qt">hit@1</span>' +
        '<span class="dnl-p-tot" id="' + P + 'ms-tk">–</span><span class="dnl-p-tot" id="' + P + 'ms-tv">–</span>',
        { w: 312, h: 28, cls: 'dnl-p-qrow dnl-p-sum hidden' }) +
      I(P + 'ms-dbg', 470, 292, '<div class="hd">q5 · ' + MQ[MS_MISS].x + ' (where is my parcel?)</div>' +
        '<div class="field"><i>cos → ' + MA[MS_C[0][0]].n + '</i><b>' + f2(MS_C[0][1]) + '</b></div>' +
        '<div class="field"><i>cos → ' + MA[MS_C[1][0]].n + ' (正解)</i><b>' + f2(MS_C[1][1]) + '</b></div>', { w: 312, cls: 'card red dnl-p-kv hidden' }) +
      I(P + 'ms-dec', 470, 292, '<div class="hd">判断</div>' +
        '<div class="field"><i>ベクトル · 上位 3 件を表示</i><b>hit@3 = ' + pct(MS_H[2] / 6) + '</b></div>' +
        '<div class="field"><i>次に</i><b>取りこぼしをテストとして記録</b></div>', { w: 312, cls: 'card green dnl-p-kv hidden' }) +
      moral('ms-moral', 398, '言語をまたいで意味で検索し、実際のクエリで測定する'),
    steps: [
      { line: [6, 7, 8, 9, 10], say: 'Kestrel は日本に進出しますが、ヘルプセンターには英語の記事が 4 本しかありません。チームは<b>テストクエリを 6 件</b>（英語 3 件、日本語 3 件）作り、それぞれに正しい記事を対応させます。', run: function (a) {
        a.show(P + 'ms-hd');
        MQ.forEach(function (q, k) { a.later(k * 110, function () { a.show(P + 'ms-q' + k); }); });
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15], say: '今の検索は<b>キーワードの重なり</b>です。英語のクエリはタイトルと単語を共有するので、3 件とも正しいページが見つかります。', run: function (a) {
        msKwFill(a, [0, 1, 2]);
      }, wait: 2800 },
      { line: [9, 10, 15], say: '日本語のクエリは英語のタイトルと<b>共通の単語がない</b>ため、結果が出ません。キーワードの hit@1：<b>' + MS_H[0] + ' / 6 = ' + pct(MS_H[0] / 6) + '</b>.', run: function (a) {
        msKwFill(a, range(6)); msTot(a, 0);
      }, wait: 3000 },
      { line: [16], say: '<b>多言語埋め込み</b>モデルは、どの言語のテキストも 1 つの空間に写し、そこでは向きが意味を表します。これが 4 本の記事です。', run: function (a) {
        a.show(P + 'ms-pl'); a.rm(P + 'ms-arc ' + P + 'ms-base', 'dnl-p-hide');
        MA.forEach(function (m, i) { a.draw(P + 'ms-ray' + i); a.show(P + 'ms-a' + i + ' ' + P + 'ms-al' + i); });
      }, wait: 3000 },
      { line: [17, 18], say: '各クエリは、言語に関係なく同じ意味のページの近くに置かれます。q1 と q4 はどちらも <b>returns</b> の方向を向いています。', run: function (a) {
        MQ.forEach(function (q, k) { a.later(k * 120, function () { a.show(P + 'ms-d' + k + ' ' + P + 'ms-dl' + k); }); });
      }, wait: 3000 },
      { line: [17, 18, 19, 21, 22, 23], say: 'コサインが最も高い記事を返します。ベクトルの hit@1：<b>' + MS_H[1] + ' / 6 = ' + pct(MS_H[1] / 6) + '</b>。改善前は ' + pct(MS_H[0] / 6) + '.', run: function (a) {
        msVecFill(a); msTot(a, 1);
      }, wait: 3000 },
      { line: [18, 19], say: '見落としをデバッグします。q5（“where is my parcel?”）は <b>address</b>（' + f2(MS_C[0][1]) + '）のほうが <b>track</b>（' + f2(MS_C[1][1]) + '）よりわずかに近く、ほぼ同点です。', run: function (a) {
        msVecFill(a); msTot(a, 1);
        a.show(P + 'ms-dbg'); a.add(P + 'ms-q' + MS_MISS, 'glow'); tone(a, P + 'ms-q' + MS_MISS, 'red');
      }, wait: 3200 },
      { line: [21, 22, 23, 24], say: '<b>上位 3 件</b>を表示すれば、正しいページは必ず含まれます：hit@3 = <b>' + pct(MS_H[2] / 6) + '</b>。これでリリースし、記録された見落としはすべてテストセットに追加します。', run: function (a) {
        a.hide(P + 'ms-dbg'); a.show(P + 'ms-dec');
        a.rm(P + 'ms-q' + MS_MISS, 'glow'); tone(a, P + 'ms-q' + MS_MISS, 'gray');
      }, wait: 3200 },
      { line: [24], say: '6 件のクエリは出発点です。両方の言語の実際の検索ログからセットを増やしましょう。', run: function (a) {
        a.show(P + 'ms-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Redacting personal data ======================= */
  /* chat lines as segments: [text] or [spanIndex, text] */
  var PX = [
    { g: 1, by: 'ner', s: 0.98, tag: 'NAME' },     /* 0 Mia Tanaka */
    { g: 1, by: 'rx', tag: 'EMAIL' },              /* 1 email */
    { g: 1, by: 'rx', tag: 'PHONE' },              /* 2 phone */
    { g: 1, by: 'ner', s: 0.91, tag: 'ADDRESS' },  /* 3 address */
    { g: 0, by: 'ner', s: 0.84, tag: 'NAME' },     /* 4 "Jordan" kettle model */
    { g: 0, by: 'ner', s: 0.57, tag: 'NAME' },     /* 5 "Nova" cup model */
    { g: 1, by: 'ner', s: 0.62, tag: 'NAME' }      /* 6 neighbour ken */
  ];
  var PL = [
    [['Hi, I am '], [0, 'Mia Tanaka'], [', order 5521 is late.']],
    [['Mail '], [1, 'mia.t@mail.example'], [' or call '], [2, '090-1234-5678'], ['.']],
    [['Please ship to '], [3, '4-2 Hana St, Sendai'], ['.']],
    [['My '], [4, 'Jordan'], [' kettle and '], [5, 'Nova'], [' cup broke.']],
    [['My neighbour '], [6, 'ken'], [' signed for the box.']]
  ];
  var PX_LEAK = 100, PX_OVER = 1;
  var PCFG = [null, { rx: true, t: 9 }, { rx: true, t: 0.8 }, { rx: true, t: 0.5 }];
  var pxFound = function (sp, c) { return !!c && (sp.by === 'rx' ? c.rx : sp.s >= c.t); };
  var PSC = PCFG.map(function (c) {
    if (!c) return null;
    var tp = 0, fn = 0, fp = 0;
    PX.forEach(function (sp) {
      var f = pxFound(sp, c);
      if (f && sp.g) tp++; else if (!f && sp.g) fn++; else if (f) fp++;
    });
    return { tp: tp, fn: fn, fp: fp, rec: tp / (tp + fn), prec: tp / (tp + fp), cost: fn * PX_LEAK + fp * PX_OVER };
  });
  var PX_GOLD = PX.filter(function (sp) { return sp.g; }).length;
  if (PX_GOLD !== 5 || PSC[1].tp !== 2 || PSC[1].cost !== 300 || PSC[2].tp !== 4 || PSC[2].fp !== 1 || PSC[2].cost !== 101 ||
      PSC[3].tp !== 5 || PSC[3].fp !== 2 || PSC[3].cost !== 2 || f2(PSC[3].prec) !== '0.71') throw new Error('np-pii-redaction: data');

  var pxLine = function (segs) {
    return '<p class="dnl-p-msg">' + segs.map(function (s) {
      if (s.length === 1) return s[0];
      var sp = PX[s[0]], id = P + 'px-s' + s[0];
      return '<mark class="dnl-p-pii" id="' + id + '"><span class="dnl-p-pt">' + s[1] + '</span>' +
        '<span class="dnl-p-pr">[' + sp.tag + ']</span>' +
        (sp.by === 'ner' ? '<sup class="dnl-p-sc">' + pr(sp.s) + '</sup>' : '') + '</mark>';
    }).join('') + '</p>';
  };
  var PX_ALL = range(PX.length);
  /* set every span's look for config c (0 = none … 3 = regex + NER at 0.5) */
  var pxApply = function (a, c) {
    var cfg = PCFG[c];
    PX.forEach(function (sp, k) {
      var id = P + 'px-s' + k, f = pxFound(sp, cfg);
      a.rm(id, 'dnl-p-ok dnl-p-leak dnl-p-over');
      if (!cfg) return;
      if (f && sp.g) a.add(id, 'dnl-p-ok');
      else if (sp.g) a.add(id, 'dnl-p-leak');
      else if (f) a.add(id, 'dnl-p-over');
    });
    if (!cfg) return;
    var r = PSC[c];
    a.show(P + 'px-card');
    a.set(P + 'px-ft', c === 1 ? 'regex のみ' : 'regex + NER ≥ ' + f2(cfg.t));
    a.set(P + 'px-fk', r.tp + ' / ' + PX_GOLD);
    a.set(P + 'px-fl', String(r.fn)); tone(a, P + 'px-fl', r.fn ? 'red' : 'green');
    a.set(P + 'px-fo', String(r.fp)); tone(a, P + 'px-fo', r.fp ? 'amber' : 'green');
    a.set(P + 'px-fr', pct(r.rec)); a.set(P + 'px-fp', pct(r.prec));
  };

  S.push({
    level: 'pro', id: 'np-pii-redaction', title: '個人データのマスキング', pillar: 'プライバシー', file: 'redact.py',
    tag: 'チャットログを社外に出す前に、名前、メール、電話番号、住所をマスクします。ラベル付きのチャットで<b>再現率</b>を測り、見落としのコストに基づいてしきい値を決めます。',
    code: [
      'import re',
      'EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.\\w+")',
      'PHONE = re.compile(r"\\d{3}-\\d{4}-\\d{4}")',
      'LEAK, OVER = 100, 1    # cost per error',
      'def find(text, ner, t):',
      '    hits = {m.span() for p in (EMAIL, PHONE)',
      '             for m in p.finditer(text)}',
      '    for e in ner(text):  # names, places',
      '        if e.score >= t:',
      '            hits.add(e.span)',
      '    return hits',
      '',
      'def score(found, gold):  # gold: labelled',
      '    tp = len(found & gold)',
      '    fn = len(gold - found)    # leaked',
      '    fp = len(found - gold)    # over-masked',
      '    cost = fn * LEAK + fp * OVER',
      '    return (tp / len(gold),',
      '            tp / len(found), cost)',
      '',
      'for t in (9, 0.8, 0.5):     # 9 = no NER',
      '    print(t, score(find(log, ner, t), GOLD))',
      '# 9 (0.4, 1.0, 300)   0.8 (0.8, 0.8, 101)',
      '# 0.5 (1.0, 0.71, 2)  -> use t = 0.5',
      'safe = redact(log, find(log, ner, 0.5))'
    ].join('\n'),
    html: svg() +
      I(P + 'px-log', 20, 30, '<div class="hd">chat_0912.txt · ベンダーと共有予定</div>' + PL.map(pxLine).join(''),
        { w: 470, cls: 'card gray dnl-p-chat hidden' }) +
      I(P + 'px-leg', 20, 244, '<span class="dnl-p-lk dnl-p-g">ラベル付き PII</span><span class="dnl-p-lk dnl-p-ok">マスク済み</span>' +
        '<span class="dnl-p-lk dnl-p-leak">漏えい</span><span class="dnl-p-lk dnl-p-over">過剰マスク</span>', { w: 470, cls: 'dnl-p-legend hidden' }) +
      I(P + 'px-cost', 20, 280, '<div class="hd">コストのルール</div>' +
        '<div class="field"><i>漏えい 1 件（プライバシー侵害）</i><b>' + PX_LEAK + '</b></div>' +
        '<div class="field"><i>余分なマスク 1 件（情報の欠落）</i><b>' + PX_OVER + '</b></div>', { w: 470, cls: 'card amber dnl-p-kv hidden' }) +
      I(P + 'px-card', 510, 30, '<div class="hd">ラベルと照合したスコア</div>' +
        '<div class="field"><i>検出器</i><b id="' + P + 'px-ft">–</b></div>' +
        '<div class="field"><i>マスクした PII</i><b id="' + P + 'px-fk">–</b></div>' +
        '<div class="field"><i>漏えい</i><b id="' + P + 'px-fl">–</b></div>' +
        '<div class="field"><i>過剰マスク</i><b id="' + P + 'px-fo">–</b></div>' +
        '<div class="field"><i>再現率</i><b id="' + P + 'px-fr">–</b></div>' +
        '<div class="field"><i>適合率</i><b id="' + P + 'px-fp">–</b></div>', { w: 270, cls: 'card blue dnl-p-kv hidden' }) +
      I(P + 'px-cmp', 510, 280, '<div class="hd">総コスト</div>' +
        '<div class="field" id="' + P + 'px-c2"><i>NER ≥ 0.80</i><b>' + PSC[2].fn + '×' + PX_LEAK + ' + ' + PSC[2].fp + '×' + PX_OVER + ' = ' + PSC[2].cost + '</b></div>' +
        '<div class="field" id="' + P + 'px-c3"><i>NER ≥ 0.50</i><b>' + PSC[3].fn + '×' + PX_LEAK + ' + ' + PSC[3].fp + '×' + PX_OVER + ' = ' + PSC[3].cost + '</b></div>',
        { w: 270, cls: 'card green dnl-p-kv hidden' }) +
      moral('px-moral', 398, 'プライバシーでは、見落としは余分なマスクよりはるかに高くつく：再現率を重視して調整する'),
    steps: [
      { line: [24], say: 'Kestrel は分析ベンダーに 50,000 件のサポートチャットを分析してもらいたいと考えています。契約には「<b>個人データ</b>を社外に出してはならない」とあります。', run: function (a) {
        a.show(P + 'px-log');
      }, wait: 2800 },
      { line: [12], say: 'まず、人がサンプルに手作業で<b>ラベル</b>を付けます。このチャットには <b>' + PX_GOLD + '</b> 件の個人情報があります：名前、メール、電話番号、住所、そして隣人の名前です。', run: function (a) {
        a.add(ids('px-s', PX_ALL.filter(function (k) { return PX[k].g; })), 'dnl-p-g');
        a.show(P + 'px-leg');
      }, wait: 3000 },
      { line: [1, 2, 4, 5, 6], say: '正規表現は決まった形式を捉えます：<b>メール</b>と<b>電話番号</b>です。再現率はわずか <b>' + pct(PSC[1].rec) + '</b>。名前や住所にはパターンがないからです。', run: function (a) {
        pxApply(a, 1);
      }, wait: 3000 },
      { line: [7], say: '<b>固有表現</b>モデルは名前や場所を、それぞれ確信度スコア付きで見つけます。2 つの商品名も疑わしいと判断しています。', run: function (a) {
        pxApply(a, 1); a.add(P + 'px-log', 'dnl-p-scores');
      }, wait: 2800 },
      { line: [7, 8, 9, 13, 14, 15], say: 'スコア ≥ 0.80 のエンティティを残します：再現率 <b>' + pct(PSC[2].rec) + '</b>、適合率 ' + pct(PSC[2].prec) + '.', run: function (a) {
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 2);
      }, wait: 2800 },
      { line: [14, 15], say: 'エラーをデバッグします。小文字の “ken” はスコアが 0.62 しかないので<b>漏えい</b>します。“Jordan” はケトルの型番なので、マスクは<b>不要</b>でした。', run: function (a) {
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 2);
        a.add(P + 'px-s6', 'glow'); a.flash(P + 'px-s6', 'shake');
      }, wait: 3200 },
      { line: [8, 9, 13, 14, 15], say: 'しきい値を 0.50 に下げると、“ken” を捉えますが、別の商品 “Nova” も捉えます。再現率 <b>' + pct(PSC[3].rec) + '</b>、適合率 ' + pct(PSC[3].prec) + '.', run: function (a) {
        a.rm(P + 'px-s6', 'glow');
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 3);
      }, wait: 3000 },
      { line: [3, 16, 20, 21, 22, 23], say: 'どちらが良いでしょうか？漏えいはプライバシー侵害ですが、余分なマスクは商品名が隠れるだけです。コストで重み付けすると <b>' + PSC[3].cost + '</b> ＞ <b>' + PSC[2].cost + '</b>：0.50 を選びます。', run: function (a) {
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 3);
        a.show(P + 'px-cost ' + P + 'px-cmp');
        a.add(P + 'px-c3', 'dnl-p-win'); a.add(P + 'px-c2', 'dim');
      }, wait: 3400 },
      { line: [24], say: '各項目は [NAME] や [EMAIL] のような<b>種類付きプレースホルダー</b>に置き換わるので、ベンダーはそこにどんな種類の情報があったかを把握できます。', run: function (a) {
        a.rm(P + 'px-log', 'dnl-p-scores'); pxApply(a, 3);
        a.add(P + 'px-log', 'dnl-p-redacted');
      }, wait: 3200 },
      { line: [24], say: '大量にエクスポートする前には、毎回新しいラベル付きサンプルで再現率を確認し直しましょう。', run: function (a) {
        a.show(P + 'px-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'np-ticket-routing': {
      facts: [
        ['確信度', '最上位クラスの確率。どの<b>チーム</b>かだけでなく、<b>誰</b>がチケットを扱うかを決めるのに使う'],
        ['カバー率と正解率', 'しきい値を上げると自動で送るチケットは減るが、その多くが正解になる'],
        ['コストに基づくしきい値', '各結果にコスト（分、金額）を割り当て、合計が最も低いしきい値を選ぶ'],
        ['キャリブレーション', '確信度 0.8 なら約 80% の確率で正解であるべき。信頼性プロット（reliability plot）で確認する']
      ],
      pitfalls: [
        '10 件のチケットでしきい値を選ぶ：数百件の検証セットを使いましょう。でないと 1 件ごとに率が 10 ポイント動きます。',
        'モデルがキャリブレーションされたままだと思い込む：新商品やキャンペーンで顧客の使う言葉は変わります。',
        '正解率だけを測る：間違ったチームに送られたチケットは、人がさっと見るよりはるかに高くつきます。',
        'クラスの不均衡：チケットの 70% が shipping なら、まれなチーム（返金詐欺）が毎回誤振り分けされても、全体の正解率は問題なく見えます。チームごとの正解率を確認しましょう。',
        'ノイズの多いラベル：担当者が元のタグを直さずにチケットを再振り分けするので、「本当の」ラベルが間違っていることがあります。数字を信用する前にサンプルを監査しましょう。'
      ],
      uses: [
        'ヘルプデスクの振り分け、メールのトリアージ、フィードバックの自動タグ付け。',
        'あらゆる「ヒューマン・イン・ザ・ループ」のシステム：簡単なケースはモデルが、難しいケースは人が扱います。',
        'コンテンツモデレーションのキュー。判断に迷うケースはレビュー担当者に回ります。'
      ],
      interview: [
        { q: '自動化の確信度しきい値はどう選びますか？', a: 'ラベル付きの検証データで、しきい値ごとに自動化される件数とそのうち誤る件数を測り、エラー 1 件と手作業のレビュー 1 件にそれぞれコストを付けて、合計コストが最も低いしきい値を選びます。定期的に見直します。' },
        { q: '確信度 0.9 が 90% の正解を意味しないことがあるのはなぜですか？', a: '多くのモデルは過信または自信不足です。キャリブレーション（たとえば温度スケーリングや等調回帰）を行い、信頼性プロットで確認します。' },
        { q: '確信度の低いチケットはどうしますか？', a: '人に回し、そのラベルを学習データに戻します。まさにモデルが苦手とするケースだからです。' }
      ]
    },
    'np-review-analysis': {
      facts: [
        ['観点ベースの感情分析', 'レビューごとに 1 つのスコアではなく、<b>対象</b>（lid、delivery、price）とそれに対する意見を見つける'],
        ['辞書ベースの手法', '+1 / −1 の単語リストと否定のルール。高速で説明しやすいが、もろい'],
        ['モデルベースの手法', '観点と極性をタグ付けするファインチューニングした Transformer。より正確だが、ラベル付きデータが必要'],
        ['アラートのルール', '怒ったレビュー 1 件でアラートが出ないよう、最低限の言及数を求める']
      ],
      pitfalls: [
        '例を読まずに合計を信用する：1 つのルールのバグ（否定）で、観点全体が反転しました。',
        '皮肉や比較を無視する（“better than the old one, which was awful”）。',
        'ごく少ない件数から割合を報告する：2 件中 2 件が否定的でも、それは傾向ではありません。'
      ],
      uses: [
        'リリースのたびに、部品や機能ごとの苦情を追跡する商品チーム。',
        '食事、サービス、価格、立地に分けたホテルやレストランのレビュー。',
        'ロードマップの指針として、機能ごとにタグ付けしたアプリストアのレビュー。'
      ],
      interview: [
        { q: '星の平均が誤解を招くことがあるのはなぜですか？', a: 'すべての観点を 1 つの数字に混ぜてしまうからです。平均 4 つ星の商品でも、1 つの部品に苦情の大半が集まっていることがあります。観点ごとの件数を見れば、どこに手を打つべきかがわかります。' },
        { q: '辞書ベースの手法で否定はどう扱いますか？', a: '“not” や “never” のような否定語の後に続く感情語の極性を反転させます。通常は短い範囲内か、句読点までに限ります。' },
        { q: '観点ベースの感情分析パイプラインはどう検証しますか？', a: 'ランダムなサンプルに手作業でラベルを付け、観点と極性ごとに適合率と再現率を測り、エラーを読んでルールやモデルのバグを見つけます。' }
      ]
    },
    'np-multilingual-search': {
      facts: [
        ['多言語埋め込み', '多くの言語で学習した 1 つのエンコーダが、同じ意味の文を近いベクトルに写す'],
        ['言語横断検索', 'ある言語でクエリし、別の言語の文書を見つける。翻訳のステップは不要'],
        ['hit@k', '正しい文書が上位 k 件に入っているテストクエリの割合'],
        ['ハイブリッド検索', 'キーワード（BM25）とベクトルのスコアを組み合わせる。正確なコードや商品名では今もキーワードが強い']
      ],
      pitfalls: [
        '英語だけでテストする：対応するすべての言語の実際のクエリからテストセットを作りましょう。',
        '日本語を空白で分割する：日本語には空白がないので、キーワード検索には形態素解析器が必要です。',
        'ほぼ同点の 1 件で判断する：最上位の結果だけでなく、スコアを見ましょう。'
      ],
      uses: [
        '海外の顧客向けのヘルプセンターと FAQ 検索。',
        '異なる言語で書かれた重複チケットの発見。',
        '多言語チャットボットのための検索（RAG）。'
      ],
      interview: [
        { q: 'キーワード検索が言語をまたぐと失敗するのはなぜですか？', a: '完全に同じ単語を照合するので、日本語のクエリは英語のページと単語を共有しないからです。埋め込みは代わりに意味を比べます。' },
        { q: '検索の変更はどう評価しますか？', a: '正しい文書付きの実際のクエリを集め、同じセットで旧システムと新システムの hit@k（または MRR / nDCG）を測り、見落としを確認します。' },
        { q: 'キーワード検索を残すのはどんなときですか？', a: '注文番号、エラーコード、商品名のような正確な識別子のためです。たいていはハイブリッドなランキングの一部として使います。' }
      ]
    },
    'np-pii-redaction': {
      facts: [
        ['PII', '個人を特定できる情報：名前、メール、電話番号、住所、ID、カード番号 …'],
        ['2 つの検出器', '決まった形式にはパターン（regex）、名前や場所には固有表現モデル'],
        ['再現率を優先', '漏えいは侵害だが、余分なマスクは情報が欠けるだけ。だから再現率を重視して調整する'],
        ['種類付きプレースホルダー', '<code>[NAME]</code>、<code>[EMAIL]</code> … に置き換えれば、テキストは分析に使えるまま']
      ],
      pitfalls: [
        'きれいなテキストだけでテストする：実際のチャットには小文字の名前、タイプミス、空白で区切られた数字があります。',
        'マスクしても対応表をデータの横に置いておく：これでは個人を簡単に再特定できてしまいます。',
        'ログ、チケット、スクリーンショットの自由記述欄を忘れる。'
      ],
      uses: [
        'サポートログをベンダーや研究者と共有する。',
        'モデルの学習やファインチューニングの前のデータクレンジング。',
        'アプリケーションログ内の個人データのマスキング。'
      ],
      interview: [
        { q: 'PII に正規表現と NER を組み合わせるのはなぜですか？', a: '正規表現はメールや電話番号のような決まった形式には正確ですが、名前や住所には決まった形式がないので、それらには固有表現モデルが必要だからです。' },
        { q: 'PII のマスキングでは再現率と適合率のどちらを重視しますか？', a: '通常は再現率です。見落とした項目はプライバシーの漏えいですが、余分なマスクは一部の情報が隠れるだけです。両方にコストを付け、合計が最も低いしきい値を選びます。' },
        { q: 'マスキングツールが十分に良いとどうやってわかりますか？', a: 'ランダムなサンプルに手作業でラベルを付け、PII の種類ごとに再現率を測り、見落としをすべて読み、大量にエクスポートする前に新しいサンプルで繰り返します。' }
      ]
    }
  });
})();
