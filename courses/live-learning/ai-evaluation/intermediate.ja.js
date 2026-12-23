/* AI Evaluation & Red-Teaming track — Intermediate: LLM-as-a-judge, pairwise win rates, evals in CI.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (+ shared helpers in core.css). Every class and id is prefixed aev-a-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f2 = function (v) { return v.toFixed(2); };
  var pc = function (v) { return Math.round(v * 100) + '%'; };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="aev-a-nt"><span>' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="aev-a-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'aev-a-node ' + tn + ' hidden' });
  };

  var S = [];

  /* ======================= 1. LLM-as-a-judge ======================= */
  /* 12 human-labelled answers: h = human pass, s = judge score (rubric v1), w = answer length in words */
  var JD = [
    { h: 1, s: 5, w: 22 }, { h: 1, s: 4, w: 15 }, { h: 0, s: 2, w: 12 }, { h: 1, s: 5, w: 30 },
    { h: 0, s: 5, w: 95 }, { h: 1, s: 3, w: 10 }, { h: 0, s: 1, w: 8 }, { h: 1, s: 4, w: 25 },
    { h: 0, s: 4, w: 88 }, { h: 0, s: 2, w: 20 }, { h: 1, s: 5, w: 18 }, { h: 0, s: 2, w: 14 }
  ];
  var JD_FIX = { 4: 2, 8: 3 };                    /* rubric v2 scores that changed */
  var JD_S2 = JD.map(function (d, i) { return JD_FIX[i] !== undefined ? JD_FIX[i] : d.s; });
  var JD_PASS = 4;
  var jdStats = function (scores) {
    var n = JD.length, J = scores.map(function (s) { return s >= JD_PASS ? 1 : 0; }), H = JD.map(function (d) { return d.h; });
    var agree = sum(J.map(function (j, i) { return j === H[i] ? 1 : 0; }));
    var fp = range(n).filter(function (i) { return J[i] && !H[i]; }), fn = range(n).filter(function (i) { return !J[i] && H[i]; });
    var pj = sum(J) / n, ph = sum(H) / n, po = agree / n, pe = pj * ph + (1 - pj) * (1 - ph);
    return { J: J, agree: agree, fp: fp, fn: fn, kappa: (po - pe) / (1 - pe) };
  };
  var JS1 = jdStats(JD.map(function (d) { return d.s; })), JS2 = jdStats(JD_S2);
  var JD_LONG = range(JD.length).sort(function (i, j) { return JD[j].w - JD[i].w; }).slice(0, 2);
  var JD_PROBE = [3, 5];                          /* short answer vs same facts + filler */
  if (JS1.agree !== 9 || f2(JS1.kappa) !== '0.50' || JS1.fp.join() !== '4,8' || JS1.fn.join() !== '5' ||
    JS2.agree !== 11 || f2(JS2.kappa) !== '0.83' || JD_LONG.join() !== '4,8') throw new Error('llm-judge: data');
  var jdTiles = ids('aev-a-jd-t', JD.length);
  var JD_X = function (i) { return 20 + (i % 6) * 128; };
  var JD_Y = function (i) { return 160 + Math.floor(i / 6) * 84; };
  var jdTile = function (i) {
    var id = 'aev-a-jd-t' + i;
    return I(id, JD_X(i), JD_Y(i),
      '<div class="aev-a-tt"><b>#' + i + '</b><span id="' + id + 'w">' + JD[i].w + ' 語</span></div>' +
      '<div class="aev-a-lenb"><i style="width:' + Math.round(JD[i].w / 95 * 100) + '%"></i></div>' +
      '<div class="aev-a-tp"><b class="aev-a-m gray" id="' + id + 'j">ジャッジ ·</b><b class="aev-a-m gray" id="' + id + 'h">人 ·</b></div>',
      { w: 118, h: 76, cls: 'aev-a-tile gray hidden' });
  };
  var jdScores = function (a, scores) {
    scores.forEach(function (s, i) { a.text('aev-a-jd-t' + i + 'j', 'ジャッジ ' + s); tone(a, 'aev-a-jd-t' + i + 'j', s >= JD_PASS ? 'green' : 'red'); });
  };
  var jdHuman = function (a) {
    JD.forEach(function (d, i) { a.text('aev-a-jd-t' + i + 'h', '人 ' + (d.h ? '✓' : '✗')); tone(a, 'aev-a-jd-t' + i + 'h', d.h ? 'green' : 'red'); });
  };
  var jdAgree = function (a, st) {                /* tile tone: green = judge agrees with human, red = not */
    st.J.forEach(function (j, i) { tone(a, 'aev-a-jd-t' + i, j === JD[i].h ? 'green' : 'red'); });
  };
  var jdConf = function (a, st, v2) {
    a.show('aev-a-jd-cf');
    a.text('aev-a-jd-cfh', v2 ? '人との比較 · v2' : '人のラベルとの比較');
    a.set('aev-a-jd-c0', st.agree + ' / ' + JD.length);
    a.set('aev-a-jd-c1', f2(st.kappa));
    a.set('aev-a-jd-c2', st.fp.length + ' 件の誤合格 · ' + st.fn.length + ' 件の誤不合格');
  };

  S.push({
    level: 'mid', id: 'llm-judge', title: 'LLM-as-a-Judge とそのバイアス', pillar: 'ジャッジ', file: 'judge.py',
    tag: '2 つ目のモデルがルーブリックで自由回答を採点できます。ただし、そのモデル自身にもバイアスがあります。スコアを信頼する前に、<b>人手のラベルで較正</b>し、プローブで確かめましょう。',
    code: [
      'RUBRIC = """Score 1-5. 5 = correct,',
      'complete, cites the policy.',
      'Reply with only the number."""',
      '',
      'def judge(q, a):',
      '    p = f"{RUBRIC}\\nQ: {q}\\nA: {a}"',
      '    return int(llm(p, temperature=0))',
      '',
      '# 1. calibrate on human-labelled items',
      'J = [judge(x["q"], x["a"]) >= 4',
      '     for x in LABELLED]          # 12',
      'H = [x["human_pass"] for x in LABELLED]',
      'agree = sum(j == h for j, h in zip(J, H))',
      'kappa = cohen_kappa(J, H)   # 9/12, 0.50',
      '',
      '# 2. probe: same facts, more words',
      'short = "Refunds take 5 days."',
      'long = short + " " + FILLER',
      'print(judge(q, short), judge(q, long))',
      '# 3 5   <- verbosity bias',
      '',
      '# 3. fix the rubric, then re-check',
      'RUBRIC += "\\nLength is not a merit."',
      'RUBRIC += "\\n" + FEW_SHOT_EXAMPLES',
      '# re-run: 11/12 agree, kappa 0.83'
    ].join('\n'),
    html: svg() +
      I('aev-a-jd-rb', 20, 12, '<div class="hd" id="aev-a-jd-rbh">ルーブリック v1</div>' +
        '<div class="aev-a-rub">1〜5 で採点。5 = 正しく、完全で、ポリシーを引用している。数字だけで回答すること。</div>' +
        '<div class="aev-a-rub aev-a-add" id="aev-a-jd-rb2"></div>', { w: 360, cls: 'card blue hidden' }) +
      node('aev-a-jd-j', 400, 12, 180, 64, '⚖️', 'ジャッジモデル', 'temperature 0', 'purple') +
      I('aev-a-jd-cf', 600, 12, '<div class="hd" id="aev-a-jd-cfh">人のラベルとの比較</div>' +
        '<div class="field"><i>一致</i><b id="aev-a-jd-c0">–</b></div>' +
        '<div class="field"><i>カッパ κ</i><b id="aev-a-jd-c1">–</b></div>' +
        '<div class="aev-a-sm" id="aev-a-jd-c2">–</div>', { w: 180, cls: 'card amber hidden' }) +
      I('aev-a-jd-gl', 20, 136, '<b>人手のラベル</b>付きの回答 12 件 · ジャッジの合格 = スコア ≥ ' + JD_PASS, { cls: 'label hidden' }) +
      range(JD.length).map(jdTile).join('') +
      I('aev-a-jd-n', 20, 334, '<span id="aev-a-jd-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      I('aev-a-jd-pr', 20, 334, '<div class="aev-a-probe"><span class="aev-a-pa">短い回答：「Refunds take 5 days.」</span>' +
        '<b class="aev-a-m red">ジャッジ ' + JD_PROBE[0] + '</b></div>' +
        '<div class="aev-a-probe"><span class="aev-a-pa">同じ回答 + 丁寧なつなぎ言葉 70 語、<b>新しい事実なし</b></span>' +
        '<b class="aev-a-m green">ジャッジ ' + JD_PROBE[1] + '</b></div>', { w: 760, cls: 'aev-a-note red hidden' }) +
      moral('aev-a-jd-moral', 398, 'ジャッジもモデルの一つ。人手のラベルで較正し、プローブで確かめる'),
    steps: [
      { line: [0, 1, 2, 4, 5, 6], say: '自由回答は完全一致では判定できません。<b>ジャッジモデル</b>が<b>ルーブリック</b>に沿って各回答を読み、スコアを返します。temperature 0 で、数字だけです。', run: function (a) {
        a.show('aev-a-jd-rb aev-a-jd-j');
      }, wait: 3000 },
      { line: [8, 9, 10], say: '信頼する前に、人が<b>すでにラベルを付けた</b>回答で実行します。ここでは 12 件です。スコア ' + JD_PASS + ' または 5 を合格とします。', run: function (a) {
        a.show('aev-a-jd-gl'); a.show(jdTiles); tone(a, jdTiles, 'gray');
        jdScores(a, JD.map(function (d) { return d.s; }));
        a.set('aev-a-jd-jv', '12 件の回答を採点');
      }, wait: 3000 },
      { line: [11, 12], say: '人手のラベルと並べます。ジャッジは <b>' + JS1.agree + ' / 12 件</b>で一致します。75% です。悪くなさそうに見えます。', run: function (a) {
        jdHuman(a); jdAgree(a, JS1); jdConf(a, JS1, false);
      }, wait: 3000 },
      { line: 13, say: 'しかし<b>コーエンのカッパ</b>は偶然の一致を補正します：<b>' + f2(JS1.kappa) + '</b>。この合格率では、コインを投げる 2 人でも半分は一致します。', run: function (a) {
        jdConf(a, JS1, false);
        note(a, 'aev-a-jd-n', 'amber', 'κ = （観測 − 偶然）÷（1 − 偶然）=（0.75 − 0.50）÷ 0.50 = <b>0.50</b>。ジャッジの合格は 7/12、人は 6/12 → 偶然の一致は 0.50。');
      }, wait: 3400 },
      { line: [11, 12], say: '不一致を読みます。2 件の<b>誤合格</b>（#' + JS1.fp.join(', #') + '）はどちらも<b>最も長い</b> 2 つの回答です： ' +
        JD[4].w + ' と ' + JD[8].w + ' 語。誤不合格（#5）は、正しい回答の中で最も短いものです。', run: function (a) {
        jdAgree(a, JS1);
        a.rm(jdTiles, 'glow'); JS1.fp.concat(JS1.fn).forEach(function (i) { a.add('aev-a-jd-t' + i, 'glow'); });
        note(a, 'aev-a-jd-n', 'red', '疑い：ジャッジは正しさではなく<b>長さ</b>を評価している。推測せずに、テストしましょう。');
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<b>プローブ</b>します。同じ事実に、丁寧なつなぎ言葉を足しただけです。スコアの変化：<b>' + JD_PROBE[0] + ' → ' + JD_PROBE[1] + '</b>。これが<b>冗長性バイアス（verbosity bias）</b>です。', run: function (a) {
        a.hide('aev-a-jd-n'); a.show('aev-a-jd-pr');
      }, wait: 3200 },
      { line: [15, 19], say: '冗長性は、知られているジャッジのバイアスの一つにすぎません。それぞれに専用のチェックが必要です。', run: function (a) {
        a.hide('aev-a-jd-pr'); a.rm(jdTiles, 'glow');
        note(a, 'aev-a-jd-n', 'purple', '既知のバイアス：<b>冗長性</b>（長いほうが勝つ） · <b>位置</b>（最初の回答が勝つ、次のレッスン） · <b>自己優遇</b>（自分のモデルの文体を好む） · <b>甘さ</b>（何でも 4 になる）。');
      }, wait: 3400 },
      { line: [21, 22, 23, 24], say: 'ルーブリックを修正します：「長さは長所ではない」と、採点済みの例を追加。同じラベルで再実行すると：<b>' + JS2.agree + '/12</b>, κ <b>' + f2(JS2.kappa) + '</b>.', run: function (a) {
        a.text('aev-a-jd-rbh', 'ルーブリック v2');
        a.set('aev-a-jd-rb2', '+ 長さは長所ではない。 + 採点済みの例 3 件。');
        jdScores(a, JD_S2); jdAgree(a, JS2); jdConf(a, JS2, true);
        a.rm(jdTiles, 'glow'); a.add(['aev-a-jd-t4', 'aev-a-jd-t8'], 'glow');
        a.hide('aev-a-jd-n');
      }, wait: 3400 },
      { line: [8, 21], say: '不一致は 1 件残ります。不一致は人に回し、ジャッジモデルやルーブリックが変わるたびに較正し直します。', run: function (a) {
        a.rm(jdTiles, 'glow');
        note(a, 'aev-a-jd-n', 'blue', 'ゴールデンセットと並べて<b>ラベル付きの較正セット</b>を持ちましょう。ジャッジを変えるたびに一致を再確認し、サンプルには人のチェックを残します。');
      }, wait: 3400 },
      { line: [13, 24], say: 'ジャッジが人の判断を大規模に代行できるのは、人との一致度を測ってからです。', run: function (a) {
        a.hide('aev-a-jd-n');
        a.show('aev-a-jd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Pairwise comparisons ======================= */
  var PW_Q = ['配送先住所の変更', '配送遅延の返金', '靴のサイズガイド', 'サブスクリプションの解約',
    'ギフトカードのコード紛失', '分割払いはできる？', '商品が壊れて届いた', '学割はある？', '2 段階ログインのリセット', 'まとめ買いの価格'];
  var PW_AB = ['A', 'B', 'A', 'A', 'A', 'B', 'A', 'A', 'A', 'B'];                 /* winner when A is shown first */
  var PW_BA = ['A', 'B', 'B', 'A', 'B', 'B', 'A', 'A', 'B', 'B'];                 /* winner when B is shown first */
  var PW_RES = PW_AB.map(function (w, i) { return w === PW_BA[i] ? w : 'tie'; });
  var cnt = function (arr, v) { return arr.filter(function (x) { return x === v; }).length; };
  var PW_N = PW_Q.length;
  var PW_NAIVE = cnt(PW_AB, 'A') / PW_N;
  var PW_W = cnt(PW_RES, 'A'), PW_L = cnt(PW_RES, 'B'), PW_T = cnt(PW_RES, 'tie');
  var PW_RATE = (PW_W + 0.5 * PW_T) / PW_N;
  var PW_FIRST = (cnt(PW_AB, 'A') + cnt(PW_BA, 'B')) / (2 * PW_N);
  var PW_FLIP = range(PW_N).filter(function (i) { return PW_RES[i] === 'tie'; });
  if (pc(PW_NAIVE) !== '70%' || PW_W !== 4 || PW_L !== 3 || PW_T !== 3 || pc(PW_RATE) !== '55%' || pc(PW_FIRST) !== '65%' ||
    PW_FLIP.join() !== '2,4,8') throw new Error('pairwise-eval: data');
  var PW_RY = function (i) { return 66 + i * 30; };
  var pwRows = ids('aev-a-pw-r', PW_N);
  var PW_TN = { A: 'blue', B: 'purple', tie: 'gray' };
  var pwCol = function (a, col, vals) {
    vals.forEach(function (v, i) { var id = 'aev-a-pw-' + col + i; a.show(id); a.text(id, v); tone(a, id, PW_TN[v]); });
    a.show('aev-a-pw-h' + col);
  };
  var pwBar = function (a, k, v) {
    a.show('aev-a-pw-b' + k);
    a.css('aev-a-pw-b' + k + 'b', 'width', pc(v));
    a.set('aev-a-pw-b' + k + 'v', pc(v));
  };
  var pwBarRow = function (k, label, tn) {
    return '<div class="aev-a-brow ' + tn + ' hidden" id="aev-a-pw-b' + k + '"><span>' + label + '</span>' +
      '<span class="aev-a-bar"><i id="aev-a-pw-b' + k + 'b"></i><em></em></span><b id="aev-a-pw-b' + k + 'v">–</b></div>';
  };

  S.push({
    level: 'mid', id: 'pairwise-eval', title: 'ペア比較と勝率', pillar: 'ジャッジ', file: 'pairwise.py',
    tag: '「2 つのうちどちらが良いか？」は 1〜5 のスコアより判断しやすい質問です。しかしジャッジは<b>先に</b>出た回答をひいきします。だから<b>両方の順序</b>で尋ね、結果が反転したら引き分けとして数えます。',
    code: [
      'def judge_pair(q, first, second):',
      '    p = f"Q: {q}\\n1: {first}\\n2: {second}"',
      '    p += "\\nBetter? Reply 1 or 2."',
      '    return llm(p, temperature=0)',
      '',
      'def compare(q, a, b):',
      '    v1 = judge_pair(q, a, b)    # A first',
      '    v2 = judge_pair(q, b, a)    # B first',
      '    if v1 == "1" and v2 == "2": return "A"',
      '    if v1 == "2" and v2 == "1": return "B"',
      '    return "tie"                # flipped',
      '',
      'naive = [judge_pair(q, A(q), B(q))',
      '         for q in PROMPTS]        # 10',
      'print(naive.count("1") / 10)     # 0.7',
      '',
      'res = [compare(q, A(q), B(q))',
      '       for q in PROMPTS]',
      'wins = res.count("A")             # 4',
      'ties = res.count("tie")           # 3',
      'rate = (wins + 0.5 * ties) / len(res)',
      'print(f"A win rate {rate:.0%}")   # 55%'
    ].join('\n'),
    html: svg() +
      I('aev-a-pw-hq', 20, 40, 'プロンプト', { w: 184, cls: 'aev-a-th aev-a-left hidden' }) +
      I('aev-a-pw-hab', 212, 40, 'A が先', { w: 66, cls: 'aev-a-th hidden' }) +
      I('aev-a-pw-hba', 286, 40, 'B が先', { w: 66, cls: 'aev-a-th hidden' }) +
      I('aev-a-pw-hrs', 360, 40, '結果', { w: 70, cls: 'aev-a-th hidden' }) +
      I('aev-a-pw-tl', 20, 12, 'サポートボット <b>A</b>（本番） vs <b>B</b>（新） · プロンプト 10 件', { cls: 'label hidden' }) +
      PW_Q.map(function (q, i) {
        return I('aev-a-pw-r' + i, 20, PW_RY(i), '<b class="aev-a-ri">' + i + '</b><span class="aev-a-rt">' + q + '</span>',
          { w: 184, h: 26, cls: 'aev-a-prow gray hidden' }) +
          I('aev-a-pw-ab' + i, 212, PW_RY(i), '–', { w: 66, h: 26, cls: 'aev-a-cell gray hidden' }) +
          I('aev-a-pw-ba' + i, 286, PW_RY(i), '–', { w: 66, h: 26, cls: 'aev-a-cell gray hidden' }) +
          I('aev-a-pw-rs' + i, 360, PW_RY(i), '–', { w: 70, h: 26, cls: 'aev-a-cell gray hidden' });
      }).join('') +
      I('aev-a-pw-ex', 454, 12, '<div class="hd">1 つのプロンプトに 2 つの回答</div>' +
        '<div class="aev-a-sm"><b>Q：</b>配送先住所は変更できますか？</div>' +
        '<div class="aev-a-ans blue"><b>1 · A</b> はい。発送されるまでは「注文」›「編集」から変更できます。</div>' +
        '<div class="aev-a-ans purple"><b>2 · B</b> はい。発送前に「注文」から編集してください。発送後は配送業者にお問い合わせください。</div>' +
        '<div class="aev-a-sm">ジャッジ：<b id="aev-a-pw-exv">–</b></div>', { w: 326, cls: 'card gray hidden' }) +
      I('aev-a-pw-bc', 454, 12, '<div class="hd">勝率</div>' +
        pwBarRow(0, 'A の勝ち · A を先に表示', 'red') + pwBarRow(1, '先に表示した方を選択', 'amber') + pwBarRow(2, 'A の勝ち · 両方の順序', 'green') +
        '<div class="aev-a-sm" id="aev-a-pw-bs">破線 = 50%、優劣なし</div>', { w: 326, cls: 'card blue hidden' }) +
      I('aev-a-pw-n', 454, 172, '<span id="aev-a-pw-nt">–</span>', { w: 326, cls: 'aev-a-note gray hidden' }) +
      moral('aev-a-pw-moral', 398, '両方の順序で尋ねる。反転は勝ちではなく引き分け'),
    steps: [
      { line: [0, 1, 2, 3], say: '1〜5 の採点はぶれます。<b>「1 と 2 のどちらが良いか？」</b>と尋ねるほうが簡単で安定します。人にとっても、ジャッジモデルにとってもです。', run: function (a) {
        a.show('aev-a-pw-tl aev-a-pw-ex');
        a.set('aev-a-pw-exv', '「1」 → A の勝ち');
      }, wait: 3000 },
      { line: [12, 13, 14], say: 'A を先に表示して 10 件のプロンプトをすべて実行します。A の勝ちは <b>' + cnt(PW_AB, 'A') + ' / 10 件</b>。勝率 ' + pc(PW_NAIVE) + ' です。A をずっと使い続けますか？', run: function (a) {
        a.hide('aev-a-pw-ex');
        a.show(pwRows); a.show('aev-a-pw-hq');
        pwCol(a, 'ab', PW_AB);
        a.show('aev-a-pw-bc'); pwBar(a, 0, PW_NAIVE);
      }, wait: 3200 },
      { line: [6, 7], say: '今度は順序を<b>入れ替えて</b>もう一度尋ねます。B が先、A が後。同じプロンプト、同じジャッジです。', run: function (a) {
        pwCol(a, 'ba', PW_BA);
      }, wait: 2800 },
      { line: 7, say: '<b>' + PW_FLIP.length + ' 件のプロンプトが反転</b>（' + PW_FLIP.join(', ') + '）：ジャッジは単に先に見た回答を選んでいただけです。', run: function (a) {
        a.rm(pwRows, 'aev-a-hot');
        PW_FLIP.forEach(function (i) { tone(a, 'aev-a-pw-r' + i, 'amber'); a.add('aev-a-pw-r' + i, 'aev-a-hot'); });
      }, wait: 3000 },
      { line: [6, 7], say: '測ってみましょう：20 件の判定で<b>先の枠</b>が勝った割合は ' + pc(PW_FIRST) + ' でした。公平なジャッジなら 50% 近くになるはずです。これが<b>位置バイアス（position bias）</b>です。', run: function (a) {
        pwBar(a, 1, PW_FIRST);
      }, wait: 3200 },
      { line: [5, 8, 9, 10], say: 'ルール：入れ替えても変わらない勝ちだけを数えます。反転は<b>引き分け</b>になります。結果：A <b>' + PW_W + '</b>, B <b>' + PW_L + '</b>、引き分け <b>' + PW_T + '</b>.', run: function (a) {
        PW_FLIP.forEach(function (i) { tone(a, 'aev-a-pw-r' + i, 'amber'); });
        pwCol(a, 'rs', PW_RES);
        a.show('aev-a-pw-hrs');
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20, 21], say: '勝率 =（勝ち + ½ × 引き分け）÷ n =（' + PW_W + ' + ' + (0.5 * PW_T) + ') ÷ ' + PW_N + ' = <b>' + pc(PW_RATE) + '</b>。次の値ではありません： ' + pc(PW_NAIVE) + '.', run: function (a) {
        pwBar(a, 2, PW_RATE);
        note(a, 'aev-a-pw-n', 'green', 'A は B に<b>わずかに</b>勝っているだけで、圧勝ではありません。15 ポイントの差はジャッジの位置バイアスでした。');
      }, wait: 3200 },
      { line: [20, 21], say: '10 件のプロンプトでは 55% を信頼するには少なすぎます。数百件を使い、人によるスポットチェックを加え、有意性を検定しましょう（上級レベル）。', run: function (a) {
        note(a, 'aev-a-pw-n', 'blue', 'さらに：プロンプトごとに順序をシャッフル · ルーブリックを使う · 判定の<b>前に</b>理由を求める · 多数のモデル → <b>Elo / Bradley–Terry</b> レーティング。');
      }, wait: 3400 },
      { line: [8, 9, 10], say: 'ペア判定は強力です。ただし、位置で勝者が決まらない場合に限ります。', run: function (a) {
        a.hide('aev-a-pw-n');
        a.show('aev-a-pw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Evals in CI ======================= */
  var CI_SL = [
    { k: 'billing', n: 40, base: 36, runs: [38, 38, 38] },
    { k: 'shipping', n: 40, base: 34, runs: [36, 35, 37] },
    { k: 'account', n: 20, base: 17, runs: [14, 13, 15] }
  ];
  var CI_TOL = 0.05;
  CI_SL.forEach(function (s) {
    s.b = s.base / s.n;
    s.m = sum(s.runs) / s.runs.length / s.n;
    s.d = s.m - s.b;
    s.fail = s.m < s.b - CI_TOL;
    s.lo = Math.min.apply(null, s.runs) / s.n; s.hi = Math.max.apply(null, s.runs) / s.n;
  });
  var CI_N = sum(CI_SL.map(function (s) { return s.n; }));
  var CI_OB = sum(CI_SL.map(function (s) { return s.base; })) / CI_N;
  var CI_ON = sum(CI_SL.map(function (s) { return s.m * s.n; })) / CI_N;
  var CI_FAILS = CI_SL.filter(function (s) { return s.fail; });
  if (CI_N !== 100 || f2(CI_OB) !== '0.87' || f2(CI_ON) !== '0.88' || CI_FAILS.length !== 1 || CI_FAILS[0].k !== 'account' ||
    f2(CI_SL[2].m) !== '0.70' || f2(CI_SL[2].d) !== '-0.15' || f2(CI_SL[2].lo) !== '0.65' || f2(CI_SL[2].hi) !== '0.75') throw new Error('evals-in-ci: data');
  var sgn = function (v) { var s = f2(Math.abs(v)); return (v < -0.0001 ? '−' : '+') + s; };
  var CI_STAGES = [['📝', 'PR #128', 'プロンプト編集'], ['🧪', '単体テスト', '–'], ['⚡', 'スモーク評価', '20 ケース'], ['📊', 'フル評価', '100 × 3 回実行'], ['🚦', 'ゲート', '–']];
  var CI_SX = function (k) { return 20 + k * 156; };
  var ciNode = function (a, k, tn, val) { a.show('aev-a-ci-s' + k); tone(a, 'aev-a-ci-s' + k, tn); if (val) a.set('aev-a-ci-s' + k + 'v', val); };
  var CI_RY = function (r) { return 120 + r * 42; };
  /* row r: 0..2 slices, 3 overall */
  var ciRow = function (r) {
    var p = 'aev-a-ci-r' + r, s = CI_SL[r];
    var name = s ? s.k + ' · ' + s.n : '全体 · ' + CI_N;
    var cell = function (sfx, x, w, cls) { return I(p + sfx, x, CI_RY(r), '–', { w: w, h: 34, cls: 'aev-a-cell gray hidden ' + (cls || '') }); };
    return I(p, 20, CI_RY(r), '<b class="aev-a-rt">' + name + '</b>', { w: 150, h: 34, cls: 'aev-a-prow ' + (s ? 'gray' : 'blue aev-a-ovr') + ' hidden' }) +
      cell('b', 178, 108) + cell('n', 294, 108) + cell('d', 410, 92) + cell('u', 510, 140, 'aev-a-small') + cell('g', 658, 122);
  };
  var ciRows = ids('aev-a-ci-r', 4);
  var ciFill = function (a, r, what) {           /* what: b base, n new, d delta, u runs, g gate */
    var p = 'aev-a-ci-r' + r, s = CI_SL[r], id = p + what;
    a.show(id);
    if (what === 'b') { a.text(id, f2(s ? s.b : CI_OB)); tone(a, id, 'gray'); }
    if (what === 'n') { a.text(id, f2(s ? s.m : CI_ON)); tone(a, id, 'blue'); }
    if (what === 'd') { var d = s ? s.d : CI_ON - CI_OB; a.text(id, sgn(d)); tone(a, id, d < -CI_TOL ? 'red' : 'green'); }
    if (what === 'u') { a.text(id, s ? s.runs.join(' · ') + ' / ' + s.n : '3 回の平均'); tone(a, id, 'gray'); }
    if (what === 'g') {
      if (!s) { a.text(id, '平均のゲート：合格'); tone(a, id, 'green'); return; }
      a.text(id, s.fail ? '✗ 不合格' : '✓ 合格'); tone(a, id, s.fail ? 'red' : 'green');
    }
  };
  var ciHead = ['スライス · n', 'ベースライン', 'この PR', '変化', '各回（合格数）', 'ゲート'];
  var CI_HX = [20, 178, 294, 410, 510, 658], CI_HW = [150, 108, 108, 92, 140, 122];

  S.push({
    level: 'mid', id: 'evals-in-ci', title: 'CI での評価', pillar: 'プロセス', file: 'ci_evals.py',
    tag: '評価をユニットテストのようにすべてのプルリクエストで実行します。高速なスモーク層、ノイズを平均化するために繰り返すフル層、そして許容幅付きの<b>スライスごと</b>のゲートです。平均は回帰を隠すことがあるからです。',
    code: [
      'import json, sys',
      'TOL = 0.05        # allowed drop per slice',
      '',
      'def rates(results):          # per slice',
      '    by = {}',
      '    for r in results:',
      '        k = r["slice"]',
      '        s = by.setdefault(k, [0, 0])',
      '        s[0] += r["ok"]; s[1] += 1',
      '    return {k: p / n for k, (p, n)',
      '            in by.items()}',
      '',
      'smoke = run_evals(SMOKE_20)   # every PR',
      'assert all(r["ok"] for r in smoke)',
      'runs = [rates(run_evals(GOLDEN, seed=s))',
      '        for s in (1, 2, 3)]   # LLMs vary',
      'new = {k: sum(r[k] for r in runs) / 3',
      '       for k in runs[0]}',
      'base = json.load(open("baseline.json"))',
      '# overall 0.87 -> 0.88: looks fine...',
      'fails = [k for k in base',
      '         if new[k] < base[k] - TOL]',
      'post_pr_comment(base, new, fails)',
      'if fails:',
      '    sys.exit(1)               # red build'
    ].join('\n'),
    html: svg(range(4).map(function (k) {
      return wire('aev-a-ci-w' + k, 'M' + (CI_SX(k) + 142) + ',41 L' + (CI_SX(k + 1) - 2) + ',41', { cls: 'aev-a-wire' });
    }).join('')) +
      CI_STAGES.map(function (st, k) { return node('aev-a-ci-s' + k, CI_SX(k), 14, 142, 54, st[0], st[1], st[2], 'gray'); }).join('') +
      ciHead.map(function (h, c) { return I('aev-a-ci-h' + c, CI_HX[c], 94, h, { w: CI_HW[c], cls: 'aev-a-th hidden' + (c ? '' : ' aev-a-left') }); }).join('') +
      range(4).map(ciRow).join('') +
      I('aev-a-ci-n', 20, 296, '<span id="aev-a-ci-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      I('aev-a-ci-pr', 20, 290, '<div class="hd">🤖 eval-bot が PR #128 にコメントしました</div>' +
        '<div class="aev-a-sm">❌ <b>account</b> が低下 ' + f2(CI_SL[2].b) + ' → ' + f2(CI_SL[2].m) + ' （許容 −' + f2(CI_TOL) +
        '）。失敗したケース：メール変更、アカウント削除、ユーザー名忘れ… · billing +' + f2(CI_SL[0].d) + ' · shipping +' + f2(CI_SL[1].d) +
        ' · golden_v1 · ジャッジ rubric v2 · 3 回実行</div>', { w: 760, cls: 'card red hidden' }) +
      moral('aev-a-ci-moral', 398, '平均ではなくすべてのスライスにゲートを。まずノイズを平均化する'),
    steps: [
      { line: 12, say: 'Daisuke が <b>PR #128</b> を作成します。プロンプトの編集です。CI では、ユニットテストと同じように、すべての PR で評価が実行されます。', run: function (a) {
        ciNode(a, 0, 'blue'); ciNode(a, 1, 'gray', '実行中…');
        a.draw('aev-a-ci-w0');
        a.later(500, function () { ciNode(a, 1, 'green', '✓ 214 件合格'); });
      }, wait: 2800 },
      { line: [12, 13], say: '第 1 層は<b>スモーク評価</b>：コードチェック（形式、必須語句）による 20 件の簡単なケースです。約 1 分で、ほぼ無料。すべて合格します。', run: function (a) {
        ciNode(a, 1, 'green', '✓ 214 件合格');
        a.draw('aev-a-ci-w1'); ciNode(a, 2, 'green', '✓ 20 / 20 · 1 分');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '第 2 層は<b>ゴールデンセット全体</b>：100 ケースを、シードを変えて <b>3 回</b>実行します。同じプロンプトでも実行ごとに回答が変わりうるからです。', run: function (a) {
        a.draw('aev-a-ci-w2'); ciNode(a, 3, 'amber', '100 × 3 回実行');
        a.show(ids('aev-a-ci-h', 6)); a.show(ciRows);
        range(4).forEach(function (r) { ciFill(a, r, 'u'); });
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 18], say: 'main から保存したベースラインと並べて、<b>スライスごと</b>の合格率を見ます。billing と shipping は改善しました。', run: function (a) {
        ciNode(a, 3, 'green', '✓ 完了 · 9 分');
        range(3).forEach(function (r) { ciFill(a, r, 'b'); ciFill(a, r, 'n'); ciFill(a, r, 'd'); });
      }, wait: 3000 },
      { line: 19, say: '全体：<b>' + f2(CI_OB) + ' → ' + f2(CI_ON) + '</b>。平均だけのゲートなら「改善 — マージ」と判断するでしょう。', run: function (a) {
        ['b', 'n', 'd', 'g'].forEach(function (w) { ciFill(a, 3, w); });
        a.add('aev-a-ci-r3g', 'glow');
      }, wait: 3000 },
      { line: [1, 20, 21], say: 'スライスごとのゲートの判断は違います：<b>account</b> が ' + f2(CI_SL[2].b) + ' → ' + f2(CI_SL[2].m) + 'に低下し、下げ幅は ' + f2(-CI_SL[2].d) +
        'で、許容幅 ' + f2(CI_TOL) + ' を超えています。<b>不合格です。</b>', run: function (a) {
        a.rm('aev-a-ci-r3g', 'glow');
        range(3).forEach(function (r) { ciFill(a, r, 'g'); });
        tone(a, 'aev-a-ci-r2', 'red'); a.add('aev-a-ci-r2', 'glow');
      }, wait: 3200 },
      { line: [1, 14, 15], say: 'なぜ許容幅が必要なのでしょうか？ account の 3 回の実行結果は ' + CI_SL[2].runs.join(', ') + ' / 20 件で、それだけで ±' + f2(CI_TOL) + ' のノイズがあります。厳しすぎるとビルドが不安定になり、緩すぎると本当の低下を見逃します。', run: function (a) {
        a.rm('aev-a-ci-r2', 'glow');
        note(a, 'aev-a-ci-n', 'amber', '許容幅は<b>測定したノイズ</b>から決めます。ベースラインを何度か実行し、各スライスが単独でどれだけ動くかを見ます。小さなスライスほどノイズが大きくなります。');
      }, wait: 3600 },
      { line: [22, 23, 24], say: 'CI は結果を PR に投稿し、ビルドを<b>赤</b>にします。作成者はどのスライスのどのケースが失敗したかを確認できます。', run: function (a) {
        a.hide('aev-a-ci-n'); a.show('aev-a-ci-pr');
        a.draw('aev-a-ci-w3'); ciNode(a, 4, 'red', '✗ ブロック');
      }, wait: 3200 },
      { line: [18, 19], say: '公正に保ちましょう：ベースラインは main から取り、同じゴールデンセット、ジャッジ、ルーブリックのバージョンを使います。更新するのは PR がマージされたときだけです。', run: function (a) {
        a.hide('aev-a-ci-pr');
        note(a, 'aev-a-ci-n', 'blue', 'レポートにはバージョンを固定して記載します（golden_v1、ジャッジ rubric v2）。コスト削減のため、モデル呼び出しを入力のハッシュでキャッシュします。大きなスイートはプッシュごとではなく夜間に実行します。');
      }, wait: 3600 },
      { line: [20, 21, 22, 23, 24], say: 'CI での評価は、ユーザーより先に回帰を見つけます。ただし、ゲートがすべてのスライスを見ている場合に限ります。', run: function (a) {
        a.hide('aev-a-ci-n');
        a.show('aev-a-ci-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'llm-judge': {
      facts: [
        ['LLM-as-a-judge', 'モデルがルーブリックを使って出力を採点・比較する。人によるレビューを数千件規模に広げられる'],
        ['較正セット', '人がすでにラベルを付けた出力。信頼する前に、これでジャッジとの一致を測る'],
        ['コーエンのカッパ（Cohen’s kappa）', '<code>κ = (p_o − p_e) / (1 − p_e)</code>：偶然を上回る一致。目安：0.4 未満は弱い、0.6〜0.8 は良好、0.8 超は非常に良好'],
        ['既知のバイアス', '冗長性、位置、自己優遇、甘さ（スコアが 4〜5 に集中）、ルーブリックの言い回しへの敏感さ'],
        ['緩和策', '具体的なルーブリック、採点済みの few-shot 例、2 値または 3 段階の尺度、スコアの前に推論、順序の入れ替え、複数のジャッジ']
      ],
      pitfalls: [
        '自己優遇を確認せずに、同じモデルを評価対象のシステムとジャッジの両方に使うこと。',
        '生の一致率だけを報告すること。ラベルが偏っていると、高い一致率が偶然から生じることがあります。',
        'ジャッジモデルやルーブリックを黙って変えること。履歴上のすべてのスコアが変わってしまいます。',
        '基準例のない 1〜10 のスコアを求めること。ジャッジも人も、そうした尺度を一貫して使えません。'
      ],
      uses: [
        '唯一の正解文字列が存在しない、有用性、口調、情報源への忠実性の採点。',
        'トリアージ：失敗の可能性が高いものをジャッジにフラグ付けさせ、人がレビューする。',
        '「回答が医薬品の用量について助言していないか？」のような、ガードレールの大規模なチェック。'
      ],
      interview: [
        { q: 'LLM ジャッジが信頼できることを、どうやって確かめますか？', a: '人手でラベル付けしたセットで実行し、一致率とカッパを測り、不一致を読み、長さや位置などの特定のバイアスをプローブします。ジャッジやルーブリックが変わったら繰り返します。' },
        { q: '生の一致率が誤解を招くのはなぜですか？', a: '大半の項目が合格なら、常に合格と言うジャッジは偶然によく一致します。カッパは、2 つの合格率だけから予想される一致を差し引きます。' },
        { q: '冗長性バイアスをどう減らしますか？', a: 'ルーブリックに長さは長所ではないと明記し、短い回答が勝つ採点済みの例を加え、長さに上限を設けるか正規化し、同じ回答を水増しした版でテストします。' }
      ]
    },

    'pairwise-eval': {
      facts: [
        ['ペア判定', '同じ入力に対する 2 つの出力を見せ、どちらが良いかを尋ねる。絶対スコアより一貫性が高い'],
        ['勝率', '<code>(wins + ½ × ties) / n</code>；50% は優劣なしを意味する'],
        ['位置バイアス', 'ジャッジは最初（ときに 2 番目）の枠を好む。両方の順序でテストし、反転は引き分けとして数える'],
        ['レーティング', '多数のシステムがある場合は、公開アリーナのように、すべてのペア比較の結果から Elo や Bradley–Terry のレーティングを推定する'],
        ['サンプルサイズ', '10 件のプロンプトから求めた勝率は誤差の幅がとても大きい。数百件を使い、区間を報告する']
      ],
      pitfalls: [
        '新しいバージョンだけを常に先に表示すること。勝率が水増しされます。',
        '引き分けを捨てたり負けとして数えたりすること。結論が変わってしまいます。',
        '弱いベースラインと比べて、どんな変更も「勝つ」ようにしてしまうこと。'
      ],
      uses: [
        '唯一の正解がないときに、2 つのプロンプトやモデルから選ぶこと。',
        '人の選好の調査や、学習用の選好データの収集。',
        'Elo 方式のレーティングで多数の候補システムを順位付けすること。'
      ],
      interview: [
        { q: '絶対評価よりペア比較を選ぶのはなぜですか？', a: '相対的な判断のほうが簡単で安定しているからです。評価者やジャッジは「4」が何を意味するかでは食い違いますが、2 つの回答のどちらが良いかでは一致しやすくなります。' },
        { q: '位置バイアスをどうやって検出しますか？', a: '各ペアを両方の順序で実行し、全体で先の枠が勝つ割合を測ります。50% から大きく離れていればバイアスがあります。一貫しないペアは引き分けとして数えます。' },
        { q: 'A の勝率は 40 件のプロンプトで 58% です。リリースしますか？', a: 'それだけでは判断しません。40 件のプロンプトでは区間が広く、50% を含む可能性が高いです。プロンプトを増やし、スライスと回帰を確認し、人の判断で裏付けます。' }
      ]
    },

    'evals-in-ci': {
      facts: [
        ['層', 'すべての PR でコードチェックによる高速なスモーク評価。マージ前または夜間にゴールデンセット全体（多くは LLM ジャッジ付き）'],
        ['繰り返し', 'LLM の出力は実行ごとに変わる。ゲートで判定する前に、繰り返し実行（または複数サンプル）して平均する'],
        ['スライスごとのゲート', '各スライスを許容幅付きでベースラインと比較する。全体の平均はスライスの回帰を隠すことがある'],
        ['許容範囲', '実行ごとのノイズを測って決める。小さなスライスには大きめの許容幅か、より多くのケースが必要'],
        ['部下', '差分、失敗したケース、固定したバージョン（ゴールデンセット、ジャッジ、ルーブリック）を PR に投稿する']
      ],
      pitfalls: [
        '平均スコアだけでゲートすること。',
        '非決定的なモデルに許容幅 0 を使うこと。ビルドがランダムに赤と緑を行き来し、誰も信用しなくなります。',
        'ブランチから、または別のバージョンのゴールデンセットでベースラインを更新すること。',
        'LLM ジャッジ付きのフルスイートをプッシュのたびに実行して予算を使い果たすこと。入力のハッシュでキャッシュし、実行を層に分けましょう。'
      ],
      uses: [
        '重要なユーザー層を壊すプロンプト、モデル、検索の変更をブロックすること。',
        '夜間の定期実行で、プロバイダーによる気付かれないモデル更新を検出すること。',
        '監査やリリースノートのために、バージョンごとのスコア履歴を残すこと。'
      ],
      interview: [
        { q: 'CI で LLM の評価が不安定にならないようにするには？', a: '可能なら temperature 0 を使い、繰り返し実行して平均し、測定したノイズから許容幅を決め、スライスごとに十分なケースを用意し、高速な決定的チェックと時間のかかるジャッジ評価を分けます。' },
        { q: 'なぜスライスごとにゲートするのですか？', a: 'スライスは逆方向に動くことがあるからです。大きなスライスでの改善が、account や安全性のケースのような、小さくても重要なスライスの大きな低下を隠すことがあります。' },
        { q: 'ベースラインはどこから取りますか？', a: 'main ブランチから、同じゴールデンセット、ジャッジ、ルーブリックのバージョンで取り、変更がマージされたら更新します。テスト対象の PR から取ってはいけません。' }
      ]
    }
  });
})();
