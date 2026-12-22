/* Coaching & Mentoring track — Foundations (level 'core'): coaching vs mentoring vs managing,
 * the GROW model, powerful questions.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes
 * and steps cannot drift apart). People are simple schematic SVG figures with fictional names.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest,
 * texts / moods / tones are set every time), so a deep link or fast-forward lands on the same
 * picture as live playback. Numbers on stage come from fixed data with checks that throw.
 * CSS: core.css (every class and id prefixed co1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="co1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="co1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="co1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co1-eye" cx="27" cy="18.5" r="1.8"/><circle class="co1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co1-mo co1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co1-mo co1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co1-mo co1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'co1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'co1-hap co1-sad'); if (m) a.add(id, 'co1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'co1-bub co1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Coaching vs Mentoring vs Managing ======================= */
  var cmCode = [
    '# 人の成長を支える 3 つの方法',
    '同じ問題、3 つの異なる帽子（役割）',
    '',
    '# マネジメント · 指示する',
    '- 目標を決め、方向を示し、結果に責任を持つ',
    '- 「金曜までに 10 枚に絞って。」',
    '',
    '# メンタリング · 共有する',
    '- 自分の経験・助言・人脈を共有する',
    '- 「私が同じ状況だったときは…」 · 長期的なことが多い',
    '',
    '# コーチング · 問いかける',
    '- 質問する。答えは相手のもの',
    '- 「何が長引く原因だと思いますか？」',
    '- 気づきと当事者意識を育てる（John Whitmore）',
    '',
    '# プッシュ–プルのスペクトラム（Myles Downey）',
    '- プッシュ：指示する、助言する、共有する',
    '- プル：問いかける、伝え返す、聴く',
    '',
    '# その場に合った帽子を選ぶ',
    '- 緊急、または初めての仕事 → 指示する',
    '- あなたの経験や人脈を求めている → メンター',
    '- 力はあるが行き詰まっている → コーチ',
    '- 今どの帽子をかぶっているかを伝える'
  ];
  var cmAt = finder(cmCode, 'coaching-vs-mentoring');
  /* share of the conversation spoken by the helper (the rest is Sam), in % */
  var CM_TALK = [['Dana', '伝える', 80, 'amber'], ['Omar', '共有', 60, 'purple'], ['Lin', '質問', 20, 'green']];
  (function () {
    var ok = CM_TALK.every(function (r) { return r[2] > 0 && r[2] < 100; }) &&
      CM_TALK[0][2] > CM_TALK[1][2] && CM_TALK[1][2] > CM_TALK[2][2] && CM_TALK[2][2] < 50;
    if (!ok) throw new Error('coaching-vs-mentoring: talk data');
  })();
  /* push–pull spectrum: 5 ticks, each helper sits on one tick */
  var CM_TICKS = ['指示', '助言', '共有', '質問', '傾聴'];
  var CM_POS = [0, 2, 3];
  if (CM_POS.some(function (p) { return p < 0 || p >= CM_TICKS.length; })) throw new Error('coaching-vs-mentoring: spectrum data');
  /* situation -> hat (index into CM_TALK) */
  var CM_SIT = [['1 時間後に顧客デモがあるのにサーバーが落ちている', 0], ['いつかテックリードになりたい', 1], ['力はあるが、2 つの設計のどちらにするかで迷っている', 2]];
  var CM_HAT = ['伝える', 'メンター', 'コーチ'];

  var cmTalkRow = function (k) {
    var r = CM_TALK[k];
    return '<div class="co1-trow" id="co1-a-t' + k + '"><span>' + r[0] + ' · ' + r[1] + '</span>' +
      '<div class="co1-stack"><i class="' + r[3] + '" style="width:' + r[2] + '%">' + r[2] + '%</i>' +
      '<i class="blue" style="width:' + (100 - r[2]) + '%">' + (100 - r[2]) + '%</i></div></div>';
  };
  var cmSpec = function () {
    return '<div class="hd">プッシュ ↔ プル</div>' +
      '<div class="co1-spec"><div class="co1-sbar"></div><div class="co1-ticks">' +
      CM_TICKS.map(function (t, k) {
        var who = CM_POS.map(function (p, j) { return p === k ? '<b class="' + CM_TALK[j][3] + '">' + CM_TALK[j][0] + '</b>' : ''; }).join('');
        return '<div class="co1-tick"><div class="co1-who">' + who + '</div><i></i><span>' + t + '</span></div>';
      }).join('') + '</div></div>' +
      '<div class="co1-ends"><span>◀ プッシュ：あなたが答えを与える</span><span>プル：相手が答えを見つける ▶</span></div>';
  };
  var CM_ALL = ['co1-a-prob', 'co1-a-sam', 'co1-a-dana', 'co1-a-omar', 'co1-a-lin', 'co1-a-bs', 'co1-a-bd', 'co1-a-bo', 'co1-a-bl',
    'co1-a-talk', 'co1-a-grid', 'co1-a-spec', 'co1-a-sit', 'co1-a-moral'];
  var CM_BASE = 'co1-a-prob co1-a-sam co1-a-dana co1-a-omar co1-a-lin';
  var cmRows = function (a, n, hi) {
    range(CM_TALK.length).forEach(function (k) {
      if (k < n) a.rm('co1-a-t' + k, 'co1-off'); else a.add('co1-a-t' + k, 'co1-off');
      if (k === hi) a.add('co1-a-t' + k, 'co1-hi'); else a.rm('co1-a-t' + k, 'co1-hi');
    });
  };
  var cmFocus = function (a, k) {
    var f = ['co1-a-dana', 'co1-a-omar', 'co1-a-lin'];
    f.forEach(function (id, j) { if (k < 0 || j === k) a.rm(id, 'co1-dim'); else a.add(id, 'co1-dim'); });
  };
  var cmSam = function (a, html, m) { a.text('co1-a-bs', html); mood(a, 'co1-a-sam', m); };

  S.push({
    level: 'core', id: 'coaching-vs-mentoring', title: 'コーチング vs メンタリング vs マネジメント', pillar: 'ロール', file: 'three-hats.md',
    tag: '同じ問題に 3 つの帽子：マネージャーは<b>指示し</b>、メンターは<b>共有し</b>、コーチは<b>問いかけます</b>。',
    code: cmCode.join('\n'),
    html:
      I('co1-a-prob', 20, 46, '<div class="hd">Sam の悩み</div><div class="co1-p">顧客向けデモが毎回 <b>15 分</b>オーバーしてしまう。</div>', { w: 290, cls: 'card blue hidden' }) +
      fig('co1-a-sam', 70, 292, 'Sam', '開発者', 'blue') +
      fig('co1-a-dana', 330, 292, 'Dana', 'マネージャー', 'amber co1-mgr') +
      fig('co1-a-omar', 500, 292, 'Omar', 'メンター', 'purple') +
      fig('co1-a-lin', 670, 292, 'Lin', 'コーチ', 'green') +
      bub('co1-a-bs', 50, 204, 240, 'bl', 'blue') +
      bub('co1-a-bd', 300, 206, 200, 'bl', 'amber') +
      bub('co1-a-bo', 476, 206, 220, 'bl', 'purple') +
      bub('co1-a-bl', 550, 206, 210, 'br', 'green') +
      I('co1-a-talk', 330, 46, '<div class="hd">誰が話している？ <span class="co1-key"><i class="blue"></i>Sam の発話</span></div>' + range(CM_TALK.length).map(cmTalkRow).join(''), { w: 450, cls: 'card gray hidden' }) +
      I('co1-a-grid', 330, 46, '<div class="co1-grid">' +
        '<span></span><b class="amber">マネジメント</b><b class="purple">メンタリング</b><b class="green">コーチング</b>' +
        '<em>答えを持つのは？</em><span>マネージャー</span><span>メンター</span><span class="co1-y">Sam</span>' +
        '<em>焦点</em><span>仕事</span><span>キャリア、ノウハウ</span><span>Sam の考え</span>' +
        '<em>期間</em><span>今日、継続的</span><span>数か月〜数年</span><span>数回のセッション</span>' +
        '<em>主な動き</em><span>伝える</span><span>共有</span><span>質問</span></div>', { w: 450, cls: 'card gray hidden' }) +
      I('co1-a-spec', 330, 46, cmSpec(), { w: 450, cls: 'card gray hidden' }) +
      I('co1-a-sit', 330, 46, '<div class="hd">どの帽子？</div>' + CM_SIT.map(function (s) {
        var t = CM_TALK[s[1]][3];
        return '<div class="co1-srow"><span>' + s[0] + '</span><b class="chip ' + t + '">' + CM_HAT[s[1]] + '</b></div>';
      }).join(''), { w: 450, cls: 'card gray hidden' }) +
      moral('co1-a-moral', 'まず問いかけ、必要なときは指示し、どの帽子をかぶっているかを伝える'),
    steps: [
      { line: cmAt('# 人の成長を支える', '同じ問題'), say: 'Sam には悩みがあります。顧客向けデモが毎回 <b>15 分</b>オーバーするのです。3 人がそれぞれ違うやり方で助けられます。', run: function (a) {
        cmSam(a, 'デモがいつも長引いてしまって。何かアドバイスある？', 'sad'); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs');
      }, wait: 3400 },
      { line: cmAt('# マネジメント', '- 目標を決め', '- 「金曜までに'), say: '<b>マネージャー</b>の Dana は指示します。明確な指示と締め切りです。早いですが、解決策は Dana のものです。', run: function (a) {
        cmSam(a, 'わかりました…', null); cmFocus(a, 0); cmRows(a, 1, -1);
        a.text('co1-a-bd', '<b>10 枚</b>に絞って、金曜までにリハーサルして。');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bd co1-a-talk');
      }, wait: 3600 },
      { line: cmAt('# メンタリング', '- 自分の経験', '- 「私が同じ状況だった'), say: '<b>メンター</b>の Omar は自分の経験を共有します。自分に効いたこと、そして誰に相談するとよいかです。', run: function (a) {
        cmSam(a, '参考になります、ありがとう。', null); cmFocus(a, 1); cmRows(a, 2, -1);
        a.text('co1-a-bo', '私のときは、パートごとに時間を計ったよ。これが私のメモ。');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bo co1-a-talk');
      }, wait: 3600 },
      { line: cmAt('# コーチング', '- 質問する', '- 「何が長引く'), say: '<b>コーチ</b>の Lin は質問して待ちます。話して考えるのは主に Sam です。', run: function (a) {
        cmSam(a, 'うーん…機能を<b>全部</b>見せているんです。相手が気にしているのは 3 つだけなのに。', null); cmFocus(a, 2); cmRows(a, 3, -1);
        a.text('co1-a-bl', '何が長引く原因だと思う？');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bl co1-a-talk');
      }, wait: 3800 },
      { line: cmAt('- 気づきと当事者意識'), say: '答えを見つけたのは Sam なので、Sam が<b>自分のもの</b>として持ちます。コーチングは依存ではなく、気づきと責任感を育てます。', run: function (a) {
        cmSam(a, 'その 3 つだけデモして、30 分で終えます。', 'hap'); cmFocus(a, 2); cmRows(a, 3, 2);
        a.text('co1-a-bl', 'いいですね。まず何から試しますか？');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bl co1-a-talk');
      }, wait: 3800 },
      { line: cmAt('# マネジメント', '# メンタリング', '# コーチング'), say: '並べて比べます。誰が答えを持つか、焦点は何か、関係がどれくらい続くか。', run: function (a) {
        mood(a, 'co1-a-sam', null); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-grid');
      }, wait: 4000 },
      { line: cmAt('# プッシュ–プル', '- プッシュ：', '- プル：'), say: '<b>スペクトラム</b>として考えましょう。プッシュ（あなたが答えを与える）からプル（相手が見つける）まで。3 つの帽子はどれも役に立ちます。', run: function (a) {
        mood(a, 'co1-a-sam', null); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-spec');
      }, wait: 3800 },
      { line: cmAt('- 緊急、または初めて', '- あなたの経験や人脈', '- 力はあるが行き詰まって'), say: 'その場に合った帽子を選びます。危機では<b>指示</b>、キャリアには<b>メンター</b>、力はあるが行き詰まっているときは<b>コーチ</b>です。', run: function (a) {
        mood(a, 'co1-a-sam', null); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-sit');
      }, wait: 4200 },
      { line: cmAt('- 今どの帽子'), say: '1 回の会話の中で帽子をかぶり替えても構いません。そのことを<b>言葉にし</b>、まず相手に確認しましょう。', run: function (a) {
        cmSam(a, 'ぜひお願いします！', 'hap'); cmFocus(a, 2);
        a.text('co1-a-bl', '<b>メンター</b>の帽子にかぶり替えて、私に効いたやり方を話してもいい？');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bl');
      }, wait: 3600 },
      { say: 'まず問いかけ、必要なときは指示し、<b>どの帽子</b>をかぶっているかを伝えましょう。', run: function (a) {
        mood(a, 'co1-a-sam', 'hap'); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The GROW model ======================= */
  var grCode = [
    '# GROW モデル',
    '1 回のコーチング会話の 4 つの段階',
    '（John Whitmore、Graham Alexander、1980 年代）',
    '',
    '# G · Goal（目標）',
    '- 「何がどう変わってほしいですか？」',
    '- 具体的、測定可能、本人のもの',
    '',
    '# R · Reality（現状）',
    '- 「今は 0–10 でどのあたりですか？」',
    '- 「これまでに何を試しましたか？」',
    '- 評価ではなく事実',
    '',
    '# O · Options（選択肢）',
    '- 「何ができそうですか？ ほかには？」',
    '- まずアイデアを集める。まだ評価しない',
    '- 「どれにいちばん惹かれますか？」',
    '',
    '# W · Will（意志・次の一歩）',
    '- 「何を、いつまでにやりますか？」',
    '- 「本気度は 0–10 でいくつですか？」',
    '- 7 未満なら？「どうすれば上がりますか？」',
    '',
    '# ポイント',
    '- 一直線ではない。必要なら前の段階に戻る',
    '- あなたは問い、相手が決める'
  ];
  var grAt = finder(grCode, 'grow-model');
  var GR_T = [['G', '目的', '何を望む？', 'blue'], ['R', '現状', '今どこにいる？', 'amber'], ['O', '選択肢', '何ができる？', 'purple'], ['W', '意志', '何をする？', 'green']];
  var GR_NOW = 4, GR_GOAL = 7, GR_GAP = GR_GOAL - GR_NOW;
  /* Aiko's options and how much each appeals to her (0–10) */
  var GR_OPT = [['項目ごとに時間を決めた短いアジェンダ', 8], ['同僚にタイムキーパーを頼む', 6], ['冒頭部分を友人と練習する', 7], ['ほかのリーダーの進め方を見学する', 5]];
  var GR_PICK = 0;
  GR_OPT.forEach(function (o, k) { if (o[1] > GR_OPT[GR_PICK][1]) GR_PICK = k; });
  var GR_COMMIT = 8, GR_BAR = 7;
  if (GR_GAP !== 3 || GR_PICK !== 0 || GR_OPT.length !== 4 || GR_COMMIT < GR_BAR || GR_COMMIT > 10) throw new Error('grow-model: data');

  var grScale = function () {
    return '<div class="co1-scale">' + range(11).map(function (n) {
      var c = n === GR_NOW ? ' co1-now' : n === GR_GOAL ? ' co1-goal' : n > GR_NOW && n < GR_GOAL ? ' co1-gap' : '';
      return '<i class="' + c + '">' + n + '</i>';
    }).join('') + '</div>' +
      '<div class="co1-legend"><span class="amber"><i></i>現在 ' + GR_NOW + '</span><span class="blue"><i></i>目標 ' + GR_GOAL + '</span>' +
      '<span>差 = ' + GR_GOAL + ' − ' + GR_NOW + ' = <b>' + GR_GAP + '</b></span></div>';
  };
  var grOpts = function (pick) {
    return '<div class="hd">選択肢 · 魅力度 0–10</div>' + GR_OPT.map(function (o, k) {
      var c = pick ? (k === GR_PICK ? ' co1-pick' : ' co1-dimr') : '';
      return '<div class="co1-orow' + c + '"><span>' + o[0] + '</span><div class="co1-dots">' +
        range(10).map(function (d) { return '<i' + (d < o[1] ? ' class="on"' : '') + '></i>'; }).join('') + '</div><b>' + o[1] + '</b></div>';
    }).join('');
  };
  var grMeter = function () {
    return '<div class="co1-meter">' + range(10).map(function (d) {
      return '<i class="' + (d < GR_COMMIT ? 'on' : '') + (d === GR_BAR - 1 ? ' co1-bar7' : '') + '"></i>';
    }).join('') + '</div>' +
      '<div class="co1-legend"><span class="green"><i></i>コミットメント ' + GR_COMMIT + '/10</span><span>基準線 ' + GR_BAR + '</span></div>';
  };
  var GR_PANEL = {
    goal: '<div class="hd">目標</div><div class="co1-goalbox">週次チームミーティングを落ち着いて進め、全員が参加できるようにする：3 月 31 日までに自信度 <b>' + GR_GOAL + '/10</b>。</div>' +
      '<div class="co1-chips"><span class="chip green">✓ 具体的</span><span class="chip green">✓ 測定可能</span><span class="chip green">✓ 本人のもの</span></div>',
    real: '<div class="hd">現状 · 今日の自信度</div>' + grScale(),
    facts: '<div class="hd">現状 · 今日の自信度</div>' + grScale() +
      '<div class="co1-li">2 人が言い争うと流れを見失う</div><div class="co1-li">試したこと：アジェンダを長くした（効果なし）</div>',
    opts: grOpts(false),
    pick: grOpts(true),
    will: '<div class="hd">意志 · 計画</div>' +
      '<div class="co1-plan"><em>何を</em><span>時間付きの 3 項目のアジェンダを送る</span>' +
      '<em>いつ</em><span>来週から毎週月曜</span>' +
      '<em>支援</em><span>会議では Ken が時間を管理</span>' +
      '<em>詰まったら</em><span>「その件はいったん保留にして、後で戻りましょう」</span></div>',
    commit: '<div class="hd">意志 · 本気度は 0–10 で？</div>' + grMeter() +
      '<div class="co1-li">本気度 ' + GR_BAR + '未満なら？「どうすれば上がりますか？」と聞き、ステップを小さくします。</div>',
    loop: '<div class="hd">ポイント</div><div class="co1-li">GROW は一直線ではなく<b>ループ</b>です：新しい事実 → 現状へ戻る、新しい望み → 目標へ戻る。</div>' +
      '<div class="co1-li">あなたは問い、<b>決めるのは Aiko</b>。あなたのアイデアは、Aiko が選んだときだけ選択肢になります。</div>'
  };
  var GR_ALL = ['co1-b-lin', 'co1-b-aiko', 'co1-b-bl', 'co1-b-ba', 'co1-b-pan', 'co1-b-moral'].concat(ids('co1-b-g', 4));
  var GR_BASE = 'co1-b-lin co1-b-aiko ' + ids('co1-b-g', 4).join(' ');
  var grTile = function (a, k) {
    range(4).forEach(function (j) {
      a.rm('co1-b-g' + j, 'co1-on co1-dim');
      if (k === -2) a.add('co1-b-g' + j, 'co1-on');
      else if (k >= 0) a.add('co1-b-g' + j, j === k ? 'co1-on' : 'co1-dim');
    });
  };
  var grStep = function (a, k, panel, lin, aiko, m, loop) {
    grTile(a, k);
    a.text('co1-b-bl', lin); a.text('co1-b-ba', aiko);
    mood(a, 'co1-b-aiko', m);
    if (panel) a.text('co1-b-pan', GR_PANEL[panel]);
    paint(a, GR_ALL, GR_BASE + ' co1-b-bl co1-b-ba' + (panel ? ' co1-b-pan' : ''));
    if (loop) a.draw('co1-b-w0 co1-b-w1'); else a.rm('co1-b-w0 co1-b-w1', 'drawn');
  };

  S.push({
    level: 'core', id: 'grow-model', title: 'GROW モデル', pillar: 'フレームワーク', file: 'grow-session.md',
    tag: '<b>Goal（目標）、Reality（現状）、Options（選択肢）、Will（意志）</b>：悩みを、本人が自分のものとして持つ計画に変える 4 つの段階。',
    code: grCode.join('\n'),
    html:
      GR_T.map(function (t, k) {
        return I('co1-b-g' + k, 20 + k * 195, 46, '<b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small>', { w: 180, h: 66, cls: 'co1-tile ' + t[3] + ' hidden' });
      }).join('') +
      svg(wire('co1-b-w0', 'M 500 46 C 480 18, 330 18, 310 46', { cls: 'co1-arc' }) +
        wire('co1-b-w1', 'M 305 46 C 285 22, 135 22, 115 46', { cls: 'co1-arc' })) +
      fig('co1-b-lin', 40, 292, 'Lin', 'コーチ', 'green') +
      fig('co1-b-aiko', 150, 292, 'Aiko', 'チームリーダー', 'blue') +
      bub('co1-b-bl', 20, 136, 310, 'bl', 'green') +
      bub('co1-b-ba', 130, 208, 200, 'bl', 'blue') +
      I('co1-b-pan', 350, 136, '', { w: 430, cls: 'card gray co1-pan hidden' }) +
      moral('co1-b-moral', '目標 → 現状 → 選択肢 → 意志：あなたは問い、答えは相手のもの'),
    steps: [
      { line: grAt('# GROW モデル', '4 つの段階', '（John Whitmore'), say: 'Aiko はチームの週次ミーティングの進行が憂うつです。コーチの Lin は <b>GROW</b> を使います。1 回の会話で 4 つの段階です。', run: function (a) {
        grStep(a, -1, null, '順番に進めましょう。目標、現状、選択肢、意志です。', '週次ミーティングの進行が憂うつなんです。', 'sad');
      }, wait: 3600 },
      { line: grAt('# G · Goal（目標）', '- 「何がどう変わって', '- 具体的、測定可能'), say: '<b>Goal（目標）</b>：Aiko は何を望んでいるのか。具体的で測定可能にし、コーチのものではなく<b>本人のもの</b>にします。', run: function (a) {
        grStep(a, 0, 'goal', '3 月末までに、何がどう変わっていてほしいですか？', '落ち着いて進めて、全員が参加できるようにしたいです。', null);
      }, wait: 4000 },
      { line: grAt('# R · Reality（現状）', '- 「今は'), say: '<b>Reality（現状）</b>：今どこにいるのか。0–10 のスケールで具体的にします。現在 ' + GR_NOW + '、目標 ' + GR_GOAL + '、差は <b>' + GR_GAP + '</b>.', run: function (a) {
        grStep(a, 1, 'real', '0 から 10 で言うと、今日はどのあたりですか？', 'だいたい ' + GR_NOW + '。目標は ' + GR_GOAL + '.', null);
      }, wait: 4000 },
      { line: grAt('- 「これまでに何を試し', '- 評価ではなく事実'), say: 'まだ現状の段階です。何が起きていて、何を試したのか。「自分はこれが苦手」ではなく<b>事実</b>を見ます。', run: function (a) {
        grStep(a, 1, 'facts', 'うまくいかないとき、何が起きていますか？ これまで何を試しましたか？', '誰かが言い争うと流れを見失うんです。アジェンダを長くしても効果はありませんでした。', null);
      }, wait: 4000 },
      { line: grAt('# O · Options（選択肢）', '- 「何ができそう', '- まずアイデアを集める'), say: '<b>Options（選択肢）</b>：まずアイデアを集め、「ほかには？」と聞き続けます。評価は後で行います。', run: function (a) {
        grStep(a, 2, 'opts', '何ができそうですか？ …ほかには？', '短いアジェンダ、タイムキーパー、練習、ほかの人の見学です。', null);
      }, wait: 4000 },
      { line: grAt('- 「どれにいちばん'), say: '次に Aiko が選びます。いちばん惹かれるのは短いアジェンダ：<b>' + GR_OPT[GR_PICK][1] + '/10</b>.', run: function (a) {
        grStep(a, 2, 'pick', 'どれにいちばん惹かれますか？', '時間付きの短いアジェンダです。それならできそうです。', 'hap');
      }, wait: 3800 },
      { line: grAt('# W · Will', '- 「何を、いつまでに'), say: '<b>Will（意志）</b>：選んだものを計画にします。何を、いつ、誰が手伝い、詰まったらどうするか。', run: function (a) {
        grStep(a, 3, 'will', '具体的に何を、いつまでにやりますか？', '毎週月曜に 3 項目のアジェンダを送ります。時間は Ken が管理します。', 'hap');
      }, wait: 4000 },
      { line: grAt('- 「本気度は', '- 7 未満なら？'), say: '本気度を確認：<b>' + GR_COMMIT + '/10</b>。基準の ' + GR_BAR + 'を下回るなら、どうすれば上がるかを聞くか、ステップを小さくします。', run: function (a) {
        grStep(a, 3, 'commit', '本気度は 0 から 10 でいくつですか？', GR_COMMIT + '。月曜に最初の 1 通を送ります。', 'hap');
      }, wait: 4000 },
      { line: grAt('# ポイント', '- 一直線ではない', '- あなたは問い、相手が決める'), say: 'GROW は<b>ループ</b>です。新しい事実が出たら現状へ、新しい望みが出たら目標へ戻ります。コーチは問い、Aiko が決めます。', run: function (a) {
        grStep(a, -2, 'loop', '新しいことが出てきましたか？ 目標に戻りましょう。', 'ありがとう。これで自分の計画になりました。', 'hap', true);
      }, wait: 4200 },
      { say: '<b>目標 → 現状 → 選択肢 → 意志</b>：あなたは問い、答えは相手のものです。', run: function (a) {
        grTile(a, -2); mood(a, 'co1-b-aiko', 'hap');
        a.rm('co1-b-w0 co1-b-w1', 'drawn');
        paint(a, GR_ALL, GR_BASE + ' co1-b-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Powerful Questions ======================= */
  var pqCode = [
    '# パワフルな質問',
    '良い質問は、あなたではなく相手に考えさせる',
    '',
    '# 弱い質問をオープンな質問に置き換える',
    '- クローズド質問（はい/いいえ）→「何を試しましたか？」',
    '- Leading（誘導質問・自分の案）→「どんな選択肢が見えますか？」',
    '- 「なぜ…？」（責めているように聞こえる）→「何が妨げになりましたか？」',
    '- 重ねた質問（3 つ同時）→ 1 つずつ聞く',
    '',
    '# さらに掘り下げる',
    '- 「ほかには？」',
    '- 最初に出た問題が本当の問題とは限らない',
    '- 「あなたにとって本当の課題は何ですか？」',
    '',
    '# 質問した後は',
    '- 話すのをやめ、沈黙に任せる',
    '- 5 つ数えてから、また話す',
    '',
    '# 小さなツールキット',
    '- 「成功とはどんな状態ですか？」',
    '- 「小さな次の一歩は何ですか？」',
    '- 「私にどう手伝えますか？」',
    '（詳しくは The Coaching Habit、Michael Bungay Stanier）'
  ];
  var pqAt = finder(pqCode, 'powerful-questions');
  /* each pair: [type, tone, weak question, Ravi's reply, open question, Ravi's reply, words in weak reply, words in open reply]
   * word counts are fixed numbers (not counted from the text, which gets translated) */
  var PQ = [
    ['クローズド · はい/いいえ', 'チームと話した？', 'はい。', 'これまでに何を試しましたか？', 'タスクを 2 つ動かして、テストを Jo に手伝ってもらうよう頼みました。', 1, 11],
    ['誘導 · 自分の案', 'スコープを削ればいいんじゃない？', 'そうですね。', 'どんな選択肢が見えますか？', 'スコープを削る、テスターを増やす、日程を 1 週間ずらす、です。', 3, 12],
    ['「なぜ」 · 責めているように聞こえる', 'なぜ期日に間に合わなかったの？', '忙しかったからです。', '妨げになったことは？', '設計変更が遅れて入ってきて、全部引き受けてしまいました。', 4, 11],
    ['重ねた質問 · 3 つ同時', '何があって、誰が知っていて、これからどうするの？', 'えっと…どれから答えれば？', '今いちばん大事なことは何ですか？', '顧客が信頼できる日程を出すことです。', 4, 7]
  ];
  var PQ_MAX = 12;
  var pqSum = function (i) { return PQ.reduce(function (s, p) { return s + p[i]; }, 0); };
  var PQ_WEAK = pqSum(5), PQ_OPEN = pqSum(6);
  var PQ_AVG_W = Math.round(PQ_WEAK / PQ.length), PQ_AVG_O = Math.round(PQ_OPEN / PQ.length);
  if (PQ_WEAK !== 12 || PQ_OPEN !== 41 || PQ_AVG_W !== 3 || PQ_AVG_O !== 10 ||
    PQ.some(function (p) { return !(p[6] > p[5]) || p[6] > PQ_MAX; })) throw new Error('powerful-questions: data');
  var PQ_WAIT = 5;

  var pqCard = function (k) {
    var p = PQ[k];
    return '<div class="co1-qtype"><span class="chip red">' + p[0] + '</span></div>' +
      '<div class="co1-qa"><div class="co1-weak"><s>' + p[1] + '</s><small>→ “' + p[2] + '”</small></div>' +
      '<i>➜</i><div class="co1-strong">' + p[3] + '</div></div>';
  };
  var pqBars = function (w, o, cap) {
    var row = function (lab, n, t) {
      return '<div class="co1-brow"><span>' + lab + '</span><div class="co1-track"><i class="' + t + '" style="width:' + Math.round(n / PQ_MAX * 100) + '%"></i></div><b>' + n + '</b></div>';
    };
    return '<div class="hd">' + cap + '</div>' + row('弱い質問', w, 'red') + row('オープンな質問', o, 'green');
  };
  var PQ_ALL = ['co1-c-lin', 'co1-c-ravi', 'co1-c-bl', 'co1-c-br', 'co1-c-qa', 'co1-c-bars', 'co1-c-dig', 'co1-c-wait', 'co1-c-kit', 'co1-c-moral'];
  var PQ_BASE = 'co1-c-lin co1-c-ravi';
  var pqTalk = function (a, lin, ravi, m) { a.text('co1-c-bl', lin); a.text('co1-c-br', ravi); mood(a, 'co1-c-ravi', m); };
  var pqPair = function (a, k) {
    var p = PQ[k];
    a.text('co1-c-qa', pqCard(k));
    a.text('co1-c-bars', pqBars(p[5], p[6], 'Ravi の返答の語数'));
    pqTalk(a, p[3], p[4], null);
    paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br co1-c-qa co1-c-bars');
  };

  S.push({
    level: 'core', id: 'powerful-questions', title: 'パワフルな質問', pillar: '質問', file: 'questions.md',
    tag: 'クローズド質問、誘導質問、「なぜ」の質問を短い<b>オープン</b>な質問に置き換え、あとは黙って聴きましょう。',
    code: pqCode.join('\n'),
    html:
      fig('co1-c-lin', 60, 292, 'Lin', 'コーチ', 'green') +
      fig('co1-c-ravi', 676, 292, 'Ravi', 'プロジェクトリーダー', 'blue') +
      bub('co1-c-bl', 40, 170, 330, 'bl', 'green') +
      bub('co1-c-br', 430, 196, 330, 'br', 'blue') +
      I('co1-c-qa', 20, 46, '', { w: 760, cls: 'card gray hidden' }) +
      I('co1-c-bars', 200, 292, '', { w: 400, cls: 'card gray hidden' }) +
      I('co1-c-dig', 20, 46, '<div class="hd">さらに掘り下げる</div><div class="co1-digrow">' +
        '<span class="co1-layer">最初の答え：<b>遅れて入る設計変更</b></span><i>➜</i>' +
        '<span class="co1-ask">「ほかには？」</span><i>➜</i>' +
        '<span class="co1-layer co1-real">本当の課題：<b>顧客に伝えること</b></span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('co1-c-wait', 250, 318, '<span class="co1-pause">' + range(PQ_WAIT).map(function (n) { return '<i>' + (n + 1) + '</i>'; }).join('') + '</span><small>沈黙 · 相手に考えさせる</small>', { w: 300, cls: 'co1-waitb hidden' }) +
      I('co1-c-kit', 20, 46, '<div class="hd">小さなツールキット</div><div class="co1-kit">' +
        ['今、何が気になっていますか？', 'ほかには？', 'あなたにとって本当の課題は何ですか？', '成功とはどんな状態ですか？', '小さな次の一歩は何ですか？', '私にどう手伝えますか？']
          .map(function (q) { return '<span class="chip green">' + q + '</span>'; }).join('') + '</div>', { w: 760, cls: 'card green hidden' }) +
      moral('co1-c-moral', '短いオープンな質問をし、あとは沈黙に任せる'),
    steps: [
      { line: pqAt('# パワフルな質問', '良い質問'), say: 'Ravi のリリースは遅れ続けています。コーチの Lin は <b>Ravi</b> 自身に考えてほしいので、質問が重要です。', run: function (a) {
        pqTalk(a, '詳しく聞かせて。今、何が気になっていますか？', 'リリースが遅れ続けていて、行き詰まっています。', 'sad');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br');
      }, wait: 3600 },
      { line: pqAt('# 弱い質問', '- クローズド'), say: '<b>クローズド</b>質問では「はい」しか返ってきません。オープンな「何」の質問なら ' + PQ[0][6] + ' 語の具体的な情報が返ってきます。', run: function (a) { pqPair(a, 0); }, wait: 4000 },
      { line: pqAt('- Leading'), say: '<b>誘導</b>質問には自分の案が隠れています。Ravi はただ同意するだけです。代わりに、<b>Ravi</b> に何が見えているかを聞きましょう。', run: function (a) { pqPair(a, 1); }, wait: 4000 },
      { line: pqAt('- 「なぜ…？」'), say: '「<b>なぜ</b>…したの？」は責めているように聞こえるので、人は身構えます。「何が妨げになりましたか？」なら事実を引き出せます。', run: function (a) { pqPair(a, 2); }, wait: 4000 },
      { line: pqAt('- 重ねた質問'), say: '<b>重ねた</b>質問は相手を混乱させます。1 つ聞いたら、答えを待ちましょう。', run: function (a) { pqPair(a, 3); }, wait: 3800 },
      { line: pqAt('# さらに掘り下げる', '- 「ほかには？」', '- 最初に出た問題'), say: '「<b>ほかには？</b>」最初の答えが本当の答えとは限りません。', run: function (a) {
        pqTalk(a, 'ほかには？', '正直に言うと…日程がずれると顧客に伝えるのが怖いんです。', 'sad');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br co1-c-dig');
      }, wait: 4000 },
      { line: pqAt('- 「あなたにとって本当の課題', '# 質問した後は', '- 話すのをやめ', '- 5 つ数え'), say: '質問したら<b>話すのをやめます</b>。5 つ数えましょう。沈黙が、Ravi が自分の一歩を見つける余地を生みます。', run: function (a) {
        pqTalk(a, 'あなたにとって本当の課題は何ですか？', '断ることです。今日、新しい日程を顧客に電話で伝えます。', 'hap');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br co1-c-dig co1-c-wait');
      }, wait: 4200 },
      { line: pqAt('# 小さなツールキット', '- 「成功とは', '- 「小さな次の一歩', '- 「私にどう手伝えますか？」'), say: '短い質問をいくつか用意しておきましょう。ほとんどは「<b>何</b>」か「<b>どう</b>」で始まります。', run: function (a) {
        mood(a, 'co1-c-ravi', 'hap');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-kit');
      }, wait: 4000 },
      { line: pqAt('良い質問'), say: '4 つの置き換えを通して、Ravi の返答は平均約 <b>' + PQ_AVG_W + '</b> 語から約 <b>' + PQ_AVG_O + '</b> 語に増えました。考えたのは Ravi 自身です。', run: function (a) {
        mood(a, 'co1-c-ravi', 'hap');
        a.text('co1-c-bars', pqBars(PQ_AVG_W, PQ_AVG_O, 'Ravi の返答の平均語数'));
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-kit co1-c-bars');
      }, wait: 4000 },
      { say: '短い<b>オープン</b>な質問をし、あとは沈黙に任せましょう。', run: function (a) {
        mood(a, 'co1-c-ravi', 'hap');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-kit co1-c-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-vs-mentoring': {
      facts: [
        ['マネジメント', '成果に向けて仕事を方向づけること：目標設定、意思決定、指示とフィードバック'],
        ['メンタリング', '通常は長期的な関係で、経験豊富な人が助言・体験談・人脈を共有する'],
        ['コーチング', '質問と傾聴を通じて、本人が自分の答えを見つけるのを助けること。John Whitmore はその目的を、気づきと責任感を高めることだと説明した'],
        ['プッシュ–プルのスペクトラム', 'Myles Downey による支援スタイルの幅。指示する（プッシュ）から、聴いて伝え返す（プル）まで'],
        ['コーチング型', 'マネージャーもコーチできる。質問は同じだが、結果への責任は残り、自分で決めなければならないときもある']
      ],
      pitfalls: [
        '明確な指示が今すぐ必要な危機の場面でコーチングをしてしまう。',
        '「コーチング」と言いながら、実際は自分の答えに誘導している。',
        '相手の状況に合わない長い武勇伝を語ることをメンタリングだと思っている。',
        '断りなく帽子をかぶり替え、相手が助言なのか命令なのかわからなくなる。'
      ],
      uses: [
        '1 on 1：本人が解決できる問題はコーチし、譲れない点は指示する。',
        '新入社員のオンボーディング：最初は指示とメンタリングを多めに、後からコーチングを増やす。',
        '直属の上司ではない先輩とのキャリア相談（メンタリング）。'
      ],
      interview: [
        { q: 'コーチングとメンタリングの違いは何ですか？', a: 'メンターは自分の経験や助言を、多くの場合長期にわたって共有します。コーチは主に質問して聴くことで、本人が自分の答えを見つけられるようにします。優れたリーダーの多くは両方を使い、今どちらをしているかを伝えます。' },
        { q: 'コーチングをしないのはどんなときですか？', a: '緊急または安全に関わるとき、本人がその仕事に不慣れで知識が足りないとき、あるいは本人が決める立場にないときです。そのときは明確に指示し、コーチングは後で行います。' }
      ]
    },
    'grow-model': {
      facts: [
        ['GROW', 'Goal（目標）、Reality（現状）、Options（選択肢）、Will（意志、または Way forward）。1980 年代に英国で Graham Alexander、Alan Fine、John Whitmore が開発'],
        ['Coaching for Performance', 'GROW を広く知らしめた John Whitmore の著書（邦題『はじめのコーチング』）'],
        ['スケーリング質問', '「0–10 で今どこ？」と聞くと、漠然とした感覚を追跡できるものに変えられる'],
        ['コミットメントの確認', '多くのコーチは本気度を 0–10 で尋ねる。低いスコアは、ステップが大きすぎるか、本当は望んでいないことを示す'],
        ['バリエーション', '最初に Topic（テーマ）の T を加える（T-GROW）、または最後に振り返りの段階を加えることもある']
      ],
      pitfalls: [
        '目標と現状が明確になる前に、選択肢へ急いでしまう。',
        '本人ではなく、コーチや会社の目標になっている。',
        'アイデアを集めている最中に評価してしまう。',
        '具体的な次の一歩と期日を決めずに終わる。'
      ],
      uses: [
        '身につけたいスキルについての 20 分の 1 on 1。',
        'セルフコーチング：4 つの段階に自分で答えを書く。',
        'チームのふりかえり：目標、何が起きたか、選択肢、合意したアクション。'
      ],
      interview: [
        { q: 'GROW モデルを順に説明してください。', a: 'Goal（目標）：何を望むか。Reality（現状）：今どこにいて、何を試したか。Options（選択肢）：何ができるか、ほかには何があるか。Will（意志）：何を、いつまでにやるか、そして本気度はどれくらいか。ループなので、新しいことが出てきたら前の段階に戻ります。' },
        { q: '相手が本気度は 10 のうち 4 だと言いました。どうしますか？', a: 'どうすれば上がるかを聞くか、本人が正直に 7 以上と言えるまでステップを小さくします。低いスコアは失敗ではなく、役に立つ情報です。' }
      ]
    },
    'powerful-questions': {
      facts: [
        ['オープンな質問', 'ふつうは「何」や「どう」で始まり、はい/いいえでは答えられない'],
        ['誘導質問', '答えをほのめかす（「…すべきじゃない？」）。質問の形をした助言である'],
        ['「なぜ」の質問', '弁明を求められているように感じさせることがある。「何」や「どう」なら焦点を事実と次の一歩に保てる'],
        ['「ほかには？」', 'Michael Bungay Stanier の The Coaching Habit で広まったシンプルな追加質問。本当の問題を引き出すことが多い'],
        ['沈黙', '良い質問の後の間が、相手に考える時間を与える。多くのコーチは数秒待ってから話す']
      ],
      pitfalls: [
        'すでに答えを心に決めたまま質問する。',
        '気まずいからと、沈黙をすべて埋めてしまう。',
        '尋問：言い換えや共感なしに質問を重ねる。',
        '長く複雑な質問：最良の質問はたいてい 10 語未満である。'
      ],
      uses: [
        '1 on 1 の始めに：「今、何が気になっていますか？」',
        '問題を取り上げずに、相手が解決するのを助ける。',
        '会議の終わりに：「小さな次の一歩は何ですか？」',
        '決めつけずに支援を申し出る：「私にどう手伝えますか？」'
      ],
      interview: [
        { q: 'これをより良い質問に変えてください：「なぜレポートを終わらせなかったの？」', a: '「レポートを終えるうえで何が妨げになりましたか？」または「何があれば終えられそうですか？」です。どちらも弁明を求めるのではなく、事実と次の一歩に目を向けます。' },
        { q: 'コーチングの質問をパワフルにするものは何ですか？', a: '短くてオープンであること、相手が望むことや見ていることについての質問であること、隠れた答えがないこと、そして相手に考えさせることです。その後は黙って聴きます。' }
      ]
    }
  });
})();
