/* Learning How to Learn track — Advanced lessons (level 'adv'): metacognition, learning a language,
 * the Feynman Technique.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: advanced.css (every class and id prefixed ll23-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(who + ': note line not found: ' + arguments[k]);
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
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll23-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll23-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll23-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll23-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll23-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll23-mo ll23-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll23-mo ll23-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll23-mo ll23-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'll23-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'll23-hap ll23-sad'); if (m) a.add(id, 'll23-' + m); };

  /* left-column thought bubble: a tall box whose bubble sits at the bottom, tail pointing down at the figure */
  var LBUB = function (id) { return I(id, 16, 24, '', { w: 210, h: 226, cls: 'll23-bw hidden' }); };
  var lsay = function (a, id, html, t) { a.text(id, '<div class="ll23-bub ll23-bc ' + (t || 'gray') + '">' + html + '</div>'); };
  /* free bubble with a tail: bl / br */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'll23-bub ll23-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var head = function (id) { return I(id, 252, 22, '', { w: 370, cls: 'll23-h hidden' }); };
  var tag = function (id, y, cls) { return I(id, 252, y, '', { w: 516, cls: 'll23-tag ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Metacognition ======================= */
  var mcCode = [
    '# メタ認知 · 自分の考え方について考える',
    '計画 → モニタリング → 評価：前・最中・後',
    '',
    '# 知っているつもりの錯覚',
    '- 読み返しはすらすら感じるが、流暢さ ≠ 記憶',
    '- 答えの再認 ≠ 答えの想起',
    '',
    '# キャリブレーション：予測してから確認',
    '- 答える前に、自信度を 1–5 で付ける',
    '- 自信度と実際の結果を比べる',
    '- 過信：自信があったのに不正解 → ここを最初に学習',
    '- 判断は後で、記憶から行う（読んだ直後ではなく）',
    '',
    '# 学習中にモニタリングする',
    '- 自問：「メモなしでこれを説明できるか？」',
    '- トピックを赤 / 黄 / 緑で色分けする',
    '',
    '# 評価して調整する',
    '- 次のセッションは主に赤のトピックに充てる',
    '- 時間を増やすだけでなく、方法を変える'
  ];
  var mcAt = finder(mcCode, 'metacognition');
  /* illusion of knowing: how well it feels vs what was recalled (percent) */
  var MC_FEEL = 90, MC_RECALL = 40;
  if (!(MC_FEEL > MC_RECALL)) throw new Error('metacognition: fluency data');
  /* recognise vs recall: the median of 3, 7, 9, 20 */
  var MC_SET = [3, 7, 9, 20];
  var MC_MEDIAN = (MC_SET[1] + MC_SET[2]) / 2, MC_MEAN = sum(MC_SET) / MC_SET.length;
  if (MC_MEDIAN !== 8 || MC_MEAN !== 9.75) throw new Error('metacognition: median data');
  /* calibration: 8 quiz questions, confidence 1–5 and result (1 = right) */
  var MC_CONF = [5, 4, 5, 2, 4, 5, 1, 4];
  var MC_RES = [1, 1, 0, 1, 1, 0, 0, 0];
  var MC_PRED = sum(MC_CONF) / 5, MC_ACT = sum(MC_RES);
  var MC_OVER = range(8).filter(function (k) { return MC_CONF[k] >= 4 && !MC_RES[k]; });
  var MC_UNDER = range(8).filter(function (k) { return MC_CONF[k] <= 2 && MC_RES[k]; });
  if (MC_PRED !== 6 || MC_ACT !== 4 || MC_OVER.length !== 3 || MC_UNDER.length !== 1) throw new Error('metacognition: calibration data');
  /* topics: [name, self-test score out of 3]; 3 = green, 2 = amber, 0–1 = red */
  var MC_TOP = [['平均', 3], ['中央値', 3], ['標準偏差', 2], ['p-values', 0], ['回帰', 1]];
  var mcTone = function (s) { return s === 3 ? 'green' : s === 2 ? 'amber' : 'red'; };
  var mcWord = { green: '緑 · 理解できた', amber: '黄 · あやふや', red: '赤 · まだ' };
  /* next session: minutes and method by status */
  var MC_MIN = { red: 20, amber: 10, green: 5 };
  var MC_HOW = { red: 'ゼロから説明 + 新しい問題', amber: '練習問題', green: '簡単な小テストだけ' };
  var MC_TOTAL = sum(MC_TOP.map(function (t) { return MC_MIN[mcTone(t[1])]; }));
  if (MC_TOTAL !== 60) throw new Error('metacognition: plan data');

  var mcMeter = function (k, label, t) {
    return '<div class="ll23-mrow ' + t + '"><span>' + label + '</span><i class="ll23-track"><i id="ll23-a-f' + k + '" class="ll23-fill" style="width:0%"></i></i><b id="ll23-a-v' + k + '">0%</b></div>';
  };
  var mcTable = '<div class="hd">統計クイズ · 先に自信度、次に答え合わせ</div><div class="ll23-grid">' +
    '<span class="ll23-gl">問題</span>' + range(8).map(function (k) { return '<span class="ll23-gh">Q' + (k + 1) + '</span>'; }).join('') +
    '<span class="ll23-gl">自信度（1–5）</span>' + range(8).map(function (k) { return '<span id="ll23-a-c' + k + '" class="ll23-gc">' + MC_CONF[k] + '</span>'; }).join('') +
    '<span class="ll23-gl">結果</span>' + range(8).map(function (k) { return '<span id="ll23-a-r' + k + '" class="ll23-gc ll23-gr">?</span>'; }).join('') +
    '</div>';
  var mcRag = '<div class="hd">セルフテスト · 各トピック 3 問</div>' + MC_TOP.map(function (t) {
    var tn = mcTone(t[1]);
    return '<div class="ll23-rag"><span class="ll23-rn">' + t[0] + '</span><span class="ll23-dots">' +
      range(3).map(function (k) { return '<i class="' + (k < t[1] ? 'll23-ok' : 'll23-no') + '">' + (k < t[1] ? '✓' : '✗') + '</i>'; }).join('') +
      '</span><span class="chip ' + tn + '">' + mcWord[tn] + '</span></div>';
  }).join('');
  var mcPlan = '<div class="hd">次のセッション · ' + MC_TOTAL + ' 分</div>' + MC_TOP.map(function (t) {
    var tn = mcTone(t[1]), m = MC_MIN[tn];
    return '<div class="ll23-prow ' + tn + '"><span class="ll23-rn">' + t[0] + '</span><i class="ll23-pbar" style="width:' + (m * 5) + 'px"></i><b>' + m + ' 分</b><small>' + MC_HOW[tn] + '</small></div>';
  }).join('');

  var MC_ALL = ['ll23-a-h', 'll23-a-mia', 'll23-a-bub', 'll23-a-p0', 'll23-a-p1', 'll23-a-p2', 'll23-a-lp', 'll23-a-met', 'll23-a-t1',
    'll23-a-rc0', 'll23-a-rc1', 'll23-a-tab', 'll23-a-sum', 'll23-a-d0', 'll23-a-d1', 'll23-a-rag', 'll23-a-plan', 'll23-a-moral'];
  var MC_CYCLE = 'll23-a-p0 ll23-a-p1 ll23-a-p2 ll23-a-lp';
  var mcWires = function (a, on) {
    var w = ['ll23-a-w0', 'll23-a-w1', 'll23-a-w2'];
    if (on) a.draw(w); else a.rm(w, 'drawn');
  };
  var mcResults = function (a, show) {
    range(8).forEach(function (k) {
      var id = 'll23-a-r' + k, cid = 'll23-a-c' + k;
      a.rm(cid, 'll23-over ll23-under');
      if (!show) { a.text(id, '?'); tone(a, id, null); return; }
      a.text(id, MC_RES[k] ? '✓' : '✗'); tone(a, id, MC_RES[k] ? 'green' : 'red');
      if (MC_OVER.indexOf(k) !== -1) a.add(cid, 'll23-over');
      if (MC_UNDER.indexOf(k) !== -1) a.add(cid, 'll23-under');
    });
  };
  var mcOverList = MC_OVER.map(function (k) { return 'Q' + (k + 1); }).join(', ');

  S.push({
    level: 'adv', id: 'metacognition', title: 'メタ認知（自分が何を知っているかを知る）', pillar: 'メタ認知', file: 'metacognition.md',
    tag: '学習を計画・モニタリング・評価し、自分の自信度と実際の出来を照らし合わせます。',
    code: mcCode.join('\n'),
    html: svg(
        wire('ll23-a-w0', 'M402 132 L428 132') +
        wire('ll23-a-w1', 'M582 132 L608 132') +
        wire('ll23-a-w2', 'M687 186 C687 252 327 252 327 190')) +
      head('ll23-a-h') +
      LBUB('ll23-a-bub') +
      fig('ll23-a-mia', 89, 262, 'Mia', '統計を学ぶ学生', 'blue') +
      I('ll23-a-p0', 252, 80, '<b>計画</b><span>前</span><small>目標は？ どの方法で？</small>', { w: 150, h: 104, cls: 'll23-tile blue hidden' }) +
      I('ll23-a-p1', 432, 80, '<b>モニタリング</b><span>最中</span><small>本当に分かっている？</small>', { w: 150, h: 104, cls: 'll23-tile amber hidden' }) +
      I('ll23-a-p2', 612, 80, '<b>評価</b><span>後</span><small>何がうまくいった？ 次は？</small>', { w: 150, h: 104, cls: 'll23-tile green hidden' }) +
      I('ll23-a-lp', 397, 252, '毎回の学習で繰り返す', { w: 220, cls: 'll23-lab ll23-c gray hidden' }) +
      I('ll23-a-met', 252, 76, '<div class="hd">第 4 章を 3 回読み返した後</div>' +
        mcMeter(0, '分かった気がする', 'blue') + mcMeter(1, '白紙に思い出せた', 'red'), { w: 516, cls: 'card gray hidden' }) +
      tag('ll23-a-t1', 268) +
      I('ll23-a-rc0', 252, 76, '<div class="hd">再認</div><div class="ll23-p">中央値はどれ？ データ： ' + MC_SET.join(', ') + '?</div>' +
        '<div class="row"><span class="chip green">a) ' + MC_MEDIAN + ' ✓</span><span class="chip gray">b) ' + MC_MEAN + '</span></div>' +
        '<div class="ll23-foot">簡単に感じる：答えが目の前にある</div>', { w: 245, h: 170, cls: 'card green hidden' }) +
      I('ll23-a-rc1', 517, 76, '<div class="hd">想起</div><div class="ll23-p">中央値はどう求める？（選択肢なし）</div>' +
        '<div class="ll23-blank"></div><div class="ll23-blank"></div>' +
        '<div class="ll23-foot">難しい：記憶から引き出す必要がある</div>', { w: 245, h: 170, cls: 'card amber hidden' }) +
      I('ll23-a-tab', 252, 64, mcTable, { w: 516, cls: 'card gray hidden' }) +
      I('ll23-a-sum', 252, 214, '', { w: 516, cls: 'll23-row hidden' }) +
      I('ll23-a-d0', 252, 76, '<div class="hd">読んだ直後</div>' +
        '<div class="ll23-li">内容がまだ短期記憶に新しく残っている。</div>' +
        '<div class="ll23-li">自信度：高い。</div>' +
        '<div class="ll23-li">来週どうかはほとんど分からない。</div>', { w: 245, h: 172, cls: 'card amber hidden' }) +
      I('ll23-a-d1', 517, 76, '<div class="hd">1 日後、記憶から</div>' +
        '<div class="ll23-li">長期記憶に残ったものだけが出てくる。</div>' +
        '<div class="ll23-li">自信度：実際により近い。</div>' +
        '<div class="ll23-li">何を復習すべきかの良い目安になる。</div>', { w: 245, h: 172, cls: 'card green hidden' }) +
      I('ll23-a-rag', 252, 64, mcRag, { w: 516, cls: 'card gray hidden' }) +
      I('ll23-a-plan', 252, 64, mcPlan, { w: 516, cls: 'card gray hidden' }) +
      moral('ll23-a-moral', '自分が知っていることを知り、知らないことに時間を使おう'),
    steps: [
      { line: mcAt('計画 →'), say: '<b>メタ認知</b>とは、自分の考え方について考えることです。自分の学習を<b>計画</b>し、<b>モニタリング</b>し、<b>評価</b>します。', run: function (a) {
        a.text('ll23-a-h', '自分の学習を自分で舵取りする');
        lsay(a, 'll23-a-bub', '各セッションの前・最中・後に、自分に 1 つ質問します。', 'blue');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ' + MC_CYCLE);
        mcWires(a, true); mood(a, 'll23-a-mia', null);
      }, wait: 3600 },
      { line: mcAt('読み返し'), say: '読み返すと、そのページは<b>見慣れた</b>ものに感じられます。しかし、すらすら読めることと<b>思い出せる</b>ことは同じではありません。', run: function (a) {
        a.text('ll23-a-h', '知っているつもりの錯覚');
        lsay(a, 'll23-a-bub', '3 回も読んだ。もう分かってる！', 'blue');
        a.text('ll23-a-t1', '<b>流暢さ ≠ 記憶</b> · 読みやすいことと、思い出せることは別');
        tone(a, 'll23-a-t1', 'amber');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-met ll23-a-t1');
        mcWires(a, false); mood(a, 'll23-a-mia', 'hap');
        a.later(250, function () {
          a.css('ll23-a-f0', 'width', MC_FEEL + '%'); a.text('ll23-a-v0', MC_FEEL + '%');
          a.css('ll23-a-f1', 'width', MC_RECALL + '%'); a.text('ll23-a-v1', MC_RECALL + '%');
        });
      }, wait: 3800 },
      { line: mcAt('再認'), say: '正しい選択肢を見つけるのは<b>再認</b>です。白紙から答えを出すのは<b>想起</b>で、試験や実際の仕事で求められるのはこちらです。', run: function (a) {
        a.text('ll23-a-h', '再認 ≠ 想起');
        lsay(a, 'll23-a-bub', '選択問題は簡単だったのに…白紙は無理だった。', 'blue');
        a.text('ll23-a-t1', '試験や実際の仕事では、再認だけでなく<b>想起</b>が求められる');
        tone(a, 'll23-a-t1', 'gray');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-rc0 ll23-a-rc1 ll23-a-t1');
        mood(a, 'll23-a-mia', 'sad');
      }, wait: 3800 },
      { line: mcAt('自信度を'), say: '<b>キャリブレーション</b>のために、各回答を確認する<b>前に</b>、どれくらい自信があるかを 1–5 で付けます。', run: function (a) {
        a.text('ll23-a-h', 'キャリブレーション：まず予測');
        lsay(a, 'll23-a-bub', '答え合わせの前に、自信度を書いておきます。', 'blue');
        mcResults(a, false);
        a.text('ll23-a-sum', '<span class="chip blue">自分の予測： ' + MC_PRED.toFixed(1) + ' / 8 問正解</span>');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-tab ll23-a-sum');
        mood(a, 'll23-a-mia', null);
      }, wait: 3600 },
      { line: mcAt('自信度と実際', '過信'), say: 'では比べてみましょう。<b>自信があったのに不正解</b>だった問題が、隠れた弱点です。そこから先に学習します。', run: function (a) {
        a.text('ll23-a-h', 'それから確認');
        lsay(a, 'll23-a-bub', '自信があった ' + mcOverList + ' が、不正解でした。', 'red');
        mcResults(a, true);
        a.text('ll23-a-sum', '<span class="chip blue">予測 ' + MC_PRED.toFixed(1) + ' / 8</span><span class="chip gray">実際 ' + MC_ACT + ' / 8</span>' +
          '<span class="chip red">過信 ×' + MC_OVER.length + '</span><span class="chip purple">自信不足 ×' + MC_UNDER.length + '</span>');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-tab ll23-a-sum');
        mood(a, 'll23-a-mia', 'sad');
      }, wait: 4200 },
      { line: mcAt('判断は後で'), say: '学習の出来は、<b>時間をおいてから</b>記憶だけで判断します。読んだ直後は、何でも分かった気がするからです。', run: function (a) {
        a.text('ll23-a-h', 'いつ自己評価するか');
        lsay(a, 'll23-a-bub', '明日、ノートを開く前に自分をテストしよう。', 'blue');
        a.text('ll23-a-t1', '時間をおいた、何も見ないチェックのほうがずっと正直な指標になる');
        tone(a, 'll23-a-t1', 'green');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-d0 ll23-a-d1 ll23-a-t1');
        mood(a, 'll23-a-mia', null);
      }, wait: 3800 },
      { line: mcAt('自問：', 'トピックを'), say: '学習中は「メモなしでこれを説明できるか？」と問い続け、各トピックを<b>赤・黄・緑</b>で色分けします。', run: function (a) {
        a.text('ll23-a-h', 'モニタリング：信号機');
        lsay(a, 'll23-a-bub', 'p 値をメモなしで説明できる？ …無理。赤。', 'blue');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-rag');
        mood(a, 'll23-a-mia', null);
      }, wait: 3800 },
      { line: mcAt('次のセッション', '方法を変える'), say: '評価：次のセッションは主に<b>赤</b>のトピックに充てます。そして、時間だけでなく学習の<b>やり方</b>も変えます。', run: function (a) {
        a.text('ll23-a-h', '評価して調整する');
        lsay(a, 'll23-a-bub', '分かっていることの読み返しは減らす。分からないことの練習を増やす。', 'green');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-plan');
        mood(a, 'll23-a-mia', 'hap');
      }, wait: 4000 },
      { line: mcAt('計画 →', '方法を変える'), say: '計画、モニタリング、評価を毎回のセッションで。小さく正直なチェックは、何時間もの心地よい読み返しに勝ります。', run: function (a) {
        a.text('ll23-a-h', '自分の学習を自分で舵取りする');
        lsay(a, 'll23-a-bub', 'これで、何が分かっていて何が分かっていないかが分かった。', 'green');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-moral ' + MC_CYCLE);
        mcWires(a, true); mood(a, 'll23-a-mia', 'hap');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Learning a language ======================= */
  var lgCode = [
    '# 言語の学習 · 毎日の 4 つの習慣',
    'インプット · 理解できるものをたくさん聞いて読む',
    '語彙と漢字 · 間隔反復（SRS）',
    'シャドーイング · 音・リズム・高低をまねる',
    'アウトプット · 話して書き、フィードバックをもらう',
    '',
    '# 理解可能なインプット（Krashen）',
    '- 単語の約 95% が分かる教材を選ぶ',
    '- 段階別読み物、ゆっくりしたポッドキャスト、日本語字幕付きの番組',
    '',
    '# 漢字と語彙を SRS で',
    '- 単語は短い文の中で覚える',
    '- カード：漢字 → 読み + 意味 + 例文',
    '- 正解 → 間隔を延ばす。不正解 → 1 日に戻す',
    '',
    '# シャドーイング',
    '- 音声の半歩後ろについて、一緒に声に出す',
    '- 高低アクセントをまねる：箸 hashi vs 橋 hashi',
    '',
    '# フィードバック付きのアウトプット',
    '- 1 日 3 文書いて、添削してもらう',
    '',
    '# JLPT N4 の 1 日の例（45 分）',
    '- SRS 15 · インプット 15 · シャドーイング 10 · 作文 5',
    '- カード枚数だけでなく、インプットの時間を記録する'
  ];
  var lgAt = finder(lgCode, 'language-learning');
  /* the four habits: [key line, label, note, tone] */
  var LG_SK = [
    ['インプット', '聞く・読む', 'たくさん、ほぼ理解できるもの', 'blue'],
    ['SRS', '語彙・漢字', '毎日の短い復習', 'amber'],
    ['シャドーイング', '音と高低', '音声と一緒に声に出す', 'purple'],
    ['アウトプット', '話す・書く', 'フィードバック付き', 'green']
  ];
  /* comprehensible input: 20 words per text; positions of unknown words */
  var LG_TX = [
    { n: '段階別読み物（N4 レベル）', miss: [12], t: 'green', v: 'ちょうどいい' },
    { n: '新聞記事', miss: [2, 5, 8, 11, 15, 18], t: 'red', v: '難しすぎ：1 行ごとに止まる' }
  ];
  var LG_PCT = LG_TX.map(function (x) { return Math.round(100 * (20 - x.miss.length) / 20); });
  if (LG_PCT[0] !== 95 || LG_PCT[1] !== 70) throw new Error('language-learning: coverage data');
  /* SRS gaps in days when you keep getting a card right */
  var LG_GAPS = [1, 3, 7, 16, 35];
  for (var g = 1; g < LG_GAPS.length; g++) if (!(LG_GAPS[g] >= 2 * LG_GAPS[g - 1])) throw new Error('language-learning: SRS gaps');
  /* shadowing wave (bar heights) */
  var LG_WAVE = [8, 18, 26, 14, 6, 22, 30, 24, 10, 4, 16, 28, 20, 12, 6, 20, 26, 18, 8, 4, 14, 24, 16, 6];
  /* daily plan in minutes: [label, minutes, tone] */
  var LG_DAY = [['SRS', 15, 'amber'], ['インプット', 15, 'blue'], ['シャドーイング', 10, 'purple'], ['ライティング', 5, 'green']];
  var LG_DAYMIN = sum(LG_DAY.map(function (d) { return d[1]; })), LG_WEEK = LG_DAYMIN * 7;
  if (LG_DAYMIN !== 45 || LG_WEEK !== 315) throw new Error('language-learning: plan data');
  var LG_DAYS = ['月', '火', '水', '木', '金', '土', '日'];

  var lgCov = '<div class="hd">既に知っている単語はどれくらい？</div>' + LG_TX.map(function (x, i) {
    return '<div class="ll23-cov"><span class="ll23-rn">' + x.n + '</span><span class="ll23-sq">' +
      range(20).map(function (k) { return '<i class="' + (x.miss.indexOf(k) === -1 ? 'll23-kn' : 'll23-un') + '"></i>'; }).join('') +
      '</span><b class="' + x.t + '">' + LG_PCT[i] + '%</b><span class="chip ' + x.t + '">' + x.v + '</span></div>';
  }).join('') + '<div class="ll23-key"><i class="ll23-kn"></i> 知っている単語 <i class="ll23-un"></i> 新しい単語</div>';
  var lgLad = '<div class="hd">自分と一緒にレベルアップするインプット</div>' + [
    ['N5', 'gray', ['絵本', '段階別読み物 L0–1', '初心者向けポッドキャスト']],
    ['N4', 'blue', ['段階別読み物 L2–3', 'ゆっくり話すポッドキャスト', '日本語のやさしい YouTube']],
    ['N3', 'purple', ['日本語字幕付きの番組', 'やさしいニュースサイト', 'マンガ']]
  ].map(function (r) {
    return '<div class="ll23-lad"><span class="chip ' + r[1] + '"><b>' + r[0] + '</b></span>' + r[2].map(function (c) { return '<span class="ll23-src">' + c + '</span>'; }).join('') + '</div>';
  }).join('');
  var lgGap = '<div class="hd">復習 1 回 = 小さな想起テスト</div><div class="ll23-gaps">' + LG_GAPS.map(function (d, k) {
    return (k ? '<em>→</em>' : '') + '<span class="chip green" style="padding-left:' + (8 + k * 3) + 'px;padding-right:' + (8 + k * 3) + 'px">' + d + ' d</span>';
  }).join('') + '</div><div class="ll23-gaps ll23-reset"><span class="chip red">✗ 忘れた： ' + LG_GAPS[3] + ' d</span><em>→</em><span class="chip amber">戻す： ' + LG_GAPS[0] + ' d</span></div>' +
    '<div class="ll23-li">毎日：まず復習を済ませ、それから新しいカードを 10 枚ほど追加する。</div>';
  var lgWave = function (cls, off) {
    return '<div class="ll23-wave ' + cls + '" style="margin-left:' + off + 'px">' + LG_WAVE.map(function (h) { return '<i style="height:' + h + 'px"></i>'; }).join('') + '</div>';
  };
  var lgSh = '<div class="hd">短い一文でシャドーイング</div>' +
    '<div class="ll23-jpl">おはようございます。今日もよろしくお願いします。</div>' +
    '<div class="ll23-tr"><span>音声</span>' + lgWave('blue', 0) + '</div>' +
    '<div class="ll23-tr"><span>あなた</span>' + lgWave('purple', 18) + '</div>' +
    '<div class="ll23-li">最初はスクリプトを見ながら、次は見ずに。自分の声を録音して比べる。</div>';
  /* pitch: two morae, H = high, L = low */
  var lgPitch = function (kj, hl, en) {
    var y = function (c) { return c === 'H' ? 14 : 44; };
    return '<div class="ll23-pc"><b>' + kj + '</b><svg viewBox="0 0 120 60" width="120" height="60" aria-hidden="true">' +
      '<path class="ll23-pl" d="M30 ' + y(hl[0]) + ' L90 ' + y(hl[1]) + '"/>' +
      '<circle class="ll23-pd" cx="30" cy="' + y(hl[0]) + '" r="7"/><circle class="ll23-pd" cx="90" cy="' + y(hl[1]) + '" r="7"/></svg>' +
      '<span class="ll23-mora"><i>は ' + hl[0] + '</i><i>し ' + hl[1] + '</i></span><small>' + en + '</small></div>';
  };
  var lgPi = '<div class="hd">同じ音、違う高低（東京式アクセント）</div><div class="ll23-pitch">' +
    lgPitch('箸', 'HL', '食事の箸 · 高 → 低') + lgPitch('橋', 'LH', '川の橋 · 低 → 高') + '</div>';
  var lgOut = '<div class="hd">今日の 3 文 · 講師による添削</div>' +
    '<div class="ll23-li ll23-no">1. 昨日、友達と映画を<s>見ます</s> <b class="green">見ました</b>。<small>過去形：昨日 → ました</small></div>' +
    '<div class="ll23-li ll23-yes">2. 日本語の勉強はおもしろいです。 ✓</div>' +
    '<div class="ll23-li ll23-yes">3. 週末に京都へ行きたいです。 ✓</div>';
  var lgWk = '<div class="hd">1 週間 · 1 日 ' + LG_DAYMIN + ' 分</div><div class="ll23-bars">' + LG_DAYS.map(function (d) {
    return '<div class="ll23-col">' + LG_DAY.slice().reverse().map(function (s) { return '<i class="' + s[2] + '" style="height:' + (s[1] * 3) + 'px"></i>'; }).join('') + '<span>' + d + '</span></div>';
  }).join('') + '<div class="ll23-leg">' + LG_DAY.map(function (s) { return '<span class="chip ' + s[2] + '">' + s[0] + ' ' + s[1] + '</span>'; }).join('') +
    '<b>' + LG_WEEK + ' 分 ≈ ' + Math.floor(LG_WEEK / 60) + ' h ' + (LG_WEEK % 60) + ' 分 / 週</b></div></div>';

  var LG_ALL = ['ll23-b-h', 'll23-b-ken', 'll23-b-bub', 'll23-b-cov', 'll23-b-lad', 'll23-b-fr', 'll23-b-bk', 'll23-b-gap', 'll23-b-sh',
    'll23-b-pi', 'll23-b-out', 'll23-b-wk', 'll23-b-t1', 'll23-b-moral'].concat(ids('ll23-b-s', 4));
  var LG_SKILLS = ids('ll23-b-s', 4).join(' ');
  var lgHi = function (a, k) { a.rm(ids('ll23-b-s', 4), 'll23-on'); if (k >= 0) a.add('ll23-b-s' + k, 'll23-on'); };
  var lgBase = 'll23-b-h ll23-b-ken ll23-b-bub ';

  S.push({
    level: 'adv', id: 'language-learning', title: '言語を学ぶ', pillar: '語学', file: 'language-plan.md',
    tag: '理解できるインプットをたくさん、SRS での着実な復習、シャドーイング、そして添削付きの少しのアウトプットを毎日。',
    code: lgCode.join('\n'),
    html: svg(wire('ll23-b-w0', 'M466 155 L500 155')) +
      head('ll23-b-h') +
      LBUB('ll23-b-bub') +
      fig('ll23-b-ken', 89, 262, 'Ken', 'JLPT N4 学習者', 'purple') +
      LG_SK.map(function (s, k) {
        return I('ll23-b-s' + k, 252 + (k % 2) * 262, 70 + Math.floor(k / 2) * 112, '<b>' + s[0] + '</b><span>' + s[1] + '</span><small>' + s[2] + '</small>', { w: 250, h: 98, cls: 'll23-tile ' + s[3] + ' hidden' });
      }).join('') +
      I('ll23-b-cov', 252, 64, lgCov, { w: 516, cls: 'card gray hidden' }) +
      I('ll23-b-lad', 252, 64, lgLad, { w: 516, cls: 'card blue hidden' }) +
      I('ll23-b-fr', 262, 76, '<small>表</small><b>食べる</b>', { w: 200, h: 150, cls: 'll23-flash amber hidden' }) +
      I('ll23-b-bk', 502, 76, '<small>裏</small><span class="ll23-rd">たべる · taberu</span><span>to eat</span>' +
        '<span class="ll23-ex">毎朝パンを食べる。</span><em>I eat bread every morning.</em>', { w: 260, h: 150, cls: 'll23-flash amber hidden' }) +
      I('ll23-b-gap', 252, 64, lgGap, { w: 516, cls: 'card green hidden' }) +
      I('ll23-b-sh', 252, 64, lgSh, { w: 516, cls: 'card purple hidden' }) +
      I('ll23-b-pi', 252, 64, lgPi, { w: 516, cls: 'card purple hidden' }) +
      I('ll23-b-out', 252, 64, lgOut, { w: 516, cls: 'card green hidden' }) +
      I('ll23-b-wk', 252, 56, lgWk, { w: 516, cls: 'card gray hidden' }) +
      tag('ll23-b-t1', 300) +
      moral('ll23-b-moral', 'たくさんのインプット、着実な SRS、少しのアウトプットを毎日'),
    steps: [
      { line: lgAt('インプット ·', '語彙と漢字', 'シャドーイング ·', 'アウトプット ·'), say: '言語は<b>毎日の 4 つの習慣</b>から育ちます。インプット、間隔をあけた復習、シャドーイング、フィードバック付きのアウトプットです。', run: function (a) {
        a.text('ll23-b-h', '4 つの習慣を、毎日少しずつ');
        lsay(a, 'll23-b-bub', '目標：6 か月で JLPT N4 に合格。', 'purple');
        paint(a, LG_ALL, lgBase + LG_SKILLS);
        lgHi(a, -1); mood(a, 'll23-b-ken', null);
      }, wait: 3600 },
      { line: lgAt('教材を選ぶ'), say: 'インプットは、<b>ほとんど</b>（単語の約 <b>95%</b>）が理解できるときに最も効果的です。そうすれば、新しい単語は文脈から覚えられます。', run: function (a) {
        a.text('ll23-b-h', '理解可能なインプット');
        lsay(a, 'll23-b-bub', 'ニュース記事は疲れ果てた。段階別読み物なら、ちゃんと楽しめる。', 'purple');
        a.text('ll23-b-t1', 'Krashen の考え：人は<b>ほぼ理解できる</b>インプット、つまり自分のレベルより少しだけ上のものから言語を習得する');
        tone(a, 'll23-b-t1', 'blue'); a.move('ll23-b-t1', 252, 308);
        paint(a, LG_ALL, lgBase + 'll23-b-cov ll23-b-t1');
        mood(a, 'll23-b-ken', null);
      }, wait: 4000 },
      { line: lgAt('段階別読み物'), say: '自分のレベルに合った素材を選び、成長に合わせてステップアップします。段階別読み物、ゆっくりしたポッドキャスト、そして日本語字幕付きの番組へ。', run: function (a) {
        a.text('ll23-b-h', '自分のレベルに合ったインプットを選ぶ');
        lsay(a, 'll23-b-bub', '毎日、電車でゆっくりしたポッドキャストを聞いています。', 'purple');
        a.text('ll23-b-t1', 'インプットの<b>時間</b>を記録しよう。知らないうちに積み上がる');
        tone(a, 'll23-b-t1', 'gray'); a.move('ll23-b-t1', 252, 246);
        paint(a, LG_ALL, lgBase + 'll23-b-lad ll23-b-t1');
        mood(a, 'll23-b-ken', 'hap');
      }, wait: 3800 },
      { line: lgAt('短い文の中で', 'カード：'), say: '新しい単語ごとに <b>SRS カード</b>を作ります。表に漢字、裏に読み・意味・<b>例文</b>を書きます。', run: function (a) {
        a.text('ll23-b-h', '漢字と語彙のカード');
        lsay(a, 'll23-b-bub', 'カードをめくる前に、読みを言ってみます。', 'purple');
        a.text('ll23-b-t1', '1 つの単語に、短い文 1 つ、カード 1 枚。できれば音声も付ける');
        tone(a, 'll23-b-t1', 'amber'); a.move('ll23-b-t1', 252, 246);
        paint(a, LG_ALL, lgBase + 'll23-b-fr ll23-b-bk ll23-b-t1');
        a.draw('ll23-b-w0'); mood(a, 'll23-b-ken', null);
      }, wait: 3800 },
      { line: lgAt('正解 → 間隔'), say: '正解すると、次の復習は<b>もっと後</b>になります：1、3、7、16、35 日。忘れたら 1 日に戻ります。', run: function (a) {
        a.text('ll23-b-h', '間隔反復（SRS）');
        lsay(a, 'll23-b-bub', '1 日 15 分で、何百もの単語を忘れずにいられる。', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-gap');
        a.rm('ll23-b-w0', 'drawn'); mood(a, 'll23-b-ken', null);
      }, wait: 4000 },
      { line: lgAt('音声の半歩後ろ'), say: '<b>シャドーイング</b>：短い一文を再生し、半歩遅れて一緒に声に出しながら、リズムと抑揚をまねます。', run: function (a) {
        a.text('ll23-b-h', 'シャドーイング');
        lsay(a, 'll23-b-bub', 'まずリズムをまねて、それから正確な音をまねます。', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-sh');
        a.rm('ll23-b-w0', 'drawn'); mood(a, 'll23-b-ken', null);
      }, wait: 3800 },
      { line: lgAt('高低アクセントをまねる'), say: '日本語には<b>高低アクセント</b>があります。東京式では 箸 は高→低、橋 は低→高です。シャドーイングで、この違いを聞き分ける耳が育ちます。', run: function (a) {
        a.text('ll23-b-h', '高低アクセント');
        lsay(a, 'll23-b-bub', '同じ文字でもメロディーが違う。今は聞き分けられる。', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-pi');
        mood(a, 'll23-b-ken', 'hap');
      }, wait: 4000 },
      { line: lgAt('3 文書いて'), say: 'アウトプットをすると、まだ<b>言えない</b>ことが分かります。毎日いくつか文を書いて、<b>添削</b>してもらいましょう。', run: function (a) {
        a.text('ll23-b-h', 'フィードバック付きのアウトプット');
        lsay(a, 'll23-b-bub', 'しまった。「昨日」なら過去形だ。', 'purple');
        a.text('ll23-b-t1', '講師、先生、言語パートナー。フィードバックが間違いを学びに変える');
        tone(a, 'll23-b-t1', 'green'); a.move('ll23-b-t1', 252, 250);
        paint(a, LG_ALL, lgBase + 'll23-b-out ll23-b-t1');
        mood(a, 'll23-b-ken', null);
      }, wait: 3800 },
      { line: lgAt('SRS 15', '時間を記録'), say: '現実的な 1 日：<b>' + LG_DAYMIN + ' 分</b>。1 週間でおよそ <b>' + Math.floor(LG_WEEK / 60) + ' 時間</b>。週末の詰め込みより、継続が勝ちます。', run: function (a) {
        a.text('ll23-b-h', 'JLPT N4 の 1 週間の例');
        lsay(a, 'll23-b-bub', '少しずつ毎日。ブロックごとにチェックを付けます。', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-wk');
        mood(a, 'll23-b-ken', 'hap');
      }, wait: 4000 },
      { line: lgAt('インプット ·', 'アウトプット ·'), say: 'インプット、SRS、シャドーイング、アウトプット。自分のレベルに合わせた 4 つの小さな習慣を毎日。', run: function (a) {
        a.text('ll23-b-h', '4 つの習慣を、毎日少しずつ');
        lsay(a, 'll23-b-bub', '小さな毎日を 6 か月。N4、待ってろよ。', 'green');
        paint(a, LG_ALL, lgBase + LG_SKILLS + ' ll23-b-moral');
        lgHi(a, -1); mood(a, 'll23-b-ken', 'hap');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. The Feynman Technique ======================= */
  var fyCode = [
    '# ファインマン・テクニック',
    '1. 選ぶ：概念を 1 つ決め、その名前を一番上に書く',
    '2. 説明する：12 歳の子に話すように、平易な言葉で',
    '3. ギャップを探す：詰まる所、専門用語に頼る所',
    '   → 元の資料に戻り、もう一度やり直す',
    '4. シンプルにする：短い文と、良いたとえを 1 つ',
    '   + 小さな例（実際の数字で）',
    '',
    '# ギャップのサイン',
    '- 簡単な言葉で定義できない単語',
    '- 「そういうものだから」（ごまかし）',
    '',
    '# 実際の聞き手で試す',
    '- 相手の質問があなたのギャップを示す',
    '- 相手に説明し返してもらう',
    '',
    '# なぜ効くのか',
    '- 説明すること = アクティブリコール + 精緻化',
    '- 生成効果：読むより自分で作るほうが効く'
  ];
  var fyAt = finder(fyCode, 'feynman-technique');
  /* the draft explanation: jargon / hand-waving parts are wrapped in <u> */
  var FY_DRAFT = '複利とは、<u>元本</u>と<u>経過利息</u>の合計に対して利息が定期的に<u>複利計算</u>されることで、 ' +
    'そのため指数関数的に増える。<u>そういうものだから</u>。';
  var FY_GAPS = [['複利計算', '意味を説明できない'], ['元本', '専門用語'], ['経過利息', '専門用語'], ['「そういうものだから」', 'ごまかし']];
  if ((FY_DRAFT.match(/<u>/g) || []).length !== FY_GAPS.length) throw new Error('feynman-technique: gap data');
  /* ¥10,000 growing 10% a year: compound vs simple */
  var FY_START = 10000, FY_RATE = 0.1, FY_YEARS = 3;
  var FY_C = [FY_START], FY_S = [FY_START];
  for (var y = 1; y <= FY_YEARS; y++) { FY_C.push(Math.round(FY_C[y - 1] * (1 + FY_RATE))); FY_S.push(Math.round(FY_START * (1 + FY_RATE * y))); }
  if (FY_C[3] !== 13310 || FY_S[3] !== 13000) throw new Error('feynman-technique: interest data');
  var FY_I1 = FY_C[1] - FY_C[0], FY_I2 = FY_C[2] - FY_C[1];
  if (FY_I1 !== 1000 || FY_I2 !== 1100) throw new Error('feynman-technique: yearly interest');

  var FY_STEPS = ['1 · 選ぶ', '2 · 説明する', '3 · ギャップを探す', '4 · シンプルに'];
  var fyPage = function (body) { return '<div class="ll23-pt">複利</div>' + body; };
  var FY_SIMPLE = '<p class="ll23-pp"><b>¥' + fmt(FY_START) + '</b> を預けます。増え方は毎年 <b>' + (FY_RATE * 100) + '%</b>.</p>' +
    '<p class="ll23-pp">増えたお金は<b>そのまま残る</b>ので、翌年はその増えた分にも利息がつきます。</p>' +
    '<p class="ll23-pp ll23-an">坂を転がる雪だるまのように、大きくなるほど多くの雪がつきます。</p>';
  var fyMax = FY_C[FY_YEARS];
  var fyChart = '<div class="hd">¥' + fmt(FY_START) + '、' + (FY_RATE * 100) + '% / 年</div><div class="ll23-ch">' +
    range(FY_YEARS).map(function (k) {
      var y = k + 1;
      return '<div class="ll23-yr"><div class="ll23-pair">' +
        '<i class="gray" style="height:' + Math.round(110 * FY_S[y] / fyMax) + 'px"><em>' + fmt(FY_S[y]) + '</em></i>' +
        '<i class="green" style="height:' + Math.round(110 * FY_C[y] / fyMax) + 'px"><em>' + fmt(FY_C[y]) + '</em></i>' +
        '</div><span>年次 ' + y + '</span></div>';
    }).join('') + '</div><div class="row"><span class="chip gray">単利：毎年 +' + fmt(FY_S[1] - FY_S[0]) + ' ずつ</span><span class="chip green">複利：+' + fmt(FY_I1) + ', +' + fmt(FY_I2) + ', +' + fmt(FY_C[3] - FY_C[2]) + '</span></div>';
  var fyGaps = '<div class="hd">見つかったギャップ · ' + FY_GAPS.length + '</div>' + FY_GAPS.map(function (g) {
    return '<div class="ll23-li ll23-no"><b>' + g[0] + '</b> · ' + g[1] + '</div>';
  }).join('');
  var fyDefs = '<div class="hd">元の資料に戻る</div>' +
    '<div class="ll23-li"><b>元本</b> = 最初に預けるお金</div>' +
    '<div class="ll23-li"><b>利息</b> = お金を使わせた対価として支払われる追加のお金</div>' +
    '<div class="ll23-li"><b>経過利息</b> = ここまでに積み上がった利息</div>' +
    '<div class="ll23-li"><b>複利計算</b> = 利息を元のお金に加え、その利息にも利息がつくようにすること</div>';
  var fyWhy = '<div class="hd">効果がある理由</div>' +
    '<div class="ll23-li"><b>アクティブリコール</b> · 記憶から引き出す</div>' +
    '<div class="ll23-li"><b>精緻化</b> · 既に知っていることと結びつける</div>' +
    '<div class="ll23-li"><b>生成効果</b> · 説明を自分で作るほうが、読み返すより効果的</div>';

  var FY_ALL = ['ll23-c-pg', 'll23-c-side', 'll23-c-aiko', 'll23-c-leo', 'll23-c-ba', 'll23-c-bl', 'll23-c-moral'].concat(ids('ll23-c-st', 4));
  var FY_STRIP = ids('ll23-c-st', 4).join(' ');
  var fyStep = function (a, k) {
    ids('ll23-c-st', 4).forEach(function (id, i) { a.rm(id, 'll23-on ll23-done'); if (i < k) a.add(id, 'll23-done'); if (i === k) a.add(id, 'll23-on'); });
  };
  var fyGapMark = function (a, on) { if (on) a.add('ll23-c-pg', 'll23-gap'); else a.rm('ll23-c-pg', 'll23-gap'); };
  var fyBase = FY_STRIP + ' ll23-c-pg ll23-c-aiko ';

  S.push({
    level: 'adv', id: 'feynman-technique', title: 'ファインマン・テクニック', pillar: '理解', file: 'feynman.md',
    tag: 'シンプルに説明し、詰まる所を見つけ、元の資料に戻って、もう一度シンプルにします。',
    code: fyCode.join('\n'),
    html: FY_STEPS.map(function (s, k) {
      return I('ll23-c-st' + k, 24 + k * 146, 18, s, { w: 136, cls: 'll23-step hidden' });
    }).join('') +
      I('ll23-c-pg', 24, 66, '', { w: 440, h: 214, cls: 'll23-page hidden' }) +
      I('ll23-c-side', 488, 66, '', { w: 290, cls: 'card gray hidden' }) +
      fig('ll23-c-aiko', 40, 292, 'Aiko', '学習者', 'blue') +
      fig('ll23-c-leo', 706, 292, 'Leo', '12 歳', 'amber ll23-kid') +
      bub('ll23-c-ba', 120, 302, 330, 'bl', 'blue') +
      bub('ll23-c-bl', 470, 302, 226, 'br', 'amber') +
      moral('ll23-c-moral', 'シンプルに説明できない？ それがギャップ。さあ、埋めよう'),
    steps: [
      { line: fyAt('1. 選ぶ'), say: '<b>概念を 1 つ</b>選び、白紙の一番上にその名前を書きます。Aiko は<b>複利</b>を選びました。', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp ll23-mut">（白紙：ノートも本もなし）</p>'));
        a.text('ll23-c-ba', '複利なら「知ってる」…さて、どうかな。');
        fyStep(a, 0); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-ba');
        mood(a, 'll23-c-aiko', null);
      }, wait: 3400 },
      { line: fyAt('2. 説明する'), say: '<b>12 歳の子</b>に話すつもりで、平易な言葉で説明します。記憶だけで書き出しましょう。', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp">' + FY_DRAFT + '</p>'));
        a.text('ll23-c-ba', '賢そうに聞こえる。でも、分かりやすい？');
        fyStep(a, 1); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-ba');
        mood(a, 'll23-c-aiko', 'hap');
      }, wait: 3800 },
      { line: fyAt('3. ギャップを探す', '定義できない', 'そういうもの'), say: '次に<b>ギャップ</b>を探します。簡単に定義できない言葉や、「そういうものだから」のようなごまかしです。', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp">' + FY_DRAFT + '</p>'));
        a.text('ll23-c-side', fyGaps); tone(a, 'll23-c-side', 'red');
        a.text('ll23-c-ba', 'シンプルに言えないなら、まだ本当には分かっていない。');
        fyStep(a, 2); fyGapMark(a, true);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-ba');
        mood(a, 'll23-c-aiko', 'sad');
      }, wait: 4000 },
      { line: fyAt('→ 元の資料に戻'), say: 'ギャップが見つかるたびに、その部分だけ<b>元の資料（本や講義）に戻ります</b>。それからもう一度やってみます。', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp">' + FY_DRAFT + '</p>'));
        a.text('ll23-c-side', fyDefs); tone(a, 'll23-c-side', 'blue');
        a.text('ll23-c-ba', '狙いを絞った読み直し。足りなかった所だけ。');
        fyStep(a, 2); fyGapMark(a, true);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-ba');
        mood(a, 'll23-c-aiko', null);
      }, wait: 3800 },
      { line: fyAt('4. シンプルにする'), say: '書き直します。<b>短い文</b>、日常の言葉、そして<b>良いたとえを 1 つ</b>。', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-ba', '専門用語はゼロ。しかも頭に残るイメージ付き。');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-ba');
        mood(a, 'll23-c-aiko', 'hap');
      }, wait: 3800 },
      { line: fyAt('+ 小さな例'), say: '実際の数字で小さな例を加えます。毎年増えた分にも利息がつくので、複利のほうが先へ伸びていきます。', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-side', fyChart); tone(a, 'll23-c-side', 'green');
        a.text('ll23-c-ba', '1 年目：+¥' + fmt(FY_I1) + '。2 年目：+¥' + fmt(FY_I2) + '。どんどん加速する。');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-ba');
        mood(a, 'll23-c-aiko', 'hap');
      }, wait: 4000 },
      { line: fyAt('相手の質問'), say: '<b>実際の聞き手</b>で試します。相手の質問から、自分では見えなかったギャップが分かります。', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-bl', 'なんで 2 年目は ¥' + fmt(FY_I2) + ' で、1 年目は ¥' + fmt(FY_I1) + '?');
        a.text('ll23-c-ba', 'だって 2 年目は ' + (FY_RATE * 100) + '% が ¥' + fmt(FY_C[1]) + 'にかかるんだ。前の年は ¥' + fmt(FY_START) + '.');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-leo ll23-c-bl');
        a.later(1800, function () { a.show('ll23-c-ba'); });
        mood(a, 'll23-c-aiko', null); mood(a, 'll23-c-leo', null);
      }, wait: 4200 },
      { line: fyAt('説明し返して'), say: '最後に、相手に<b>説明し返して</b>もらいます。説明できれば、あなたの説明は伝わっています。', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-bl', 'つまり、増えたお金がまたお金を増やすんだね。雪だるまみたいに！');
        a.text('ll23-c-ba', 'その通り ✓ これで、本当に理解できていると分かった。');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-leo ll23-c-bl');
        a.later(1800, function () { a.show('ll23-c-ba'); });
        mood(a, 'll23-c-aiko', 'hap'); mood(a, 'll23-c-leo', 'hap');
      }, wait: 4000 },
      { line: fyAt('説明すること =', '生成効果'), say: '効果があるのは、説明することが<b>アクティブリコール</b>と<b>精緻化</b>の組み合わせであり、自分で作ったものは読んだだけのものより記憶に残るからです。', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-side', fyWhy); tone(a, 'll23-c-side', 'purple');
        fyStep(a, 4); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-leo ll23-c-moral');
        mood(a, 'll23-c-aiko', 'hap'); mood(a, 'll23-c-leo', 'hap');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'metacognition': {
      facts: [
        ['メタ認知', '自分の思考について知り、それを舵取りすること。この用語は一般に John Flavell（1970 年代）によるものとされる'],
        ['計画 · モニタリング · 評価', '自己調整学習を教える一般的な方法。課題の前・最中・後に行う'],
        ['流暢性の錯覚', '処理しやすい内容は、学んだ気にさせる。読み返しは想起力よりも自信のほうを高める'],
        ['キャリブレーション', '自信と実際の正答率がどれだけ一致しているか。多くの学習者は過信している'],
        ['遅延判断', 'どれだけ分かっているかは、学習直後より時間をおいてから判断するほうが、たいてい正確']
      ],
      pitfalls: [
        '「見覚えがある」を「分かっている」の判断基準にすること。',
        '気分が良いからと、既に得意なこと（緑のトピック）ばかり学習すること。',
        'ノートを開いたまま答え合わせをして、想起の代わりに再認になってしまうこと。',
        '方法を変えずに、同じ方法のまま時間だけを増やすこと。'
      ],
      uses: [
        '試験前：各トピックの自信度を 1–5 で付け、何も見ずにクイズを解き、比べる。',
        '仕事で：プレゼンの前に、スライドなしで要点を声に出して説明する。',
        '各学習セッションの終わりに：うまくいったことと変えることを 1 行で書く。'
      ],
      interview: [
        { q: '本当に何かを身につけたと、どうやって判断しますか？', a: 'テストします。できれば時間をおいてから、メモなしで思い出したり使ったりしてみて、その結果を自分の自信度と比べます。' },
        { q: '流暢性の錯覚とは何ですか？', a: '（読み返した後などに）見慣れているせいで内容が簡単に感じられ、分かっていると思い込むことです。しかし実際には思い出すことも使うこともできません。' }
      ]
    },

    'language-learning': {
      facts: [
        ['理解可能なインプット', '人は主に理解できるインプットから言語を習得するという Stephen Krashen の考え。よく「i+1」と要約される'],
        ['約 95% のカバー率', '読解の研究によると、単語の約 95–98% を知っていると、その文章を無理なく読める'],
        ['SRS', '間隔反復ソフトウェアは、各カードを忘れそうになる直前に出題するようスケジュールする'],
        ['シャドーイング', '話し手の少し後ろについて音声を繰り返すこと。リスニング、リズム、発音を鍛える'],
        ['高低アクセント', '日本語の単語は音の高低パターンで区別される。例：東京式の 箸（HL）と 橋（LH）'],
        ['JLPT', '日本語能力試験。レベルは N5（最も易しい）から N1。読解と聴解を測り、会話は測らない']
      ],
      pitfalls: [
        'フラッシュカードだけをやること。インプットや文と切り離された単語は、めったに定着せず、使われもしない。',
        '1 日に新しいカードを増やしすぎて、復習に追われ、やめてしまうこと。',
        '自分のレベルよりはるかに上の教材を選び、その苦労を「イマージョン」と呼ぶこと。',
        'まず「準備ができてから」と思って、いつまでも話さず書かないこと。'
      ],
      uses: [
        '通勤中：ゆっくりしたポッドキャストや段階別オーディオブックを 15–20 分。',
        '朝：メッセージを確認する前に SRS の復習。',
        '毎週：講師や言語パートナーと 30 分のレッスンか言語交換を 1 回して、添削してもらう。'
      ],
      interview: [
        { q: 'JLPT N4 に向けた 6 か月の学習を、どのように計画しますか？', a: '語彙・漢字は毎日 SRS で、毎日の理解可能なインプット（段階別読み物、ポッドキャスト）、文法は例文から、少しのシャドーイングと添削付きの作文、さらに数週間ごとに模擬試験を行います。' },
        { q: 'なぜ単語を文の中で覚えるのですか？', a: '文脈によって意味・文法・使い方がまとめて分かり、記憶の手がかりも増えるため、単語を思い出しやすく、正しく使いやすくなるからです。' }
      ]
    },

    'feynman-technique': {
      facts: [
        ['名前', '分かりやすい説明で知られる物理学者 Richard Feynman にちなむ名前。4 ステップ版は後年に広まった要約'],
        ['核となる考え', 'シンプルに説明できないなら、理解のギャップを見つけたということ'],
        ['生成効果', '自分で生み出した情報は、読んだだけの情報よりも、たいてい記憶に残りやすい'],
        ['自己説明', '学習中に手順を自分に説明すると理解が深まる（よく研究された学習方略）'],
        ['プロテジェ効果', '人に教える準備をすると、自分自身の学習も向上しやすい']
      ],
      pitfalls: [
        '自分の言葉を使わず、教科書の表現を写すこと。',
        'ステップ 3 を飛ばすこと。弱点を正直に探さない。',
        '単純化しすぎて説明が間違ってしまうこと。シンプルに、それでいて正しく。',
        '頭の中だけで説明すること。書いたり声に出したりすると、より多くのギャップが見えてくる。'
      ],
      uses: [
        '試験前：重要な概念ごとに白紙を 1 枚。',
        '仕事で：新しいシステムを別チームの同僚に説明する。',
        '記事を読んだ後：記憶だけで 5 文の説明を書く。'
      ],
      interview: [
        { q: '新しい技術トピックを学ぶときに使っている手法を説明してください。', a: 'ファインマン・テクニックです。記憶から平易な説明を書き、詰まった所や専門用語に頼った所に印を付け、その部分だけ元の資料に戻り、最後にたとえと例を使ってシンプルにします。' },
        { q: '相手が何も知らない初心者でも、説明することが役立つのはなぜですか？', a: '相手の質問から自分が飛ばしたステップが明らかになり、説明し返してもらうことで、自分の説明が本当に伝わっているかが分かるからです。' }
      ]
    }
  });
})();
