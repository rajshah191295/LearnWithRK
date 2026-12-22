/* Coaching & Mentoring track — Advanced lessons (level 'adv'): coaching through resistance,
 * running a mentoring programme, career conversations.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed co3-). */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('coaching advanced ' + name + ': note line not found: ' + arguments[k]);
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="co3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="co3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="co3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co3-eye" cx="27" cy="18.5" r="1.8"/><circle class="co3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co3-mo co3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co3-mo co3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co3-mo co3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'co3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'co3-hap co3-sad'); if (m) a.add(id, 'co3-' + m); };
  /* speech bubble anchored by its BOTTOM edge at y (it grows upwards); tail = px from the bubble's left edge */
  var bub = function (id, x, y, w, tail, cls) {
    return I(id, x, y, '', { w: w, h: 0, cls: 'co3-bub ' + (cls || 'gray') + ' hidden', style: '--tl:' + tail + 'px;' });
  };
  var say = function (a, id, html) { a.text(id, '<div class="co3-bi">' + html + '</div>'); };
  /* a headline strip (what the coach is doing now) */
  var strip = function (a, id, html, tone) {
    a.text(id, html); a.rm(id, 'gray blue green red amber purple'); a.add(id, tone || 'purple');
  };
  var li = function (html, cls) { return '<div class="co3-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Coaching through resistance ======================= */
  var crCode = [
    '# 抵抗は情報である',
    '兆候：「はい、でも…」、沈黙、他責、「答えだけ教えて」',
    '背景にあるもの：恐れ、自律性の喪失、準備不足、本人の目標ではない',
    '',
    '# 罠：正したい反射（righting reflex）',
    '✗ すぐに言い返す・変化を力説する → 相手は反論する',
    '',
    '# 抵抗に逆らわない（動機づけ面接）',
    '- 聞いたことを、評価せずに返す',
    '- 両面の聞き返し：「一方では…、もう一方では…」',
    '- 準備度ルーラー：「0〜10 で、どのくらい準備ができていますか？」',
    '- 「なぜ 4 であって 2 ではないのですか？」→ 本人の理由',
    '',
    '# 選択を本人に返す',
    '- 「決めるのはあなたです。もし試すとしたら、何を試しますか？」',
    '- 小さな実験を 1 つ。次回に振り返る',
    '',
    '# 限界を知る',
    '- パフォーマンスの問題 → マネージャーとして明確に話す',
    '- 苦痛の兆候 → 耳を傾け、専門家の支援につなぐ',
    '- 「今は準備ができていない」で OK。扉は開けておく'
  ];
  var crAt = finder(crCode, 'coaching-resistance');
  /* readiness ruler: Sam's answer, the lower anchor the coach asks about, and the next step up */
  var CR = { score: 4, lower: 2, next: 5, max: 10 };
  if (!(CR.score >= 0 && CR.score <= CR.max && CR.lower < CR.score && CR.next === CR.score + 1)) throw new Error('coaching-resistance: ruler data');
  var ruler = function (mark, ghost, nxt) {
    return '<div class="co3-ruler">' + range(CR.max + 1).map(function (k) {
      var c = k === mark ? ' co3-on' : k === ghost ? ' co3-ghost' : k === nxt ? ' co3-next' : '';
      return '<i class="' + c.trim() + '">' + k + '</i>';
    }).join('') + '</div><div class="co3-rl"><span>準備できていない</span><span>十分に準備できている</span></div>';
  };
  var CR_ALL = ['co3-a-head', 'co3-a-maya', 'co3-a-sam', 'co3-a-bm', 'co3-a-bs', 'co3-a-side', 'co3-a-moral'];
  var CR_PEOPLE = 'co3-a-head co3-a-maya co3-a-sam co3-a-side';
  var crSide = function (a, hd, body, tone) {
    a.text('co3-a-side', '<div class="hd">' + hd + '</div>' + body);
    a.rm('co3-a-side', 'gray blue green red amber purple'); a.add('co3-a-side', tone || 'gray');
  };
  S.push({
    level: 'adv', id: 'coaching-resistance', title: '抵抗を乗り越えるコーチング', pillar: 'コーチング', file: 'resistance.md',
    tag: '相手が反発しても、さらに押さないこと。<b>聞き返し</b>、両面を探り、本人に選んでもらいます。',
    code: crCode.join('\n'),
    html: I('co3-a-head', 24, 22, '', { w: 430, cls: 'co3-strip purple hidden' }) +
      fig('co3-a-maya', 90, 292, 'Maya', 'コーチ', 'blue co3-mgr') +
      fig('co3-a-sam', 330, 292, 'Sam', 'チームリーダー', 'amber') +
      bub('co3-a-bm', 20, 278, 210, 92, 'blue') +
      bub('co3-a-bs', 246, 278, 214, 112, 'amber') +
      I('co3-a-side', 486, 60, '', { w: 294, cls: 'card gray co3-side hidden' }) +
      moral('co3-a-moral', '強く押さない — 好奇心を持ち、聞き返し、本人に選ばせる'),
    steps: [
      { line: crAt('兆候：'), say: 'Sam はどの提案にも「はい、でも…」と返してきました。この反発には名前があります。<b>抵抗</b>です。そして、さまざまな形で現れます。', run: function (a) {
        strip(a, 'co3-a-head', '3 回目のコーチングセッション · Sam の毎週は混乱気味', 'purple');
        say(a, 'co3-a-bs', 'はい、でもそれはもう試しました。');
        crSide(a, '抵抗の兆候', li('「はい、でも…」') + li('沈黙、ごく短い返事') + li('他人や「仕組み」のせいにする') + li('「何をすればいいか教えてください」') + li('同意する — でも何も起きない'));
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3600 },
      { line: crAt('背景にあるもの：'), say: '抵抗は戦いではなく<b>情報</b>として扱います。何を伝えようとしているのでしょうか？', run: function (a) {
        strip(a, 'co3-a-head', '抵抗は情報である', 'purple');
        say(a, 'co3-a-bm', '<i>（考え中）</i>この反発は何を伝えているのだろう？');
        crSide(a, 'よくある背景…', li('<b>恐れ</b> — 失敗すること、格好悪く見えること') + li('<b>自律性の喪失</b> — 「誰かに指図されている」') + li('<b>まだ準備ができていない</b> — まだ迷っている') + li('<b>本人の目標ではない</b> — 上司の目標である'), 'blue');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3800 },
      { line: crAt('✗ すぐに言い返す'), say: '罠は<b>正したい反射</b>です。コーチが変化を主張すると、相手はそれに反論します。', run: function (a) {
        strip(a, 'co3-a-head', '✗ 正したい反射', 'red');
        say(a, 'co3-a-bm', '毎日計画を立てればいいんですよ。本当に効きますから！');
        say(a, 'co3-a-bs', 'わかってないですね。計画を立てる時間すらないんです。');
        crSide(a, '何が起きるか', li('コーチが変化を迫る') + li('Sam は反対側を守る') + li('「でも」のたびに現状維持が強まる', 'co3-no') + '<div class="co3-p">人は、自分の口から出た言葉を信じやすいものです。</div>', 'red');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', 'sad');
      }, wait: 3800 },
      { line: crAt('- 聞いたことを'), say: '代わりに、<b>抵抗に逆らわず</b>、聞いたことを評価せずに返します。Sam の緊張がほぐれます。', run: function (a) {
        strip(a, 'co3-a-head', '✓ 逆らわない：聞き返す', 'green');
        say(a, 'co3-a-bm', 'いろいろ試してきて、もどかしい思いをしてきたようですね。');
        say(a, 'co3-a-bs', 'そうなんです。何も続かなくて。');
        crSide(a, '聞き返しとは', li('意味と気持ちを言葉にして返す') + li('質問ではなく、言い切りの形') + li('直さない、評価しない、助言しない', 'co3-yes'), 'green');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3600 },
      { line: crAt('- 両面の聞き返し'), say: '多くの人は<b>両価的</b>です。変わりたい気持ちと、疑う気持ちを両方持っています。両面の聞き返しは、その両方を受け止めます。', run: function (a) {
        strip(a, 'co3-a-head', '✓ 両面の聞き返し', 'green');
        say(a, 'co3-a-bm', '落ち着いた毎週にしたい気持ちがある一方で、どんな計画も続かないだろうと疑う気持ちもあるんですね。');
        say(a, 'co3-a-bs', 'はい… 正直、両方です。');
        crSide(a, 'Sam の 2 つの気持ち', '<div class="co3-two"><div class="green"><b>変わりたい</b><span>落ち着いた毎週</span><span>金曜のパニックをなくす</span></div>' +
          '<div class="amber"><b>疑い</b><span>計画は続かない</span><span>計画する時間がない</span></div></div>', 'gray');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 4000 },
      { line: crAt('- 準備度ルーラー'), say: '<b>準備度ルーラー</b>で具体的にします。「0〜10 で、どのくらい準備ができていますか？」Sam の答えは ' + CR.score + '.', run: function (a) {
        strip(a, 'co3-a-head', '準備度ルーラー', 'blue');
        say(a, 'co3-a-bm', '0〜10 で言うと、何かを試す準備はどのくらいできていますか？');
        say(a, 'co3-a-bs', '正直に言うと… ' + CR.score + '.');
        crSide(a, 'どのくらい準備できている？', ruler(CR.score, -1, -1) + '<div class="co3-p">どの数字でもかまいません。「間違った」答えはありません。</div>', 'blue');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3800 },
      { line: crAt('「なぜ 4'), say: '<b>なぜそれより低くないのか</b>を尋ねます。すると Sam は、変化する理由を自分の言葉で語り始めます。', run: function (a) {
        strip(a, 'co3-a-head', '「なぜ ' + CR.score + ' であって ' + CR.lower + '?”', 'blue');
        say(a, 'co3-a-bm', 'なぜ ' + CR.score + ' であって ' + CR.lower + '?');
        say(a, 'co3-a-bs', '金曜のパニックが本当に嫌なんです。チームにはもっといい状態がふさわしいので。');
        crSide(a, '本人自身の理由', ruler(CR.score, CR.lower, CR.next) + li('「なぜもっと低くないの？」と聞くと、変化に<b>向かう</b>理由が引き出される') + li('次に：「何があれば ' + CR.next + '?”'), 'blue');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 4000 },
      { line: crAt('- 「決めるのはあなた', '- 小さな実験'), say: '<b>選択</b>を本人に返します。Sam が小さな実験を 1 つ選ぶので、Sam 自身のものになります。', run: function (a) {
        strip(a, 'co3-a-head', '✓ 選択を本人に返す', 'green');
        say(a, 'co3-a-bm', '決めるのはあなたです。もし試すとしたら、何を試してみたいですか？');
        say(a, 'co3-a-bs', '月曜に 30 分確保して、1 週間の計画を立てます。');
        crSide(a, '小さな実験を 1 つ', li('<b>何を：</b>30 分の計画、月曜 9:00') + li('<b>期間：</b>1 週間だけ') + li('<b>振り返り：</b>次回のセッションで — 何がうまくいった？') + li('Sam のアイデア、Sam の選択', 'co3-yes'), 'green');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', 'hap'); mood(a, 'co3-a-sam', 'hap');
      }, wait: 3800 },
      { line: crAt('- パフォーマンスの問題', '- 苦痛の兆候', '- 「今は準備'), say: 'コーチングの<b>限界</b>を知りましょう。状況によっては、マネージャーとしての話し合いや専門家の支援が必要です。', run: function (a) {
        strip(a, 'co3-a-head', '限界を知る', 'amber');
        crSide(a, 'コーチングをやめるべきとき', li('<b>パフォーマンスの問題：</b>マネージャーとして明確に、率直に話す') + li('<b>苦痛</b>（気分の落ち込み、対処できない）：耳を傾け、専門家の支援につなぐ') + li('<b>今は準備ができていない：</b>それで OK — 扉は開けておく'), 'amber');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-moral');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Running a mentoring programme ======================= */
  var mpCode = [
    '# 1. 目的',
    '- 誰のためのものか、何を変えたいのか？',
    '',
    '# 2. 募集',
    '- 志願者を募り、依頼は明確に：月 1 時間、6 か月',
    '',
    '# 3. マッチング',
    '- 適合度を採点：メンティーの目標 ↔ メンターの強み（0〜5）',
    '- 同じレポートラインの中では組まない',
    '- 合計適合度が最も高い組み合わせを選ぶ',
    '',
    '# 4. 合意書でキックオフ',
    '- 目標、頻度、守秘、理由を問わない解消',
    '- アジェンダはメンティーが主導する',
    '',
    '# 5. ペアを支援する',
    '- 短いメンター研修、中間チェックイン',
    '',
    '# 6. 測定して締めくくる',
    '- 面談の実施回数、目標の進捗、満足度',
    '- 称え合い、学びを集め、また実施する'
  ];
  var mpAt = finder(mpCode, 'mentoring-programmes');
  /* matching data: mentees (rows) x mentors (columns), fit 0–5; BLOCK = same reporting line */
  var MP_TEES = [['Aiko', '自信を持って発表する'], ['Ben', 'プロダクト職へ移る'], ['Chen', '初めてのチームリーダー']];
  var MP_TORS = [['Dana', 'プロダクトリード'], ['Eli', 'エンジニアリング部長'], ['Farah', '営業部長']];
  var MP_FIT = [[2, 3, 5], [5, 3, 1], [4, 5, 2]];
  var MP_BLOCK = [2, 1];   /* Eli is in Chen's reporting line */
  var perms = function (n) {
    if (n === 1) return [[0]];
    var out = [];
    perms(n - 1).forEach(function (p) { for (var k = 0; k <= p.length; k++) { var q = p.slice(); q.splice(k, 0, n - 1); out.push(q); } });
    return out;
  };
  var mpBest = function (allowBlocked) {
    var best = null, tot = -1;
    perms(3).forEach(function (p) {
      if (!allowBlocked && p[MP_BLOCK[0]] === MP_BLOCK[1]) return;
      var t = p.reduce(function (s, c, r) { return s + MP_FIT[r][c]; }, 0);
      if (t > tot) { tot = t; best = p; }
    });
    return { pick: best, total: tot };
  };
  var MP_NAIVE = mpBest(true), MP_OK = mpBest(false);
  if (MP_NAIVE.total !== 15 || MP_NAIVE.pick.join() !== '2,0,1' || MP_OK.total !== 12 || MP_OK.pick.join() !== '2,1,0') throw new Error('mentoring-programmes: match data');
  /* results for the 12 pairs: meetings held (of 6), goal progress (1 = clear progress), satisfaction (1–5) */
  var MP_MEET = [6, 6, 5, 6, 4, 5, 6, 3, 6, 5, 6, 5];
  var MP_GOAL = [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1];
  var MP_SAT = [5, 4, 5, 4, 4, 5, 5, 3, 5, 4, 5, 4];
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var MP_R = {
    meet: Math.round(100 * MP_MEET.filter(function (m) { return m >= 5; }).length / MP_MEET.length),
    goal: Math.round(100 * sum(MP_GOAL) / MP_GOAL.length),
    sat: (sum(MP_SAT) / MP_SAT.length).toFixed(1)
  };
  if (MP_MEET.length !== 12 || MP_R.meet !== 83 || MP_R.goal !== 75 || MP_R.sat !== '4.4') throw new Error('mentoring-programmes: results data');
  /* timeline: month 0..6 */
  var MP_TL = [['M0', '立ち上げ · 募集', 'purple'], ['M1', 'マッチング · キックオフ', 'blue'], ['M2', '面談', 'green'], ['M3', '中間チェックイン', 'amber'],
    ['M4', '面談', 'green'], ['M5', '面談', 'green'], ['M6', '締めくくり · 称える', 'purple']];

  var mx = '<div class="co3-mx"><div class="co3-mh"></div>' +
    MP_TORS.map(function (t) { return '<div class="co3-mh"><b>' + t[0] + '</b><small>' + t[1] + '</small></div>'; }).join('') +
    MP_TEES.map(function (m, r) {
      return '<div class="co3-mr"><b>' + m[0] + '</b><small>' + m[1] + '</small></div>' +
        MP_TORS.map(function (t, c) { return '<div class="co3-cell" id="co3-b-c' + r + c + '">' + MP_FIT[r][c] + '</div>'; }).join('');
    }).join('') + '</div>';
  var MP_CELLS = [];
  range(3).forEach(function (r) { range(3).forEach(function (c) { MP_CELLS.push('co3-b-c' + r + c); }); });
  var mpCells = function (a, pick, showBlock) {
    a.rm(MP_CELLS.join(' '), 'co3-pick co3-blk co3-dim');
    if (showBlock) a.add('co3-b-c' + MP_BLOCK[0] + MP_BLOCK[1], 'co3-blk');
    if (pick) {
      a.add(MP_CELLS.join(' '), 'co3-dim');
      pick.forEach(function (c, r) { a.rm('co3-b-c' + r + c, 'co3-dim'); a.add('co3-b-c' + r + c, 'co3-pick'); });
    }
  };
  var pairLine = function (p) {
    return p.map(function (c, r) { return li('<b>' + MP_TEES[r][0] + '</b> ↔ ' + MP_TORS[c][0] + ' <span class="co3-num">' + MP_FIT[r][c] + '</span>'); }).join('');
  };
  var MP_ALL = ['co3-b-head', 'co3-b-purpose', 'co3-b-people', 'co3-b-mx', 'co3-b-tot', 'co3-b-doc', 'co3-b-tl', 'co3-b-stats', 'co3-b-side', 'co3-b-moral'];
  var mpSide = function (a, hd, body, tone) {
    a.text('co3-b-side', '<div class="hd">' + hd + '</div>' + body);
    a.rm('co3-b-side', 'gray blue green red amber purple'); a.add('co3-b-side', tone || 'gray');
  };
  var mpTot = function (a, label, n, tone) {
    a.text('co3-b-tot', label + ' <b>' + n + '</b>');
    a.rm('co3-b-tot', 'gray blue green red amber purple'); a.add('co3-b-tot', tone);
  };
  S.push({
    level: 'adv', id: 'mentoring-programmes', title: 'メンタリングプログラムの運営', pillar: 'メンタリング', file: 'mentoring-programme.md',
    tag: '明確な目的、<b>丁寧なマッチング</b>、キックオフの合意、軽い支援 — そして何が変わったかを測定します。',
    code: mpCode.join('\n'),
    html: I('co3-b-head', 24, 22, '', { w: 440, cls: 'co3-strip purple hidden' }) +
      I('co3-b-purpose', 24, 90, '<div class="hd">プログラム概要 · NorthPeak</div>' +
        li('<b>対象：</b>チームリーダー 1 年目、または役割が変わる 12 人') +
        li('<b>目指す変化：</b>より速い成長、自信の向上、定着') +
        li('<b>目的外：</b>評価ツールではない — メンターはメンティーを評価しない'), { w: 440, cls: 'card purple hidden' }) +
      I('co3-b-people', 24, 90, '<div class="co3-cap">メンティー（12 人中 3 人）</div><div class="co3-row">' +
        MP_TEES.map(function (m) { return '<span class="chip amber"><b>' + m[0] + '</b>' + m[1] + '</span>'; }).join('') +
        '</div><div class="co3-cap" style="margin-top:14px">メンター（12 人中 3 人）</div><div class="co3-row">' +
        MP_TORS.map(function (t) { return '<span class="chip blue"><b>' + t[0] + '</b>' + t[1] + '</span>'; }).join('') + '</div>', { w: 440, cls: 'hidden' }) +
      I('co3-b-mx', 24, 86, mx, { w: 440, cls: 'hidden' }) +
      I('co3-b-tot', 24, 334, '', { w: 440, cls: 'co3-tot gray hidden' }) +
      I('co3-b-doc', 24, 86, '<div class="co3-doch">メンタリング合意書 · Chen &amp; Dana</div>' +
        li('<b>目標：</b>自信を持って初めてのチームを率いる') +
        li('<b>頻度：</b>月 1 時間、6 か月。予約は Chen が行う') +
        li('<b>守秘：</b>話した内容は 2 人の間にとどめる') +
        li('<b>理由を問わない解消：</b>どちらからでも、理由なしで終了できる'), { w: 440, cls: 'co3-docx hidden' }) +
      I('co3-b-tl', 24, 96, '<div class="co3-cap">6 か月のプログラム</div><div class="co3-tl">' +
        MP_TL.map(function (m, k) { return '<div class="co3-tlm ' + m[2] + '" id="co3-b-m' + k + '"><i></i><b>' + m[0] + '</b><small>' + m[1] + '</small></div>'; }).join('') + '</div>', { w: 440, cls: 'hidden' }) +
      I('co3-b-stats', 24, 86, '<div class="co3-cap">6 か月後 · 12 ペア</div><div class="co3-stats">' +
        '<div class="green"><b>' + MP_R.meet + '%</b><span>5 回以上面談</span></div>' +
        '<div class="blue"><b>' + MP_R.goal + '%</b><span>目標が明確に前進</span></div>' +
        '<div class="purple"><b>' + MP_R.sat + '</b><span>満足度 / 5</span></div></div>', { w: 440, cls: 'hidden' }) +
      I('co3-b-side', 496, 60, '', { w: 284, cls: 'card gray co3-side hidden' }) +
      moral('co3-b-moral', '設計し、うまくマッチングし、軽く支援する — そして測定して改善する'),
    steps: [
      { line: mpAt('- 誰のため'), say: 'まずは<b>目的</b>から。プログラムは誰のためのもので、その人たちにとって何を変えたいのかを決めます。', run: function (a) {
        strip(a, 'co3-b-head', '1 · 目的', 'purple');
        mpSide(a, '最初に問うこと', li('誰のためのものか？') + li('1 年後、何が変わっているべきか？') + li('どうやって確かめるか？'), 'purple');
        paint(a, MP_ALL, 'co3-b-head co3-b-purpose co3-b-side');
        mpCells(a, null, false);
      }, wait: 3600 },
      { line: mpAt('- 志願者'), say: 'メンター・メンティーの両方を<b>志願者</b>から募り、時間の依頼は小さく明確にします。', run: function (a) {
        strip(a, 'co3-b-head', '2 · 募集', 'purple');
        mpSide(a, '依頼', li('<b>月 1 時間</b>を<b>6 か月</b>') + li('自ら参加 — 誰も「割り当て」られない') + li('メンティーは応募時に目標を 1 つ書く'), 'amber');
        paint(a, MP_ALL, 'co3-b-head co3-b-people co3-b-side');
        mpCells(a, null, false);
      }, wait: 3600 },
      { line: mpAt('- 適合度を採点'), say: '各メンターの強みが各メンティーの目標にどれだけ合うかを、0〜5 で採点します。', run: function (a) {
        strip(a, 'co3-b-head', '3 · マッチング：適合度を採点', 'blue');
        mpSide(a, '適合度スコア 0〜5', li('メンティーの目標 ↔ メンターの強み') + li('メンティーに 2〜3 人の希望を聞く') + li('ここでは 12 ペア中 3 ペア'), 'blue');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-side');
        mpCells(a, null, false);
      }, wait: 3600 },
      { line: mpAt('- 適合度を採点'), say: '魅力的に見えます。全員が 5 で、合計は満点の <b>' + MP_NAIVE.total + '</b> です。しかし、Chen の相手を見てください。', run: function (a) {
        strip(a, 'co3-b-head', '3 · マッチング：「完璧な」答え？', 'blue');
        mpTot(a, '適合度の合計', MP_NAIVE.total, 'amber');
        mpSide(a, '完璧に見えるが…', pairLine(MP_NAIVE.pick), 'amber');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-tot co3-b-side');
        mpCells(a, MP_NAIVE.pick, false);
      }, wait: 3800 },
      { line: mpAt('- 同じレポートライン'), say: 'Eli は Chen の<b>レポートライン</b>上にいます。メンティーは評価のプレッシャーなく自由に話せる必要があるため、このペアは除外します。', run: function (a) {
        strip(a, 'co3-b-head', '3 · マッチング：利害の衝突を除外', 'red');
        mpSide(a, 'なぜダメか？', li('Eli は Chen の上司の上司') + li('Chen が率直に話せないかもしれない', 'co3-no') + li('メンタリングはレポートラインの外で行う'), 'red');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-side');
        mpCells(a, null, true);
      }, wait: 3800 },
      { line: mpAt('- 合計適合度'), say: '<b>許される</b>組み合わせの中で最良の合計は ' + MP_OK.total + '点です。Ben は第一希望の相手にはなりませんが、全体として最もよく適合します。', run: function (a) {
        strip(a, 'co3-b-head', '3 · マッチング：許される中で最良の合計', 'green');
        mpTot(a, '適合度の合計', MP_OK.total, 'green');
        mpSide(a, '最終ペア', pairLine(MP_OK.pick) + '<div class="co3-p">1 人の第一希望だけでなく、合計を確認します。</div>', 'green');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-tot co3-b-side');
        mpCells(a, MP_OK.pick, true);
      }, wait: 4000 },
      { line: mpAt('- 目標、頻度', '- アジェンダは'), say: '各ペアは短い<b>合意書</b>から始めます。目標、頻度、守秘、そして理由を問わない解消です。', run: function (a) {
        strip(a, 'co3-b-head', '4 · 合意書でキックオフ', 'purple');
        mpSide(a, 'ロール', li('<b>メンティー</b>が主導：予約し、話題を持ってくる') + li('<b>メンター</b>は経験を共有し、質問する') + li('<b>プログラム責任者</b>はペアが行き詰まったら手助けする'), 'purple');
        paint(a, MP_ALL, 'co3-b-head co3-b-doc co3-b-side');
        mpCells(a, null, false);
      }, wait: 3800 },
      { line: mpAt('- 短いメンター研修'), say: '<b>支援</b>は軽く。最初に短いメンター研修、3 か月目に中間チェックインを行います。', run: function (a) {
        strip(a, 'co3-b-head', '5 · ペアを支援する', 'amber');
        mpSide(a, '軽い支援', li('1 時間のメンター研修：聴く、問う、共有する') + li('3 か月目：簡単なパルス調査 — ペアは会えている？') + li('うまくいかないペアは静かに組み直す'), 'amber');
        paint(a, MP_ALL, 'co3-b-head co3-b-tl co3-b-side');
        mpCells(a, null, false);
      }, wait: 3800 },
      { line: mpAt('- 面談の実施回数', '- 称え合い'), say: '何が変わったかを<b>測定</b>し、称え合い、学びを集めて、また実施します。', run: function (a) {
        strip(a, 'co3-b-head', '6 · 測定して締めくくる', 'green');
        mpSide(a, '第 2 回への学び', li('5 回未満の 2 ペア → もっと早く声かけ') + li('メンターに足りなかった支援を聞く') + li('数字だけでなく、ストーリーも共有する'), 'green');
        paint(a, MP_ALL, 'co3-b-head co3-b-stats co3-b-side co3-b-moral');
        mpCells(a, null, false);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Career conversations ======================= */
  var ccCode = [
    '# 人事評価とは切り離す',
    '- 本人のキャリアは本人のもの。あなたは支援役',
    '',
    '# 1. 振り返る',
    '- 「仕事で最も活力を感じたのはいつ？」→ 価値観',
    '',
    '# 2. 先を見る',
    '- 「5 年後、どんなことをしていたら最高ですか？」',
    '- スイートスポット：強み × 活力 × 求められていること',
    '',
    '# 3. 選択肢：はしごではなく格子',
    '- 上へ · 横へ · 今の役割を深める · 探索',
    '',
    '# 4. 今後 12 か月の計画',
    '- 埋めるべきスキルギャップを 1〜2 個挙げる',
    '- 配分は約 70% 経験、20% 人、10% 研修',
    '',
    '# 正直である',
    '✗ 自分が決められない昇進は決して約束しない',
    '- できることを提供する：ストレッチな仕事、紹介、スポンサーシップ',
    '',
    '# フォローアップ',
    '- 四半期ごとに計画を見直す'
  ];
  var ccAt = finder(ccCode, 'career-conversations');
  /* skill gaps: [skill, now, target] on a 1–5 scale; the top 2 gaps become the plan */
  var CC_SK = [['ユーザーへのインタビュー', 2, 4], ['メモをインサイトにまとめる', 2, 4], ['調査結果の発表', 3, 4]];
  var CC_GAP = CC_SK.map(function (s) { return s[2] - s[1]; });
  var CC_TOP = range(CC_SK.length).sort(function (x, y) { return CC_GAP[y] - CC_GAP[x] || x - y; }).slice(0, 2);
  if (CC_GAP.join() !== '2,2,1' || CC_TOP.join() !== '0,1') throw new Error('career-conversations: skill data');
  /* the plan: [action, kind, share of effort %] — kinds: 0 experience, 1 people, 2 courses */
  var CC_PLAN = [['ベータユーザーへのインタビューを 6 回実施', 0, 40], ['ベータのインサイトレポートを書く', 0, 30], ['リサーチャーと毎月話す', 1, 20], ['インタビューの短期講座', 2, 10]];
  var CC_KIND = [['経験', 'green'], ['人', 'blue'], ['講座', 'purple']];
  var CC_MIX = [0, 1, 2].map(function (k) { return sum(CC_PLAN.filter(function (p) { return p[1] === k; }).map(function (p) { return p[2]; })); });
  if (CC_MIX.join() !== '70,20,10') throw new Error('career-conversations: plan data');
  var CC_OPT = [['上へ', 'QA リーダー', 'gray'], ['横へ', 'UX リサーチャー', 'blue'], ['深める', 'ベータユーザーテストを担当', 'green'], ['探索', 'リサーチに 2 週間同行', 'amber']];
  var CC_PICK = { 1: 'later', 2: 'now', 3: 'now' };

  var CC_ALL = ['co3-c-head', 'co3-c-lena', 'co3-c-tom', 'co3-c-bl', 'co3-c-bt', 'co3-c-side', 'co3-c-moral'];
  var CC_PEOPLE = 'co3-c-head co3-c-lena co3-c-tom co3-c-bl co3-c-bt co3-c-side';
  var ccSide = function (a, hd, body, tone) {
    a.text('co3-c-side', '<div class="hd">' + hd + '</div>' + body);
    a.rm('co3-c-side', 'gray blue green red amber purple'); a.add('co3-c-side', tone || 'gray');
  };
  var ccTalk = function (a, lena, tom, m) {
    say(a, 'co3-c-bl', lena); say(a, 'co3-c-bt', tom);
    mood(a, 'co3-c-lena', m && m[0]); mood(a, 'co3-c-tom', m && m[1]);
  };
  var venn = '<div class="co3-venn"><svg viewBox="0 0 300 200" aria-hidden="true">' +
    '<circle class="co3-vc blue" cx="114" cy="70" r="56"/><circle class="co3-vc green" cx="186" cy="70" r="56"/><circle class="co3-vc amber" cx="150" cy="124" r="56"/></svg>' +
    '<span class="co3-vl" style="left:0;top:6px">強み</span><span class="co3-vl" style="right:6px;top:6px">エネルギー</span>' +
    '<span class="co3-vl" style="left:0;right:0;text-align:center;top:186px">チームが必要としていること</span>' +
    '<b class="co3-vs">ユーザーリサーチ</b></div>';
  var gaps = function () {
    return CC_SK.map(function (s, k) {
      var top = CC_TOP.indexOf(k) !== -1;
      return '<div class="co3-gap' + (top ? ' co3-on' : '') + '"><span>' + s[0] + '</span><div class="co3-gb">' +
        range(5).map(function (n) { return '<i class="' + (n < s[1] ? 'co3-now' : n < s[2] ? 'co3-tgt' : '') + '"></i>'; }).join('') +
        '</div><b>+' + CC_GAP[k] + '</b></div>';
    }).join('') + '<div class="co3-key"><i class="co3-now"></i>現在 <i class="co3-tgt"></i>目標（1〜5）</div>';
  };
  var mix = function () {
    return '<div class="co3-mix">' + CC_MIX.map(function (v, k) { return '<i class="' + CC_KIND[k][1] + '" style="width:' + v + '%">' + v + '%</i>'; }).join('') + '</div>' +
      CC_PLAN.map(function (p) { return '<div class="co3-act ' + CC_KIND[p[1]][1] + '"><i></i>' + p[0] + '<small>' + CC_KIND[p[1]][0] + '</small></div>'; }).join('');
  };
  S.push({
    level: 'adv', id: 'career-conversations', title: 'キャリア面談', pillar: 'キャリア', file: 'career-conversation.md',
    tag: '振り返り、先を見て、<b>格子</b>状の選択肢を探り、小さく正直な計画に合意します。',
    code: ccCode.join('\n'),
    html: I('co3-c-head', 24, 22, '', { w: 400, cls: 'co3-strip purple hidden' }) +
      fig('co3-c-lena', 70, 292, 'Lena', 'マネージャー', 'purple co3-mgr') +
      fig('co3-c-tom', 290, 292, 'Tom', 'QA エンジニア', 'green') +
      bub('co3-c-bl', 16, 278, 196, 82, 'purple') +
      bub('co3-c-bt', 222, 278, 196, 96, 'green') +
      I('co3-c-side', 446, 60, '', { w: 334, cls: 'card gray co3-side hidden' }) +
      moral('co3-c-moral', '本人のキャリア、本人の選択 — あなたは好奇心、誠実さ、フォローアップを提供する'),
    steps: [
      { line: ccAt('# 人事評価とは切り離す', '- 本人のキャリア'), say: 'キャリア面談は人事評価では<b>ありません</b>。未来についての話であり、その主役は本人です。', run: function (a) {
        strip(a, 'co3-c-head', 'これだけのための、別の面談', 'purple');
        ccTalk(a, 'これは評価面談ではありません。あなたのこと — これからどこへ向かいたいかの話です。', 'なるほど… あまり考えたことがなかったです。');
        ccSide(a, '2 つの異なる面談', '<div class="co3-two"><div class="gray"><b>人事評価</b><span>過去を振り返る</span><span>評価、給与</span><span>マネージャーが主導</span></div>' +
          '<div class="purple"><b>キャリア面談</b><span>先を見る</span><span>評価なし</span><span>本人が主導、あなたは問う</span></div></div>');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 3800 },
      { line: ccAt('- 「仕事で最も活力'), say: '<b>振り返る</b>：活力を感じた瞬間から、その人が大切にしているものが見えてきます。', run: function (a) {
        strip(a, 'co3-c-head', '1 · 振り返る', 'blue');
        ccTalk(a, '今年、仕事で最も活力を感じたのはいつでしたか？', 'ベータの週です — 実際のユーザーと話したときです。', [null, 'hap']);
        ccSide(a, 'Tom が大切にしていること', '<div class="co3-row">' + ['人について学ぶ', '実際の影響', 'ある程度の自由'].map(function (v) { return '<span class="chip blue">' + v + '</span>'; }).join('') + '</div>' +
          '<div class="co3-p">動詞と感情に耳を傾けます：「話す」「解き明かす」「誇らしい」。</div>', 'blue');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 3800 },
      { line: ccAt('- 「5 年後'), say: '<b>先を見る</b>：大きな絵を描いてもらいます。肩書きではなく、何をしていたら最高かを聞きます。', run: function (a) {
        strip(a, 'co3-c-head', '2 · 先を見る', 'green');
        ccTalk(a, '5 年後、どんなことをしていたら最高ですか？', 'たぶん… ユーザーを理解する仕事にフルタイムで？', [null, null]);
        ccSide(a, '肩書きではなく夢を', li('1 つではなく、2〜3 通りの未来を聞く') + li('「何があれば、それが最高の仕事になりますか？」') + li('まだ評価したり、現実と照らし合わせたりしない'), 'green');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 3800 },
      { line: ccAt('- スイートスポット'), say: '強み、活力、チームが必要としていることが重なる<b>スイートスポット</b>を探します。', run: function (a) {
        strip(a, 'co3-c-head', '2 · 先を見る：スイートスポット', 'green');
        ccTalk(a, 'あなたの強み、活力、そしてチームのニーズが重なるのはどこでしょう？', '自社プロダクトのユーザーリサーチ、とか？', [null, 'hap']);
        ccSide(a, 'スイートスポット', venn, 'gray');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- 上へ · 横へ'), say: 'キャリアは、はしごではなく<b>格子</b>です。上へ進むのは選択肢の 1 つにすぎず、横へ、深める、探索という道もあります。', run: function (a) {
        strip(a, 'co3-c-head', '3 · 選択肢：格子', 'amber');
        ccTalk(a, '上へ進むだけが道ではありません。横へ、あるいは深める道はどうですか？', '今は深めて… 横へは後で、でしょうか？', [null, null]);
        ccSide(a, 'Tom の選択肢', '<div class="co3-opts">' + CC_OPT.map(function (o, k) {
          var p = CC_PICK[k];
          return '<div class="co3-opt ' + o[2] + (p ? ' co3-on' : '') + '"><b>' + o[0] + '</b><span>' + o[1] + '</span>' + (p ? '<em>' + (p === 'now' ? 'now' : 'later') + '</em>' : '') + '</div>';
        }).join('') + '</div>', 'gray');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- 埋めるべき'), say: 'その方向に向けた<b>スキルギャップ</b>を挙げ、大きいものを 1〜2 個選びます。', run: function (a) {
        strip(a, 'co3-c-head', '4 · 計画：スキルギャップ', 'blue');
        ccTalk(a, 'リサーチャーに必要で、まだ身につけている途中のものは何でしょう？', 'インタビューと、メモを意味のある形にまとめることです。', [null, null]);
        ccSide(a, 'ギャップ（大きい 2 つが先）', gaps(), 'blue');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- 配分は約 70%'), say: '成長の大半は<b>実践</b>から生まれます。よく使われる目安は、約 70% が経験、20% が人、10% が研修です。', run: function (a) {
        strip(a, 'co3-c-head', '4 · 計画：70 · 20 · 10', 'green');
        ccTalk(a, '来四半期のベータインタビューを担当してみますか？', 'はい！ それと短期講座も受けたいです。', ['hap', 'hap']);
        ccSide(a, 'Tom の 12 か月計画', mix(), 'green');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4200 },
      { line: ccAt('✗ 自分が決められない昇進', '- できることを提供'), say: '<b>正直に</b>。自分が決められない役割を約束してはいけません。実際にできることを提供します。', run: function (a) {
        strip(a, 'co3-c-head', '正直である', 'red');
        ccTalk(a, '役割は約束できません。でも、リサーチ責任者を紹介することはできます。', 'わかりました。ありがとうございます。', [null, null]);
        ccSide(a, '言うべきこと、言わないこと', li('✗ 「来年にはリサーチャーになれるよ」', 'co3-no') + li('✓ 「ベータのプロジェクトを任せます」', 'co3-yes') + li('✓ 「リサーチ責任者を紹介します」', 'co3-yes') + li('✓ 「計画会議であなたの仕事に触れておきます」', 'co3-yes'), 'gray');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- 四半期ごとに'), say: '<b>フォローアップ</b>：見直しの予定をカレンダーに入れ、四半期ごとに計画を見直します。', run: function (a) {
        strip(a, 'co3-c-head', 'フォローアップ', 'purple');
        ccTalk(a, '3 か月後にまた見直しましょう。', 'インタビューのメモを持ってきます。', ['hap', 'hap']);
        ccSide(a, '今後 12 か月', '<div class="co3-qs">' + ['Q1', 'Q2', 'Q3', 'Q4'].map(function (q, k) { return '<span class="' + (k === 0 ? 'co3-on' : '') + '">' + q + ' 振り返り</span>'; }).join('') + '</div>' +
          '<div class="co3-p">計画は変わってもかまいません。大切なのは、話し合う習慣です。</div>', 'purple');
        paint(a, CC_ALL, CC_PEOPLE + ' co3-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-resistance': {
      facts: [
        ['動機づけ面接（Motivational Interviewing）', '本人自身の変わろうとする動機を強めるための、協働的な対話スタイル（Miller & Rollnick）'],
        ['正したい反射（righting reflex）', '物事を直し、変化を主張したくなる衝動。かえって相手に現状維持を守らせてしまうことが多い'],
        ['両価性（ambivalence）', '変わりたい気持ちと変わりたくない気持ちが同時にあること — 正常であり、欠点ではない'],
        ['チェンジトーク（change talk）', '変化に向かう本人自身の言葉：願望、能力、理由、必要性、決意'],
        ['変化のステージ', '多理論統合モデル（Prochaska & DiClemente）：人はまだ準備ができていないことがあり、それによって有効な支援が変わる']
      ],
      pitfalls: [
        '「はい、でも」と聞いて、さらに強く説得する。',
        '理由に好奇心を向けず、相手に「抵抗する人」とレッテルを貼る。',
        'マネージャーとして明確に話すべきパフォーマンスの問題を、コーチングで扱う。',
        '専門家の支援につなぐべき苦痛を、コーチングで何とかしようとする。'
      ],
      uses: [
        '1on1 では同意するのに、何も変えないチームメンバー。',
        '上司にコーチングに送り込まれ、本人は乗り気でない人。',
        '人々が反発する変化（新しいツール、新しいプロセス）を支援する。'
      ],
      interview: [
        { q: 'コーチーがどの提案にも「はい、でも」と返します。どうしますか？', a: '提案するのをやめます。聞いたことを返し、両面の聞き返しを使い、準備度ルーラーで尋ね、次の一歩は本人に選んでもらいます。' },
        { q: '準備度ルーラーとは何ですか？ また、なぜ「なぜもっと低くないのか」を尋ねるのですか？', a: '準備の度合いを 0〜10 で評価するものです。なぜそれより低くないのかを尋ねると、本人自身の変化への理由が引き出されます。それは私が挙げる理由よりも説得力があります。' }
      ]
    },

    'mentoring-programmes': {
      facts: [
        ['メンタリングとコーチングの違い', 'メンターは経験と助言を共有し、コーチは主に質問する — プログラムでは両方を組み合わせることが多い'],
        ['マッチング', '目標と強みの適合度にメンティーの希望を加えると、ランダムな組み合わせよりうまくいく'],
        ['レポートライン', 'メンティーのレポートライン外のメンターなら、率直に話しやすい'],
        ['リバースメンタリング', '若手が上級者をメンタリングすること。例：新しいツールや顧客層について'],
        ['グループメンタリング', '1 人のメンターに 3〜5 人のメンティー。メンターが少ないときでも規模を広げられる']
      ],
      pitfalls: [
        '目的が不明確 — ペアは 2 回会って、そのまま立ち消えになる。',
        '志願者を募らず、人を割り当ててしまう。',
        'メンティーの目標を無視し、年次や役職だけでマッチングする。',
        '申込数だけを測り、何が変わったかを測らない。'
      ],
      uses: [
        '新入社員のオンボーディングを早める。',
        '初めてのチームリーダーを育てる。',
        '少数派のグループが昇進・成長できるよう支援する。'
      ],
      interview: [
        { q: '20 人のメンティーと 20 人のメンターをどうマッチングしますか？', a: '各メンティーの目標と希望を集め、メンターの強みとの適合度を採点し、レポートライン上の衝突を除外したうえで、合計適合度が最も高い組み合わせを選び、人の目で確認します。' },
        { q: 'メンタリングプログラムがうまくいったかどうかは、どうすればわかりますか？', a: '目的と照らし合わせます。面談の実施回数、目標の進捗、満足度、そして定着率や昇進といった長期的な指標、さらに参加者のストーリーも確認します。' }
      ]
    },

    'career-conversations': {
      facts: [
        ['格子型キャリア', '成長は上へだけでなく、横へ、深く、あるいは探索へと進める — はしごを登るだけではない'],
        ['70-20-10', 'よく使われる経験則（Center for Creative Leadership の研究に由来）：成長の大半は経験から、次に人から、そして研修から得られる'],
        ['価値観', '活力を感じた瞬間のエピソードは、直接尋ねるよりも確実に、その人の価値観を明らかにする'],
        ['スポンサーシップ', '助言するだけでなく、自分の影響力を使って相手に機会をつくること'],
        ['頻度', '年に 1 度の大きな面談より、短く定期的なチェックイン（例：四半期ごと）のほうが効果的']
      ],
      pitfalls: [
        '人事評価や給与の査定と混ぜてしまう。',
        '自分が決められない昇進や役割を約束する。',
        '誰もが上を目指したいと決めつける。',
        '本人と一緒にではなく、本人の代わりに計画を書いてしまう。'
      ],
      uses: [
        '落ち着かない様子の、優秀なチームメンバー。',
        '「自分の次は何だろう？」と尋ねてくる人。',
        'チームメンバー一人ひとりの年間計画。'
      ],
      interview: [
        { q: '部下が、あなたのチームには存在しない役割を望んでいます。どうしますか？', a: 'その役割の何に惹かれるのかを探り、ここでそれに近づく成長の道（深める、横へ、探索）を探します。約束できないことは正直に伝え、人の紹介で支援します。' },
        { q: 'キャリア面談をどのように構成しますか？', a: '振り返る（活力を感じた瞬間 → 価値観）、先を見る（ありうる未来、スイートスポット）、選択肢（上へ、横へ、深める、探索）、そしてスキルギャップと 70-20-10 の配分を含む 12 か月計画を立て、四半期ごとに見直します。' }
      ]
    }
  });
})();
