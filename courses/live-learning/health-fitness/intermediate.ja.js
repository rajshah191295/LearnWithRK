/* Health & Fitness Basics track: Intermediate lessons (level 'mid'): a balanced plate, the desk setup, strength at home.
 * Stage is 800 x 450 px; the right panel is a NOTES panel (step `line` = 0-indexed note lines).
 * Every step paints its full end state (lesson() + go(a, k)); numbers come from fixed data with drift checks.
 * Every class and id starts with hfb- (CSS: intermediate.css, shared pieces in core.css).
 * General education, not medical or nutrition advice. People and food values are fictional or approximate examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'mid', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var G = ' g';

  /* ======================= 4. Building a Balanced Plate ======================= */
  var PL_KG = 70, PL_PER_KG = 0.8;
  var PL_TARGET = Math.round(PL_KG * PL_PER_KG);
  /* approximate protein per serving (grams): example values only */
  var PL_MEALS = [
    ['朝食', [['卵', 6], ['納豆1パック', 7]]],
    ['昼食', [['サラダチキン', 23]]],
    ['夕食', [['鮭 80 g', 18], ['豆腐 150 g', 10]]]
  ];
  var plMeal = PL_MEALS.map(function (m) { return sum(m[1].map(function (f) { return f[1]; })); });
  var PL_TOTAL = sum(plMeal), PL_SCALE = 30;
  if (PL_TARGET !== 56 || plMeal.join() !== '13,23,28' || PL_TOTAL !== 64 || PL_TOTAL < PL_TARGET) throw new Error('hf-plate: data drifted');
  var plSvg = '<svg class="hfb-svg" width="250" height="236" viewBox="0 0 250 236" aria-hidden="true">' +
    '<circle class="hfb-pl-rim" cx="112" cy="116" r="108"/><circle class="hfb-pl-in" cx="112" cy="116" r="94"/>' +
    '<path class="hfb-pl-seg hfb-pl-veg" id="hfb-pl-veg" d="M 112 22 A 94 94 0 0 0 112 210 Z"/>' +
    '<path class="hfb-pl-seg hfb-pl-pro" id="hfb-pl-pro" d="M 112 116 L 112 22 A 94 94 0 0 1 206 116 Z"/>' +
    '<path class="hfb-pl-seg hfb-pl-grn" id="hfb-pl-grn" d="M 112 116 L 206 116 A 94 94 0 0 1 112 210 Z"/>' +
    '<text class="hfb-pl-t" id="hfb-pl-tv" x="66" y="120" text-anchor="middle">野菜</text>' +
    '<text class="hfb-pl-t" id="hfb-pl-tp" x="150" y="78" text-anchor="middle">たんぱく質</text>' +
    '<text class="hfb-pl-t" id="hfb-pl-tg" x="150" y="162" text-anchor="middle">穀物</text>' +
    '<path class="hfb-pl-glass" id="hfb-pl-gl" d="M 226 150 L 246 150 L 243 196 L 229 196 Z"/></svg>';
  var plRows = PL_MEALS.map(function (m, k) {
    return '<div class="hfb-pl-meal"><span>' + m[0] + '</span><div class="hfb-meter"><i class="hfb-fill red" id="hfb-pl-f' + k + '"></i></div>' +
      '<b id="hfb-pl-v' + k + '"></b><small>' + m[1].map(function (f) { return f[0] + ' ' + f[1] + G; }).join(' · ') + '</small></div>';
  }).join('');
  lesson({
    id: 'hf-plate', title: 'バランスのよい皿をつくる', pillar: '食事', file: 'plate.md',
    tag: '半分は野菜、4分の1はたんぱく質、4分の1は穀物。そのうえで<b>1日のたんぱく質</b>を確かめます。',
    notes: [
      '# バランスのよい皿をつくる',
      'ダイエットではなくイメージ：毎食数える必要はない',
      '',
      '# 皿',
      '- 1/2 野菜と果物',
      '- 1/4 たんぱく質：魚、卵、豆腐、豆、肉',
      '- 1/4 穀物、できれば全粒穀物',
      '- 飲み物は水かお茶',
      '',
      '# 日本版',
      '- 一汁三菜：ご飯、汁物、主菜1品、副菜2品',
      '',
      '# 1日を通したたんぱく質',
      '- 成人の目安：体重1 kgあたり約0.8 g',
      '- 70 kg × 0.8 = 1日56 g',
      '- 夕食にまとめず、各食に分ける',
      '',
      '# 忙しい日',
      '- コンビニでも皿の形に近づけられる',
      '',
      '# まとめ',
      '- まず皿をつくる。数字は確認用だけ'
    ],
    html:
      I('hfb-pl-plate', 20, 16, '<div class="hd">1枚の皿</div>' + plSvg, { w: 280, cls: 'card gray hidden' }) +
      I('hfb-pl-jp', 320, 16, '<div class="hd">一汁三菜・汁物1つ、おかず3つ</div><div class="hfb-pl-jp">' +
        '<div class="amber"><b>ご飯</b><small>主食</small></div><div class="blue"><b>みそ汁</b><small>汁物</small></div>' +
        '<div class="red"><b>主菜</b><small>魚、豆腐、肉</small></div><div class="green"><b>副菜2品</b><small>野菜</small></div></div>' +
        '<div class="hfb-cap">塩分に注意：汁物や漬物で積み重なる</div>', { w: 460, cls: 'card purple hidden' }) +
      I('hfb-pl-pr', 320, 152, '<div class="hd" id="hfb-pl-ph"></div>' + plRows +
        '<div class="hfb-pl-meal"><span>合計</span><div class="hfb-meter"><i class="hfb-fill" id="hfb-pl-ft"></i>' +
        '<span class="hfb-mark" style="left:' + (PL_TARGET / 80 * 100) + '%"><em>' + PL_TARGET + G + '</em></span></div><b id="hfb-pl-vt"></b></div>',
        { w: 460, cls: 'card red hidden' }) +
      I('hfb-pl-kb', 20, 316, '<div class="hd">忙しい日の選び方</div><div class="hfb-chips">' +
        '<span class="chip red">ゆで卵</span><span class="chip red">サラダチキン</span><span class="chip red">ヨーグルト</span>' +
        '<span class="chip green">袋サラダ</span><span class="chip amber">おにぎり</span></div>', { w: 280, cls: 'card gray hidden' }) +
      moral('hfb-pl-moral', 'まず皿をつくる。数字は確認にだけ使う'),
    vis: { 'hfb-pl-plate': [0], 'hfb-pl-jp': [4], 'hfb-pl-pr': [5], 'hfb-pl-kb': [7, 7], 'hfb-pl-moral': [8] },
    go: function (a, k) {
      a.rm('hfb-pl-veg hfb-pl-tv hfb-pl-pro hfb-pl-tp hfb-pl-grn hfb-pl-tg hfb-pl-gl', 'hfb-off');
      if (k < 1) a.add('hfb-pl-veg hfb-pl-tv', 'hfb-off');
      if (k < 2) a.add('hfb-pl-pro hfb-pl-tp', 'hfb-off');
      if (k < 3) a.add('hfb-pl-grn hfb-pl-tg hfb-pl-gl', 'hfb-off');
      a.text('hfb-pl-ph', '今日のたんぱく質・目標 ' + PL_KG + ' kg × ' + PL_PER_KG + ' = ' + PL_TARGET + G);
      var run = 0;
      PL_MEALS.forEach(function (m, i) {
        var v = k >= 6 ? plMeal[i] : 0;
        run += v;
        a.css('hfb-pl-f' + i, 'width', (v / PL_SCALE * 100) + '%');
        a.text('hfb-pl-v' + i, v ? v + G : '–');
      });
      a.css('hfb-pl-ft', 'width', (run / 80 * 100) + '%');
      tone(a, 'hfb-pl-ft', run >= PL_TARGET ? 'green' : 'amber');
      a.text('hfb-pl-vt', run + G);
      tone(a, 'hfb-pl-pr', run >= PL_TARGET ? 'green' : 'red');
    },
    steps: [
      [[0, 1], '健康的な食事にアプリは要りません。<b>1枚の皿</b>と、そこに何を載せるかのシンプルなイメージから始めましょう。'],
      [[3, 4], '<b>皿の半分を野菜</b>（と少しの果物）に。食物繊維、ビタミン、かさを、少ないカロリーでとれます。'],
      [[5], '<b>4分の1はたんぱく質</b>：魚、卵、豆腐、豆、肉。満腹感が続き、筋肉を支えます。'],
      [[6, 7], '残りの<b>4分の1は穀物</b>、できれば玄米や全粒粉パンなどの全粒穀物。飲み物は水かお茶。'],
      [[9, 10], '日本の伝統的な食事はすでにこの形です：<b>一汁三菜</b>、ご飯に汁物、主菜1品と副菜2品。塩分には気をつけましょう。', 4000],
      [[12, 13, 14], '次にたんぱく質を確認します。成人のよくある目安は<b>体重1 kgあたり約0.8 g</b>。ユイは70 kgなので1日約56 gです。', 4000],
      [[15], 'ユイの1日：朝は卵と納豆、昼はサラダチキン、夜は鮭と豆腐。3食に分けて<b>64 g</b>です。', 4200],
      [[17, 18], '忙しい日でも<b>コンビニ</b>で大丈夫：まずたんぱく質を選び、袋サラダを足し、それからおにぎり。'],
      [[20, 21], '皿のイメージは毎日、数字は<b>ときどきだけ</b>、大きく外れていないかの確認に使いましょう。']
    ]
  });

  /* ======================= 5. Desk Setup and Screen Breaks ======================= */
  var EYE_MIN = 20, EYE_M = 6, EYE_S = 20, DS_BLOCK = 30, DS_HOURS = 4;
  var DS_N = DS_HOURS * 60 / DS_BLOCK, EYE_N = DS_HOURS * 60 / EYE_MIN;
  if (DS_N !== 8 || EYE_N !== 12) throw new Error('hf-desk-setup: data drifted');
  var dsSvg = '<svg class="hfb-svg hfb-ds-svg" width="350" height="290" viewBox="0 0 350 290" aria-hidden="true">' +
    '<path class="hfb-ds-furn" d="M 10 272 H 345"/>' +
    '<path class="hfb-ds-furn" id="hfb-ds-chair" d="M 38 208 H 118 M 40 208 L 34 128 M 78 208 V 262 M 52 266 H 104"/>' +
    '<rect class="hfb-ds-desk" x="136" y="168" width="208" height="7" rx="2"/><path class="hfb-ds-furn" d="M 332 175 V 270"/>' +
    /* bad posture + laptop */
    '<g id="hfb-ds-bad" class="red"><path class="hfb-ds-body" d="M 74 200 L 104 132 M 104 132 L 134 160 L 178 163 M 74 200 L 140 202 L 140 262 L 162 264"/>' +
    '<circle class="hfb-ds-head" cx="124" cy="118" r="15"/></g>' +
    '<g id="hfb-ds-lap"><path class="hfb-ds-dev" d="M 182 165 H 232 L 248 128"/></g>' +
    /* good posture + raised monitor */
    '<g id="hfb-ds-good" class="blue"><path class="hfb-ds-body" d="M 74 200 L 82 124 M 82 124 L 92 166 L 150 166 M 74 200 L 140 202 L 140 262 L 162 264"/>' +
    '<circle class="hfb-ds-head" cx="88" cy="100" r="15"/></g>' +
    '<g id="hfb-ds-mon"><rect class="hfb-ds-scr" x="282" y="94" width="7" height="56" rx="2"/><path class="hfb-ds-dev" d="M 285 150 V 166 M 270 166 H 300"/>' +
    '<rect class="hfb-ds-scr" x="148" y="161" width="36" height="5" rx="1"/></g>' +
    '<g id="hfb-ds-eye"><path class="hfb-ds-sight" d="M 100 98 L 280 100"/><text class="hfb-ds-t" x="190" y="90" text-anchor="middle">腕の長さ</text></g>' +
    '<g id="hfb-ds-elb"><path class="hfb-ds-mk" d="M 92 150 Q 104 152 106 166"/><text class="hfb-ds-t" x="112" y="150">≈ 90°</text></g>' +
    '<g id="hfb-ds-ft"><ellipse class="hfb-ds-ring" cx="150" cy="264" rx="24" ry="10"/><path class="hfb-ds-mk" d="M 30 200 L 36 136"/></g>' +
    '<g id="hfb-ds-warn"><circle class="hfb-ds-warn" cx="116" cy="126" r="24"/></g></svg>';
  var DS_CHK = ['画面の上端は目の高さか少し下', '画面は腕の長さくらい離す', 'ひじは約90°、肩の力を抜く', '足は床に、腰を支える'];
  var dsTicks = '';
  for (var t = 0; t < DS_N; t++) dsTicks += (t ? '<i class="hfb-go"></i>' : '') + '<i></i>';
  lesson({
    id: 'hf-desk-setup', title: 'デスク環境と画面休憩', pillar: '運動', file: 'desk-setup.md',
    tag: '<b>画面、椅子、キーボード</b>を自分に合わせ、そのうえで姿勢を変え続けます。',
    notes: [
      '# デスク環境と画面休憩',
      '机に置いたノートPCは頭を前と下に引っぱる',
      '',
      '# 整える',
      '- 画面の上端は目の高さか少し下',
      '- 画面は腕の長さくらい離す',
      '- ノートPCには外付けキーボードとマウス',
      '- ひじは約90°、肩の力を抜く',
      '- 足は床に（または足台に）、背中を支える',
      '',
      '# 目：20-20-20ルール',
      '- 20分ごとに、6 m（20フィート）先を20秒見る',
      '',
      '# 動き続ける',
      '- 少なくとも30分ごとに姿勢を変える',
      '- 一番よい姿勢は「次の姿勢」',
      '',
      '# 痛むとき',
      '- 続く痛みやしびれ：医師に相談'
    ],
    html:
      I('hfb-ds-scene', 20, 16, '<div class="hd" id="hfb-ds-h"></div>' + dsSvg, { w: 380, cls: 'card gray hidden' }) +
      I('hfb-ds-chk', 420, 16, '<div class="hd">デスクチェック</div>' + DS_CHK.map(function (c, k) {
        return '<div class="hfb-chk" id="hfb-ds-c' + k + '"><i>✓</i><span>' + c + '</span></div>';
      }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I('hfb-ds-eyes', 420, 200, '<div class="hd">目のための20-20-20</div><div class="hfb-txt"><b>' + EYE_MIN + ' 分</b>ごとに<b>' + EYE_M +
        ' m</b>先を<b>' + EYE_S + '秒</b>見る</div><div class="hfb-cap">' + EYE_N + ' 回、遠くを見る（午前4時間で）</div>', { w: 360, cls: 'card blue hidden' }) +
      I('hfb-ds-move', 420, 298, '<div class="hd">午前の4時間</div><div class="hfb-ds-ticks">' + dsTicks + '</div>' +
        '<div class="hfb-cap">' + DS_N + ' ブロック × ' + DS_BLOCK + ' 分、その間ごとに立ち上がる</div>', { w: 360, cls: 'card green hidden' }) +
      I('hfb-ds-pain', 420, 200, '<div class="hd">痛むとき</div><div class="hfb-txt">痛み、ピリピリ感、しびれが<b>続く・くり返す</b>なら、医師や理学療法士に相談を。新しい椅子は治療ではありません。</div>',
        { w: 360, cls: 'card red hidden' }) +
      moral('hfb-ds-moral', 'デスクを自分に合わせ、そのうえで動き続ける'),
    vis: { 'hfb-ds-scene': [0], 'hfb-ds-chk': [0], 'hfb-ds-eyes': [5, 6], 'hfb-ds-move': [6, 6], 'hfb-ds-pain': [7], 'hfb-ds-moral': [7] },
    go: function (a, k) {
      a.rm('hfb-ds-bad hfb-ds-lap hfb-ds-good hfb-ds-mon hfb-ds-eye hfb-ds-elb hfb-ds-ft hfb-ds-warn', 'hfb-off');
      if (k >= 1) a.add('hfb-ds-bad hfb-ds-lap hfb-ds-warn', 'hfb-off'); else a.add('hfb-ds-good hfb-ds-mon', 'hfb-off');
      if (k !== 2) a.add('hfb-ds-eye', 'hfb-off');
      if (k !== 3) a.add('hfb-ds-elb', 'hfb-off');
      if (k !== 4) a.add('hfb-ds-ft', 'hfb-off');
      a.text('hfb-ds-h', k >= 1 ? 'ダイチに合わせた配置' : '机の上のノートPC');
      tone(a, 'hfb-ds-scene', k >= 1 ? 'green' : 'red');
      DS_CHK.forEach(function (c, i) {
        a.rm('hfb-ds-c' + i, 'hfb-done hfb-bad');
        if (k === 0) a.add('hfb-ds-c' + i, 'hfb-bad');
        else if (k >= i + 1) a.add('hfb-ds-c' + i, 'hfb-done');
      });
      tone(a, 'hfb-ds-chk', k >= 4 ? 'green' : 'gray');
    },
    steps: [
      [[0, 1], 'ダイチは机に置いたノートPCで作業しています。画面を見るために<b>頭が前と下に傾き</b>、それが何時間も続きます。'],
      [[3, 4, 6], 'スタンドやモニターで画面を上げ、<b>上端が目の高さか少し下</b>になるようにします。ノートPCには外付けキーボードが必要になります。', 4000],
      [[5], '画面は<b>腕の長さ</b>くらい離します。身を乗り出さずに読める距離です。'],
      [[7], 'キーボードとマウスは体の近くに：<b>ひじは約90°</b>、肩の力を抜き、前に手を伸ばさない。'],
      [[8], '椅子を調整して<b>足裏を床</b>か足台にしっかりつけ、背もたれで腰を支えます。'],
      [[10, 11], '目にも休憩が必要です。<b>20-20-20ルール</b>：20分ごとに約6 m先を20秒見ます。'],
      [[13, 14, 15], '何時間もよい姿勢はありません。<b>30分ごとに</b>立って動きましょう。一番よい姿勢は「次の姿勢」です。'],
      [[17, 18], '環境を整えると負担は減りますが、治療にはなりません。<b>続く・くり返す</b>痛みは専門家に相談するサインです。']
    ]
  });

  /* ======================= 6. Strength Training at Home ======================= */
  var ST_PAT = [['⤓', 'スクワット', '太もも、お尻', 'blue'], ['⤢', 'ヒンジ', '脚の裏側、背中', 'purple'], ['⇥', 'プッシュ', '胸、肩、腕', 'red'],
    ['⇤', 'プル', '背中上部、腕', 'green'], ['▬', '体幹', '胴体、姿勢', 'amber']];
  var ST_WK = [[3, 6, 0], [3, 8, 0], [3, 10, 0], [3, 12, 0], [3, 6, 1]];   /* sets, reps, harder variant */
  var ST_PX = 3.4;
  var stVol = ST_WK.map(function (w) { return w[0] * w[1]; });
  var ST_UP = Math.round((stVol[3] - stVol[0]) / stVol[0] * 100);
  var ST_REPS = 10, ST_RIR = 2;
  if (stVol.join() !== '18,24,30,36,18' || ST_UP !== 100 || ST_REPS - ST_RIR !== 8) throw new Error('hf-strength: data drifted');
  var stBars = ST_WK.map(function (w, k) {
    return '<div class="hfb-st-col"><div class="hfb-st-bar ' + (w[2] ? 'amber' : 'blue') + '" id="hfb-st-b' + k + '"><span id="hfb-st-v' + k + '"></span></div></div>';
  }).join('');
  var stLbls = ST_WK.map(function (w, k) { return '<em>週 ' + (k + 1) + '<br>' + w[0] + '×' + w[1] + '</em>'; }).join('');
  var stReps = '';
  for (var r = 0; r < ST_REPS; r++) stReps += '<i class="' + (r >= ST_REPS - ST_RIR ? 'hfb-res' : '') + '">' + (r + 1) + '</i>';
  var ST_DAYS = ['月', '火', '水', '木', '金', '土', '日'], ST_ON = [0, 3];
  lesson({
    id: 'hf-strength', title: '自宅でできる筋トレ', pillar: '運動', file: 'strength.md',
    tag: '5つの動きのパターンを週2日、前回より<b>少しだけ多く</b>。',
    notes: [
      '# 自宅でできる筋トレ',
      'WHO：筋力を高める活動を週2日以上',
      '主要な筋肉群をすべて使う',
      '',
      '# 5つのパターン',
      '- スクワット・ヒンジ・プッシュ・プル・体幹',
      '',
      '# 漸進的過負荷',
      '- 時間をかけて少しずつ増やす',
      '- まず回数を増やし、次に難しいバリエーションへ',
      '- 机での腕立て → 床での腕立て',
      '',
      '# どのくらいきつく',
      '- 余力1〜3回を残してセットを終える',
      '- まず正しいフォーム。痛めば中止',
      '',
      '# 1週間',
      '- 短いセッションを2回、間に休養日',
      '',
      '# まとめ',
      '- 強度より継続'
    ],
    html:
      ST_PAT.map(function (p, k) {
        return I('hfb-st-p' + k, 20 + k * 154, 16, '<div class="hfb-ico">' + p[0] + '</div><b>' + p[1] + '</b><small>' + p[2] + '</small>',
          { w: 142, cls: 'card ' + p[3] + ' hfb-st-pat hidden' });
      }).join('') +
      I('hfb-st-who', 20, 130, '<div class="hfb-txt"><b>週2日以上</b>・主要な筋肉群すべて（WHO 2020）</div>', { w: 760, cls: 'card blue hidden' }) +
      I('hfb-st-ch', 20, 130, '<div class="hd">1回あたりの腕立て伏せ・合計回数</div><div class="hfb-st-bars">' + stBars + '</div>' +
        '<div class="hfb-st-lbls">' + stLbls + '</div>', { w: 440, cls: 'card blue hidden' }) +
      I('hfb-st-note', 480, 130, '<div class="hd" id="hfb-st-nh"></div><div class="hfb-txt" id="hfb-st-nt"></div>', { w: 300, cls: 'card gray hidden' }) +
      I('hfb-st-rir', 480, 236, '<div class="hd">1セット・余力の回数</div><div class="hfb-st-reps">' + stReps + '</div>' +
        '<div class="hfb-cap">' + (ST_REPS - ST_RIR) + ' 回実施、あと約 ' + ST_RIR + '回できる</div>', { w: 300, cls: 'card green hidden' }) +
      I('hfb-st-wkc', 480, 236, '<div class="hd">ミアの1週間</div><div class="hfb-st-wk">' + ST_DAYS.map(function (d, k) {
        return '<span class="' + (ST_ON.indexOf(k) >= 0 ? 'hfb-on' : '') + '">' + d + '</span>';
      }).join('') + '</div><div class="hfb-cap">20〜30分、全身、2日あけて</div>', { w: 300, cls: 'card purple hidden' }) +
      moral('hfb-st-moral', '前回より少しだけ多く、それを毎週'),
    vis: {
      'hfb-st-p0': [0], 'hfb-st-p1': [0], 'hfb-st-p2': [0], 'hfb-st-p3': [0], 'hfb-st-p4': [0],
      'hfb-st-who': [1, 1], 'hfb-st-ch': [2], 'hfb-st-note': [2], 'hfb-st-rir': [5, 5], 'hfb-st-wkc': [6], 'hfb-st-moral': [7]
    },
    go: function (a, k) {
      var upto = k >= 4 ? 4 : k === 3 ? 3 : k === 2 ? 0 : -1;
      ST_WK.forEach(function (w, i) {
        var v = i <= upto ? stVol[i] : 0;
        a.css('hfb-st-b' + i, 'height', (v * ST_PX) + 'px');
        a.text('hfb-st-v' + i, v ? String(v) : '');
      });
      ST_PAT.forEach(function (p, i) { a.rm('hfb-st-p' + i, 'glow'); if (k === 0 && i === 2) a.add('hfb-st-p' + i, 'glow'); });
      var notes = {
        2: ['1週目', '机の縁に手をついた腕立て伏せ：<b>6回 × 3セット</b>。正しくできるくらいの楽さで。'],
        3: ['2〜4週目', '毎週2回ずつ増やす：1回あたり18回から36回へ、1か月で<b>+' + ST_UP + '%</b>。'],
        4: ['5週目', '楽になったので<b>難しいバリエーション</b>へ：床での腕立て伏せ、3 × 6に戻します。']
      };
      var n = notes[Math.min(Math.max(k, 2), 4)];
      a.text('hfb-st-nh', n[0]); a.text('hfb-st-nt', n[1]);
      tone(a, 'hfb-st-note', k >= 4 ? 'amber' : 'blue');
    },
    steps: [
      [[4, 5], '自宅のメニューでも、<b>5つの動きのパターン</b>で全身をカバーできます：スクワット、ヒンジ、プッシュ、プル、体幹。'],
      [[1, 2], 'WHOは筋力を高める活動を<b>週2日以上</b>、主要な筋肉群すべてで行うよう勧めています。'],
      [[7, 8, 10], '今の自分から始めます。1週目：<b>机に手をついた腕立て伏せ</b>を、正しいフォームで6回 × 3セット。'],
      [[8, 9], 'そして毎週<b>少しだけ多く</b>：1セットあたり2回増やします。これが漸進的過負荷です。'],
      [[9, 10], '回数が楽になったら、代わりに動きを<b>難しく</b>します：床での腕立て伏せ。回数は減っても1回の負荷は上がります。', 4000],
      [[12, 13, 14], 'どのくらいきつく？ ほとんどのセットは<b>余力1〜3回</b>を残し、正しいフォームのまま終えます。痛みは中止のサインです。', 4000],
      [[16, 17], '週に<b>短いセッションを2回</b>、同じ筋肉のために間に休養日を入れます。'],
      [[19, 20], '進歩は1回のへとへとのセッションではなく、<b>毎週続けること</b>から生まれます。']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-plate': {
      facts: [
        ['皿のモデル', '目で見るガイド：半分は野菜と果物、4分の1はたんぱく質、4分の1は（全粒）穀物'],
        ['一汁三菜', '日本の食事の型：ご飯、汁物、主菜1品、副菜2品'],
        ['たんぱく質の目安', '健康な成人で体重1 kgあたり1日約0.8 g。年齢、活動量、健康状態で必要量は変わる'],
        ['食物繊維', '野菜、果物、豆、全粒穀物に含まれる。多くの人は推奨より少ない'],
        ['塩分', '和食は塩分が多くなりがち（しょうゆ、みそ、漬物）。WHOは1日5 g未満を勧めている']
      ],
      pitfalls: [
        '1日のたんぱく質のほとんどを夕食でとる。',
        '材料の1つが健康的だからと、揚げ物や甘い物が中心の皿を健康的と呼ぶ。',
        '記事を1本読んだだけで、助言なしに食品群をまるごと抜く。',
        '甘いコーヒー、ジュース、エナジードリンクで多くのカロリーを飲む。'
      ],
      uses: [
        '昼食の写真を見る：半分は野菜？',
        '朝食にたんぱく質の食品を1つ足す（卵、納豆、ヨーグルト、豆腐）。',
        'コンビニでは：まずたんぱく質＋サラダ、それからご飯かパン。'
      ],
      interview: [
        { q: 'よくある目安で、体重60 kgの成人に必要なたんぱく質は？', a: '約0.8 × 60 = 1日48 g。活動的な人や高齢者はもっと多いほうがよいこともあり、持病でも変わるので専門家に確認を。' },
        { q: 'カロリーを数える代わりに皿のモデルを使うのはなぜ？', a: 'すばやく、どの食事にも使え、数字なしでバランスを整えられるから。確認のために数えるのはあとでもよい。' }
      ]
    },
    'hf-desk-setup': {
      facts: [
        ['ニュートラルな姿勢', '頭が肩の上でバランスをとり、肩の力が抜け、手首がまっすぐ'],
        ['画面の高さ', '多くの人で、画面の上端が目の高さか少し下'],
        ['20-20-20ルール', '20分ごとに、約20フィート（6 m）先のものを20秒見る'],
        ['ノートPCの配置', '画面を上げ、外付けのキーボードとマウスを使う'],
        ['マイクロブレイク', '立つ、伸ばす、歩くための短い休憩（30秒〜2分）']
      ],
      pitfalls: [
        '何時間も「完璧に」じっと座る：1つの理想の姿勢より、動くことが大事。',
        'ソファやベッドで、ひざにノートPCを載せて1日中働く。',
        '体に合わせて調整せずに、高価な機器を買う。',
        'くり返す痛みを放っておく。'
      ],
      uses: [
        '自宅ではノートPCスタンドや本の上に置き、外付けキーボードを使う。',
        '20-20-20のリマインダーを、30分ごとの立ち上がりと一緒に設定する。',
        '会社にあれば、職場の人間工学チェックや産業保健サービスについて聞く。'
      ],
      interview: [
        { q: '同僚が毎日カフェのテーブルでノートPCを使っている。一番効く変化を2つ挙げると？', a: '画面を上げ（スタンド）、外付けのキーボードとマウスを足す。そのうえで定期的に動く休憩をとる。' },
        { q: '「一番よい姿勢は次の姿勢」とはどういう意味？', a: '何時間もよい1つの姿勢はなく、よく姿勢を変えると負担が分散する。' }
      ]
    },
    'hf-strength': {
      facts: [
        ['漸進的過負荷', '少しずつ負荷を上げること：回数、セット数、重さを増やす、または難しいバリエーションにする'],
        ['余力の回数（RIR）', 'セットの終わりに、あと何回できたか'],
        ['動きのパターン', 'スクワット、ヒンジ、プッシュ、プル、体幹で主要な筋肉群をカバーする'],
        ['自重トレーニング', '自分の体を負荷に使う。角度やテンポを変えると難しくできる'],
        ['回復', '筋肉はセッションの間に適応する。同じ筋肉に休養日を入れるのが一般的']
      ],
      pitfalls: [
        '初日から全セットを限界までやり、筋肉痛で続かなくなる。',
        '「鏡に映る」筋肉（胸、腕）だけを鍛え、脚と背中を省く。',
        '悪いフォームのまま回数を増やす。',
        '鋭い痛みを我慢して続ける。中止して助言を受ける。'
      ],
      uses: [
        '器具なし、自宅で20分の全身セッションを週2回。',
        'ノートやアプリにセットと回数を記録し、「少しだけ多く」が何かわかるようにする。',
        'お湯が沸くまでスクワット。小さなおまけとして。'
      ],
      interview: [
        { q: '腕立て伏せが4週間で3×6から3×12になった。次は？', a: 'バリエーションを難しくし（例：机から床の腕立て伏せへ）、また回数を積み上げる。' },
        { q: '余力1〜3回でセットを止めるのはなぜ？', a: '進歩には十分なきつさで、正しいフォームを保て、筋肉痛が少なく、続けやすいから。' }
      ]
    }
  });
})();
