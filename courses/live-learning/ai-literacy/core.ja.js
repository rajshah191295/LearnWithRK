/* AI Literacy for Non-engineers track — Foundations (level 'core'): what AI, machine learning and LLMs are,
 * learning from examples, predictions not facts, what AI is good and bad at.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: notes are [key, text] pairs and steps find their
 * lines by key with `at` (it throws if a key is missing), so English and Japanese stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Classes and ids start with tailiteracy-c- (kit: tailiteracy-k-; CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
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
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var bar = function (id, label) {
    return '<div class="tailiteracy-k-brow"><span>' + label + '</span><div class="tailiteracy-k-track"><i class="tailiteracy-k-fill" id="' + id +
      '"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, pct, t) { a.css(id, 'width', pct + '%'); a.text(id + '-v', pct + '%'); tone(a, id, t || 'blue'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var S = [];

  /* ======================= 1. AI, ML and LLMs in plain words ======================= */
  var n1 = notes('what-is-ai', [
    ['h1', '# AI・機械学習・LLMをやさしく'],
    ['p1', 'AI：判断が必要なタスクをこなすコンピューター'],
    ['b1', ''],
    ['h2', '# コンピューターに教える2つの方法'],
    ['r1', '- ルール：人が「もし…なら…」をすべて書く'],
    ['r2', '- ルールは例外的なケースで破綻する'],
    ['r3', '- 学習：例を見せると、パターンを見つける'],
    ['b2', ''],
    ['h3', '# 大きい順に見る仲間たち'],
    ['f1', '- 機械学習：例から学ぶ'],
    ['f2', '- ディープラーニング：何層ものパターン'],
    ['f3', '- LLM：膨大なテキストで学習'],
    ['b3', ''],
    ['h4', '# 身近な例'],
    ['u1', '- 迷惑メールフィルター、写真検索、地図の所要時間'],
    ['u2', '- チャットボットと文章作成アシスタント'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 例からのパターン発見で、魔法ではない']
  ]);
  /* labelled examples the learner sees: [text, happy?] */
  var W_EX = [
    ['「壊れて届きました。返金してください。」', false],
    ['「素晴らしい対応、ありがとう！」', true],
    ['「2週間たってもまだ届きません。」', false],
    ['「完璧に動きます。ありがとう。」', true]
  ];
  if (W_EX.length !== 4 || W_EX.filter(function (e) { return e[1]; }).length !== 2) throw new Error('what-is-ai: data');
  var p1 = painter('tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-rules tailiteracy-c-w-m1 ' +
    'tailiteracy-c-w-ex tailiteracy-c-w-m2 tailiteracy-c-w-chat tailiteracy-c-w-uses tailiteracy-c-w-moral');
  var nest = function (id, x, y, w, h, t, head, sub) {
    return I(id, x, y, '<div class="hd">' + head + '</div><div class="tailiteracy-k-sub">' + sub + '</div>',
      { w: w, h: h, cls: 'card ' + t + ' tailiteracy-c-nest tailiteracy-k-wrap hidden' });
  };
  S.push({
    level: 'core', id: 'what-is-ai', title: 'AI・機械学習・LLMをやさしく', pillar: '基礎', file: 'what-is-ai.md',
    tag: 'AIは一つの大きな仲間。<b>機械学習</b>は例から学び、<b>LLM</b>は文章を書く分野です。',
    code: n1.code,
    html:
      nest('tailiteracy-c-w-ai', 20, 14, 370, 368, 'blue', '人工知能（AI）', '判断が必要なタスクをこなすコンピューター') +
      nest('tailiteracy-c-w-ml', 38, 88, 334, 286, 'green', '機械学習', '例からパターンを学ぶ') +
      nest('tailiteracy-c-w-dl', 56, 162, 298, 204, 'purple', 'ディープラーニング', '何層にも重ねたパターン発見') +
      nest('tailiteracy-c-w-llm', 74, 236, 262, 122, 'amber', '大規模言語モデル（LLM）', '膨大なテキストから学び、文章を書く') +
      I('tailiteracy-c-w-rules', 410, 14, '<div class="hd">方法1 · ルールを書く</div>' +
        '<div class="tailiteracy-k-line">メールに「返金」とあれば → クレーム</div>', { w: 370, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-w-m1', 410, 106, '<div class="tailiteracy-k-line">「最高！返金は不要です。」</div>' +
        '<div class="tailiteracy-c-res"><span class="tailiteracy-k-tag red">ルール判定：クレーム ✗</span></div>', { w: 370, cls: 'card red hidden' }) +
      I('tailiteracy-c-w-ex', 410, 14, '<div class="hd">方法2 · 例から学ぶ</div>' +
        W_EX.map(function (e) {
          return '<div class="tailiteracy-k-line tailiteracy-c-tk"><span>' + e[0] + '</span><span class="tailiteracy-k-tag ' + (e[1] ? 'green' : 'red') + '">' + (e[1] ? '☺' : '☹') + '</span></div>';
        }).join(''), { w: 370, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-w-m2', 410, 200, '<div class="tailiteracy-c-tk"><span>「最高！返金は不要です。」</span><span class="tailiteracy-k-tag green">学習結果：満足 ✓</span></div>',
        { w: 370, cls: 'card green hidden' }) +
      I('tailiteracy-c-w-chat', 410, 14, '<div class="hd">LLMのチャットボット</div>' +
        '<div class="tailiteracy-k-line">あなた：この顧客メールを1行で要約して。</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-hot">ボット：顧客は満足しており、返金は不要です。</div>', { w: 370, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-w-uses', 410, 162, '<div class="hd">すでに使っています</div><div class="tailiteracy-k-chips">' +
        '<span class="chip green">迷惑メールフィルター</span><span class="chip green">地図の到着予定時刻</span>' +
        '<span class="chip purple">顔で写真検索</span><span class="chip purple">音声入力</span>' +
        '<span class="chip amber">チャットボット</span><span class="chip amber">文章作成アシスタント</span></div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:8px">色 = 属する箱</div>', { w: 370, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-w-moral', '今日のAIは例から学んだパターン発見。役に立つが、魔法ではない'),
    steps: [
      { line: n1.at('h1', 'p1'), say: '<b>AI</b>とは、仕分け、認識、文章作成など、本来は人の判断が必要なタスクをコンピューターが行うことの総称です。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai'); a.flash('tailiteracy-c-w-ai');
      }, wait: 3400 },
      { line: n1.at('h2', 'r1'), say: '昔ながらの方法は<b>ルール</b>を書くことです。人が「メールに『返金』とあれば、それはクレーム」と決めます。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-rules'); a.flash('tailiteracy-c-w-rules');
      }, wait: 3400 },
      { line: n1.at('r2'), say: '現実はルールを破ります。この満足した顧客は「返金」と書いたので、ルールは誤って<b>クレーム</b>と判定します。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-rules tailiteracy-c-w-m1'); a.flash('tailiteracy-c-w-m1');
      }, wait: 3600 },
      { line: n1.at('r3', 'f1'), say: '<b>機械学習</b>はもう一つの方法です。ラベル付きの例をたくさん見せ、コンピューター自身にパターンを見つけさせます。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-ex'); a.flash('tailiteracy-c-w-ml tailiteracy-c-w-ex');
      }, wait: 3800 },
      { line: n1.at('r3'), say: '満足・不満のメールを何千通も学ぶと、1語ではなくメッセージ全体を読み、これを<b>満足</b>に分類します。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-ex tailiteracy-c-w-m2'); a.flash('tailiteracy-c-w-m2');
      }, wait: 3600 },
      { line: n1.at('f2'), say: '<b>ディープラーニング</b>は、何層ものパターン発見を重ねた機械学習です。写真、音声、文章を実用レベルにしました。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl'); a.flash('tailiteracy-c-w-dl');
      }, wait: 3600 },
      { line: n1.at('f3'), say: '<b>大規模言語モデル</b>（LLM）は、膨大なテキストで学習したディープラーニングです。文章の続きを書くので、会話も執筆もできます。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-chat'); a.flash('tailiteracy-c-w-llm tailiteracy-c-w-chat');
      }, wait: 4000 },
      { line: n1.at('h4', 'u1', 'u2'), say: '迷惑メールフィルター、地図の到着予定時刻、写真検索、音声入力、チャットボットなど、あなたはすでにこの仲間全体を使っています。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-chat tailiteracy-c-w-uses'); a.flash('tailiteracy-c-w-uses');
      }, wait: 3800 },
      { line: n1.at('h5', 't1'), say: '今日のAIの大半は<b>例から学んだパターン発見</b>です。役に立ちますが、魔法でも心でもありません。', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-chat tailiteracy-c-w-uses tailiteracy-c-w-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Learning from examples ======================= */
  var n2 = notes('learning-from-examples', [
    ['h1', '# 例から学ぶ'],
    ['p1', 'タスク：緊急のサポートチケットを見つける'],
    ['b1', ''],
    ['h2', '# 1. 人が例にラベルを付ける'],
    ['l1', '- 過去の各チケットに「緊急」か「緊急でない」かのラベル'],
    ['b2', ''],
    ['h3', '# 2. モデルがパターンを見つける'],
    ['m1', '- 緊急チケットに出る語：+点'],
    ['m2', '- 急ぎでないチケットに出る語：−点'],
    ['b3', ''],
    ['h4', '# 3. 新しいチケットを採点する'],
    ['s1', '- 点を合計：0より上 = 緊急'],
    ['s2', '- 0に近い = 判断不能：人が決める'],
    ['b4', ''],
    ['h5', '# うまくいかない原因'],
    ['w1', '- 誤ったラベルは誤った教訓を教える'],
    ['w2', '- 例が少ない = パターンが弱い'],
    ['b5', ''],
    ['h6', '# まとめ'],
    ['t1', '- 例が示すことだけを学び、それ以上は学ばない']
  ]);
  /* old tickets: [text, urgent?, words it contains] */
  var L_EX = [
    ['サイトが停止、誰もログインできない', true, ['down']],
    ['お客様が決済で支払いできない', true, ['cant', 'pay']],
    ['迅速な対応、ありがとう！', false, ['thanks']],
    ['料金ページに小さな誤字', false, ['typo']],
    ['決済ページが9:00から停止', true, ['pay', 'down']],
    ['ありがとう、請求書が届きました', false, ['thanks']]
  ];
  var L_WORDS = ['down', 'cant', 'pay', 'thanks', 'typo'];
  var L_SHOW = { down: '「停止」', cant: '「できない」', pay: '「支払」', thanks: '「ありがとう」', typo: '「誤字」' };
  /* score of a word = urgent tickets with it − calm tickets with it; flip = labels after a careless labeller */
  var lScore = function (w, flip) {
    return L_EX.reduce(function (s, e, k) {
      if (e[2].indexOf(w) < 0) return s;
      var urgent = flip && flip.indexOf(k) >= 0 ? !e[1] : e[1];
      return s + (urgent ? 1 : -1);
    }, 0);
  };
  var FLIP = [2, 5];
  var SC = L_WORDS.map(function (w) { return lScore(w); });
  var SCF = L_WORDS.map(function (w) { return lScore(w, FLIP); });
  /* new tickets: [text, words] */
  var L_NEW = [
    ['決済が停止：お客様が支払いできない', ['down', 'cant', 'pay']],
    ['ありがとう！FAQに小さな誤字が1つ', ['thanks', 'typo']],
    ['急ぎません、ありがとう。ただエクスポートが停止中', ['thanks', 'down']]
  ];
  var tot = function (words, sc) { return sum(words.map(function (w) { return sc[L_WORDS.indexOf(w)]; })); };
  var TA = tot(L_NEW[0][1], SC), TB = tot(L_NEW[1][1], SC), TC = tot(L_NEW[2][1], SC), TBF = tot(L_NEW[1][1], SCF);
  if (SC.join() !== '2,1,2,-2,-1' || SCF.join() !== '2,1,2,2,-1' || TA !== 5 || TB !== -3 || TC !== 0 || TBF !== 1) throw new Error('learning-from-examples: data');
  /* test results: share sorted correctly in PaperKite's (fictional) test, by number of examples */
  var L_ACC = [['例6件', 55], ['例600件', 83], ['例60,000件', 94]];
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };
  var p2 = painter('tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2 tailiteracy-c-l-acc tailiteracy-c-l-moral');
  var ticket = function (k) {
    return I('tailiteracy-c-l-n' + k, 548, 14 + k * 112, '<div class="tailiteracy-k-sub">新しいチケット</div><div class="tailiteracy-k-line">' + L_NEW[k][0] + '</div>' +
      '<div class="tailiteracy-c-sum" id="tailiteracy-c-l-s' + k + '"></div>', { w: 232, cls: 'card gray tailiteracy-k-wrap hidden' });
  };
  var scoreLine = function (words, sc) { return words.map(function (w) { return sgn(sc[L_WORDS.indexOf(w)]); }).join(' ') + ' = ' + sgn(tot(words, sc)); };
  var setLabels = function (a, flip) {
    L_EX.forEach(function (e, k) {
      var urgent = flip && flip.indexOf(k) >= 0 ? !e[1] : e[1];
      a.text('tailiteracy-c-l-t' + k, urgent ? '緊急' : '急ぎでない'); tone(a, 'tailiteracy-c-l-t' + k, urgent ? 'red' : 'green');
      a.rm('tailiteracy-c-l-t' + k, 'tailiteracy-k-off');
      a.rm('tailiteracy-c-l-x' + k, 'tailiteracy-k-bad'); if (flip && flip.indexOf(k) >= 0) a.add('tailiteracy-c-l-x' + k, 'tailiteracy-k-bad');
    });
  };
  var setScores = function (a, sc) {
    L_WORDS.forEach(function (w, k) { a.text('tailiteracy-c-l-w' + k, sgn(sc[k])); tone(a, 'tailiteracy-c-l-w' + k, sc[k] > 0 ? 'red' : 'green'); });
  };
  var VT = [['red', '緊急'], ['green', '急ぎでない'], ['amber', '判断保留']];
  var verdict = function (a, k, sc) {
    var v = tot(L_NEW[k][1], sc), id = 'tailiteracy-c-l-n' + k;
    var vt = v > 0 ? 0 : v < 0 ? 1 : 2;
    a.text('tailiteracy-c-l-s' + k, scoreLine(L_NEW[k][1], sc) + ' <span class="tailiteracy-k-tag ' + VT[vt][0] + '">' + VT[vt][1] + '</span>');
    tone(a, id, v > 0 ? 'red' : v < 0 ? 'green' : 'amber');
  };
  S.push({
    level: 'core', id: 'learning-from-examples', title: '例から学ぶ', pillar: '基礎', file: 'learning.md',
    tag: 'モデルは<b>ラベル付きの例</b>からパターンを見つけるので、その例が示すことをそのまま学びます。',
    code: n2.code,
    html:
      I('tailiteracy-c-l-ex', 20, 14, '<div class="hd">チームがラベルを付けた過去のチケット</div>' +
        L_EX.map(function (e, k) {
          return '<div class="tailiteracy-k-line tailiteracy-c-tk" id="tailiteracy-c-l-x' + k + '"><span>' + e[0] + '</span><span class="tailiteracy-k-tag tailiteracy-k-off" id="tailiteracy-c-l-t' + k + '"></span></div>';
        }).join(''), { w: 316, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-l-sc', 350, 14, '<div class="hd">学習した点数</div>' +
        L_WORDS.map(function (w, k) {
          return '<div class="tailiteracy-k-line tailiteracy-c-score"><span>' + L_SHOW[w] + '</span><span class="tailiteracy-k-tag" id="tailiteracy-c-l-w' + k + '"></span></div>';
        }).join(''), { w: 184, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      ticket(0) + ticket(1) + ticket(2) +
      I('tailiteracy-c-l-acc', 20, 276, '<div class="hd">良い例が多いほど仕分けが向上（テスト結果）</div>' +
        L_ACC.map(function (r, k) { return bar('tailiteracy-c-l-b' + k, r[0]); }).join(''), { w: 514, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-l-moral', 'モデルは例が示すことだけを学び、それ以上は学ばない'),
    steps: [
      { line: n2.at('h1', 'p1'), say: 'PaperKiteのサポートチームには毎日数百件のチケットが届きます。<b>緊急</b>のものを見つけるモデルが欲しいと考えています。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex'); L_EX.forEach(function (e, k) { a.add('tailiteracy-c-l-t' + k, 'tailiteracy-k-off'); a.rm('tailiteracy-c-l-x' + k, 'tailiteracy-k-bad'); });
      }, wait: 3200 },
      { line: n2.at('h2', 'l1'), say: 'まず、人が過去のチケットに「緊急」か「急ぎでない」かの<b>ラベル</b>を付けます。このラベル付きの例からモデルは学びます。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex'); setLabels(a);
      }, wait: 3400 },
      { line: n2.at('h3', 'm1', 'm2'), say: 'モデルは、どの語がどのラベルと一緒に出るかを数えます。「停止」は緊急チケット2件に出るので<b>+2</b>、「ありがとう」は<b>−2</b>です。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc'); setLabels(a); setScores(a, SC); a.flash('tailiteracy-c-l-sc');
      }, wait: 4000 },
      { line: n2.at('h4', 's1'), say: '新しいチケットが届きます。語の点を合計すると+2 +1 +2 = <b>+5</b>なので、緊急としてキューの先頭に入ります。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0'); setLabels(a); setScores(a, SC); verdict(a, 0, SC); a.flash('tailiteracy-c-l-n0');
      }, wait: 3800 },
      { line: n2.at('s1'), say: '誤字を知らせる親切なメモは−2 −1 = <b>−3</b>。急ぎでないので後回しで大丈夫です。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1'); setLabels(a); setScores(a, SC); verdict(a, 0, SC); verdict(a, 1, SC); a.flash('tailiteracy-c-l-n1');
      }, wait: 3400 },
      { line: n2.at('s2'), say: 'これは信号が混ざっています：−2 +2 = <b>0</b>。モデルは判断できないので、良い仕組みなら人に回します。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2'); setLabels(a); setScores(a, SC);
        verdict(a, 0, SC); verdict(a, 1, SC); verdict(a, 2, SC); a.flash('tailiteracy-c-l-n2');
      }, wait: 3600 },
      { line: n2.at('h5', 'w1'), say: '今度は、雑な担当者が「ありがとう」を含む2件を緊急とラベル付けします。「ありがとう」は<b>+2</b>に反転し、誤字のメモが緊急になります：+2 −1 = +1。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1'); setLabels(a, FLIP); setScores(a, SCF);
        verdict(a, 0, SCF); verdict(a, 1, SCF); a.flash('tailiteracy-c-l-n1');
      }, wait: 4400 },
      { line: n2.at('w2'), say: 'ラベルを正しく戻すと、<b>例を増やす</b>ことが大きく効きます。PaperKiteのテストでは、例6件で55%、60,000件で94%正解しました。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2 tailiteracy-c-l-acc');
        setLabels(a); setScores(a, SC); verdict(a, 0, SC); verdict(a, 1, SC); verdict(a, 2, SC);
        L_ACC.forEach(function (r, k) { setBar(a, 'tailiteracy-c-l-b' + k, r[1], k === 2 ? 'green' : 'purple'); });
      }, wait: 4000 },
      { line: n2.at('h6', 't1'), say: 'モデルには独自の常識はありません。間違いも含めて、<b>例が示すこと</b>を学びます。', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2 tailiteracy-c-l-acc tailiteracy-c-l-moral');
        setLabels(a); setScores(a, SC); verdict(a, 0, SC); verdict(a, 1, SC); verdict(a, 2, SC);
        L_ACC.forEach(function (r, k) { setBar(a, 'tailiteracy-c-l-b' + k, r[1], k === 2 ? 'green' : 'purple'); });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Predictions, not facts ======================= */
  var n3 = notes('predictions-not-facts', [
    ['h1', '# 予測であって事実ではない'],
    ['p1', 'チャットボットは1語ずつ書く'],
    ['b1', ''],
    ['h2', '# どう書くか'],
    ['g1', '- 次に来うる多くの語を採点'],
    ['g2', '- 可能性の高い語を選び、繰り返す'],
    ['g3', '- 標準では何も調べていない'],
    ['b2', ''],
    ['h3', '# なぜ重要か'],
    ['m1', '- 「最も可能性が高い」は「あなたにとって正しい」ではない'],
    ['m2', '- 落ち着いた自信ある口調は証拠ではない'],
    ['b3', ''],
    ['h4', '# より安全に使う'],
    ['s1', '- 本物の資料をチャットに貼り付ける'],
    ['s2', '- 事実、数字、日付を確認する'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 回答は確認すべき予測として扱う']
  ]);
  var G1 = [['金曜日', 41], ['月曜日', 33], ['明日', 18], ['午後3時', 8]];
  var G2 = [['30日', 38], ['14日', 31], ['7日', 21], ['60日', 10]];
  var G2S = [2, 96, 1, 1]; /* after the handbook is pasted in */
  if (sum(G1.map(function (g) { return g[1]; })) !== 100 || sum(G2.map(function (g) { return g[1]; })) !== 100 || sum(G2S) !== 100 ||
      G2[0][1] <= G2[1][1] || G2S[1] !== 96) throw new Error('predictions-not-facts: data');
  var p3 = painter('tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb tailiteracy-c-p-moral');
  var SENT = [
    'チーム会議は…',
    'チーム会議は<b>金曜日</b>…',
    'チーム会議は<b>金曜日</b>の午後、3号室に変更になりました。'
  ];
  var g1 = function (a, hi) { G1.forEach(function (g, k) { setBar(a, 'tailiteracy-c-p-x' + k, g[1], hi && k === 0 ? 'green' : 'blue'); }); };
  var g2 = function (a, after) {
    G2.forEach(function (g, k) { setBar(a, 'tailiteracy-c-p-y' + k, after ? G2S[k] : g[1], after ? (k === 1 ? 'green' : 'gray') : (k === 0 ? 'amber' : 'blue')); });
  };
  var ans = function (a, mode) {
    a.rm('tailiteracy-c-p-a1 tailiteracy-c-p-a2 tailiteracy-c-p-ts tailiteracy-c-p-tw tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 0) a.add('tailiteracy-c-p-a1 tailiteracy-c-p-a2 tailiteracy-c-p-ts tailiteracy-c-p-tw tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 1) a.add('tailiteracy-c-p-a2 tailiteracy-c-p-tw tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 2) a.add('tailiteracy-c-p-a2 tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 3) a.add('tailiteracy-c-p-a1 tailiteracy-c-p-ts tailiteracy-c-p-tw', 'tailiteracy-k-off');
    tone(a, 'tailiteracy-c-p-c', mode === 2 ? 'red' : mode === 3 ? 'green' : 'gray');
  };
  S.push({
    level: 'core', id: 'predictions-not-facts', title: '予測であって事実ではない', pillar: '基礎', file: 'predictions.md',
    tag: 'チャットボットはありそうな語を<b>予測</b>します。資料を渡さない限り、事実を調べはしません。',
    code: n3.code,
    html:
      I('tailiteracy-c-p-a', 20, 14, '<div class="hd">チャットボットが1語ずつ書く</div><div class="tailiteracy-c-sent" id="tailiteracy-c-p-s"></div>',
        { w: 470, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-g1', 510, 14, '<div class="hd">次の語の候補</div>' + G1.map(function (g, k) { return bar('tailiteracy-c-p-x' + k, g[0]); }).join(''),
        { w: 270, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-c', 20, 176, '<div class="hd">自社のことを聞く</div>' +
        '<div class="tailiteracy-k-line">あなた：PaperKiteの返金期間はどれくらい？</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-hot" id="tailiteracy-c-p-a1">ボット：PaperKiteは購入から<b>30日</b>以内なら返金します。</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok" id="tailiteracy-c-p-a2">ボット：ハンドブックには<b>14日</b>以内の返金とあります。</div>' +
        '<div style="margin-top:6px"><span class="tailiteracy-k-tag amber" id="tailiteracy-c-p-ts">自信ありげ</span> ' +
        '<span class="tailiteracy-k-tag red" id="tailiteracy-c-p-tw">自社には誤り</span>' +
        '<span class="tailiteracy-k-tag green" id="tailiteracy-c-p-tg">資料に基づく ✓</span></div>',
        { w: 470, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-g2', 510, 176, '<div class="hd">回答の候補</div>' + G2.map(function (g, k) { return bar('tailiteracy-c-p-y' + k, g[0]); }).join(''),
        { w: 270, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-hb', 20, 330, '<b>PaperKiteハンドブック 4ページ：</b>購入から14日以内は返金可。', { w: 470, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-p-moral', 'AIの回答は予測として扱い、本物の資料で確認する'),
    steps: [
      { line: n3.at('h1', 'p1'), say: 'チャットボットは回答を<b>1語ずつ</b>書きます。各語は、次に来ることが多いものの推測です。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a'); a.text('tailiteracy-c-p-s', SENT[0]);
      }, wait: 3400 },
      { line: n3.at('h2', 'g1'), say: '次の語について、多くの候補を採点します。点数は学習したテキストのパターンから来ています。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1'); a.text('tailiteracy-c-p-s', SENT[0]); g1(a, false);
      }, wait: 3600 },
      { line: n3.at('g2'), say: '可能性の高い語、41%の<b>金曜日</b>を選んで文に加え、また推測します。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1'); a.set('tailiteracy-c-p-s', SENT[1]); g1(a, true);
      }, wait: 3400 },
      { line: n3.at('g3'), say: '1語ずつ、回答は流暢な文章になります。何も<b>調べて</b>いません。予測しただけです。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1'); a.set('tailiteracy-c-p-s', SENT[2]); g1(a, true);
      }, wait: 3400 },
      { line: n3.at('h3'), say: '次に、見たことのないこと、PaperKite独自の返金ルールを聞きます。それでも候補はあります。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, false); ans(a, 0);
      }, wait: 3400 },
      { line: n3.at('m1', 'm2'), say: '最上位の候補<b>30日</b>は、お店一般によくあるパターンです。それを落ち着いた自信ある口調で書きます。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, false); ans(a, 1);
      }, wait: 3800 },
      { line: n3.at('m1'), say: '実際のハンドブックには<b>14日</b>とあります。回答は流暢で自信に満ちていましたが、この会社にとっては誤りでした。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, false); ans(a, 2);
        a.flash('tailiteracy-c-p-hb');
      }, wait: 3800 },
      { line: n3.at('h4', 's1', 's2'), say: 'ハンドブックのページをチャットに貼ると候補が変わり、<b>14日</b>が96%になります。それでも確認は必要です。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, true); ans(a, 3);
      }, wait: 4000 },
      { line: n3.at('h5', 't1'), say: 'AIの回答はすべて<b>予測</b>として読みましょう。事実、数字、日付には本物の資料が必要です。', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb tailiteracy-c-p-moral'); a.text('tailiteracy-c-p-s', SENT[2]);
        g1(a, true); g2(a, true); ans(a, 3);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. What AI is good and bad at ======================= */
  var n4 = notes('good-and-bad-at', [
    ['h1', '# AIの得意・不得意'],
    ['p1', '2つの質問でどんなタスクも分類'],
    ['b1', ''],
    ['h2', '# 2つの質問'],
    ['q1', '- 間違えるとどれだけ困るか？'],
    ['q2', '- 結果をすぐ確認できるか？'],
    ['b2', ''],
    ['h3', '# 4つの箱'],
    ['x1', '- 間違いの影響小・確認が容易：使ってよい'],
    ['x2', '- 間違いの影響大・確認が容易：使って確認'],
    ['x3', '- 間違いの影響小・確認が困難：アイデアのみ'],
    ['x4', '- 間違いの影響大・確認が困難：AI任せにしない'],
    ['b3', ''],
    ['h4', '# 全体として'],
    ['g1', '- 得意：下書き、要約、アイデア、言い換え'],
    ['g2', '- 苦手：正確な事実、最新ニュース、人に関する判断'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 間違いの影響が小さいか、見つけやすい場面でAIを使う']
  ]);
  /* quadrants: 0 top-left (costly, easy), 1 top-right (costly, hard), 2 bottom-left (cheap, easy), 3 bottom-right (cheap, hard) */
  var QX = [60, 312, 60, 312], QY = [16, 16, 186, 186], QW = 248, QH = 166;
  var Q = [['使って確認', 'amber'], ['AI任せにしない', 'red'], ['使ってよい', 'green'], ['アイデアのみ', 'blue']];
  /* tasks: [text, quadrant] in the order they arrive */
  var TASKS = [
    ['チームのパーティー名を出し合う', 2],
    ['顧客への返信を下書きする', 0],
    ['今週の業界ニュースを要約する', 3],
    ['どのローン申請を却下するか決める', 1],
    ['四半期売上報告の合計', 0]
  ];
  var QCOUNT = [0, 0, 0, 0];
  var SLOT = TASKS.map(function (t) { return QCOUNT[t[1]]++; });
  if (QCOUNT.join() !== '2,1,1,1' || TASKS.length !== 5) throw new Error('good-and-bad-at: data');
  var p4ids = 'tailiteracy-c-g-q0 tailiteracy-c-g-q1 tailiteracy-c-g-q2 tailiteracy-c-g-q3 tailiteracy-c-g-ay tailiteracy-c-g-ax tailiteracy-c-g-rule tailiteracy-c-g-moral';
  var p4 = painter(p4ids + ' ' + TASKS.map(function (t, k) { return 'tailiteracy-c-g-t' + k; }).join(' '));
  var QUADS = 'tailiteracy-c-g-q0 tailiteracy-c-g-q1 tailiteracy-c-g-q2 tailiteracy-c-g-q3 tailiteracy-c-g-ay tailiteracy-c-g-ax';
  var placeTasks = function (a, upto) {
    TASKS.forEach(function (t, k) {
      var id = 'tailiteracy-c-g-t' + k;
      if (k <= upto) { a.move(id, QX[t[1]] + 10, QY[t[1]] + 50 + SLOT[k] * 54); tone(a, id, Q[t[1]][1]); }
    });
  };
  var shown = function (upto, extra) {
    var ids = [QUADS];
    for (var k = 0; k <= upto; k++) ids.push('tailiteracy-c-g-t' + k);
    if (extra) ids.push(extra);
    return ids.join(' ');
  };
  var setQL = function (a, on) { [0, 1, 2, 3].forEach(function (k) { if (on) a.rm('tailiteracy-c-g-l' + k, 'tailiteracy-k-off'); else a.add('tailiteracy-c-g-l' + k, 'tailiteracy-k-off'); }); };
  S.push({
    level: 'core', id: 'good-and-bad-at', title: 'AIの得意・不得意', pillar: '判断力', file: 'good-and-bad.md',
    tag: 'すべてのタスクを2つの質問で分類しましょう：<b>間違えるとどれだけ困るか</b>、そして<b>すぐ確認できるか</b>？',
    code: n4.code,
    html:
      Q.map(function (q, k) {
        return I('tailiteracy-c-g-q' + k, QX[k], QY[k], '<div class="tailiteracy-c-ql" id="tailiteracy-c-g-l' + k + '">' + q[0] + '</div>', { w: QW, h: QH, cls: 'tailiteracy-c-q ' + q[1] + ' hidden' });
      }).join('') +
      I('tailiteracy-c-g-ay', 0, 16, '<div style="height:166px;display:flex;align-items:center">ミスの影響が大きい</div><div style="height:166px;display:flex;align-items:center">ミスの影響が小さい</div>',
        { w: 54, cls: 'tailiteracy-c-ax hidden' }) +
      I('tailiteracy-c-g-ax', 60, 358, '<div style="display:flex"><div style="width:252px">確認しやすい</div><div style="width:248px">確認しにくい</div></div>',
        { w: 500, cls: 'tailiteracy-c-ax hidden' }) +
      TASKS.map(function (t, k) { return I('tailiteracy-c-g-t' + k, 566, 40, t[0], { w: 228, cls: 'tailiteracy-c-task gray hidden' }); }).join('') +
      I('tailiteracy-c-g-rule', 586, 16, '<div class="hd">全体として</div>' +
        '<div class="tailiteracy-k-sub">得意</div><div class="tailiteracy-k-line tailiteracy-k-ok">最初の下書き、要約、アイデア、言い換え、日常文の翻訳</div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:8px">苦手</div><div class="tailiteracy-k-line tailiteracy-k-bad">正確な事実や数字、最新ニュース、人に関する判断</div>',
        { w: 194, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-g-moral', '間違いの影響が小さいか、見つけやすい場面でAIを使う'),
    steps: [
      { line: n4.at('h1', 'p1'), say: 'AIツールには得意な仕事と苦手な仕事があります。勘に頼らず、各タスクをシンプルな<b>表</b>で分類しましょう。', run: function (a) {
        p4(a, shown(-1)); setQL(a, false);
      }, wait: 3200 },
      { line: n4.at('h2', 'q1', 'q2'), say: '縦軸：<b>間違えるとどれだけ困るか</b>？横軸：<b>結果をすぐ確認できるか</b>？これで4つの箱ができます。', run: function (a) {
        p4(a, shown(-1)); setQL(a, true); a.flash('tailiteracy-c-g-q0 tailiteracy-c-g-q1 tailiteracy-c-g-q2 tailiteracy-c-g-q3');
      }, wait: 3600 },
      { line: n4.at('x1'), say: 'パーティー名：ダメな案でも損はなく、すぐ分かります。<b>使ってよい</b>。', run: function (a) {
        p4(a, shown(0)); setQL(a, true); placeTasks(a, 0);
      }, wait: 3200 },
      { line: n4.at('x2'), say: '顧客への返信はより重要ですが、送る前に読めます。<b>使って確認</b>。', run: function (a) {
        p4(a, shown(1)); setQL(a, true); placeTasks(a, 1);
      }, wait: 3400 },
      { line: n4.at('x3'), say: 'ニュースの要約は、簡単に確認できない事実を取り違えることがあります。<b>アイデア</b>には良いが、情報源にはしないこと。', run: function (a) {
        p4(a, shown(2)); setQL(a, true); placeTasks(a, 2);
      }, wait: 3400 },
      { line: n4.at('x4'), say: 'ローンの却下は実在の人を傷つけ、理由の確認も困難です。<b>AI任せにしない</b>：人が判断します。', run: function (a) {
        p4(a, shown(3)); setQL(a, true); placeTasks(a, 3);
      }, wait: 3800 },
      { line: n4.at('x2'), say: '報告書の合計は正確さが必須ですが、スプレッドシートと照合できます。数字はすべて<b>使って確認</b>。', run: function (a) {
        p4(a, shown(4)); setQL(a, true); placeTasks(a, 4);
      }, wait: 3600 },
      { line: n4.at('h4', 'g1', 'g2'), say: 'パターン：<b>下書き、要約、アイデア</b>は得意。正確な事実、最新ニュース、人に関する判断は苦手です。', run: function (a) {
        p4(a, shown(4, 'tailiteracy-c-g-rule')); setQL(a, true); placeTasks(a, 4);
      }, wait: 4000 },
      { line: n4.at('h5', 't1'), say: 'AIを使う前に2つの質問をしましょう。<b>間違いの影響が小さいか、見つけやすい</b>場面で使います。', run: function (a) {
        p4(a, shown(4, 'tailiteracy-c-g-rule tailiteracy-c-g-moral')); setQL(a, true); placeTasks(a, 4);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-ai': {
      facts: [
        ['人工知能（AI）', '本来は人の判断が必要なタスクをコンピューターが行うことの総称'],
        ['機械学習（ML）', 'AIを作る方法の一つ。手書きのルールに従う代わりに、コンピューターが例からパターンを見つける'],
        ['ディープラーニング', '何層も重ねた機械学習。画像、音声、文章を実用レベルにした'],
        ['大規模言語モデル（LLM）', '膨大なテキストで学習し、文章の続きを書くディープラーニングのモデル。チャットボットを動かしている'],
        ['生成AI', '仕分けや採点だけでなく、新しい文章、画像、音声、動画を作り出すAI']
      ],
      pitfalls: [
        'AIが人のように「理解」していると考える。AIはパターンを見つけるだけで、自分の目標や人生経験はありません。',
        'あらゆるソフトウェアを「AI」と呼ぶ。多くのツールは固定のルールに従うだけで、それで十分なことも多いです。',
        '会話が上手だから、1つのAIツールで何でもできると思い込む。'
      ],
      uses: [
        'メールの迷惑メールフィルターや銀行の不正アラート（機械学習）。',
        '顔による写真のグループ化、音声入力、ライブ字幕（ディープラーニング）。',
        'チャットボット、文章作成・要約アシスタント（LLM）。'
      ],
      interview: [
        { q: '技術に詳しくない同僚に機械学習をどう説明しますか？', a: 'ルールを書く代わりに、正解付きの例をたくさん見せると、コンピューターがパターンを学び、新しいケースにも答えられるようになります。たくさんの果物を見て、熟れたものを見分けられるようになるのと同じです。' },
        { q: 'ChatGPTのようなAIは、AI全般と同じですか？', a: 'いいえ。チャットボットは一分野（大規模言語モデル（LLM））です。AIには迷惑メールフィルター、経路計画、画像認識なども含まれます。' }
      ]
    },
    'learning-from-examples': {
      facts: [
        ['例（データポイント）', 'モデルが学ぶ1つのケース。たとえば過去のチケット1件'],
        ['ラベル', '例に付けられた正解（「緊急」など）。通常は人が付けます'],
        ['学習', 'モデルがラベル付きの例に合うよう自らを調整する段階'],
        ['モデル', '学習から生まれるもの。新しいケースを採点できるパターン'],
        ['正解率', 'テストケースのうち正解した割合。必ず「何でテストしたか？」を確認しましょう']
      ],
      pitfalls: [
        'データを増やせば必ず解決すると信じる。誤った例や偏った例が増えると、誤った教訓をより速く学びます。',
        'ラベルは人が付けるもので、その人の癖や間違いも含まれることを忘れる。',
        '学習に使ったのと同じ例でモデルをテストする。実力以上に良く見えてしまいます。'
      ],
      uses: [
        'サポートチケット、メール、請求書を種類や緊急度で仕分ける。',
        '写真から工場ラインの不良品を見つける。',
        '解約しそうな顧客を予測し、スタッフが先に連絡できるようにする。'
      ],
      interview: [
        { q: 'モデルがおかしな間違いをします。まずどこを見ますか？', a: '学習した例とラベルです。正しいか、新しいか、間違えるケースに似た例が含まれているかを見ます。' },
        { q: 'モデルが判断に迷うとき、なぜ人を関与させるのですか？', a: '中間付近のケースはパターンが最も弱いところです。そこを人が担当し、その判断が新しく、より良い例にもなります。' }
      ]
    },
    'predictions-not-facts': {
      facts: [
        ['次の語の予測', 'LLMは、可能性の高い次の語（厳密には語の断片）を選ぶことを繰り返して文章を書きます'],
        ['尤度', '学習時に、似た文章でその続きがどれだけ当てはまったか。正しさではありません'],
        ['グラウンディング', '回答の根拠となる信頼できる情報源（文書、データベース）をモデルに与えること'],
        ['自信ある口調', '回答の書きぶり。正しくても間違っていても同じように聞こえます']
      ],
      pitfalls: [
        '流暢で、詳しく、丁寧だからという理由で回答を信じる。',
        '実際の文書を渡さずに、自社のルールについて質問する。',
        'チャットボットの数字、日付、名前を確認せずに報告書へ写す。'
      ],
      uses: [
        '規程、契約書、報告書を貼り付け、その文章についてだけ質問する。',
        '自社の文書を検索し、回答の横に出典を示す社内ツールを使う。',
        '根拠にした文をチャットボットに引用させ、その文を確認する。'
      ],
      interview: [
        { q: 'チャットボットが間違った答えを自信満々に返すのはなぜですか？', a: 'もっともらしい語を予測しているからです。文体は常に流暢で、回答が本物の情報源に結び付いていない限り事実を確認しません。' },
        { q: '社内規程に関する回答の信頼性を高めるには？', a: '規程の本文（または検索できるツール）を渡し、該当箇所を引用させ、重要な回答は人が確認します。' }
      ]
    },
    'good-and-bad-at': {
      facts: [
        ['間違いのコスト', '出力が誤っていた場合に起こること：恥、金銭、安全、誰かの権利'],
        ['確認のしやすさ', '出力が正しいことを人がどれだけ早く確かめられるか'],
        ['ヒューマン・イン・ザ・ループ', '出力を使う前に人が確認または承認すること'],
        ['人に関する判断', '採用、融資、成績、健康：影響が大きいため、AIは支援にとどめ、単独で決めない']
      ],
      pitfalls: [
        '最悪の間違いのコストではなく、最高のデモでツールを評価する。',
        '最新ニュースや法律問題など、確認しにくい「手早い事実確認」にAIを使う。',
        '一見よさそうだったので、下書きをそのまま最終版にしてしまう。'
      ],
      uses: [
        'チームのルール：緑のタスクは自由に使用、黄のタスクは必ず確認、赤のタスクはAI任せにしない。',
        '人が手を入れる、メール、議事録、スライドの最初の下書き。',
        '人が判断する前に選択肢を出し合う。'
      ],
      interview: [
        { q: '上司に「これにAIを使えるか？」と聞かれたら、どう答えますか？', a: '間違えるとどれだけ困るか、出力をどれだけ簡単に確認できるかを問います。影響が小さいか確認しやすければ、確認付きで使えます。影響が大きく確認が難しければ、AIは支援し、人が判断します。' },
        { q: '普段は正しくても、AIを使うのが危険なタスクを挙げてください。', a: 'ローンや求人への応募を却下すること。まれな間違いでも実在の人を傷つけ、気付くのも困難です。' }
      ]
    }
  });
})();
