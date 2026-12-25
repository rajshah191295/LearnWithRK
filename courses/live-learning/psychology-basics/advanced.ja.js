/* Psychology Basics track: Advanced (level 'adv'): fast and slow thinking, everyday biases, social influence.
 * Stage is 800 x 450 px. NOTES panel (lang: 'notes'); steps find their note lines by full text with a finder.
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the same
 * picture as playback. Numbers come from fixed data with checks that throw if they drift.
 * Every class and id starts with psy3- (CSS: advanced.css).
 * People, companies and figures are fictional examples; classic studies are described in our own words. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var FIG = '<svg class="psy3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psy3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psy3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="psy3-eye" cx="27" cy="18.5" r="1.8"/><circle class="psy3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="psy3-mo" d="M27 26.5 L37 26.5"/></svg>';
  var fig = function (id, x, y, name, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>', { w: 56, cls: 'psy3-fig ' + (cls || 'gray') });
  };

  var S = [];

  /* ======================= 1. Fast and Slow Thinking ======================= */
  var tsCode = [
    '# 速い思考と遅い思考',
    '2 つの思考モードが一緒に働く',
    '',
    '# システム 1：速い',
    '- 自動的、楽、常にオン',
    '- なじみのパターンに強いが、近道をしがち',
    '',
    '# システム 2：遅い',
    '- 意図的で、努力が必要',
    '- 怠け者：促されたときだけシステム 1 を確認する',
    '',
    '# ちょっとしたパズル',
    '- ノートとペンで合わせて ¥1,100',
    '- ノートはペンより ¥1,000 高い',
    '- 速い答え：ペンは ¥100（不正解）',
    '- じっくり確認：ペン ¥50、ノート ¥1,050',
    '',
    '# ゆっくり考えるべきとき',
    '- 重要な判断、なじみがない、数字がからむ',
    '- 疲れ・焦り・動揺：システム 2 が働かなくなる'
  ];
  var tsAt = finder(tsCode, 'two-systems');
  var TOTAL = 1100, DIFF = 1000, FAST = 100;
  var PEN = (TOTAL - DIFF) / 2, NOTE = PEN + DIFF, FAST_SUM = FAST + (FAST + DIFF), MUL = [17, 24];
  if (PEN !== 50 || NOTE !== 1050 || PEN + NOTE !== TOTAL || FAST_SUM !== 1200 || MUL[0] * MUL[1] !== 408) throw new Error('two-systems: data');
  var PX = 0.25, bw = function (v) { return (v * PX).toFixed(1) + 'px'; };
  var bar = function (id, pen, note, cls) {
    return '<div class="psy3-pb hidden" id="' + id + '"><i class="psy3-pen" style="width:' + bw(pen) + '"></i><i class="psy3-note ' + cls + '" style="width:' + bw(note) + '"></i></div>';
  };
  S.push({
    level: 'adv', id: 'two-systems', title: '速い思考と遅い思考', pillar: '判断', file: 'two-systems.md',
    tag: '速く自動的なモードが日常の大半をこなし、遅く努力のいるモードは確認のために<b>呼び出す</b>必要があります。',
    code: tsCode.join('\n'),
    html:
      I('psy3-ts-s1', 20, 40, '<div class="hd">⚡ システム 1：速い</div><div class="psy3-sm">自動的、楽</div>' +
        '<div class="psy3-ans hidden" id="psy3-ts-a0">2 + 2 → 4</div><div class="psy3-ans hidden" id="psy3-ts-a1">表情 →「怒っている」</div>' +
        '<div class="psy3-ans red hidden" id="psy3-ts-a2">' + fm('ペン → {0}？', yen(FAST)) + '</div>', { w: 250, h: 160, cls: 'card amber hidden' }) +
      I('psy3-ts-s2', 20, 216, '<div class="hd">⚙ システム 2：遅い</div><div class="psy3-sm">意図的、努力が必要</div>' +
        '<div class="psy3-ans hidden" id="psy3-ts-b0">' + fm('{0} × {1} → … {2}', MUL[0], MUL[1], MUL[0] * MUL[1]) + '</div>' +
        '<div class="psy3-sm psy3-lz hidden" id="psy3-ts-lazy">怠け者：促されたときだけ確認</div>' +
        '<div class="psy3-ans green hidden" id="psy3-ts-b1">' + fm('ペン → {0} ✓', yen(PEN)) + '</div>', { w: 250, h: 160, cls: 'card blue hidden' }) +
      I('psy3-ts-q', 300, 190, '質問', { cls: 'chip gray hidden' }) +
      I('psy3-ts-pz', 420, 40, '<div class="hd">ちょっとしたパズル</div>' +
        '<div class="psy3-eq">' + fm('ノート + ペン = <b>{0}</b>', yen(TOTAL)) + '</div>' +
        '<div class="psy3-eq">' + fm('ノート = ペン + <b>{0}</b>', yen(DIFF)) + '</div>' +
        '<div class="psy3-eq">ペン = ？</div>' +
        '<div class="psy3-bars"><em class="psy3-lim" style="left:' + bw(TOTAL) + '"></em>' +
        bar('psy3-ts-w', FAST, FAST + DIFF, 'red') + bar('psy3-ts-r', PEN, NOTE, 'green') + '</div>' +
        '<div class="psy3-cap hidden" id="psy3-ts-wc">' + fm('{0} + {1} = {2} ✗ 多すぎる', yen(FAST), yen(FAST + DIFF), yen(FAST_SUM)) + '</div>' +
        '<div class="psy3-cap hidden" id="psy3-ts-rc">' + fm('2 × ペン + {0} = {1} → ペン = {2}', yen(DIFF), yen(TOTAL), yen(PEN)) + '</div>',
        { w: 360, h: 236, cls: 'card gray hidden' }) +
      I('psy3-ts-when', 420, 296, '<span class="chip purple">重要な判断</span> <span class="chip purple">なじみがない</span> <span class="chip purple">数字</span>', { w: 360, cls: 'hidden' }) +
      I('psy3-ts-slip', 420, 338, '疲れ・焦り・動揺 → システム 2 が働かない', { cls: 'chip red hidden' }) +
      moral('psy3-ts-moral', '日常は速い思考に任せ、大事なときはゆっくり'),
    steps: [
      { line: tsAt('# 速い思考と遅い思考', '2 つの思考モードが一緒に働く'), say: 'よく知られた心のモデルには<b>2 つのモード</b>があります。速く自動的なものと、遅く意図的なものです。', run: function (a) {
        a.show('psy3-ts-s1 psy3-ts-s2');
      }, wait: 3200 },
      { line: tsAt('# システム 1：速い', '- 自動的、楽、常にオン'), say: '<b>システム 1</b> は「2 + 2」に答えたり、怒った顔を読み取ったりを、努力なしに一瞬で行います。止めることはできません。', run: function (a) {
        a.show('psy3-ts-q'); a.send('psy3-ts-q', 'psy3-ts-s1', '2 + 2');
        a.show('psy3-ts-a0'); a.later(500, function () { a.show('psy3-ts-a1'); });
      }, wait: 3600 },
      { line: tsAt('# システム 2：遅い', '- 意図的で、努力が必要'), say: fm('<b>システム 2</b> は「{0} × {1}」を担当します。遅く、努力が必要で、頭を使っている感覚があります。', MUL[0], MUL[1]), run: function (a) {
        a.send('psy3-ts-q', 'psy3-ts-s2', MUL[0] + ' × ' + MUL[1], 'ok'); a.later(700, function () { a.show('psy3-ts-b0'); });
      }, wait: 3600 },
      { line: tsAt('- 怠け者：促されたときだけシステム 1 を確認する', '- なじみのパターンに強いが、近道をしがち'), say: 'システム 2 は<b>怠け者</b>で、たいていシステム 1 の答えをそのまま受け入れます。日常なら問題ありませんが、ひっかけには危険です。', run: function (a) {
        a.show('psy3-ts-lazy'); a.flash('psy3-ts-lazy');
      }, wait: 3400 },
      { line: tsAt('# ちょっとしたパズル', '- ノートとペンで合わせて ¥1,100', '- ノートはペンより ¥1,000 高い'), say: fm('やってみましょう。ノートとペンで合わせて <b>{0}</b>。ノートはペンより {1} 高い。ペンはいくら？', yen(TOTAL), yen(DIFF)), run: function (a) {
        a.show('psy3-ts-pz');
      }, wait: 4000 },
      { line: tsAt('- 速い答え：ペンは ¥100（不正解）'), say: fm('システム 1 がすぐに答えます。<b>{0}</b>。正しく感じられ、たいていの人はここで止まります。', yen(FAST)), run: function (a) {
        a.send('psy3-ts-pz', 'psy3-ts-s1', yen(FAST), 'bad'); a.show('psy3-ts-a2'); a.flash('psy3-ts-a2');
      }, wait: 3400 },
      { line: tsAt('- 速い答え：ペンは ¥100（不正解）'), say: fm('確認します。ペンが {0} ならノートは {1} で、合計は <b>{2}</b>。多すぎます。', yen(FAST), yen(FAST + DIFF), yen(FAST_SUM)), run: function (a) {
        a.show('psy3-ts-w psy3-ts-wc'); a.flash('psy3-ts-wc', 'shake');
      }, wait: 3800 },
      { line: tsAt('- じっくり確認：ペン ¥50、ノート ¥1,050'), say: fm('システム 2 が解きます。ペン 2 本分と {0} で {1} なので、ペンは <b>{2}</b>、ノートは {3} です。', yen(DIFF), yen(TOTAL), yen(PEN), yen(NOTE)), run: function (a) {
        a.show('psy3-ts-r psy3-ts-rc psy3-ts-b1'); a.add('psy3-ts-w psy3-ts-wc', 'dim');
        a.send('psy3-ts-s2', 'psy3-ts-pz', yen(PEN), 'ok');
      }, wait: 4000 },
      { line: tsAt('# ゆっくり考えるべきとき', '- 重要な判断、なじみがない、数字がからむ', '- 疲れ・焦り・動揺：システム 2 が働かなくなる'), say: '重要な判断、初めてのケース、数字がからむときは、意識してゆっくり考えましょう。疲れや焦りがあると、システム 2 は<b>働かなく</b>なります。', run: function (a) {
        a.show('psy3-ts-when'); a.later(600, function () { a.show('psy3-ts-slip'); });
      }, wait: 3800 },
      { say: '<b>日常</b>は速い思考に任せ、<b>大事なとき</b>はゆっくり考えましょう。', run: function (a) {
        a.show('psy3-ts-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Everyday Biases ======================= */
  var bsCode = [
    '# 身近なバイアス',
    '心の近道：たいてい正しいが、ときに大きく外れる',
    '',
    '# アンカリング',
    '- 最初に見た数字が見積もりを引っぱる',
    '',
    '# 利用可能性',
    '- 鮮明で最近の例ほど、よくあることに感じる',
    '',
    '# 確証バイアス',
    '- 自分と同じ意見の証拠ばかりに目が向く',
    '',
    '# 損失回避',
    '- 損の痛みは、同じ額の得の喜びより大きい',
    '',
    '# フレーミング',
    '- 同じ事実でも、言い方が違えば選択が変わる',
    '',
    '# 対策',
    '- 他人の数字を見る前に、自分の見積もりを出す',
    '- 自分が間違っていると示す証拠を探す',
    '- 大きな判断では、先に基準を決める'
  ];
  var bsAt = finder(bsCode, 'biases');
  var TILES = ['アンカリング', '利用可能性', '確証', '損失回避', 'フレーミング'];
  /* illustrative anchoring result: average guesses for the same used bike after a high or low anchor */
  var ANCH = [[80000, 52000], [20000, 31000]], APX = 0.0056;
  var GAP = ANCH[0][1] - ANCH[1][1];
  /* confirmation: 12 complaint tickets, only 3 mention the new feature */
  var TICKETS = 12, SUPPORT = [1, 6, 10];
  /* loss aversion bet: 50% lose ¥1,000, 50% win ¥1,500 */
  var LOSS = 1000, WIN = 1500, EV = 0.5 * WIN - 0.5 * LOSS;
  if (GAP !== 21000 || EV !== 250 || SUPPORT.length !== 3 || TICKETS - SUPPORT.length !== 9) throw new Error('biases: data');
  var panel = function (k, html) { return I('psy3-bs-p' + k, 20, 92, html, { w: 760, h: 214, cls: 'card gray hidden' }); };
  S.push({
    level: 'adv', id: 'biases', title: '身近なバイアス', pillar: '判断', file: 'biases.md',
    tag: 'バイアスはたいてい役立つ<b>近道</b>ですが、判断を予測できる形でゆがめます。だから前もって備えられます。',
    code: bsCode.join('\n'),
    html:
      I('psy3-bs-tiles', 20, 40, TILES.map(function (t, k) { return '<span class="chip gray psy3-tile" id="psy3-bs-t' + k + '">' + t + '</span>'; }).join(''), { w: 760, cls: 'psy3-tiles hidden' }) +
      panel(0, '<div class="hd">アンカリング：「この中古自転車は…より高い？安い？」</div>' + ANCH.map(function (r, k) {
        return '<div class="psy3-arow"><span class="chip ' + (k ? 'blue' : 'amber') + '">' + fm('アンカー {0}', yen(r[0])) + '</span><div class="psy3-atrk"><i id="psy3-bs-a' + k + '" class="' + (k ? 'blue' : 'amber') + '" style="width:0"></i></div><b id="psy3-bs-v' + k + '" class="hidden">' + fm('平均の推測 {0}', yen(r[1])) + '</b></div>';
      }).join('') + '<div class="psy3-sm" id="psy3-bs-ac">同じ自転車、2 つのグループ（説明用の結果）</div>') +
      panel(1, '<div class="hd">利用可能性：どちらが危険に感じる？</div><div class="psy3-two">' +
        '<div class="psy3-half amber"><div class="psy3-ic">✈</div><b>まれな飛行機事故</b><span>何日もニュースになり、想像しやすい</span></div>' +
        '<div class="psy3-half blue"><div class="psy3-ic">🚗</div><b>毎日の運転</b><span>距離あたりでは、飛行機よりはるかに危険</span></div></div>') +
      panel(2, '<div class="hd">確証：Ken は新機能が苦情の原因だと確信している</div><div class="psy3-tix">' +
        range(TICKETS).map(function (k) { return '<i class="psy3-tk" id="psy3-bs-k' + k + '">' + (SUPPORT.indexOf(k) >= 0 ? '新機能' : 'その他') + '</i>'; }).join('') +
        '</div><div class="psy3-sm" id="psy3-bs-kc">' + fm('彼は同意する {0} 件だけを引用し、残りの {1} 件を無視します。', SUPPORT.length, TICKETS - SUPPORT.length) + '</div>') +
      panel(3, '<div class="hd">損失回避：コイン投げをする？</div><svg class="psy3-scale" viewBox="0 0 400 130" aria-hidden="true"><path class="psy3-post" d="M200 120 L200 40"/>' +
        '<g id="psy3-bs-beam" class="psy3-beam"><path d="M60 40 L340 40"/><rect x="40" y="44" width="110" height="34" rx="8" class="psy3-pl"/><rect x="250" y="44" width="110" height="34" rx="8" class="psy3-pg"/>' +
        '<text x="95" y="66" text-anchor="middle">' + fm('{0} を失う', yen(LOSS)) + '</text><text x="305" y="66" text-anchor="middle">' + fm('{0} を得る', yen(WIN)) + '</text></g></svg>' +
        '<div class="psy3-cap" id="psy3-bs-ev">' + fm('平均の結果は 1 回 +{0}。それでも多くの人が断る', yen(EV)) + '</div>') +
      panel(4, '<div class="hd">フレーミング：同じ手術、2 つの説明</div><div class="psy3-two">' +
        '<div class="psy3-half green"><b>「5 年後に 90% が生存」</b><span>手術を選ぶ人が増える</span></div>' +
        '<div class="psy3-half red"><b>「5 年以内に 10% が死亡」</b><span>選ぶ人が減る</span></div></div><div class="psy3-sm">同じ事実。変わったのは言い方だけ。</div>') +
      I('psy3-bs-cm', 20, 318, '', { w: 760, cls: 'psy3-cms hidden' }) +
      moral('psy3-bs-moral', 'バイアスは消せないが、前提にして設計できる'),
    steps: [
      { line: bsAt('# 身近なバイアス', '心の近道：たいてい正しいが、ときに大きく外れる'), say: 'システム 1 は<b>近道</b>を使います。たいていは役に立ちますが、ときに判断を予測できる形でゆがめます。これをバイアスと呼びます。', run: function (a) {
        a.show('psy3-bs-tiles');
      }, wait: 3200 },
      { line: bsAt('# アンカリング', '- 最初に見た数字が見積もりを引っぱる'), say: fm('<b>アンカリング</b>：2 つのグループが同じ自転車の値段を見積もります。片方は最初に {0}、もう片方は {1} という数字を聞きます。', yen(ANCH[0][0]), yen(ANCH[1][0])), run: function (a) {
        a.show('psy3-bs-p0'); tone(a, 'psy3-bs-t0', 'amber');
      }, wait: 3400 },
      { line: bsAt('- 最初に見た数字が見積もりを引っぱる'), say: fm('推測はアンカーに引っぱられます。{0} と {1}、同じ自転車なのに <b>{2}</b> の差です。', yen(ANCH[0][1]), yen(ANCH[1][1]), yen(GAP)), run: function (a) {
        a.css('psy3-bs-a0', 'width', (ANCH[0][1] * APX).toFixed(0) + 'px'); a.css('psy3-bs-a1', 'width', (ANCH[1][1] * APX).toFixed(0) + 'px');
        a.show('psy3-bs-v0 psy3-bs-v1');
      }, wait: 3800 },
      { line: bsAt('# 利用可能性', '- 鮮明で最近の例ほど、よくあることに感じる'), say: '<b>利用可能性</b>：飛行機事故はニュースを埋めるので、飛行機が危険に感じます。でも距離あたりでは、運転のほうがはるかに危険です。', run: function (a) {
        a.hide('psy3-bs-p0'); a.show('psy3-bs-p1'); tone(a, 'psy3-bs-t0', 'green'); tone(a, 'psy3-bs-t1', 'amber');
      }, wait: 3800 },
      { line: bsAt('# 確証バイアス', '- 自分と同じ意見の証拠ばかりに目が向く'), say: fm('<b>確証バイアス</b>：Ken は新機能が苦情の原因だと確信しています。{0} 件のチケットを引用し、{1} 件を無視します。', SUPPORT.length, TICKETS - SUPPORT.length), run: function (a) {
        a.hide('psy3-bs-p1'); a.show('psy3-bs-p2'); tone(a, 'psy3-bs-t1', 'green'); tone(a, 'psy3-bs-t2', 'amber');
        range(TICKETS).forEach(function (k) { a.add('psy3-bs-k' + k, SUPPORT.indexOf(k) >= 0 ? 'psy3-hit' : 'dim'); });
      }, wait: 3800 },
      { line: bsAt('# 損失回避', '- 損の痛みは、同じ額の得の喜びより大きい'), say: fm('<b>損失回避</b>：コイン投げで {0} を失うか {1} を得るか。平均すると {2} 得なのに、多くの人が断ります。', yen(LOSS), yen(WIN), yen(EV)), run: function (a) {
        a.hide('psy3-bs-p2'); a.show('psy3-bs-p3'); tone(a, 'psy3-bs-t2', 'green'); tone(a, 'psy3-bs-t3', 'amber');
        a.add('psy3-bs-beam', 'psy3-tilt');
      }, wait: 4000 },
      { line: bsAt('# フレーミング', '- 同じ事実でも、言い方が違えば選択が変わる'), say: '<b>フレーミング</b>：「90% が生存」と「10% が死亡」は同じ事実ですが、前者の言い方のほうが手術を選ぶ人が増えます。', run: function (a) {
        a.hide('psy3-bs-p3'); a.show('psy3-bs-p4'); tone(a, 'psy3-bs-t3', 'green'); tone(a, 'psy3-bs-t4', 'amber');
      }, wait: 4000 },
      { line: bsAt('# 対策', '- 他人の数字を見る前に、自分の見積もりを出す', '- 自分が間違っていると示す証拠を探す'), say: '対策：<b>まず自分の見積もり</b>を書き、自分が<b>間違っている</b>と示す証拠を積極的に探しましょう。', run: function (a) {
        tone(a, 'psy3-bs-t4', 'green');
        a.text('psy3-bs-cm', '<span class="chip blue">✓ まず自分の見積もり</span> <span class="chip blue">✓ 反証を探す</span>'); a.show('psy3-bs-cm');
      }, wait: 3800 },
      { line: bsAt('- 大きな判断では、先に基準を決める'), say: '大きな判断では、選択肢を見る<b>前に基準</b>を合意し、数字を両方の言い方で示し直しましょう。', run: function (a) {
        a.text('psy3-bs-cm', '<span class="chip blue">✓ まず自分の見積もり</span> <span class="chip blue">✓ 反証を探す</span> <span class="chip blue">✓ 基準を先に</span>');
      }, wait: 3600 },
      { say: 'バイアスは消せませんが、<b>前提にして設計</b>できます。', run: function (a) {
        a.show('psy3-bs-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. The Power of the Group ======================= */
  var siCode = [
    '# 集団の力',
    '他人は、私たちが見るもの・言うこと・することを形づくる',
    '',
    '# 同調',
    '- 有名な線分テスト：集団が間違った答えを言う',
    '- 約 4 人に 3 人が少なくとも 1 回は合わせた',
    '- 反対する味方が 1 人いるだけで同調は大きく減る',
    '',
    '# 社会的証明',
    '- 迷ったときは、他人の行動をまねる',
    '',
    '# 傍観者効果',
    '- 人が多いと、誰もが他の誰かを待つ',
    '- 1 人を指名し、はっきりした役割を与える',
    '',
    '# 帰属の誤り',
    '- 他人は性格のせいに、自分は状況のせいにする',
    '',
    '# うまく使う',
    '- 最も立場が上の人が話す前に、意見を集める'
  ];
  var siAt = finder(siCode, 'social-influence');
  var NAMES = ['Aoi', 'Ben', 'Chika', 'Dev', 'Emi', 'Goro', 'Yuto'];
  var YOU = NAMES.length - 1, ALLY = 2, LINES = [96, 70, 96, 118]; /* reference, A, B, C: B matches */
  var MATCH = LINES.slice(1).indexOf(LINES[0]) + 1;
  if (MATCH !== 2 || LINES[2] !== LINES[0] || YOU !== 6) throw new Error('social-influence: data');
  var OPT = ['', 'A', 'B', 'C'];
  var FX = function (k) { return 342 + k * 63; };
  S.push({
    level: 'adv', id: 'social-influence', title: '集団の力', pillar: '社会', file: 'social-influence.md',
    tag: '集団は、自分の目に反してでも私たちを<b>同意</b>へ引っぱります。そして反対の声が 1 つあるだけで、すべてが変わります。',
    code: siCode.join('\n'),
    html:
      I('psy3-si-lc', 20, 40, '<div class="hd">最初の線と同じ長さはどれ？</div><svg class="psy3-lines" viewBox="0 0 280 120" aria-hidden="true">' +
        '<path class="psy3-ln" d="M30 ' + (110 - LINES[0]) + ' L30 110"/><text x="30" y="122" text-anchor="middle">X</text>' +
        [1, 2, 3].map(function (k) { return '<path id="psy3-si-l' + k + '" class="psy3-ln" d="M' + (110 + k * 48) + ' ' + (110 - LINES[k]) + ' L' + (110 + k * 48) + ' 110"/><text x="' + (110 + k * 48) + '" y="122" text-anchor="middle">' + OPT[k] + '</text>'; }).join('') +
        '</svg>', { w: 300, h: 168, cls: 'card gray hidden' }) +
      NAMES.map(function (n, k) { return fig('psy3-si-f' + k, FX(k), 110, n, (k === YOU ? 'blue' : 'gray') + ' hidden'); }).join('') +
      NAMES.map(function (n, k) { return I('psy3-si-b' + k, FX(k) + 10, 72, '', { cls: 'psy3-say hidden' }); }).join('') +
      I('psy3-si-st', 342, 214, '', { w: 438, cls: 'chip gray psy3-wide hidden' }) +
      I('psy3-si-c0', 20, 254, '<div class="hd">社会的証明</div><div class="psy3-sm">ラーメン店が 2 軒。1 軒には行列、もう 1 軒は空いている。多くの人が行列に並ぶ。</div>', { w: 360, cls: 'card purple hidden' }) +
      I('psy3-si-c1', 20, 254, '<div class="hd">傍観者効果</div><div class="psy3-sm" id="psy3-si-c1t">混んだホームで人が倒れる。20 人が見ているが、誰もが他の人を待つ。</div>', { w: 360, cls: 'card red hidden' }) +
      I('psy3-si-c2', 420, 254, '<div class="hd">帰属の誤り</div><div class="psy3-sm">Ren が遅刻：「だらしない」。自分が遅刻：「電車が遅れた」。</div>', { w: 360, cls: 'card amber hidden' }) +
      I('psy3-si-use', 20, 360, 'まず若手、最後に上の立場の人', { cls: 'chip green hidden' }) +
      moral('psy3-si-moral', '最初の正直な声になり、他の人も話せる場を'),
    steps: [
      { line: siAt('# 集団の力', '他人は、私たちが見るもの・言うこと・することを形づくる'), say: '7 人が「視力テスト」のために席に着きます。本当の参加者は Yuto だけで、残りの 6 人はサクラです。', run: function (a) {
        a.show('psy3-si-lc ' + ids('psy3-si-f', NAMES.length));
      }, wait: 3600 },
      { line: siAt('# 同調'), say: fm('課題は簡単です。X と同じ長さの線は？明らかに <b>{0}</b> です。1 人なら、ほとんど誰も間違えません。', OPT[MATCH]), run: function (a) {
        a.add('psy3-si-l' + MATCH, 'psy3-ok');
      }, wait: 3400 },
      { line: siAt('- 有名な線分テスト：集団が間違った答えを言う'), say: '1 人ずつ、6 人のサクラが落ち着いて <b>A</b> と答えます。Yuto は線を見つめます。', run: function (a) {
        range(YOU).forEach(function (k) { a.later(260 * k, function () { a.text('psy3-si-b' + k, 'A'); a.show('psy3-si-b' + k); }); });
      }, wait: 3800 },
      { line: siAt('- 有名な線分テスト：集団が間違った答えを言う'), say: 'Yuto はためらい…自分も <b>A</b> と言います。目が悪いのではなく、集団に逆らうのが怖く感じるのです。', run: function (a) {
        a.text('psy3-si-b' + YOU, 'A…'); a.show('psy3-si-b' + YOU); a.add('psy3-si-b' + YOU, 'psy3-warn'); a.flash('psy3-si-f' + YOU, 'shake');
      }, wait: 3600 },
      { line: siAt('- 約 4 人に 3 人が少なくとも 1 回は合わせた'), say: '1950 年代の有名な研究では、約 <b>4 人に 3 人</b>が、間違った集団に少なくとも 1 回は合わせました。', run: function (a) {
        a.text('psy3-si-st', '有名な結果：約 4 人に 3 人が少なくとも 1 回同調'); a.show('psy3-si-st'); tone(a, 'psy3-si-st', 'amber');
      }, wait: 3800 },
      { line: siAt('- 反対する味方が 1 人いるだけで同調は大きく減る'), say: fm('今度はサクラの 1 人、{0} が正しい答え <b>B</b> を言います。味方が 1 人いるだけで、Yuto も B と答えます。同調は大きく減ります。', NAMES[ALLY]), run: function (a) {
        a.text('psy3-si-b' + ALLY, 'B'); a.add('psy3-si-b' + ALLY, 'psy3-good'); a.rm('psy3-si-b' + YOU, 'psy3-warn');
        a.text('psy3-si-b' + YOU, 'B'); a.add('psy3-si-b' + YOU, 'psy3-good');
        a.text('psy3-si-st', '味方 1 人：同調は大きく減る'); tone(a, 'psy3-si-st', 'green');
      }, wait: 4000 },
      { line: siAt('# 社会的証明', '- 迷ったときは、他人の行動をまねる'), say: '<b>社会的証明</b>：迷ったとき、私たちは他人をまねます。ラーメン店の行列は、さらに人を呼びます。', run: function (a) {
        a.show('psy3-si-c0');
      }, wait: 3600 },
      { line: siAt('# 傍観者効果', '- 人が多いと、誰もが他の誰かを待つ', '- 1 人を指名し、はっきりした役割を与える'), say: '人が多いと、誰もが他の誰かを待ちます。これが<b>傍観者効果</b>です。対策は、1 人を指名して 1 つの役割を与えることです。', run: function (a) {
        a.hide('psy3-si-c0'); a.show('psy3-si-c1');
        a.later(1200, function () { a.set('psy3-si-c1t', '「青い上着のあなた、119 番に電話して！」1 人に、1 つのはっきりした役割を。'); });
      }, wait: 4200 },
      { line: siAt('# 帰属の誤り', '- 他人は性格のせいに、自分は状況のせいにする', '# うまく使う', '- 最も立場が上の人が話す前に、意見を集める'), say: '他人の行動は<b>性格</b>のせいに、自分の行動は<b>状況</b>のせいにしがちです。会議では若手から先に聞き、上の立場の意見が皆のアンカーにならないようにしましょう。', run: function (a) {
        a.show('psy3-si-c2 psy3-si-use');
      }, wait: 4000 },
      { say: '最初の<b>正直な声</b>になり、他の人も話せる場を作りましょう。', run: function (a) {
        a.show('psy3-si-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'two-systems': {
      facts: [['二重過程理論', '思考には、速く直感的なモードと、遅く熟慮的なモードがあるという考え'], ['システム 1', '自動的・速い・楽。パターンと連想で働く'], ['システム 2', '制御的・遅い・努力が必要。ルールに従い確認する'], ['認知的熟慮', '直感的な答えを立ち止まって確認する習慣'], ['ヒューリスティック', '速く、たいてい十分に良い答えを出す、心の経験則']],
      pitfalls: ['「システム 1」「システム 2」を脳の 2 つの場所と考える。これは便利なモデルであって、解剖学ではない。', 'システム 1 は「悪い」と考える。専門家は毎日、訓練された直感に頼っている。', '大きな判断を深夜や時間に追われる中で行う。'],
      uses: ['航空や医療のチェックリストは、重要な場面でシステム 2 の確認を強制する。', 'コードレビュー：「どう見ても動く」変更を、もう一度ゆっくり見る。', '価格や見積もり：「正しく感じる」数字は必ず計算し直す。'],
      interview: [{ q: '仕事で直感を信じてよいのはどんなとき？', a: '安定した環境で経験が豊富で、すぐにフィードバックが得られるときです。たとえばベテランエンジニアが見慣れたバグに気づく場合。新しい、重要な、数字のからむ場面では、ゆっくり確認しましょう。' }]
    },
    'biases': {
      facts: [['アンカリング', '最初に見た数字に、無関係なものでも見積もりが引っぱられる'], ['利用可能性ヒューリスティック', '例の思い浮かびやすさで、どれくらいよくあるかを判断すること'], ['確証バイアス', '信じていることに合う証拠を探し、気づき、覚えていること'], ['損失回避', '損失は同じ額の利得より大きく感じられる。研究ではおよそ 2 倍とされることが多い'], ['フレーミング効果', '同じ事実でも、得と損など言い方によって選択が変わること']],
      pitfalls: ['自分は他人よりバイアスが少ないと信じる（「バイアスの盲点」）。', '交渉や見積もりの会議を、他人の数字から始める。', '決めた後になってからデータを集める。'],
      uses: ['プランニングポーカーで、議論の前に各自が見積もる。', 'A/B テストの前に成功基準を事前に登録する。', '提案書でリスクを「x% が成功」と「y% が失敗」の両方で示す。'],
      interview: [{ q: 'プロダクトの意思決定会議でバイアスを減らすには？', a: 'まず判断基準を合意し、議論の前に書面で独立した意見を集め、誰かに反対の立場を主張してもらい、自分たちが間違っていると示すデータを探します。' }]
    },
    'social-influence': {
      facts: [['同調', '集団に合わせて、言うことやすることを変えること'], ['アッシュの線分実験', '簡単な線分課題でサクラが間違った答えを言った 1950 年代の実験'], ['社会的証明', '迷ったときに、他人の行動を情報として使うこと'], ['傍観者効果', '周りに人が多いほど、人は助けなくなりがちなこと'], ['基本的な帰属の誤り', '他人の行動を性格で説明し、状況を軽く見ること']],
      pitfalls: ['会議を上司の意見から始め、その後で「懸念は？」と聞く。', '沈黙を同意と受け取る。', '何が起きているか聞かずに、同僚を怠け者だと決めつける。'],
      uses: ['会議のルール：若手から先に話す、または議論の前に意見を書く。', '緊急時の訓練：人と役割を名指しする。', '実際の顧客数など、正直な社会的証明を製品ページで使う。'],
      interview: [{ q: 'チームがいつも最初のアイデアに賛成することに気づきました。何を変えますか？', a: 'まず黙ってアイデアを集め（書面やドキュメントで）、最も立場が上の人は最後に話し、最も強い反論を出す役を誰かに割り当てます。反対の声が 1 つあると、他の人も話しやすくなります。' }]
    }
  });
})();
