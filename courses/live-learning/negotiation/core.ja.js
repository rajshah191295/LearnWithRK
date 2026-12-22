/* Negotiation track — Foundations lessons (level 'core'): BATNA, reservation point & ZOPA; interests vs positions;
 * preparing to negotiate.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (every class and id prefixed ng1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var li = function (html, cls) { return '<div class="ng1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('negotiation core ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ng1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ng1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng1-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng1-mo ng1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng1-mo ng1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng1-mo ng1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ng1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng1-hap ng1-sad'); if (m) a.add(id, 'ng1-' + m); };

  /* a value marker on a number line: label on top, a line down to the axis */
  var mk = function (id, cls) { return I(id, 0, 0, '', { w: 150, cls: 'ng1-mk ' + cls + ' hidden' }); };
  var place = function (a, id, x, top, axisY, label) {
    a.text(id, '<span>' + label + '</span>');
    a.move(id, Math.round(x - 75), top);
    a.css(id, 'height', (axisY - top) + 'px');
  };
  /* an axis with ticks every `step` from lo to hi; x0..x1 in stage px */
  var axis = function (id, lo, hi, step, x0, x1, y) {
    var w = x1 - x0, t = '';
    for (var v = lo; v <= hi; v += step) t += '<i style="left:' + Math.round((v - lo) / (hi - lo) * w) + 'px"><b>' + fmt(v) + '</b></i>';
    return I(id, x0, y, t, { w: w, cls: 'ng1-axis hidden' });
  };

  var S = [];

  /* ======================= 1. BATNA, reservation point & ZOPA ======================= */
  var NB_LO = 6000, NB_HI = 11000, NB_X0 = 70, NB_X1 = 730, NB_AX = 300, NB_RS = 206, NB_RB = 236;
  var nbX = function (v) { return NB_X0 + (v - NB_LO) / (NB_HI - NB_LO) * (NB_X1 - NB_X0); };
  /* what each side can do if there is no deal: [label, value] */
  var NB_SELL = [['下取りの提示額', 7000], ['近所の人に売る', 6200]];
  var NB_SELL2 = NB_SELL.concat([['2 件目の提示額', 7600]]);
  var NB_BUY = [['販売店の同じ車', 9500], ['新しいモデル', 12500]];
  var NB_BUY3 = NB_BUY.concat([['もっと安い車', 6800]]);
  var bestHi = function (o) { return Math.max.apply(null, o.map(function (r) { return r[1]; })); };   /* seller: best = highest */
  var bestLo = function (o) { return Math.min.apply(null, o.map(function (r) { return r[1]; })); };   /* buyer: best = cheapest */
  var NB_MIN = bestHi(NB_SELL), NB_MAX = bestLo(NB_BUY), NB_MIN2 = bestHi(NB_SELL2), NB_MAX3 = bestLo(NB_BUY3);
  var NB_ST = 9000, NB_BT = 7800, NB_DEAL = 8400;
  var NB_Z = NB_MAX - NB_MIN, NB_SS = NB_DEAL - NB_MIN, NB_BS = NB_MAX - NB_DEAL;
  if (NB_MIN !== 7000 || NB_MAX !== 9500 || NB_Z !== 2500 || NB_SS + NB_BS !== NB_Z || NB_SS !== 1400 || NB_BS !== 1100 ||
    NB_MIN2 !== 7600 || NB_MAX - NB_MIN2 !== 1900 || NB_MAX3 !== 6800 || NB_MIN - NB_MAX3 !== 200 ||
    !(NB_DEAL > NB_MIN && NB_DEAL < NB_MAX && NB_ST > NB_MIN && NB_BT < NB_MAX)) throw new Error('negotiation-basics: data');

  var nbCode = [
    '# 3 つの重要な考え方',
    'BATNA：合意できない場合の最善の選択肢',
    '- Best Alternative To a Negotiated Agreement（交渉による合意に代わる最善の代替案）',
    '留保価格：交渉を打ち切る境目の数字',
    '- BATNA をもとに、事前に決める',
    '目標：意欲的だが現実的なゴール',
    'ZOPA：合意可能領域（Zone Of Possible Agreement）',
    '- 売り手の最低額から買い手の最高額まで',
    '- 重なりがない → 合意しないのが正解',
    '',
    '# 例：中古車',
    'Sam の BATNA：下取り ' + fmt(NB_MIN) + ' → 最低 ' + fmt(NB_MIN),
    'Lena の BATNA：販売店の同じ車 ' + fmt(NB_MAX) + ' → 最高 ' + fmt(NB_MAX),
    'ZOPA： ' + fmt(NB_MIN) + ' – ' + fmt(NB_MAX) + ' (' + fmt(NB_Z) + ' の幅)',
    '合意価格 ' + fmt(NB_DEAL) + '：Sam +' + fmt(NB_SS) + '、Lena +' + fmt(NB_BS),
    '',
    '# 活用する',
    '- 交渉の前に BATNA を改善する',
    '- 相手の BATNA を推定し、自分のものは伏せる',
    '- BATNA より悪い合意は決して受け入れない'
  ];
  var nbAt = finder('negotiation-basics', nbCode);
  var NB_ALL = ['ng1-b-top', 'ng1-b-sam', 'ng1-b-lena', 'ng1-b-sc', 'ng1-b-lc', 'ng1-b-ax', 'ng1-b-smin', 'ng1-b-bmax',
    'ng1-b-stg', 'ng1-b-btg', 'ng1-b-band', 'ng1-b-deal', 'ng1-b-ss', 'ng1-b-bs', 'ng1-b-gap', 'ng1-b-moral'];
  var NB_BASE = 'ng1-b-top ng1-b-sam ng1-b-lena ng1-b-ax';
  /* option list card; best option marked as the BATNA */
  var nbOpts = function (who, opts, best, extra) {
    return '<div class="hd">合意できない場合、 ' + who + ' の選択肢…</div>' + opts.map(function (o) {
      var b = o[1] === best;
      return li(o[0] + ' · <b>' + fmt(o[1]) + '</b>' + (b ? ' ✓ BATNA' : ''), b ? 'ng1-yes' : '');
    }).join('') + (extra || '');
  };
  /* markers + ZOPA band for a seller minimum and a buyer maximum */
  var nbMarks = function (a, smin, bmax) {
    place(a, 'ng1-b-smin', nbX(smin), NB_RS, NB_AX, 'Sam 最低 ' + fmt(smin));
    place(a, 'ng1-b-bmax', nbX(bmax), NB_RB, NB_AX, 'Lena 最高 ' + fmt(bmax));
    var ok = bmax >= smin;
    /* when there is no overlap, Lena's label hangs to the left of her line so it does not cross Sam's */
    if (ok) a.rm('ng1-b-bmax', 'ng1-r'); else a.add('ng1-b-bmax', 'ng1-r');
    var lo = Math.min(smin, bmax), hi = Math.max(smin, bmax);
    a.move('ng1-b-band', Math.round(nbX(lo)), 266);
    a.css('ng1-b-band', 'width', Math.round(nbX(hi) - nbX(lo)) + 'px');
    tone(a, 'ng1-b-band', ok ? 'amber' : 'red');
    a.text('ng1-b-band', ok ? '<span>ZOPA · ' + fmt(hi - lo) + '</span>' : '');
  };
  var nbTargets = function (a) {
    place(a, 'ng1-b-stg', nbX(NB_ST), NB_RS, NB_AX, 'Sam 目標 ' + fmt(NB_ST));
    place(a, 'ng1-b-btg', nbX(NB_BT), NB_RB, NB_AX, 'Lena 目標 ' + fmt(NB_BT));
  };
  var nbStrip = function (a, html) { a.text('ng1-b-top', html); };
  var nbFaces = function (a, s, l) { mood(a, 'ng1-b-sam', s); mood(a, 'ng1-b-lena', l); };
  var NB_INTRO = 'Sam は中古車を売りたい · Lena は中古車を買いたい';
  S.push({
    level: 'core', id: 'negotiation-basics', title: 'BATNA・留保価格・ZOPA', pillar: '基本', file: 'batna-zopa.md',
    tag: '始める前に<b>撤退ライン</b>を知り、合意が可能な<b>領域</b>を探します。',
    code: nbCode.join('\n'),
    html: I('ng1-b-top', 118, 14, '', { w: 562, cls: 'ng1-strip purple hidden' }) +
      fig('ng1-b-sam', 40, 64, 'Sam', '売り手', 'blue') +
      fig('ng1-b-lena', 696, 64, 'Lena', '買い手', 'green') +
      I('ng1-b-sc', 118, 58, '', { w: 262, cls: 'card blue hidden' }) +
      I('ng1-b-lc', 418, 58, '', { w: 262, cls: 'card green hidden' }) +
      axis('ng1-b-ax', NB_LO, NB_HI, 1000, NB_X0, NB_X1, NB_AX) +
      I('ng1-b-band', 0, 266, '', { h: 34, cls: 'ng1-band amber hidden' }) +
      mk('ng1-b-smin', 'blue') + mk('ng1-b-bmax', 'green') +
      mk('ng1-b-stg', 'blue ng1-dash') + mk('ng1-b-btg', 'green ng1-dash') +
      I('ng1-b-deal', Math.round(nbX(NB_DEAL)) - 55, 330, '合意 · ' + fmt(NB_DEAL), { w: 110, cls: 'ng1-pin purple hidden' }) +
      I('ng1-b-ss', Math.round(nbX(NB_MIN)), 362, 'Sam +' + fmt(NB_SS), { w: Math.round(nbX(NB_DEAL) - nbX(NB_MIN)), cls: 'ng1-sur blue hidden' }) +
      I('ng1-b-bs', Math.round(nbX(NB_DEAL)), 362, 'Lena +' + fmt(NB_BS), { w: Math.round(nbX(NB_MAX) - nbX(NB_DEAL)), cls: 'ng1-sur green hidden' }) +
      I('ng1-b-gap', Math.round((nbX(NB_MAX3) + nbX(NB_MIN)) / 2) - 40, 334, '差 ' + fmt(NB_MIN - NB_MAX3) + ' → ZOPA なし', { w: 200, cls: 'ng1-tag red hidden' }) +
      moral('ng1-b-moral', '始める前に撤退ラインを知り、決してそれを下回らない'),
    steps: [
      { line: nbAt('BATNA：', '- Best Alternative'), say: '交渉の前に、Sam は自問します。<b>合意できなかったら</b>どうするか？ その最善の選択肢が <b>BATNA</b> です。', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN));
        nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc');
      }, wait: 3800 },
      { line: nbAt('留保価格', '- BATNA をもとに'), say: 'BATNA から<b>留保価格</b>が決まります。Sam が売ってもよい最低額は <b>' + fmt(NB_MIN) + '</b>.', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN, li('→ これを下回れば撤退：<b>' + fmt(NB_MIN) + '</b>', 'ng1-key')));
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-smin');
        a.flash('ng1-b-smin');
      }, wait: 3600 },
      { line: nbAt('Lena の BATNA'), say: 'Lena も同じように考えます。販売店では同じモデルが ' + fmt(NB_MAX) + 'なので、支払うのは<b>最大でも ' + fmt(NB_MAX) + '</b>.', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN, li('→ これを下回れば撤退：<b>' + fmt(NB_MIN) + '</b>', 'ng1-key')));
        a.text('ng1-b-lc', nbOpts('Lena', NB_BUY, NB_MAX, li('→ これを上回れば撤退：<b>' + fmt(NB_MAX) + '</b>', 'ng1-key')));
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax');
        a.flash('ng1-b-bmax');
      }, wait: 3800 },
      { line: nbAt('目標：'), say: '<b>目標</b>はこれとは別物で、それぞれが望む意欲的だが現実的な結果です。Sam の目標は ' + fmt(NB_ST) + '、Lena の目標は ' + fmt(NB_BT) + '.', run: function (a) {
        nbStrip(a, '目標 = 目指すところ · 留保価格 = 止まるところ');
        nbMarks(a, NB_MIN, NB_MAX); nbTargets(a); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-stg ng1-b-btg');
      }, wait: 3800 },
      { line: nbAt('ZOPA：合意可能領域', '- 売り手の最低額', 'ZOPA： ' + fmt(NB_MIN)), say: 'Sam の最低額と Lena の最高額の間にあるのが <b>ZOPA</b> です。この中の価格なら、どれも双方の BATNA を上回ります。', run: function (a) {
        nbStrip(a, '価格 ' + fmt(NB_MIN) + ' 〜 ' + fmt(NB_MAX) + ' の範囲なら、決裂するより<b>双方</b>にとって有利');
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band');
        a.flash('ng1-b-band');
      }, wait: 3800 },
      { line: nbAt('合意価格'), say: '2 人は <b>' + fmt(NB_DEAL) + '</b> で合意します。BATNA と比べてどちらも得をしています：Sam +' + fmt(NB_SS) + '、Lena +' + fmt(NB_BS) + '.', run: function (a) {
        nbStrip(a, 'ZOPA（' + fmt(NB_Z) + '）を分け合う： ' + fmt(NB_SS) + ' が Sam、 ' + fmt(NB_BS) + ' が Lena');
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, 'hap', 'hap');
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band ng1-b-deal ng1-b-ss ng1-b-bs');
        a.flash('ng1-b-deal');
      }, wait: 4000 },
      { line: nbAt('- 交渉の前に BATNA を改善'), say: '交渉の前に、Sam は 2 件目のオファーとして ' + fmt(NB_MIN2) + 'を得ます。<b>より良い BATNA</b> は下限を引き上げ、自信を持って交渉を進められるようにします。', run: function (a) {
        nbStrip(a, 'より良い BATNA → 下限が上がる → ZOPA は縮小： ' + fmt(NB_MAX - NB_MIN2));
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL2, NB_MIN2));
        a.text('ng1-b-lc', nbOpts('Lena', NB_BUY, NB_MAX));
        nbMarks(a, NB_MIN2, NB_MAX); nbFaces(a, 'hap', null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band');
        a.flash('ng1-b-smin');
      }, wait: 4000 },
      { line: nbAt('- 重なりがない'), say: 'では、Lena がもっと安い車を見つけたとします。価格は ' + fmt(NB_MAX3) + 'です。彼女の最高額は Sam の最低額を<b>下回り</b>、ZOPA はありません。<b>合意しない</b>のが正しい結果です。', run: function (a) {
        nbStrip(a, '重なりがない → ここでは決裂が<b>良い</b>結果');
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN));
        a.text('ng1-b-lc', nbOpts('Lena', NB_BUY3, NB_MAX3));
        nbMarks(a, NB_MIN, NB_MAX3); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band ng1-b-gap');
        a.flash('ng1-b-gap');
      }, wait: 4200 },
      { line: nbAt('- 相手の BATNA を推定', '- BATNA より悪い合意'), say: 'まとめ：自分の BATNA を改善し、<b>相手の BATNA を推定</b>し、撤退ラインは伏せておく。そして、BATNA より悪い合意は決して受け入れないことです。', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', '<div class="hd">やること</div>' + li('まず BATNA を改善する') + li('相手の BATNA も推定する') + li('撤退ラインを事前に決める'));
        a.text('ng1-b-lc', '<div class="hd">避けること</div>' + li('BATNA を下回る条件を受け入れる', 'ng1-no') + li('撤退ラインを早々に明かす', 'ng1-no') + li('ZOPA がないのに「合意なし」を恐れる', 'ng1-no'));
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, 'hap', 'hap');
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band ng1-b-deal ng1-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Interests vs positions ======================= */
  var IP_LOW = 20000, IP_HIGH = 25000, IP_HOURS = 50, IP_RATE = 500, IP_SMALL = 40, IP_P2 = 5000;
  var IP_SPLIT = (IP_LOW + IP_HIGH) / 2;
  if (IP_HOURS * IP_RATE !== IP_HIGH || IP_SMALL * IP_RATE !== IP_LOW || IP_LOW + IP_P2 !== IP_HIGH || IP_SPLIT !== 22500) throw new Error('interests-positions: money data');
  /* interests below the waterline: [category, text] — Hana (client) then Leo (designer) */
  var IP_H = [['お金', '予算： ' + fmt(IP_LOW) + '（今四半期）'], ['時間', '3 月 1 日までにサイト公開'], ['リスク', '信頼できるデザイナー']];
  var IP_L = [['お金', '適正な報酬： ' + IP_HOURS + ' h × ' + IP_RATE], ['安定', '来四半期の安定した仕事'], ['実績', 'ポートフォリオに載せる作品']];
  /* option scores: which of the six interests (Hana 0-2, Leo 0-2) each option meets */
  var IP_OPTS = [
    ['間を取る： ' + fmt(IP_SPLIT), [0, 1, 0, 0, 0, 0]],
    ['小規模サイト： ' + IP_SMALL + ' 時間で ' + fmt(IP_LOW), [1, 1, 0, 1, 0, 0]],
    ['今期にフェーズ 1 ' + fmt(IP_LOW) + ' · 来期にフェーズ 2 ' + fmt(IP_P2) + ' · ポートフォリオに実績掲載', [1, 1, 1, 1, 1, 1]]
  ];
  var ipScore = IP_OPTS.map(function (o) { return o[1].reduce(function (s, v) { return s + v; }, 0); });
  if (ipScore.join() !== '1,3,6') throw new Error('interests-positions: option scores');
  var IP_BEST = ipScore.indexOf(Math.max.apply(null, ipScore));
  /* matching interests (Hana k ↔ Leo k): drawn as wires below the water */
  var IP_TY = [190, 236, 282], IP_TH = 40;
  var IP_MATCH = [[0, 1], [2, 1]];

  var ipCode = [
    '# 立場と利害（Fisher & Ury）',
    '立場：相手が「何を」求めると言っているか',
    '利害：「なぜ」それを求めるのか',
    '- ニーズ、不安、希望、制約',
    '- 立場はぶつかっても、利害はかみ合うことが多い',
    '',
    '# 利害を掘り起こす',
    '- 「なぜ？」「なぜだめ？」と穏やかに尋ねる',
    '- 「一番大事なことを教えてください」',
    '- 聴いてから、聞いた内容を要約する',
    '- 自分の利害も伝える',
    '',
    '# よくある利害の種類',
    '- お金、時間、リスク、安定、評価',
    '',
    '# 選択肢をつくる',
    '- まず案を出し、評価は後で',
    '- 一方には安く、他方には価値が高いものを探す',
    '- 検証：双方の主な利害を満たすか？',
    '',
    '# 客観的基準を使う',
    '- 相場、過去の取引、専門家のデータ'
  ];
  var ipAt = finder('interests-positions', ipCode);
  var IP_DEEP = '<svg class="ng1-ice" viewBox="0 0 800 450" aria-hidden="true">' +
    '<rect class="ng1-sea" x="20" y="176" width="760" height="212" rx="14"/>' +
    '<polygon class="ng1-mass" points="146,176 280,176 318,206 338,262 326,318 296,372 228,384 156,372 104,330 92,262 108,206"/>' +
    '<polygon class="ng1-mass" points="654,176 520,176 482,206 462,262 474,318 504,372 572,384 644,372 696,330 708,262 692,206"/></svg>';
  var IP_ICE = '<svg class="ng1-ice" viewBox="0 0 800 450" aria-hidden="true">' +
    '<polygon class="ng1-tip" points="146,176 170,150 192,122 208,134 226,112 252,150 280,176"/>' +
    '<polygon class="ng1-tip" points="654,176 630,150 608,122 592,134 574,112 548,150 520,176"/>' +
    '<path class="ng1-wl" d="M20 176 H780"/></svg>';
  var ipTag = function (c, t) { return '<em>' + c + '</em>' + t; };
  var ipTable = function (judged, best) {
    var cell = function (v) { return '<i class="' + (judged ? (v ? 'ng1-ok' : 'ng1-x') : '') + '">' + (judged ? (v ? '✓' : '✗') : '?') + '</i>'; };
    return '<div class="hd">' + (judged ? '各案を 6 つの利害すべてで検証' : 'まず案を出す — 評価はまだしない') + '</div>' +
      '<div class="ng1-tr ng1-th"><span>案</span><span class="ng1-g">Hana</span><span class="ng1-g">Leo</span><span>充足</span></div>' +
      IP_OPTS.map(function (o, k) {
        return '<div class="ng1-tr' + (judged && k === best ? ' ng1-best' : '') + '"><span>' + o[0] + '</span>' +
          '<span class="ng1-g">' + o[1].slice(0, 3).map(cell).join('') + '</span>' +
          '<span class="ng1-g">' + o[1].slice(3).map(cell).join('') + '</span>' +
          '<b>' + (judged ? ipScore[k] + ' / 6' : '—') + '</b></div>';
      }).join('') +
      '<div class="ng1-leg">Hana：予算 · 公開 · 信頼  |  Leo：適正な報酬 · 安定した仕事 · 実績</div>';
  };
  var IP_ALL = ['ng1-i-deep', 'ng1-i-ice', 'ng1-i-hana', 'ng1-i-leo', 'ng1-i-p0', 'ng1-i-p1', 'ng1-i-gap', 'ng1-i-la', 'ng1-i-lb', 'ng1-i-q',
    'ng1-i-tbl', 'ng1-i-crit', 'ng1-i-moral', 'ng1-i-wires'].concat(ids('ng1-i-a', 3), ids('ng1-i-b', 3));
  var IP_TOP = 'ng1-i-ice ng1-i-hana ng1-i-leo ng1-i-p0 ng1-i-p1';
  var IP_UNDER = IP_TOP + ' ng1-i-deep ng1-i-la ng1-i-lb ' + ids('ng1-i-a', 3).join(' ') + ' ' + ids('ng1-i-b', 3).join(' ');
  /* fill the interest tags: shown = how many of Hana's / Leo's are revealed (others show "?") */
  var ipTags = function (a, nh, nl, hot) {
    IP_H.forEach(function (t, k) { a.text('ng1-i-a' + k, k < nh ? ipTag(t[0], t[1]) : '?'); tone(a, 'ng1-i-a' + k, k < nh ? 'purple' : 'gray'); });
    IP_L.forEach(function (t, k) { a.text('ng1-i-b' + k, k < nl ? ipTag(t[0], t[1]) : '?'); tone(a, 'ng1-i-b' + k, k < nl ? 'blue' : 'gray'); });
    a.rm(ids('ng1-i-a', 3).concat(ids('ng1-i-b', 3)), 'ng1-hot');
    if (hot) a.add(hot, 'ng1-hot');
  };
  var ipWires = function (a, on) { IP_MATCH.forEach(function (m, k) { if (on) a.draw('ng1-i-w' + k); else a.rm('ng1-i-w' + k, 'drawn'); }); };
  var ipFaces = function (a, h, l) { mood(a, 'ng1-i-hana', h); mood(a, 'ng1-i-leo', l); };
  S.push({
    level: 'core', id: 'interests-positions', title: '利害と立場', pillar: '基本', file: 'interests.md',
    tag: '立場とは人が<b>何を</b>求めるか、利害とは<b>なぜ</b>求めるかです。合意は「なぜ」の上に築かれます。',
    code: ipCode.join('\n'),
    html: I('ng1-i-deep', 0, 0, IP_DEEP, { w: 800, h: 450, cls: 'ng1-icebox hidden' }) +
      I('ng1-i-ice', 0, 0, IP_ICE, { w: 800, h: 450, cls: 'ng1-icebox hidden' }) +
      svg(IP_MATCH.map(function (m, k) {
        var y1 = IP_TY[m[0]] + IP_TH / 2, y2 = IP_TY[m[1]] + IP_TH / 2;
        return wire('ng1-i-w' + k, 'M 330 ' + y1 + ' C 400 ' + y1 + ' 400 ' + y2 + ' 470 ' + y2, { cls: 'ng1-match', marker: 'none' });
      }).join('')).replace('class="wires"', 'id="ng1-i-wires" class="wires hidden"') +
      fig('ng1-i-hana', 36, 62, 'Hana', '顧客 · ShopCo', 'purple') +
      fig('ng1-i-leo', 700, 62, 'Leo', 'デザイナー', 'blue') +
      I('ng1-i-p0', 120, 72, '「上限は <b>' + fmt(IP_LOW) + '</b>.”', { w: 190, cls: 'ng1-pos purple hidden' }) +
      I('ng1-i-p1', 490, 72, '「必要なのは <b>' + fmt(IP_HIGH) + '</b>.”', { w: 190, cls: 'ng1-pos blue hidden' }) +
      I('ng1-i-gap', 322, 86, '', { w: 156, cls: 'ng1-tag red hidden' }) +
      I('ng1-i-la', 330, 146, '▲ 立場', { w: 140, cls: 'ng1-lab hidden' }) +
      I('ng1-i-lb', 330, 186, '▼ 利害', { w: 140, cls: 'ng1-lab hidden' }) +
      IP_TY.map(function (y, k) {
        return I('ng1-i-a' + k, 100, y, '', { w: 230, h: IP_TH, cls: 'ng1-int gray hidden' }) +
          I('ng1-i-b' + k, 470, y, '', { w: 230, h: IP_TH, cls: 'ng1-int gray hidden' });
      }).join('') +
      I('ng1-i-q', 110, 338, '', { w: 580, cls: 'ng1-quote hidden' }) +
      I('ng1-i-tbl', 128, 56, '', { w: 544, cls: 'card gray ng1-tbl hidden' }) +
      I('ng1-i-crit', 128, 306, '', { w: 544, cls: 'ng1-tag green hidden' }) +
      moral('ng1-i-moral', '「なぜ」を尋ねる — 立場がぶつかっても、利害はかみ合うことがある'),
    steps: [
      { line: ipAt('立場：'), say: 'Hana は新しい Web サイトが必要で、Leo がそれをデザインします。2 人の<b>立場</b>は「上限は ' + fmt(IP_LOW) + '」と「必要なのは ' + fmt(IP_HIGH) + '”.', run: function (a) {
        a.text('ng1-i-gap', fmt(IP_HIGH - IP_LOW) + ' の差');
        ipTags(a, 0, 0); ipWires(a, false); ipFaces(a, null, null);
        paint(a, IP_ALL, IP_TOP + ' ng1-i-gap');
      }, wait: 3600 },
      { line: ipAt('- 立場はぶつかって'), say: '立場で言い争うと綱引きになるか、安易に<b>折半</b>して ' + fmt(IP_SPLIT) + ' で決着し、双方とも不満が残ります。', run: function (a) {
        a.text('ng1-i-gap', '折半： ' + fmt(IP_SPLIT) + '?');
        ipTags(a, 0, 0); ipWires(a, false); ipFaces(a, 'sad', 'sad');
        paint(a, IP_ALL, IP_TOP + ' ng1-i-gap');
        a.flash('ng1-i-gap', 'shake');
      }, wait: 3600 },
      { line: ipAt('利害：', '- ニーズ、不安'), say: '立場は氷山の一角です。水面下には<b>利害</b>、つまり各要求の背後にあるニーズや不安があります。', run: function (a) {
        ipTags(a, 0, 0); ipWires(a, false); ipFaces(a, null, null);
        paint(a, IP_ALL, IP_UNDER);
      }, wait: 3600 },
      { line: ipAt('- 「なぜ？」', '- 「一番大事なこと'), say: 'Leo は言い争う代わりに尋ねます：<b>「ここで一番大事なことは何か、教えてもらえますか？」</b>', run: function (a) {
        a.text('ng1-i-q', '<b>Leo：</b>「教えてください。このプロジェクトで一番大事なことは何ですか？」');
        ipTags(a, 3, 0, ids('ng1-i-a', 3)); ipWires(a, false); ipFaces(a, null, null);
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q');
      }, wait: 3800 },
      { line: ipAt('- 聴いてから、聞いた内容を要約'), say: '聞いた内容を<b>要約</b>します。Hana は理解してもらえたと感じ、間違いがあれば訂正できます。', run: function (a) {
        a.text('ng1-i-q', '<b>Leo：</b>「つまり、今期は予算が決まっていて、3 月 1 日までに公開したい、そして頼れる相手が欲しい。合っていますか？」');
        ipTags(a, 3, 0); ipWires(a, false); ipFaces(a, 'hap', null);
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q');
      }, wait: 4000 },
      { line: ipAt('- 自分の利害'), say: '次に<b>自分の利害も伝えます</b>。作業時間に見合う適正な報酬、安定した仕事、そしてポートフォリオに載せる作品です。', run: function (a) {
        a.text('ng1-i-q', '<b>Leo：</b>「私としては、約 ' + IP_HOURS + ' 時間分の適正な報酬、安定した仕事、そして実績として見せられるものです」');
        ipTags(a, 3, 3, ids('ng1-i-b', 3)); ipWires(a, false); ipFaces(a, 'hap', null);
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q');
      }, wait: 4000 },
      { line: ipAt('- お金、時間'), say: 'これで利害が<b>かみ合います</b>。Hana の予算が厳しいのは<b>今期</b>、Leo が仕事を求めているのは<b>来期</b>。そして Hana は長く付き合える相手を求めています。', run: function (a) {
        a.text('ng1-i-q', 'タイミングの違い + 今後も一緒に働きたいという思い → 合意の余地');
        ipTags(a, 3, 3, 'ng1-i-a0 ng1-i-a2 ng1-i-b1'); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q ng1-i-wires');
        ipWires(a, true);
      }, wait: 4200 },
      { line: ipAt('- まず案を出し', '- 一方には安く'), say: '2 人はまず評価をせずに<b>案を出し合います</b>。ポートフォリオへの実績掲載は、Hana には負担ゼロでも Leo には大きな価値があります。', run: function (a) {
        a.text('ng1-i-tbl', ipTable(false, -1));
        ipWires(a, false); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, 'ng1-i-hana ng1-i-leo ng1-i-tbl');
      }, wait: 4000 },
      { line: ipAt('- 検証：'), say: '次に、各案を 6 つの利害すべてに照らして<b>検証</b>します。折半で満たせるのは ' + ipScore[0] + 'つ、段階的な案は <b>' + ipScore[IP_BEST] + ' / 6</b> です。', run: function (a) {
        a.text('ng1-i-tbl', ipTable(true, IP_BEST));
        ipWires(a, false); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, 'ng1-i-hana ng1-i-leo ng1-i-tbl');
        a.flash('ng1-i-tbl');
      }, wait: 4200 },
      { line: ipAt('# 客観的基準を使う', '- 相場'), say: 'では、 ' + fmt(IP_HIGH) + ' は妥当でしょうか？ <b>客観的な基準</b>で確かめます： ' + IP_HOURS + ' 時間 × 通常の相場の時給 ' + IP_RATE + ' です。', run: function (a) {
        a.text('ng1-i-tbl', ipTable(true, IP_BEST));
        a.text('ng1-i-crit', '相場 ' + IP_RATE + '/h × ' + IP_HOURS + ' h = ' + fmt(IP_HOURS * IP_RATE) + ' — 2 回に分けて支払う妥当な総額');
        ipWires(a, false); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, 'ng1-i-hana ng1-i-leo ng1-i-tbl ng1-i-crit ng1-i-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Preparing to negotiate ======================= */
  var PR_NOW = 40000, PR_ASK = 48000, PR_TARGET = 42000, PR_RIVAL = 44000, PR_SWITCH = 3000;
  var PR_WALK = PR_RIVAL + PR_SWITCH, PR_RISE = Math.round((PR_ASK - PR_NOW) / PR_NOW * 100);
  if (PR_WALK !== 47000 || PR_RISE !== 20 || !(PR_NOW < PR_TARGET && PR_TARGET < PR_WALK && PR_WALK < PR_ASK)) throw new Error('preparation: price data');
  /* issues: [name, our weight, their weight (our guess)] — each column sums to 100 */
  var PR_ISS = [['年間価格', 40, 30], ['契約期間', 5, 35], ['サポート時間', 30, 10], ['支払条件', 15, 15], ['トレーニング', 10, 10]];
  var prSum = function (c) { return PR_ISS.reduce(function (s, r) { return s + r[c]; }, 0); };
  var PR_GIVE = [], PR_GET = [];
  PR_ISS.forEach(function (r, k) { if (r[2] - r[1] >= 20) PR_GIVE.push(k); if (r[1] - r[2] >= 20) PR_GET.push(k); });
  if (prSum(1) !== 100 || prSum(2) !== 100 || PR_GIVE.join() !== '1' || PR_GET.join() !== '2') throw new Error('preparation: issue data');
  var PR_LO = 38000, PR_HI = 50000, PR_X0 = 300, PR_X1 = 740, PR_AX = 250, PR_RU = 150, PR_RT = 192;
  var prX = function (v) { return PR_X0 + (v - PR_LO) / (PR_HI - PR_LO) * (PR_X1 - PR_X0); };
  var PR_SECS = ['自分を知る', '相手を知る', '論点を洗い出す', '打ち手を計画する', '段取り'];

  var prCode = [
    '# 1. 自分を知る',
    '- ゴール：予算内でツールを使い続ける',
    '- 目標： ' + fmt(PR_TARGET) + ' / 年',
    '- BATNA：競合 ' + fmt(PR_RIVAL) + ' + ' + fmt(PR_SWITCH) + ' の乗り換え費用',
    '- 撤退ライン： ' + fmt(PR_WALK) + ' / 年',
    '',
    '# 2. 相手を知る',
    '- 相手の利害：安定した収益、長期契約',
    '- 相手の BATNA：6 年来の顧客を失う',
    '',
    '# 3. 論点を洗い出す',
    '- すべての論点を挙げる（価格だけでなく）',
    '- 順位をつける：譲っても痛くないもの、得ると価値が高いものは？',
    '',
    '# 4. 打ち手を計画する',
    '- 切り出し：据え置き ' + fmt(PR_NOW),
    '- 交換条件：契約期間の延長 ↔ 値下げ',
    '- 相手に聞く質問',
    '',
    '# 5. 段取りと関係づくり',
    '- 誰が決める？ いつ？ 電話か対面か？',
    '- 同僚とリハーサルする'
  ];
  var prAt = finder('preparation', prCode);
  var prList = function (done, now) {
    return '<div class="hd">準備シート</div>' + PR_SECS.map(function (s, k) {
      var st = k < done ? 'ng1-done' : k === now ? 'ng1-now' : '';
      return '<div class="ng1-ck ' + st + '"><i>' + (k < done ? '✓' : k + 1) + '</i>' + s + '</div>';
    }).join('') + '<div class="ng1-cnt">' + done + ' / ' + PR_SECS.length + ' 完了</div>';
  };
  var prBars = function () {
    return '<div class="hd">各論点の重要度（100 点満点）</div>' +
      '<div class="ng1-key2"><i class="blue"></i>自分たち <i class="amber"></i>相手（推測）</div>' +
      PR_ISS.map(function (r, k) {
        var tg = PR_GIVE.indexOf(k) >= 0 ? '<em class="amber">譲る</em>' : PR_GET.indexOf(k) >= 0 ? '<em class="blue">得る</em>' : '';
        return '<div class="ng1-bar"><span>' + r[0] + '</span><span class="ng1-bb">' +
          '<i class="blue" style="width:' + r[1] * 4 + 'px"><b>' + r[1] + '</b></i>' +
          '<i class="amber" style="width:' + r[2] * 4 + 'px"><b>' + r[2] + '</b></i></span>' + tg + '</div>';
      }).join('');
  };
  var PR_ALL = ['ng1-p-list', 'ng1-p-nora', 'ng1-p-top', 'ng1-p-mail', 'ng1-p-ax', 'ng1-p-tg', 'ng1-p-wa', 'ng1-p-cur', 'ng1-p-ask',
    'ng1-p-goal', 'ng1-p-bat', 'ng1-p-det', 'ng1-p-sum', 'ng1-p-moral'];
  var PR_BASE = 'ng1-p-list ng1-p-nora ng1-p-top';
  var PR_LINE = 'ng1-p-ax ng1-p-tg ng1-p-cur ng1-p-ask';
  var prMarks = function (a) {
    place(a, 'ng1-p-tg', prX(PR_TARGET), PR_RU, PR_AX, '目標 ' + fmt(PR_TARGET));
    place(a, 'ng1-p-wa', prX(PR_WALK), PR_RU, PR_AX, '撤退ライン ' + fmt(PR_WALK));
    place(a, 'ng1-p-cur', prX(PR_NOW), PR_RT, PR_AX, '現在 ' + fmt(PR_NOW));
    place(a, 'ng1-p-ask', prX(PR_ASK), PR_RT, PR_AX, '相手の提示額 ' + fmt(PR_ASK));
  };
  var prState = function (a, done, now, m) { a.text('ng1-p-list', prList(done, now)); mood(a, 'ng1-p-nora', m || null); };
  var prDet = function (a, t, html) { a.text('ng1-p-det', html); tone(a, 'ng1-p-det', t); };
  S.push({
    level: 'core', id: 'preparation', title: '交渉の準備', pillar: '準備', file: 'prep-sheet.md',
    tag: '交渉の大半は始まる<b>前</b>に決まります。自分、相手、論点、計画を 1 ページにまとめましょう。',
    code: prCode.join('\n'),
    html: I('ng1-p-list', 24, 16, '', { w: 226, cls: 'card purple ng1-list hidden' }) +
      fig('ng1-p-nora', 105, 300, 'Nora', 'オフィスマネージャー · ShopCo', 'purple') +
      I('ng1-p-top', 272, 14, 'CloudDesk の更新：提示額 <b>' + fmt(PR_ASK) + '</b>/年 (+' + PR_RISE + '%)', { w: 420, cls: 'ng1-strip amber hidden' }) +
      I('ng1-p-mail', 272, 70, '<div class="hd">差出人：CloudDesk · 件名：ご契約の更新について</div>' +
        '<div class="ng1-p">ライセンスは来月更新されます。新価格は年 <b>' + fmt(PR_ASK) + '</b>（現在： ' + fmt(PR_NOW) + '）です。30 日までにご確認ください。</div>', { w: 478, cls: 'card amber hidden' }) +
      axis('ng1-p-ax', PR_LO, PR_HI, 2000, PR_X0, PR_X1, PR_AX) +
      mk('ng1-p-tg', 'blue') + mk('ng1-p-wa', 'red') + mk('ng1-p-cur', 'gray ng1-dash') + mk('ng1-p-ask', 'amber ng1-l') +
      I('ng1-p-goal', 272, 290, '', { w: 478, cls: 'card blue hidden' }) +
      I('ng1-p-bat', 272, 290, '', { w: 478, cls: 'card red hidden' }) +
      I('ng1-p-det', 272, 64, '', { w: 478, cls: 'card gray hidden' }) +
      I('ng1-p-sum', 272, 330, '目標 ' + fmt(PR_TARGET) + ' · 撤退ライン ' + fmt(PR_WALK) + ' · 相手の提示額 ' + fmt(PR_ASK), { w: 478, cls: 'ng1-tag blue hidden' }) +
      moral('ng1-p-moral', '1 ページで準備：自分、相手、論点、計画'),
    steps: [
      { line: prAt('# 1. 自分を知る', '- ゴール：'), say: 'Nora に更新のメールが届きます。価格は ' + PR_RISE + '% 上がります。返信する前に<b>準備シート</b>を書き始めます。まずは自分のゴールです。', run: function (a) {
        prState(a, 0, 0);
        a.text('ng1-p-goal', '<div class="hd">ゴール</div><div class="ng1-p">チームが気に入っているツールを使い続け、予算内に収め、より良いサポートを得る。</div>');
        paint(a, PR_ALL, PR_BASE + ' ng1-p-mail ng1-p-goal');
      }, wait: 3800 },
      { line: prAt('- 目標：'), say: '意欲的だが現実的な<b>目標</b>を決めます： ' + fmt(PR_TARGET) + ' — 現在の ' + fmt(PR_NOW) + 'から少しだけ上げた額で、相手の提示額を大きく下回ります。相手の提示額は ' + fmt(PR_ASK) + '.', run: function (a) {
        prState(a, 0, 0); prMarks(a);
        paint(a, PR_ALL, PR_BASE + ' ng1-p-goal ' + PR_LINE);
        a.flash('ng1-p-tg');
      }, wait: 3800 },
      { line: prAt('- BATNA：', '- 撤退ライン：'), say: '彼女の <b>BATNA</b>：競合の見積もり ' + fmt(PR_RIVAL) + ' + ' + fmt(PR_SWITCH) + ' の乗り換え費用。したがって<b>撤退ライン</b>は ' + fmt(PR_WALK) + '.', run: function (a) {
        prState(a, 0, 0); prMarks(a);
        a.text('ng1-p-bat', '<div class="hd">BATNA → 撤退ライン</div>' +
          '<div class="ng1-sum"><span>HelpBox の見積もり <b>' + fmt(PR_RIVAL) + '</b></span><span>+ 移行と研修 <b>' + fmt(PR_SWITCH) + '</b></span><span>= <b>' + fmt(PR_WALK) + '</b></span></div>');
        paint(a, PR_ALL, PR_BASE + ' ng1-p-bat ng1-p-wa ' + PR_LINE);
        a.flash('ng1-p-wa');
      }, wait: 4000 },
      { line: prAt('# 2. 相手を知る', '- 相手の利害', '- 相手の BATNA'), say: '次は<b>相手側</b>です。CloudDesk は何を望んでいて、Nora が離れたら相手はどうなるでしょうか？', run: function (a) {
        prState(a, 1, 1);
        prDet(a, 'amber', '<div class="hd">CloudDesk · 相手側（こちらの推測）</div>' +
          li('<b>利害：</b>安定して予測できる収益、より長い契約、満足して推薦してくれる顧客') +
          li('<b>プレッシャー：</b>四半期末の売上目標') +
          li('<b>相手の BATNA：</b>6 年来の顧客を失い、新しい顧客を探す — 時間もコストもかかる'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4000 },
      { line: prAt('- すべての論点を挙げる'), say: '論点は価格だけではありません。Nora は合意に含められそうなものを<b>すべて書き出します</b>。', run: function (a) {
        prState(a, 2, 2);
        prDet(a, 'gray', '<div class="hd">交渉の論点</div><div class="ng1-chips">' +
          PR_ISS.map(function (r) { return '<span class="chip blue">' + r[0] + '</span>'; }).join('') + '</div>' +
          '<div class="ng1-p">論点が多い = 交換の方法が多い。論点が 1 つ = 綱引き。</div>');
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 3800 },
      { line: prAt('- 順位をつける'), say: '双方にとっての重要度で<b>順位をつけます</b>。長期契約は彼女にはあまり重要でなく、相手には非常に重要なので<b>譲る</b>材料です。サポート時間は<b>得る</b>材料です。', run: function (a) {
        prState(a, 2, 2);
        prDet(a, 'gray', prBars());
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4400 },
      { line: prAt('# 4. 打ち手', '- 切り出し：', '- 交換条件：'), say: '次は<b>計画</b>です。まず ' + fmt(PR_NOW) + 'の据え置きを求め、価格とサポートの見返りに契約期間の延長を提案します。', run: function (a) {
        prState(a, 3, 3);
        prDet(a, 'blue', '<div class="hd">計画</div>' +
          li('<b>切り出し：</b>「更新するなら ' + fmt(PR_NOW) + ' のままにできますか？」') +
          li('<b>交換条件：</b>3 年契約 ↔ ' + fmt(PR_TARGET) + ' と 24/7 サポート') +
          li('<b>限度：</b> ' + fmt(PR_WALK) + ' を超えたら → HelpBox に乗り換え', 'ng1-no'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4200 },
      { line: prAt('- 相手に聞く質問'), say: 'さらに知るための<b>質問</b>を書きます。その答えで計画が変わるかもしれません。', run: function (a) {
        prState(a, 3, 3);
        prDet(a, 'blue', '<div class="hd">相手に聞く質問</div>' +
          li('「今回の ' + PR_RISE + '% 値上げの背景は何ですか？」') +
          li('「3 年契約は御社にとってどれくらいの価値がありますか？」') +
          li('「当社のような顧客にはどんな選択肢がありますか？」'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4000 },
      { line: prAt('- 誰が決める', '- 同僚とリハーサル'), say: '最後に<b>段取り</b>です。誰が、いつ、どうやって決めるのか。そして同僚と手短に<b>リハーサル</b>します。これでシートの完成です。', run: function (a) {
        prState(a, PR_SECS.length, -1, 'hap');
        prDet(a, 'green', '<div class="hd">段取りと関係づくり</div>' +
          li('決定者：相手のアカウントマネージャー + 自分の上司') +
          li('時期：メールではなく、30 日より前にビデオ通話で') +
          li('リハーサル：同僚が 15 分間 CloudDesk 役を演じる', 'ng1-yes'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det ng1-p-moral');
        a.flash('ng1-p-list');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'negotiation-basics': {
      facts: [
        ['BATNA', 'Best Alternative To a Negotiated Agreement（交渉による合意に代わる最善の代替案）— Fisher & Ury の『Getting to Yes』（1981）に由来する用語'],
        ['留保価格', 'それでも受け入れられる最悪の条件。撤退ライン、ボトムラインとも呼ばれる'],
        ['目標（希望水準）', '現実的に正当化できる最善の結果。明確で意欲的な目標を持つ人ほど良い結果を出しやすいという研究がある'],
        ['ZOPA', '双方が自分の BATNA より良い結果を得られる範囲。買い手の最高額が売り手の最低額以上の場合にだけ存在する'],
        ['余剰（サープラス）', '合意が自分の BATNA をどれだけ上回るか。ZOPA は分け合う余剰の総額']
      ],
      pitfalls: [
        '自分の BATNA を知らないまま交渉を始める — 良いオファーと悪いオファーの区別がつかなくなります。',
        '目標と撤退ラインを混同する。',
        '確かめもせずに自分の BATNA を過大評価する（「よそならもっと簡単に取れる」）。',
        '撤退ラインの数字を早々に明かす：相手がまさにその数字にアンカーを置くかもしれません。',
        '必ず合意しなければと思い込む：ZOPA がないときは、決裂こそが成功です。'
      ],
      uses: [
        '車、マンション、中古機器の売買。',
        '内定：BATNA は今の仕事や別の内定かもしれません。',
        'ベンダー選定：2 社目の見積もりは「ほかに選択肢がない」よりも良い BATNA です。'
      ],
      interview: [
        { q: 'BATNA と留保価格の違いは何ですか？', a: 'BATNA は合意できなかったときに実際に取る行動です（例：別のオファーを受ける）。留保価格はそこから導かれる数字で、それでも受け入れられる最悪の条件です。' },
        { q: '交渉の前に自分の立場を強めるにはどうしますか？', a: 'BATNA を改善します。競合のオファーを得る、代替案を育てる、この取引への依存を減らす。あわせて相手の BATNA の見込みも調べます。' }
      ]
    },

    'interests-positions': {
      facts: [
        ['立場', '表明された要求：数字、条件、「イエス」か「ノー」'],
        ['利害', '要求の背後にあるニーズ、不安、目的。通常、1 つの立場に複数ある'],
        ['原則立脚型交渉', 'Fisher & Ury：人と問題を切り離す、利害に焦点を当てる、双方に利益のある選択肢を考え出す、客観的基準を使う'],
        ['オレンジの話', '2 人がオレンジを半分に分けた — 1 人は果汁が、もう 1 人は皮が欲しかった。理由を尋ねていれば、2 人とも必要なものを全部得られた'],
        ['客観的基準', '市場価格、前例、専門家の意見、公正な手続き。合意を押し付けではなく公正なものと感じさせる']
      ],
      pitfalls: [
        '早々に折半する — 公平に感じられますが、取り逃がす価値が残りがちです。',
        '責めているように聞こえる言い方で「なぜ？」と尋ねる。「…を教えてもらえますか」と言ってみましょう。',
        '相手の利害をもうわかっていると思い込む。',
        '自分の利害をすべて隠す — それでは相手も満たす手助けができません。'
      ],
      uses: [
        '2 つのチームが同じ予算や同じ会議室を欲しがる。',
        '顧客が値下げを求める — 本当のニーズは資金繰りで、分割払いで解決するかもしれません。',
        '家庭で：まず各自が休暇に何を求めているかを聞いてから行き先を決める。'
      ],
      interview: [
        { q: '顧客に「価格が高すぎる」と言われました。利害をどう探りますか？', a: '何と比べて高いのか、予算や時期の制約は何か、結果で一番大事なことは何かを尋ねます。そのうえで、段階的な実施、範囲の変更、支払条件などの選択肢を探します。' },
        { q: '利害に焦点を当てると、なぜより良い合意が生まれるのですか？', a: '双方が物事を違うように評価していることが多いからです。対立する立場の背後には、共通の利害や、異なっていても両立する利害があることが多く、双方が折半よりも好む交換が可能になります。' }
      ]
    },

    'preparation': {
      facts: [
        ['準備', '結果の大部分は準備の質で決まる、と多くの交渉の専門家が言う'],
        ['1 ページの計画', 'ゴール、目標、BATNA、撤退ライン。相手の利害と BATNA。順位づけした論点。切り出し、交換条件、質問。段取り'],
        ['論点の順位づけ', '各論点に点数（例：100 点満点）を付けると、負担なく交換できる論点がわかる'],
        ['相手の BATNA', '推定する — 相手がこの取引をどれだけ必要としていて、どこまで譲歩しうるかがわかる'],
        ['リハーサル', '同僚とのロールプレイで弱い論点が見つかり、落ち着いて臨めるようになる']
      ],
      pitfalls: [
        '自分の数字だけを準備し、相手のことは何も準備しない。',
        '価格を唯一の論点として扱う。',
        '交渉の最中に、プレッシャーの中で撤退ラインを決める。',
        '相手側で実際に決定権を持つのが誰かを忘れる。'
      ],
      uses: [
        'ソフトウェアやサービスのベンダーとの契約更新。',
        '昇給や新しい役割を求める（実践編のレッスンを参照）。',
        '他チームと範囲や期限を合意する。'
      ],
      interview: [
        { q: 'サプライヤーとの電話まで 30 分あります。何を準備しますか？', a: '目標と撤退ライン（BATNA から導く）、価格以外の論点とそれぞれの双方にとっての重要度、切り出し、1〜2 つの交換条件、そして尋ねる質問 3 つです。' },
        { q: 'なぜ価格以外の論点も挙げるのですか？', a: '論点が複数あれば、自分には負担が小さく相手には価値が高いものを交換できます。1 つの数字をめぐる単なる綱引きではなく、価値が生まれます。' }
      ]
    }
  });
})();
