/* Interview Prep track: Foundations (level 'core'): the hiring loop, STAR stories, solving out loud.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each note line has a fixed key, and steps find
 * their lines by key with `at(...)` (it throws if a key is missing), so translations never break the links.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * Steps build on each other; a jump replays them instantly, so a deep link lands on the same picture.
 * People, companies and figures are fictional examples. CSS: core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* f('{n} people', { n: 3 }) fills placeholders; the template is one string, so Japanese can reorder it */
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  /* notes([[key, line], ...]) -> { code, at(key...) } */
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. The Hiring Loop ======================= */
  var L1 = notes([
    ['h', '# 採用までの流れ'],
    ['why', '段階ごとに見るものが違う'],
    ['', ''],
    ['h2', '# よくある段階 (会社の例)'],
    ['s0', '- リクルーター面談: 志望動機、適性、希望年収'],
    ['s1', '- 技術面接: 問題 1 つ、45–60 分'],
    ['s2', '- 最終面接 (オンサイト): 1 日に 4–5 回の面接'],
    ['s3', '- 選考会議: 面接官が書いたメモを比べる'],
    ['s4', '- オファー: リファレンス確認、そして条件'],
    ['', ''],
    ['h3', '# じょうご (ファネル)'],
    ['f0', '- ほとんどの候補者は早い段階で終わる'],
    ['f1', '- 段階ごとに合否が決まる'],
    ['', ''],
    ['h4', '# 役に立つこと'],
    ['w0', '- 各回で何を見るかをリクルーターに聞く'],
    ['w1', '- 「全般的に」ではなく、段階ごとに準備する']
  ], 'hiring-loop');
  var ST = [
    { k: 'リクルーター', s: '面談 · 30 分' },
    { k: '技術面接', s: 'コーディング · 60 分' },
    { k: '最終面接', s: '面接 4–5 回' },
    { k: '選考会議', s: 'メモ + 投票' },
    { k: 'オファー', s: '条件 + 照会' }
  ];
  var FUN = [['応募', 200], ['リクルーター面談', 60], ['技術面接', 24], ['最終面接', 8], ['オファー', 2]];
  var RATE = FUN.map(function (r, i) { return i ? Math.round(r[1] / FUN[i - 1][1] * 100) : 100; });
  var OVERALL = FUN[4][1] / FUN[0][1] * 100;
  if (RATE.join() !== '100,30,40,33,25' || OVERALL !== 1) throw new Error('hiring-loop: data drifted');
  var CHK = [
    ['リクルーター面談', 'なぜこの会社で、なぜ今か', '職務との適合と職歴', '希望年収、入社日、ビザ'],
    ['技術面接', '問題を 1 つその場で解く', 'コードを書きながら説明する', '自分のコードをテストする'],
    ['最終面接 (オンサイト)', 'コーディング 2 回、システム設計 1 回', '行動面接 1 回', '採用担当マネージャーとの面談'],
    ['選考会議', '面接官はまず各自でメモを書く', 'それから証拠を比べる', '採用 / 不採用と、その理由'],
    ['オファー', 'リファレンスを確認', '数字の入った書面のオファー', '比べて質問する時間']
  ];
  var l1Html = function () {
    var h = '', w = '';
    ST.forEach(function (s, i) {
      var x = 20 + i * 156;
      h += I('ipp-l1-s' + i, x, 20, '<div class="hd center">' + s.k + '</div><div class="ipp-sm">' + s.s + '</div>', { w: 136, cls: 'card gray ipp-step hidden' });
      if (i < 4) w += wire('ipp-l1-w' + i, 'M' + (x + 138) + ' 52 L' + (x + 155) + ' 52');
    });
    var rows = FUN.map(function (r, i) {
      return '<div class="ipp-bar hidden" id="ipp-l1-r' + i + '" style="--lw:118px"><span>' + r[0] + '</span><div class="ipp-trk"><i class="ipp-fill blue" id="ipp-l1-f' + i + '"></i></div><b id="ipp-l1-v' + i + '">' + r[1] + '</b></div>';
    }).join('');
    return svg(w) + h +
      I('ipp-l1-fun', 20, 112, '<div class="hd">Hoshi Robotics · バックエンド職 1 名</div>' + rows, { w: 470, cls: 'card gray hidden' }) +
      I('ipp-l1-chk', 510, 112, '<div class="hd" id="ipp-l1-ch">この段階で見ること</div>' + li('ipp-l1-c0', '') + li('ipp-l1-c1', '') + li('ipp-l1-c2', ''), { w: 270, cls: 'card blue hidden' }) +
      I('ipp-l1-all', 20, 300, f('全体: 応募 {a} 人 → オファー {b} 件 = {p}%', { a: FUN[0][1], b: FUN[4][1], p: OVERALL }), { cls: 'ipp-tag amber hidden' }) +
      I('ipp-l1-help', 20, 344, '<div class="ipp-chips"><span class="chip green">✓ 各回で何を見るか聞く</span><span class="chip green">✓ 段階ごとに準備</span><span class="chip green">✓「不合格」は普通</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l1-moral', '段階を知り、それぞれに備える');
  };
  /* stage i is current: earlier stages green, later gray; funnel shows rows 0..k */
  var l1Stage = function (a, i, k) {
    ST.forEach(function (s, j) {
      tone(a, 'ipp-l1-s' + j, j < i ? 'green' : j === i ? 'blue' : 'gray');
      if (j === i) a.add('ipp-l1-s' + j, 'ipp-now'); else a.rm('ipp-l1-s' + j, 'ipp-now');
    });
    FUN.forEach(function (r, j) {
      if (j <= k) { a.show('ipp-l1-r' + j); a.css('ipp-l1-f' + j, 'width', (r[1] / FUN[0][1] * 100) + '%'); }
      else { a.hide('ipp-l1-r' + j); a.css('ipp-l1-f' + j, 'width', '0%'); }
    });
    if (i >= 0) {
      a.show('ipp-l1-chk'); a.text('ipp-l1-ch', CHK[i][0]);
      [0, 1, 2].forEach(function (n) { a.text('ipp-l1-c' + n, CHK[i][n + 1]); });
      a.flash('ipp-l1-chk');
    }
  };
  S.push({
    level: 'core', id: 'hiring-loop', title: '採用までの流れ', pillar: 'プロセス', file: 'hiring-loop.md',
    tag: '面接は<b>段階の連なり</b>で、段階ごとに見るものが違います。',
    code: L1.code,
    html: l1Html(),
    steps: [
      { line: L1.at('h', 'why'), say: f('Hoshi Robotics (架空の会社) はバックエンド職を 1 名募集し、<b>応募は {n} 人</b>です。採用までの流れは 5 段階です。', { n: FUN[0][1] }), run: function (a) {
        a.show('ipp-l1-s0 ipp-l1-s1 ipp-l1-s2 ipp-l1-s3 ipp-l1-s4 ipp-l1-fun'); a.draw('ipp-l1-w0 ipp-l1-w1 ipp-l1-w2 ipp-l1-w3');
        l1Stage(a, -1, 0);
      }, wait: 3200 },
      { line: L1.at('h2', 's0'), say: f('まずは<b>リクルーター面談</b>。志望動機、適性、希望年収を確認します。ここまで来るのは {n} 人です。', { n: FUN[1][1] }), run: function (a) {
        l1Stage(a, 0, 1);
      }, wait: 3400 },
      { line: L1.at('s1'), say: f('<b>技術面接</b>はその場で解く問題 1 つです。コードを書いて説明できるか。ここに進むのは {n} 人です。', { n: FUN[2][1] }), run: function (a) {
        l1Stage(a, 1, 2);
      }, wait: 3400 },
      { line: L1.at('s2'), say: f('<b>最終面接 (オンサイト)</b> は 1 日に 4–5 回の面接で、今はオンラインも多いです。ここまで来るのは {n} 人だけです。', { n: FUN[3][1] }), run: function (a) {
        l1Stage(a, 2, 3);
      }, wait: 3400 },
      { line: L1.at('s3'), say: '<b>選考会議</b>では、面接官がまず各自でメモを書き、それから証拠を比べます。1 回の楽しい会話だけでは足りません。', run: function (a) {
        l1Stage(a, 3, 3);
      }, wait: 3600 },
      { line: L1.at('s4'), say: f('リファレンス確認のあと、<b>{n} 件のオファー</b>が出ます。ここで候補者は比べて質問する時間を持てます。', { n: FUN[4][1] }), run: function (a) {
        l1Stage(a, 4, 4);
      }, wait: 3400 },
      { line: L1.at('h3', 'f0', 'f1'), say: f('段階ごとに合否が決まります。オファーまで届くのは全体の <b>{p}%</b> だけ。「不合格」は普通のことで、あなたへの評決ではありません。', { p: OVERALL }), run: function (a) {
        FUN.forEach(function (r, j) { if (j) a.text('ipp-l1-v' + j, r[1] + ' · ' + RATE[j] + '%'); });
        a.show('ipp-l1-all'); a.flash('ipp-l1-all');
      }, wait: 3800 },
      { line: L1.at('h4', 'w0', 'w1'), say: 'だから各回で何を見るかをリクルーターに聞き、<b>段階ごとに準備</b>しましょう。', run: function (a) {
        a.show('ipp-l1-help');
      }, wait: 3200 },
      { say: '段階を知り、<b>それぞれに備える</b>。', run: function (a) {
        a.show('ipp-l1-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. STAR Stories ======================= */
  var L2 = notes([
    ['h', '# STAR で話す'],
    ['why', '面接官が探すのは過去の行動という証拠'],
    ['', ''],
    ['h2', '# 4 つの部分'],
    ['s', 'S · 状況: 短い背景'],
    ['t', 'T · 課題: あなたの目標や責任'],
    ['a', 'A · 行動: あなたがしたこと (「私は」と言う)'],
    ['r', 'R · 結果: 成果を数字で'],
    ['', ''],
    ['h3', '# 時間配分 (約 2 分)'],
    ['m0', '- 状況 + 課題: 短く、30 秒未満'],
    ['m1', '- 行動: 少なくとも半分の時間'],
    ['m2', '- 結果: 数字と、学んだこと'],
    ['', ''],
    ['h4', '# 深掘りの質問に備える'],
    ['u0', '- 「次はどうしますか?」'],
    ['u1', '- 「原因はどう見つけましたか?」']
  ], 'star-stories');
  var WEAK = [70, 20, 20, 0], STRONG = [15, 10, 60, 20], PX = 4;
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var A_SHARE = Math.round(STRONG[2] / sum(STRONG) * 100);
  var STORY = { peak: 9, roll: 6, after: 0.5, fix: 10 };
  if (sum(WEAK) !== 110 || sum(STRONG) !== 105 || A_SHARE !== 57 || STRONG[0] + STRONG[1] >= 30 || STORY.roll >= STORY.fix) throw new Error('star-stories: data drifted');
  var LET = ['S', 'T', 'A', 'R'], STONE = ['blue', 'purple', 'green', 'amber'];
  var PART = ['状況', 'タスク', '行動', '結果'];
  var BODY = [
    f('金曜のリリース。決済エラーが {p}% に急増しました。', { p: STORY.peak }),
    '私は当番でした。目標は、決済をすぐに元に戻すことです。',
    f('{m} 分でロールバックし、設定値の漏れを見つけ、テストとアラートを追加しました。', { m: STORY.roll }),
    f('{m} 分以内にエラーは {p}% 未満になり、同じバグは二度と出ませんでした。', { p: STORY.after, m: STORY.fix })
  ];
  var segs = function (p, r) {
    return r.map(function (v, i) {
      return v ? '<i class="ipp-seg ' + STONE[i] + ' hidden" id="ipp-l2-' + p + i + '" style="width:' + (v * PX) + 'px">' + LET[i] + '</i>' : '';
    }).join('');
  };
  S.push({
    level: 'core', id: 'star-stories', title: 'STAR で話す', pillar: '行動面接', file: 'star-stories.md',
    tag: '「…した経験を教えてください」には<b>状況、課題、行動、結果</b>で答え、時間の大半を行動に使います。',
    code: L2.code,
    html:
      I('ipp-l2-q', 20, 16, '<div class="hd">面接官</div><div class="ipp-q">「本番環境の問題に対応した経験を教えてください。」</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l2-weak', 20, 100, '<div class="hd">Ren の最初の答え</div><div class="ipp-t">「ええと、うちのシステムはかなり古くて、チームでも何か月も話題になっていて、サービスもたくさんあって、そもそもの経緯は…」</div>', { w: 760, cls: 'card red hidden' }) +
      LET.map(function (l, i) {
        return I('ipp-l2-c' + i, 20 + i * 194, 100, '<div class="hd"><em>' + l + '</em>' + PART[i] + '</div><div class="ipp-t" id="ipp-l2-b' + i + '">…</div>', { w: 178, cls: 'card ipp-star ' + STONE[i] + ' hidden' });
      }).join('') +
      I('ipp-l2-time', 20, 230, '<div class="hd">2 分の使い方</div>' +
        '<div class="ipp-trow hidden" id="ipp-l2-rw"><span>最初の答え</span><div class="ipp-stack">' + segs('w', WEAK) + '</div><b>' + sum(WEAK) + ' s</b></div>' +
        '<div class="ipp-trow hidden" id="ipp-l2-rs"><span>STAR の答え</span><div class="ipp-stack">' + segs('s', STRONG) + '</div><b id="ipp-l2-ts">' + sum(STRONG) + ' s</b></div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l2-share', 560, 236, f('行動 = 答えの {p}%', { p: A_SHARE }), { cls: 'ipp-tag green hidden' }) +
      I('ipp-l2-fu', 20, 360, '<div class="ipp-chips"><span class="chip purple">? 次はどうするか</span><span class="chip purple">? 原因をどう見つけたか</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l2-moral', '前置きは短く、行動は長く、結果は数字で'),
    steps: [
      { line: L2.at('h', 'why'), say: '<b>行動面接の質問</b>は、実際の過去の出来事を聞きます。面接官は、以前にしたことを、これからすることの証拠として使います。', run: function (a) {
        a.show('ipp-l2-q'); a.flash('ipp-l2-q');
      }, wait: 3400 },
      { line: L2.at('h3'), say: f('Ren の最初の答えは背景に <b>{s} 秒</b>使います。{t} 秒たっても、面接官には Ren が何をしたかわかりません。', { s: WEAK[0], t: sum(WEAK) }), run: function (a) {
        a.show('ipp-l2-weak ipp-l2-time ipp-l2-rw ipp-l2-w0 ipp-l2-w1 ipp-l2-w2');
      }, wait: 3800 },
      { line: L2.at('h2'), say: '<b>STAR</b> は答えに形を与えます。状況、課題、行動、結果です。', run: function (a) {
        a.hide('ipp-l2-weak'); a.show('ipp-l2-c0 ipp-l2-c1 ipp-l2-c2 ipp-l2-c3 ipp-l2-rs');
      }, wait: 3000 },
      { line: L2.at('s', 'm0'), say: f('<b>状況</b>: 背景を 1–2 文で。約 {n} 秒です。', { n: STRONG[0] }), run: function (a) {
        a.set('ipp-l2-b0', BODY[0]); a.show('ipp-l2-s0');
      }, wait: 3200 },
      { line: L2.at('t', 'm0'), say: f('<b>課題</b>: あなたが何に責任を持っていたか。約 {n} 秒です。', { n: STRONG[1] }), run: function (a) {
        a.set('ipp-l2-b1', BODY[1]); a.show('ipp-l2-s1');
      }, wait: 3000 },
      { line: L2.at('a', 'm1'), say: f('<b>行動</b>が中心です。<b>あなた</b>がしたことを約 {n} 秒。「私たちは」ではなく「私は」と言えば、あなたの手柄として評価されます。', { n: STRONG[2] }), run: function (a) {
        a.set('ipp-l2-b2', BODY[2]); a.show('ipp-l2-s2'); a.add('ipp-l2-c2', 'ipp-now');
      }, wait: 3800 },
      { line: L2.at('r', 'm2'), say: '<b>結果</b>: 成果を数字で。学んだこと・変えたことも添えます。', run: function (a) {
        a.rm('ipp-l2-c2', 'ipp-now'); a.set('ipp-l2-b3', BODY[3]); a.show('ipp-l2-s3');
      }, wait: 3400 },
      { line: L2.at('h3', 'm1'), say: f('長さはほぼ同じ ({a} 秒と {b} 秒) でも、形がまったく違います。行動が答えの <b>{p}%</b> になりました。', { a: sum(STRONG), b: sum(WEAK), p: A_SHARE }), run: function (a) {
        a.show('ipp-l2-share'); a.flash('ipp-l2-s2');
      }, wait: 3800 },
      { line: L2.at('h4', 'u0', 'u1'), say: '<b>深掘りの質問</b>を予想しましょう。話が本当かを確かめるので、裏にある細部まで把握しておきます。', run: function (a) {
        a.show('ipp-l2-fu');
      }, wait: 3200 },
      { say: '前置きは短く、<b>行動は長く</b>、結果は数字で。', run: function (a) {
        a.show('ipp-l2-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Solving Out Loud ======================= */
  var L3 = notes([
    ['h', '# 声に出して解く'],
    ['why', '見られるのはコードだけでなく考え方'],
    ['', ''],
    ['h2', '# 45 分の進め方'],
    ['p0', '- 確認 (5 分): 入力、境界条件、出力'],
    ['p1', '- 例: 小さなケースを手で解く'],
    ['p2', '- 方針 (10 分): まず総当たり、次に改善'],
    ['p3', '- コード (20 分): 各部分の役割を言う'],
    ['p4', '- テスト (5 分): 自分の例、次に境界条件'],
    ['', ''],
    ['h3', '# 例: 合計が目標になる 2 つの注文'],
    ['e0', '- 総当たり: すべての組を調べる、O(n²)'],
    ['e1', '- よりよい方法: 見た値をハッシュマップに覚える、O(n)'],
    ['', ''],
    ['h4', '# 習慣'],
    ['b0', '- 自信がなくても声に出して考える'],
    ['b1', '- 思い込む前に質問する']
  ], 'solve-out-loud');
  var PH = [['導入', 5, 'gray'], ['確認', 5, 'purple'], ['方針', 10, 'blue'], ['コード', 20, 'green'], ['テスト', 5, 'amber']];
  var MIN_PX = 15, TOTAL_MIN = PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var ARR = [12, 7, 30, 18], TARGET = 25;
  var PAIRS = ARR.length * (ARR.length - 1) / 2;
  /* brute force answer */
  var BF = null;
  for (var i3 = 0; i3 < ARR.length && !BF; i3++) for (var j3 = i3 + 1; j3 < ARR.length; j3++) if (ARR[i3] + ARR[j3] === TARGET) { BF = [i3, j3]; break; }
  /* hash-map walk: what is seen after each element, and where it stops */
  var WALK = [], seen = {}, HM = null;
  ARR.forEach(function (x, i) {
    if (HM) return;
    var need = TARGET - x;
    if (need in seen) HM = [seen[need], i];
    else seen[x] = i;
    WALK.push({ x: x, need: need, hit: !!HM });
  });
  if (TOTAL_MIN !== 45 || PAIRS !== 6 || !BF || BF.join() !== '1,3' || !HM || HM.join() !== BF.join() || WALK.length !== 4) throw new Error('solve-out-loud: data drifted');
  var arrBoxes = function (p) {
    return '<div class="ipp-arr">' + ARR.map(function (v, i) { return '<span id="ipp-l3-' + p + i + '">' + v + '</span>'; }).join('') + '</div>' +
      '<div class="ipp-idx">' + ARR.map(function (v, i) { return '<span>[' + i + ']</span>'; }).join('') + '</div>';
  };
  var PANELS = [
    '<div class="hd">確認: まず質問</div>' + li('ipp-l3-q0', '合計額はマイナスになりますか?') + li('ipp-l3-q1', '組は必ずちょうど 1 つですか?') + li('ipp-l3-q2', '位置と値のどちらを返しますか?'),
    '<div class="hd">' + f('例: 目標 = {t}', { t: TARGET }) + '</div>' + arrBoxes('e') +
      '<div class="ipp-t" style="margin-top:10px">' + f('{a} + {b} = {t} → 位置 {i} と {j}', { a: ARR[BF[0]], b: ARR[BF[1]], t: TARGET, i: BF[0], j: BF[1] }) + '</div>',
    '<div class="hd">方針: まず総当たり</div>' + li('ipp-l3-bf0', f('すべての組を調べる: {n} 個 → {p} 組', { n: ARR.length, p: PAIRS })) +
      li('ipp-l3-bf1', '時間: O(n²)。大きなリストには遅すぎる。') + li('ipp-l3-bf2', '声に出し、それからよりよい方法を探す。'),
    '<div class="hd">改善: 見た値のハッシュマップ</div>' + arrBoxes('h') +
      '<div class="ipp-t" style="margin-top:8px" id="ipp-l3-need">…</div><div class="ipp-chips" style="margin-top:6px" id="ipp-l3-seen"></div>',
    '<div class="hd">コード: 各部分を説明する</div><div class="ipp-code">' +
      ['for i, x in enumerate(totals):', '    need = target - x', '    if need in seen:', '        return seen[need], i', '    seen[x] = i']
        .map(function (c, i) { return '<span id="ipp-l3-k' + i + '">' + c + '</span>'; }).join('') + '</div>',
    '<div class="hd">テスト: 例、次に境界条件</div>' + li('ipp-l3-t0', f('[{a}], {t} → ({i}, {j}) ✓', { a: ARR.join(', '), t: TARGET, i: HM[0], j: HM[1] })) +
      li('ipp-l3-t1', '空のリスト →「組なし」 ✓') + li('ipp-l3-t2', '[5, 5], 10 → (0, 1): 重複も OK ✓')
  ];
  var SIG = ['コミュニケーション', '問題解決', 'コーディング', 'テスト'];
  var l3Panel = function (a, k) { PANELS.forEach(function (p, i) { if (i === k) a.rm('ipp-l3-p' + i, 'ipp-off'); else a.add('ipp-l3-p' + i, 'ipp-off'); }); a.flash('ipp-l3-left'); };
  var l3Sig = function (a, n, t) { tone(a, 'ipp-l3-g' + n, t); a.text('ipp-l3-gv' + n, t === 'green' ? '✓' : t === 'amber' ? '~' : '·'); };
  var seenChips = function (k) {
    var out = [];
    for (var i = 0; i <= k; i++) if (!WALK[i].hit) out.push('<span class="chip blue">' + WALK[i].x + ' → [' + i + ']</span>');
    return out.join('');
  };
  var walkTo = function (a, k) {
    ARR.forEach(function (v, i) { a.rm('ipp-l3-h' + i, 'ipp-cur ipp-win'); });
    a.add('ipp-l3-h' + k, WALK[k].hit ? 'ipp-win' : 'ipp-cur');
    if (WALK[k].hit) a.add('ipp-l3-h' + HM[0], 'ipp-win');
    a.text('ipp-l3-need', WALK[k].hit
      ? f('{x}: 必要なのは {n}、[{i}] で見た → 答え ({i}, {j})', { x: WALK[k].x, n: WALK[k].need, i: HM[0], j: HM[1] })
      : f('{x}: 必要なのは {n}、まだ見ていない → {x} を覚える', { x: WALK[k].x, n: WALK[k].need }));
    a.text('ipp-l3-seen', seenChips(k));
  };
  S.push({
    level: 'core', id: 'solve-out-loud', title: '声に出して解く', pillar: 'コーディング', file: 'solve-out-loud.md',
    tag: 'コーディング面接で評価されるのは<b>考え方</b>です。確認、方針、コード、テストを、すべて声に出して。',
    code: L3.code,
    html:
      I('ipp-l3-tl', 20, 14, '<div class="hd">' + f('{m} 分のコーディング面接', { m: TOTAL_MIN }) + '</div><div class="ipp-stack">' +
        PH.map(function (p, i) { return '<i class="ipp-seg ' + p[2] + ' hidden" id="ipp-l3-s' + i + '" style="width:' + (p[1] * MIN_PX) + 'px">' + f('{k} {m}', { k: p[0], m: p[1] }) + '</i>'; }).join('') +
        '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l3-left', 20, 112, PANELS.map(function (p, i) { return '<div class="ipp-off" id="ipp-l3-p' + i + '">' + p + '</div>'; }).join(''), { w: 470, cls: 'card blue hidden' }) +
      I('ipp-l3-sig', 510, 112, '<div class="hd">面接官のメモ</div>' +
        SIG.map(function (s, n) { return '<div class="ipp-li gray" id="ipp-l3-g' + n + '" style="display:flex;justify-content:space-between"><span>' + s + '</span><b id="ipp-l3-gv' + n + '">·</b></div>'; }).join(''),
        { w: 270, cls: 'card gray hidden' }) +
      I('ipp-l3-done', 510, 300, '4 つのシグナルすべて ✓', { cls: 'ipp-tag green hidden' }) +
      moral('ipp-l3-moral', '声に出して考える: 過程こそが答え'),
    steps: [
      { line: L3.at('h', 'why', 'h2'), say: f('コーディング面接は約 <b>{m} 分</b>です。面接官は「動いたか」だけでなく、4 つのシグナルについてメモを取ります。', { m: TOTAL_MIN }), run: function (a) {
        a.show('ipp-l3-tl ipp-l3-sig');
      }, wait: 3400 },
      { line: L3.at('p0'), say: f('短い導入のあと、約 {m} 分かけて<b>確認</b>します。入力、境界条件、何を返すかです。', { m: PH[1][1] }), run: function (a) {
        a.show('ipp-l3-s0 ipp-l3-s1 ipp-l3-left'); l3Panel(a, 0); l3Sig(a, 0, 'amber');
      }, wait: 3600 },
      { line: L3.at('p1', 'h3'), say: f('<b>小さな例</b>を手で解きます: {a} + {b} = {t}。これで問題の理解がそろいます。', { a: ARR[BF[0]], b: ARR[BF[1]], t: TARGET }), run: function (a) {
        l3Panel(a, 1); a.add('ipp-l3-e' + BF[0] + ' ipp-l3-e' + BF[1], 'ipp-win'); l3Sig(a, 0, 'green');
      }, wait: 3600 },
      { line: L3.at('p2', 'e0'), say: f('<b>方針</b>: まず総当たりを言います。{p} 組すべてを調べれば解けますが、O(n²) です。', { p: PAIRS }), run: function (a) {
        a.show('ipp-l3-s2'); l3Panel(a, 2); l3Sig(a, 1, 'amber');
      }, wait: 3600 },
      { line: L3.at('e1'), say: '次に改善します。1 回だけ走査し、<b>見たものをハッシュマップに覚えます</b>。これで O(n) です。', run: function (a) {
        l3Panel(a, 3);
        WALK.forEach(function (w, k) { a.later(700 * k, function () { walkTo(a, k); }); });
        l3Sig(a, 1, 'green');
      }, wait: 4400 },
      { line: L3.at('p3', 'b0'), say: f('約 {m} 分で<b>コード</b>を書き、各行の役割を言います。沈黙は考えを隠してしまいます。', { m: PH[3][1] }), run: function (a) {
        a.show('ipp-l3-s3'); l3Panel(a, 4);
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(450 * k, function () { a.rm('ipp-l3-k0 ipp-l3-k1 ipp-l3-k2 ipp-l3-k3 ipp-l3-k4', 'ipp-hit'); a.add('ipp-l3-k' + k, 'ipp-hit'); }); });
        l3Sig(a, 2, 'green');
      }, wait: 3600 },
      { line: L3.at('p4'), say: '言われる前に<b>テスト</b>します。自分の例を手で追い、次に境界条件です。', run: function (a) {
        a.show('ipp-l3-s4'); l3Panel(a, 5); l3Sig(a, 3, 'green');
      }, wait: 3400 },
      { line: L3.at('h4', 'b0', 'b1'), say: 'どの段階も面接官に<b>証拠</b>を渡しました。思い込む前に質問し、自信がなくても話し続けましょう。', run: function (a) {
        a.show('ipp-l3-done'); a.flash('ipp-l3-sig');
      }, wait: 3400 },
      { say: '声に出して考える: <b>過程こそが答え</b>。', run: function (a) {
        a.show('ipp-l3-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hiring-loop': {
      facts: [
        ['リクルーター面談', '志望動機、経歴、希望年収、時期についての短い面談'],
        ['技術面接', 'その場で解く問題 1 つ。共有エディタを使うことが多く、約 45–60 分'],
        ['最終面接 (オンサイト)', '1 日に複数の面接。それぞれ 1 人の面接官が 1 つのスキルを担当'],
        ['選考会議', '面接官が書いたメモを共有して決める。最終決定は採用担当マネージャーのことが多い'],
        ['バーレイザー', '一部の会社で、チーム外から参加して採用基準を守る面接官']
      ],
      pitfalls: [
        '各回で何を見るかを聞かずに「全般的に」準備する。',
        'リクルーター面談を雑談扱いする: そこで終わることもある。',
        '1 回の不合格を力不足の証拠と受け取る。ファネルはほとんどの人を落とす。'
      ],
      uses: [
        '応募の前に、会社ごとの段階を簡単な表にまとめる。',
        '各回のあと、覚えているうちに質問を書き留める。'
      ],
      interview: [
        { q: '選考プロセスについて質問はありますか?', a: '何回の面接があり、それぞれ何を見るのか、いつ頃連絡がもらえるかを聞きます。' },
        { q: '希望年収はいくらですか?', a: '調べた範囲で答えるか、先に職位の給与レンジを聞きます。待遇全体を重視していると伝えます。' }
      ]
    },
    'star-stories': {
      facts: [
        ['STAR', '状況、課題、行動、結果: 過去の出来事を答える型'],
        ['行動面接の質問', '「…した経験を教えてください」: 理論ではなく実例を求める'],
        ['コンピテンシー', '質問が探している力。例: 主体性、対立への対応、学ぶ力'],
        ['深掘りの質問', '話が本当で、本人のものかを確かめる追加の質問']
      ],
      pitfalls: [
        '背景が長く行動が短い: 面接官にはあなたが何をしたか見えない。',
        'ずっと「私たちは」と言い、自分の役割が見えない。',
        '結果がない、または数字も学びもない結果。',
        '話を作る・盛る: 深掘りの質問ですぐにばれる。'
      ],
      uses: [
        'まず各話を短い 4 行で書き、次に約 2 分で声に出して練習する。',
        '強い話 1 つを、強調する部分を変えて複数の質問に使い回す。'
      ],
      interview: [
        { q: 'ミスをした経験を教えてください。', a: '本当のミスを選び、1 文で認め、直し方に大半の時間を使い、何を変えたかで締めます。' },
        { q: 'あなたの役割は正確には何でしたか?', a: '自分の判断と行動をはっきり言い、他の人の分はその人の手柄にします。' }
      ]
    },
    'solve-out-loud': {
      facts: [
        ['確認', 'コードを書く前に、入力サイズ、境界条件、出力形式を聞く'],
        ['総当たり', '単純で遅い解法。解けることを示すため最初に言う'],
        ['Big-O', '入力サイズに対する時間やメモリの増え方。例: O(n) と O(n²)'],
        ['ハッシュマップ', 'キー → 値の検索が平均でほぼ定数時間'],
        ['ドライラン', '小さな入力で自分のコードを手で追うこと']
      ],
      pitfalls: [
        '最初の 1 分でコードを書き始め、違う問題を解いてしまう。',
        '長い沈黙: 聞こえない思考は面接官も評価できない。',
        'テストせずに「できました」と言う。自分でバグを見つけるのはよいシグナル。'
      ],
      uses: [
        'タイマーを使い、1 人でも声に出して練習する。',
        '練習を 1 回録音し、長い沈黙がないか聞く。'
      ],
      interview: [
        { q: 'あなたの解法の時間計算量は?', a: '時間は O(n): 1 回の走査で、各検索は平均ほぼ定数時間です。マップのために O(n) の追加メモリを使います。' },
        { q: 'どうテストしますか?', a: '与えられた例、空のリスト、条件を満たす組がない場合、重複、負の数です。' }
      ]
    }
  });
})();
