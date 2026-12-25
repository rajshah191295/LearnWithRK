/* Experimentation & A/B Testing track: Foundations lessons (level 'core').
 * Why experiment · hypotheses and metrics · randomisation units and hashing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with match()).
 * Every step paints its full end state: vis() lists what is visible at step k and state() sets every value,
 * so jumping lands on the same picture as playback. Every class and id starts with abx- (CSS: core.css).
 * People, companies and figures are fictional examples (Komorebi Market is an invented online grocer). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* match(lines, text...) -> indexes of the code lines that contain each text (code is never translated) */
  var match = function (lines) {
    var out = [];
    for (var i = 1; i < arguments.length; i++) {
      var k = -1;
      for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[i]) >= 0) { k = j; break; }
      if (k < 0) throw new Error('abx: code line not found: ' + arguments[i]);
      out.push(k);
    }
    return out;
  };
  /* spec: [from, to, ids] with `to` exclusive -> ids visible at step k */
  var vis = function (k, spec) {
    var on = [];
    spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(Array.isArray(s[2]) ? s[2] : s[2].split(' ')); });
    return on;
  };
  var allOf = function (spec) {
    var all = [];
    spec.forEach(function (s) { (Array.isArray(s[2]) ? s[2] : s[2].split(' ')).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return all;
  };
  var steps = function (o) {
    var all = allOf(o.spec);
    return o.says.map(function (say, k) {
      return {
        line: o.lines[k], say: say, wait: (o.waits && o.waits[k]) || 3600,
        run: function (a) {
          var on = vis(k, o.spec);
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  /* vertical bars: items = [[caption, tone], ...]; bar k has ids pre+k+'f' (fill) and pre+k+'v' (value) */
  var vbars = function (pre, items, h) {
    return '<div class="abx-vbs" style="height:' + h + 'px">' + items.map(function (it, k) {
      return '<div class="abx-vb ' + it[1] + '"><b class="abx-vv" id="' + pre + k + 'v">–</b>' +
        '<span class="abx-vt"><i id="' + pre + k + 'f"></i></span><small class="abx-vc">' + it[0] + '</small></div>';
    }).join('') + '</div>';
  };
  var bar = function (a, id, frac, txt) {
    a.css(id + 'f', 'height', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };

  var S = [];

  /* ======================= 1. Why experiment ======================= */
  var W_NOV = 0.040, W_DEC = 0.046, W_TAP = 0.090, W_NOTAP = 0.038, W_CTL = 0.045, W_TRT = 0.046;
  var W_ARMS = 'BBAABBBBBAABBBABAAAAABABAAABBABAAABABBAB';      /* one example coin-flip draw for 40 users */
  var W_LOYAL = [9, 10, 11, 12, 13, 18, 20, 24, 34, 36];
  var W_NB = W_ARMS.split('').filter(function (c) { return c === 'B'; }).length;
  var W_LB = W_LOYAL.filter(function (i) { return W_ARMS[i] === 'B'; }).length;
  var W_LIFT = W_DEC / W_NOV - 1, W_EFF = W_TRT - W_CTL, W_SEAS = W_CTL - W_NOV;
  if (W_ARMS.length !== 40 || W_NB !== 20 || W_LB !== 5 || Math.round(W_LIFT * 100) !== 15 ||
    Math.round(W_EFF * 1000) !== 1 || Math.round(W_SEAS * 1000) !== 5 || Math.abs(W_SEAS + W_EFF - (W_DEC - W_NOV)) > 1e-12) throw new Error('why-experiment: data');
  var W_MAX = 0.06;
  var wDots = W_ARMS.split('').map(function (c, i) { return 'abx-w-d' + i; });
  var W_CODE = [
    '# Komorebi Market · one-tap reorder · example data',
    'NOV, DEC = 0.040, 0.046            # before / after launch',
    'print(f"naive lift {DEC / NOV - 1:.0%}")   # 15%',
    'TAPPED, NOT_TAPPED = 0.090, 0.038  # users chose to tap',
    '# loyal users tap more AND buy more: self-selection',
    'import random',
    'users = list(range(40))',
    'arms = ["A"] * 20 + ["B"] * 20',
    'random.shuffle(arms)               # the coin decides',
    'group = dict(zip(users, arms))     # one draw is on stage',
    'CONTROL, TREAT = 0.045, 0.046      # same weeks, same sale',
    'effect = TREAT - CONTROL           # 0.001 = 0.1 points',
    'season = CONTROL - NOV             # 0.005 = 0.5 points',
    'print(round(effect, 3), round(season, 3))'
  ];
  var wSpec = [
    [0, 6, 'abx-w-rl abx-w-ba'], [1, 2, 'abx-w-sea'], [2, 6, 'abx-w-self'],
    [3, 9, ['abx-w-rr', 'abx-w-grid']], [4, 9, 'abx-w-leg'], [5, 9, 'abx-w-bal'],
    [6, 9, 'abx-w-rl abx-w-res'], [7, 9, 'abx-w-wf'], [8, 9, 'abx-w-moral']
  ];
  S.push({
    level: 'core', id: 'why-experiment', title: 'なぜ実験するのか？', pillar: '因果', file: 'why_test.py',
    tag: '前後比較や「使った人」との比較は、変更をほかのすべてと混ぜてしまいます。<b>ランダム</b>に選んだ対照群を<b>同じ期間</b>に走らせれば、効果だけを取り出せます。',
    code: W_CODE.join('\n'),
    html: svg() +
      I('abx-w-rl', 20, 10, '<span class="region-l">Komorebi · コンバージョン</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-w-ba', 70, 44, vbars('abx-w-ba', [['11月', 'gray'], ['12月', 'blue']], 200), { w: 280, h: 200, cls: 'hidden' }) +
      I('abx-w-res', 70, 44, vbars('abx-w-rs', [['対照 (A)', 'gray'], ['処置 (B)', 'green']], 200), { w: 280, h: 200, cls: 'hidden' }) +
      I('abx-w-sea', 36, 256, '11月 → 12月では、ほかも変わりました：<span class="abx-chips"><span class="chip amber">年末セール</span><span class="chip amber">広告</span><span class="chip amber">価格</span><span class="chip blue">ボタン</span></span>', { w: 338, cls: 'abx-note amber hidden' }) +
      I('abx-w-self', 36, 256, '<div class="field"><i>ボタンを押した</i><b>9.0%</b></div><div class="field"><i>押していない</i><b>3.8%</b></div>' +
        '<div class="abx-small">常連はボタンをよく押し、<b>しかも</b>もともとよく買います。</div>', { w: 338, cls: 'card purple hidden' }) +
      I('abx-w-wf', 36, 256, '<div class="abx-wf"><span class="abx-wf0">11月 4.0%</span><span class="abx-wf1">+0.5 季節</span><span class="abx-wf2">+0.1</span></div>' +
        '<div class="abx-small">ボタンの分は最後の<b>0.1ポイント</b>だけです。</div>', { w: 338, cls: 'abx-note green hidden' }) +
      I('abx-w-rr', 410, 10, '<span class="region-l">12月の訪問者40人</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-w-grid', 450, 48, wDots.map(function (id, i) {
        return '<i class="abx-dot' + (W_LOYAL.indexOf(i) >= 0 ? ' abx-loyal' : '') + '" id="' + id + '"></i>';
      }).join(''), { w: 300, h: 180, cls: 'abx-grid hidden' }) +
      I('abx-w-leg', 430, 236, '<span class="chip gray">A · ボタンなし</span><span class="chip green">B · ボタンあり</span><span class="chip amber">輪 = 常連</span>', { w: 340, cls: 'abx-chips hidden' }) +
      I('abx-w-bal', 430, 294, '<div class="field"><i>A の常連</i><b>20人中5人</b></div><div class="field"><i>B の常連</i><b>20人中5人</b></div>', { w: 330, cls: 'card blue hidden' }) +
      moral('abx-w-moral', 398, '偶然で分けた群を、同じ期間に比べる'),
    steps: steps({
      spec: wSpec,
      lines: [match(W_CODE, 'NOV, DEC', 'naive lift'), match(W_CODE, 'NOV, DEC'), match(W_CODE, 'TAPPED', 'self-selection'),
        match(W_CODE, 'users = list'), match(W_CODE, 'arms =', 'shuffle', 'group ='), match(W_CODE, 'group ='),
        match(W_CODE, 'CONTROL, TREAT', 'effect ='), match(W_CODE, 'season =', 'print(round'), match(W_CODE, 'effect =')],
      says: [
        'Komorebi Marketは12月1日に<b>ワンタップ再注文</b>ボタンを出しました。コンバージョンは<b>4.0%</b>から<b>4.6%</b>に上がり、チームは15%の上昇を祝います。',
        'でも12月には<b>年末セール</b>があります。2つの月の間では、季節も広告も価格もすべて変わります。前後比較の数字は、それらすべてをボタンと混ぜています。',
        'もう1つの誘惑：ボタンを<b>押した</b>ユーザーのコンバージョンは9.0%、ほかは3.8%。でも常連はよく押し、もともとよく買います。これが<b>自己選択</b>です。',
        '実験なら両方の問題を解決できます。12月に訪れる人たちを集めて…',
        '…<b>コイン</b>に決めさせます：半分にボタンを見せ（B、処置）、半分には見せません（A、対照）。同じ週、同じセール、同じ広告です。',
        '偶然で決めるので、2つの群は平均的に似ています。ここでは常連が各群に<b>20人中5人</b>ずつ入りました。端末や地域や習慣も同じように均等になります。',
        '結果です：対照<b>4.5%</b>、処置<b>4.6%</b>。ボタンが加えたのは0.6ではなく約<b>0.1ポイント</b>です。',
        '残りの0.5ポイントは季節によるものでした。対照群がなければ、ボタンがセールの手柄を横取りしていたでしょう。',
        'ランダムに分け、両方の版を並べて走らせ、比べる。考え方はそれだけです。'
      ],
      state: function (a, k) {
        bar(a, 'abx-w-ba0', W_NOV / W_MAX, pc(W_NOV));
        bar(a, 'abx-w-ba1', W_DEC / W_MAX, pc(W_DEC));
        bar(a, 'abx-w-rs0', W_CTL / W_MAX, pc(W_CTL));
        bar(a, 'abx-w-rs1', W_TRT / W_MAX, pc(W_TRT));
        wDots.forEach(function (id, i) { tone(a, id, k >= 4 ? (W_ARMS[i] === 'B' ? 'green' : 'gray') : 'gray'); });
        a.rm(wDots, 'dim');
        if (k === 5) W_ARMS.split('').forEach(function (c, i) { if (W_LOYAL.indexOf(i) < 0) a.add(wDots[i], 'dim'); });
        if (k === 1) a.flash('abx-w-ba');
        if (k === 6) a.flash('abx-w-res');
      }
    })
  });

  /* ======================= 2. Hypotheses and metrics ======================= */
  var H_A = { opv: 0.0500, basket: 4200, profit: 600 }, H_B = { opv: 0.0516, basket: 3948, profit: 571 };
  var H_LIFT = H_B.opv / H_A.opv - 1, H_BASK = H_B.basket / H_A.basket - 1;
  var H_PPVA = H_A.opv * H_A.profit, H_PPVB = H_B.opv * H_B.profit, H_GUARD = H_PPVB / H_PPVA - 1;
  var H_MIN = 0.02, H_GMIN = -0.005, H_SHIP = H_LIFT >= H_MIN && H_GUARD >= H_GMIN;
  if (pc(H_LIFT) !== '3.2%' || pc(H_BASK) !== '-6.0%' || pc(H_GUARD) !== '-1.8%' || H_PPVA.toFixed(2) !== '30.00' ||
    H_PPVB.toFixed(2) !== '29.46' || H_SHIP) throw new Error('hypothesis-metrics: data');
  var H_CODE = [
    'PLAN = {',
    '    "hypothesis": "free delivery from ¥3,000 -> more orders",',
    '    "primary": "orders_per_visitor",',
    '    "secondary": ["basket_yen", "carts_3k_to_4k"],',
    '    "guardrails": {"profit_per_visitor": -0.005,',
    '                   "p95_load_seconds": 0.0},',
    '    "ship_if": {"primary_min": 0.02},',
    '}',
    'A = {"opv": 0.0500, "basket": 4200, "profit": 600}',
    'B = {"opv": 0.0516, "basket": 3948, "profit": 571}',
    'lift = B["opv"] / A["opv"] - 1              # +3.2%',
    'basket = B["basket"] / A["basket"] - 1      # -6.0%',
    'ppv_a = A["opv"] * A["profit"]              # ¥30.00',
    'ppv_b = B["opv"] * B["profit"]              # ¥29.46',
    'guard = ppv_b / ppv_a - 1                   # -1.8%',
    'ship = (lift >= PLAN["ship_if"]["primary_min"]',
    '        and guard >= PLAN["guardrails"]["profit_per_visitor"])',
    'print(f"{lift:+.1%} {basket:+.1%} {guard:+.1%} ship={ship}")'
  ];
  var hRows = ['abx-h-r0', 'abx-h-r1', 'abx-h-r2', 'abx-h-r3'];
  var hRow = function (id, y, label, kind, val, t) {
    return I(id, 410, y, '<span class="abx-hk">' + kind + '</span><span class="abx-hl">' + label + '</span><b class="abx-hv">' + val + '</b>', { w: 370, h: 40, cls: 'abx-row ' + t + ' hidden' });
  };
  S.push({
    level: 'core', id: 'hypothesis-metrics', title: '仮説・指標・ガードレール', pillar: '設計', file: 'test_plan.py',
    tag: 'データが来る<b>前</b>に、<b>仮説</b>、ただ1つの<b>主要</b>指標、<b>ガードレール</b>、判断ルールを書きます。そうすれば結果の読み方は1通りしかありません。',
    code: H_CODE.join('\n'),
    html: svg() +
      I('abx-h-hyp', 20, 10, '<div class="hd">仮説</div>' +
        '<div class="abx-hyp" id="abx-h-y0"><i>観察</i> 多くのカートが¥3,000〜¥4,000で止まる</div>' +
        '<div class="abx-hyp" id="abx-h-y1"><i>変更</i> 送料無料を¥4,000から¥3,000へ</div>' +
        '<div class="abx-hyp" id="abx-h-y2"><i>予想</i> 訪問者あたりの注文が増える</div>' +
        '<div class="abx-hyp" id="abx-h-y3"><i>測り方</i> 注文 ÷ 訪問者、14日間</div>', { w: 370, cls: 'card blue hidden' }) +
      I('abx-h-pri', 20, 220, '<span class="abx-hk">主要</span> 訪問者あたり注文', { w: 370, cls: 'abx-row green hidden' }) +
      I('abx-h-sec', 20, 262, '<span class="abx-hk">副次</span> 客単価 · ¥3,000〜4,000のカート', { w: 370, cls: 'abx-row blue hidden' }) +
      I('abx-h-grd', 20, 304, '<span class="abx-hk">ガード</span> 訪問者あたり利益 · 表示速度 · 苦情', { w: 370, cls: 'abx-row amber hidden' }) +
      I('abx-h-rule', 410, 10, '<div class="hd">判断ルール（先に書く）</div><div class="abx-small">訪問者あたり注文が<b>2%以上</b>増え、どのガードレールも<b>0.5%</b>を超えて下がらなければリリース。</div>', { w: 370, cls: 'card purple hidden' }) +
      hRow('abx-h-r0', 112, '訪問者あたり注文', '主要', '+' + pc(H_LIFT), 'green') +
      hRow('abx-h-r1', 158, '客単価', '副次', '−' + pc(-H_BASK), 'blue') +
      hRow('abx-h-r2', 204, '訪問者あたり利益', 'ガード', '−' + pc(-H_GUARD), 'red') +
      hRow('abx-h-r3', 250, '表示時間 (p95)', 'ガード', '±0 ms', 'green') +
      I('abx-h-vd', 410, 300, '<b>リリースしない。</b>次は¥3,500の基準を試す。', { w: 370, cls: 'abx-note red hidden' }) +
      moral('abx-h-moral', 398, '主要指標1つで決め、ガードレールはどれでも拒否できる'),
    steps: steps({
      spec: [
        [0, 10, 'abx-h-hyp'], [2, 10, 'abx-h-pri'], [3, 10, 'abx-h-sec'], [4, 10, 'abx-h-grd'], [5, 10, 'abx-h-rule'],
        [6, 10, 'abx-h-r0'], [7, 10, 'abx-h-r1 abx-h-r2 abx-h-r3'], [8, 10, 'abx-h-vd'], [9, 10, 'abx-h-moral']
      ],
      lines: [match(H_CODE, '"hypothesis"'), match(H_CODE, '"hypothesis"'), match(H_CODE, '"primary"'), match(H_CODE, '"secondary"'),
        match(H_CODE, '"guardrails"', 'p95_load'), match(H_CODE, '"ship_if"'), match(H_CODE, 'A = {', 'B = {', 'lift ='),
        match(H_CODE, 'basket =', 'ppv_a', 'ppv_b', 'guard ='), match(H_CODE, 'ship = (', 'and guard', 'print(f'), match(H_CODE, 'ship = (')],
      says: [
        'テストは機能の要望ではなく、<b>仮説</b>から始まります。Komorebiは送料無料の基準を¥4,000から¥3,000に下げたいと考えています。',
        '4つに分けて書きます：何を見たか、何を変えるか、何を期待するか、そして<b>どう測るか</b>。最後の行が書けないなら、まだ準備ができていません。',
        '<b>主要指標を1つ</b>選びます：判断を決める数字です。ここでは訪問者あたり注文。1つだけなので、後から都合のいい勝者を選べません。',
        '<b>副次</b>指標は主要指標が<b>なぜ</b>動いたかを説明します：客単価と、¥3,000〜¥4,000にあるカートの数です。',
        '<b>ガードレール</b>は壊してはいけないものを守ります：訪問者あたり利益、表示速度、苦情。ガードレールを壊した主要指標の勝ちは、勝ちではありません。',
        'データの前に<b>判断ルール</b>を書きます：訪問者あたり注文が2%以上増え、どのガードレールも0.5%を超えて下がらなければリリース。',
        '2週間後、訪問者あたり注文は<b>+3.2%</b>。主要指標は2%の基準を超えました。',
        'しかし客単価は<b>6.0%</b>縮み、訪問者あたり利益は<b>1.8%</b>下がりました：基準を下げると、増える売上より配送で失う分のほうが大きいのです。',
        'ルールは<b>リリースしない</b>と言っており、誰も議論する必要がありません。チームは本当のことを学び、次は¥3,500を試します。',
        '仮説、主要指標1つ、ガードレール、先に書いたルール。この4行で、悪い判断の多くを防げます。'
      ],
      state: function (a, k) {
        ['abx-h-y0', 'abx-h-y1', 'abx-h-y2', 'abx-h-y3'].forEach(function (id, i) { if (k >= 1 || i < 2) a.rm(id, 'dim'); else a.add(id, 'dim'); });
        if (k === 0) { a.add('abx-h-y0 abx-h-y2 abx-h-y3', 'dim'); a.rm('abx-h-y1', 'dim'); }
        a.rm(hRows.concat(['abx-h-grd']), 'glow');
        if (k === 7) { a.add('abx-h-r2', 'glow'); a.flash('abx-h-grd'); }
      }
    })
  });

  /* ======================= 3. Randomisation units and hashing ======================= */
  var fnv1a = function (text) {
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
    return h >>> 0;
  };
  var R_USERS = ['u101', 'u102', 'u103', 'u104', 'u105', 'u106', 'u107', 'u108'];
  var R_SALT1 = 'reorder-v1', R_SALT2 = 'coupon-v1';
  var R_B1 = R_USERS.map(function (u) { return fnv1a(R_SALT1 + ':' + u) % 100; });
  var R_B2 = R_USERS.map(function (u) { return fnv1a(R_SALT2 + ':' + u) % 100; });
  var R_BOTH = R_USERS.filter(function (u, i) { return R_B1[i] < 50 && R_B2[i] < 50; }).length;
  if (R_B1.join() !== '93,36,55,50,69,12,31,22' || R_B2.join() !== '14,95,76,57,38,19,0,81' || R_BOTH !== 2 ||
    R_B1.filter(function (b) { return b < 50; }).length !== 4 || R_B2.filter(function (b) { return b < 50; }).length !== 4) throw new Error('randomisation-units: data');
  var R_CODE = [
    'def fnv1a(text):                  # 32-bit FNV-1a hash',
    '    h = 0x811C9DC5',
    '    for byte in text.encode():',
    '        h = ((h ^ byte) * 0x01000193) & 0xFFFFFFFF',
    '    return h',
    '',
    'def bucket(salt, user):           # 0..99, same every time',
    '    return fnv1a(f"{salt}:{user}") % 100',
    '',
    'def arm(salt, user):',
    '    return "B" if bucket(salt, user) < 50 else "A"',
    '',
    'USERS = ["u101", "u102", "u103", "u104",',
    '         "u105", "u106", "u107", "u108"]',
    'print([bucket("reorder-v1", u) for u in USERS])',
    '# [93, 36, 55, 50, 69, 12, 31, 22]',
    'print(arm("reorder-v1", "u103"))  # A, today and tomorrow',
    'print([bucket("coupon-v1", u) for u in USERS])',
    '# [14, 95, 76, 57, 38, 19, 0, 81]'
  ];
  var rCol = function (row, i) { return 'abx-r-' + row + i; };
  var rCols = function (row) { return R_USERS.map(function (u, i) { return rCol(row, i); }); };
  var R_UNITS = [
    ['ユーザーアカウント', 'どの端末でも同じ体験。標準の選択', 'green'],
    ['端末 / Cookie', 'ログインなしで使える。1人が両方を見ることも', 'blue'],
    ['セッション', '単位は増えるが、1人がAの次にBを見る', 'amber'],
    ['ページビュー', 'ちらつく。ユーザーに見えない変更だけ', 'red'],
    ['クラスター（地域、店舗）', 'ユーザー同士が影響し合うとき。単位は少ない', 'purple']
  ];
  var rUnits = R_UNITS.map(function (u, i) { return 'abx-r-t' + i; });
  S.push({
    level: 'core', id: 'randomisation-units', title: 'ランダム化の単位とハッシュ', pillar: '割り当て', file: 'assign.py',
    tag: 'ソルト + ID の<b>ハッシュ</b>で割り当てます。ランダムに見えて、同じユーザーはいつも同じ群に入ります。<b>単位</b>（ユーザー、セッション、クラスター）を意図して選び、その単位で分析します。',
    code: R_CODE.join('\n'),
    html: svg() +
      I('abx-r-pipe', 20, 12, '<span class="chip blue">"reorder-v1:u103"</span><span class="abx-arw">→</span><span class="chip gray">FNV-1a ハッシュ</span>' +
        '<span class="abx-arw">→</span><span class="chip gray">% 100 = 55</span><span class="abx-arw">→</span><span class="chip gray">55 ≥ 50 → A</span>', { w: 760, cls: 'abx-chips hidden' }) +
      I('abx-r-l1', 20, 66, 'テスト1 · ソルト <b>reorder-v1</b>', { cls: 'label hidden' }) +
      R_USERS.map(function (u, i) {
        return I(rCol('a', i), 20 + i * 95, 88, '<b class="abx-ru">' + u + '</b><span class="abx-rb" id="' + rCol('a', i) + 'b">–</span>', { w: 84, h: 62, cls: 'abx-ucard gray hidden' });
      }).join('') +
      I('abx-r-l2', 20, 170, 'テスト2 · ソルト <b>coupon-v1</b>', { cls: 'label hidden' }) +
      R_USERS.map(function (u, i) {
        return I(rCol('c', i), 20 + i * 95, 192, '<b class="abx-ru">' + u + '</b><span class="abx-rb" id="' + rCol('c', i) + 'b">–</span>', { w: 84, h: 62, cls: 'abx-ucard gray hidden' });
      }).join('') +
      I('abx-r-ret', 210, 268, 'u103が明日また来ても：同じソルト、同じID → 再びバケット55 → 再び<b>A</b>。データベースを引く必要はありません。', { w: 380, cls: 'abx-note blue hidden' }) +
      I('abx-r-ind', 20, 268, 'テスト1のBは u102 u106 u107 u108。テスト2で再びBなのは、その4人のうち<b>2人</b>だけ：新しいソルトで全員がシャッフルされ、テストが同じ人に重なりません。', { w: 760, cls: 'abx-note green hidden' }) +
      R_UNITS.map(function (u, i) {
        return I(rUnits[i], 20, 66 + i * 50, '<span class="abx-hk">' + u[0] + '</span><span class="abx-hl">' + u[1] + '</span>', { w: 470, h: 42, cls: 'abx-row ' + u[2] + ' hidden' });
      }).join('') +
      I('abx-r-ses', 510, 66, '<div class="hd">同じ人、2つのセッション</div><div class="field"><i>月曜</i><b>A</b></div><div class="field"><i>火曜</i><b>B</b></div>' +
        '<div class="abx-small">月曜に古いページを覚えました。火曜の結果は両方の版の混ざりものです。</div>', { w: 270, cls: 'card amber hidden' }) +
      I('abx-r-ana', 510, 66, '<div class="hd">分析の単位</div><div class="field"><i>ランダム化したユーザー</i><b>1,000</b></div><div class="field"><i>ページビュー</i><b>9,000</b></div>' +
        '<div class="abx-small">独立した単位は<b>1,000人のユーザー</b>です。9,000ページビューを独立とみなすと、誤差の幅がずっと狭く出てしまいます。</div>', { w: 270, cls: 'card red hidden' }) +
      moral('abx-r-moral', 398, '安定したIDをハッシュし、ランダム化した単位で分析する'),
    steps: steps({
      spec: [
        [0, 5, 'abx-r-pipe'], [1, 5, ['abx-r-l1'].concat(rCols('a'))], [3, 4, 'abx-r-ret'], [4, 5, ['abx-r-l2', 'abx-r-ind'].concat(rCols('c'))],
        [5, 9, rUnits], [6, 7, 'abx-r-ses'], [7, 9, 'abx-r-ana'], [8, 9, 'abx-r-moral']
      ],
      lines: [match(R_CODE, 'def fnv1a', 'h = 0x811C9DC5', 'for byte', 'h = ((h'), match(R_CODE, 'def bucket', 'return fnv1a', 'USERS = [', '"u105"', 'print([bucket("reorder', '# [93'),
        match(R_CODE, 'def arm', 'return "B"'), match(R_CODE, 'print(arm('), match(R_CODE, 'print([bucket("coupon', '# [14'),
        match(R_CODE, 'def arm'), match(R_CODE, 'def bucket'), match(R_CODE, 'return fnv1a'), match(R_CODE, 'def bucket', 'def arm')],
      says: [
        '訪問者ごとに群が必要で、3つの条件があります：選び方が<b>ランダム</b>に見えること、同じユーザーがいつも<b>同じ</b>群になること、そして<b>速い</b>ことです。',
        '「ソルト:ユーザーID」という文字列をハッシュで数にし、下2桁を取ります：0〜99の<b>バケット</b>です。8人なら8つのバケット。',
        '50未満のバケットはB、残りはA。この回は4対4に分かれました。何千人もいれば50/50に近づきます。',
        'ハッシュは何も覚えず、覚える必要もありません：同じ入力からはいつも同じバケットが出るので、戻ってきたユーザーは<b>同じ版</b>を見ます。',
        '新しいテストには新しい<b>ソルト</b>を使います。バケットがシャッフルされ、あるテストでBだった人が次もBとは限りません。',
        '次の決定：<b>何を</b>ランダム化するか？ふつうはユーザーアカウントです。どの選択も、一貫性と単位の数を引き換えにします。',
        '<b>セッション</b>でランダム化すると、1人が月曜にA、火曜にBを見ることがあります。Aで覚えたことがBに漏れ込みます。',
        'そして、ランダム化した単位で分析します。9,000ページビューを生む1,000人は、それでも<b>1,000</b>の独立した単位です。',
        '安定したIDのソルト付きハッシュ、正しい単位、分析でも同じ単位。すべての結果がこの配管に支えられています。'
      ],
      state: function (a, k) {
        R_USERS.forEach(function (u, i) {
          a.text(rCol('a', i) + 'b', k >= 1 ? 'バケット ' + R_B1[i] : '–');
          a.text(rCol('c', i) + 'b', 'バケット ' + R_B2[i]);
          tone(a, rCol('a', i), k >= 2 ? (R_B1[i] < 50 ? 'green' : 'gray') : 'gray');
          tone(a, rCol('c', i), R_B2[i] < 50 ? 'green' : 'gray');
          a.rm(rCol('a', i), 'glow dim');
          if (k === 3) { if (i === 2) a.add(rCol('a', i), 'glow'); else a.add(rCol('a', i), 'dim'); }
          if (k === 4 && R_B1[i] < 50 && R_B2[i] < 50) { a.add(rCol('a', i), 'glow'); }
        });
        a.rm(rUnits, 'glow dim');
        if (k === 5) a.add(rUnits[0], 'glow');
        if (k === 6) { a.add(rUnits[2], 'glow'); rUnits.forEach(function (id, i) { if (i !== 2) a.add(id, 'dim'); }); }
        if (k === 7) { a.add(rUnits[0], 'glow'); rUnits.forEach(function (id, i) { if (i !== 0) a.add(id, 'dim'); }); }
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-experiment': {
      facts: [['対照群', '今の版のままのユーザー。処置群と同じ期間に測る'],
        ['処置群', '変更を受けるユーザー'],
        ['交絡因子', '誰が変更を受けるかと結果の両方に影響するもの（季節、ロイヤルティ）'],
        ['自己選択', '人が自分で機能を使うかを選ぶので、使う人と使わない人はもともと違う'],
        ['ランダム化比較実験', '偶然が変更を割り当てるので、群の違いは平均的に変更だけになる']],
      pitfalls: ['セール・祝日・キャンペーンと重なったリリース前後の跳ね上がりを、リリースの効果と読む。',
        '機能を使う人と使わない人を比べ、その差を「効果」と呼ぶ。',
        '「ダッシュボードを見ていればいい」と対照群を省く。'],
      uses: ['プロダクトチームは、新しい画面・導線・価格を全面リリースの前に一部のトラフィックで試す。',
        'マーケティングチームは、ホールドアウト群でキャンペーンが本当に上乗せした分を測る。',
        '基盤チームは、リスクのある変更をフラグの裏で出し、古い経路とエラー率を比べる。'],
      interview: [{ q: '機能のリリース後、コンバージョンが15%上がりました。機能のおかげですか？', a: 'そうとは限りません。季節もキャンペーンもユーザー構成も変わっています。同じ期間に走るランダムな対照群がなければ、15%はそのすべてを混ぜています。実験なら機能の分だけを取り出せます。' },
        { q: 'ランダムな割り当てはなぜうまくいくのですか？', a: 'ユーザーやチームではなく偶然が誰に変更を当てるかを決めるので、既知も未知も含めてほかのすべての要因が平均的に均等になります。系統的な違いとして残るのは、変更そのものだけです。' }]
    },
    'hypothesis-metrics': {
      facts: [['仮説', '何を見たか、何を変えるか、何を期待するか、どう測るか'],
        ['主要指標', 'テストを決めるただ1つの数字。事前に固定する'],
        ['副次指標', '主要指標がなぜ動いたかの説明を助ける。判断には使わない'],
        ['ガードレール指標', '悪くなってはいけないもの：利益、速度、エラー、苦情、通知オフ'],
        ['OEC', '総合評価基準：長期の価値を表す、合意済みの1つの指標（または重み付きの組み合わせ）']],
      pitfalls: ['結果を見てから主要指標を選ぶ。',
        '動かしやすいが価値の低い主要指標（注文ではなくクリック）。',
        'ガードレールがなく、利益や速度を損なう「勝ち」がリリースされる。',
        'どんな結果でも否定できない、あいまいな仮説（「ユーザーは気に入るだろう」）。'],
      uses: ['リリース前にレビューする1ページの実験ブリーフ。',
        '基盤がすべてのテストに付ける標準のガードレール（遅延、エラー、売上）。',
        'テスト開始前に関係者と合意する判断表。'],
      interview: [{ q: 'なぜ主要指標は1つだけなのですか？', a: '複数あると少なくとも1つは偶然で動き、人は筋書きに合うものを選びます。事前に選んだ1つの指標で判断が正直になります。残りは説明するか、守るためのものです。' },
        { q: '良いガードレールの条件は？', a: 'ビジネスやユーザーが失うわけにいかず、変更が損なう可能性があり、テスト期間内に測れるもの：訪問者あたり利益、表示速度、エラー率、配信停止、苦情。' }]
    },
    'randomisation-units': {
      facts: [['バケット', 'ソルト + ID のハッシュから作る数（例：0〜99）。バケットの範囲を群に対応させる'],
        ['ソルト', '実験ごとの文字列。テストごとにユーザーが独立にシャッフルされる'],
        ['決定的な割り当て', '同じID → 同じ群。何も保存しない'],
        ['ランダム化の単位', '割り当てる対象：ユーザー、端末、セッション、ページビュー、クラスター'],
        ['分析の単位', '指標を計算する単位。ランダム化の単位と合わせるか、補正を使う（デルタ法、クラスター化した誤差）']],
      pitfalls: ['Pythonの組み込みhash()で割り当てる：文字列のハッシュは実行ごとに変わる。',
        '多くのテストで同じソルトを使い回し、同じユーザーがいつも一緒にBに入る。',
        'ユーザーでランダム化したのに、ページビューを独立とみなして統計を計算する。',
        'テストの途中で割合を変え（10% → 50%）、参加時期の違うユーザーが混ざる。'],
      uses: ['フィーチャーフラグや実験基盤は、ユーザーIDをハッシュでバケットに分ける。',
        'ログインのないサイトはCookieや端末IDでランダム化し、端末をまたぐ混ざりを受け入れる。',
        'マーケットプレイスや配達サービスは、ユーザーが影響し合うとき地域や時間帯でランダム化する。'],
      interview: [{ q: 'データベースなしで、ユーザーをどう群に割り当てますか？', a: '実験ごとのソルトとユーザーIDをハッシュし、100で割った余りをバケットにして、バケットの範囲を群に対応させます。決定的で、均等に散らばり、実験同士で独立です。' },
        { q: 'データを増やすために、ページビューでランダム化しないのはなぜですか？', a: '1人が両方の版を見ることになり、混乱するうえ比較が汚れます。また同じ人のページビューは独立ではないので、単純な誤差の幅は狭すぎます。' }]
    }
  });
})();
