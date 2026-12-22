/* Learning How to Learn track — Foundations lessons (level 'core'): how memory fades (Ebbinghaus),
 * active recall and spaced repetition. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Steps build on each other and set their end state directly (a.later runs at once while fast-forwarding),
 * so a deep link lands on the same picture as live playback. All learners are fictional.
 * CSS: core.css (every class and id prefixed ll21-). */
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
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll21-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll21-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll21-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll21-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll21-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll21-mo ll21-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll21-mo ll21-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll21-mo ll21-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'll21-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'll21-hap ll21-sad'); if (m) a.add(id, 'll21-' + m); };
  /* replace a card's content and show it */
  var card = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  /* Simple illustrative memory model: after review i, retention R = exp(-(t - review time) / S[i]).
   * Returns [[t, R], ...] with a jump back to R = 1 at every review. */
  var decay = function (revs, S, tEnd, n) {
    var pts = [];
    revs.forEach(function (t0, i) {
      var t1 = i + 1 < revs.length ? revs[i + 1] : tEnd;
      for (var j = 0; j <= n; j++) { var t = t0 + (t1 - t0) * j / n; pts.push([t, Math.exp(-(t - t0) / S[i])]); }
    });
    return pts;
  };
  var pathOf = function (pts, fx, fy) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + fx(p[0]).toFixed(1) + ' ' + fy(p[1]).toFixed(1); }).join(' ');
  };
  /* retention just before each later review must be the same (the "catch it before it fades" point) */
  var preReview = function (revs, S) {
    return revs.slice(1).map(function (t, i) { return Math.exp(-(t - revs[i]) / S[i]); });
  };

  var S = [];

  /* ======================= 1. How Memory Fades (Ebbinghaus) ======================= */
  var fcCode = [
    '# 記憶はどう薄れるか',
    'Hermann Ebbinghaus（1885 年）：自分の記憶で実験',
    '- 無意味な音節（DAX、BOK…）のリストを覚えた',
    '- 時間とともにどれだけ残るかを測定',
    '',
    '# 忘却曲線',
    '- 最初の数時間で最も急に減る',
    '- 約 58%（20 分後）、44%（1 時間後）が残る',
    '- 約 34%（1 日後）',
    '- その後は緩やかに：1 か月後で約 21%',
    '- 「節約率（savings）」を測定：再学習で短縮できた時間',
    '  （記憶は弱まっただけで、消えてはいない）',
    '',
    '# 傾きを変えるもの',
    '- 意味：知識とつながった内容は、無意味な音節より忘れにくい',
    '- 睡眠は新しい記憶の定着を助ける',
    '- 復習するたびに、次の減り方が緩やかになる',
    '',
    '# つまり？',
    '- 忘れるのは普通のことで、本人の欠点ではない',
    '- 復習は忘れる前に計画する（忘れた後ではなく）',
    '- 少し忘れかけてからの復習のほうが、記憶を強くする'
  ];
  var fcAt = finder(fcCode, 'forgetting-curve');
  /* Ebbinghaus (1885) savings, rounded: [time label, % kept] */
  var EB = [['開始', 100], ['20 分', 58], ['1 時間', 44], ['9 時間', 36], ['1 日', 34], ['2 日', 28], ['6 日', 25], ['31 日', 21]];
  (function () {
    for (var k = 1; k < EB.length; k++) if (!(EB[k][1] < EB[k - 1][1])) throw new Error('forgetting-curve: data');
    if (EB[1][1] !== 58 || EB[2][1] !== 44 || EB[4][1] !== 34 || EB[7][1] !== 21) throw new Error('forgetting-curve: data');
  })();
  var FX = function (k) { return 70 + k * 58; }, FY = function (p) { return 330 - p * 2.6; };
  /* "meaningful material": an illustrative curve that loses half as much */
  var MEAN = EB.map(function (e) { return 100 - (100 - e[1]) / 2; });
  if (MEAN[7] !== 60.5) throw new Error('forgetting-curve: meaning data');
  var seg = function (k) { return 'M ' + FX(k - 1) + ' ' + FY(EB[k - 1][1]) + ' L ' + FX(k) + ' ' + FY(EB[k][1]); };
  /* mini chart: reviews on days 1, 3, 7 (illustrative model) */
  var MREV = [0, 1, 3, 7], MS = [1.2, 2.4, 4.8, 9.6];
  var MPRE = preReview(MREV, MS);
  if (MPRE.some(function (r) { return Math.abs(r - MPRE[0]) > 1e-9; }) || Math.abs(MPRE[0] - 0.4346) > 0.001) throw new Error('forgetting-curve: review model');
  var mx = function (t) { return 10 + t / 14 * 232; }, my = function (r) { return 80 - r * 66; };
  var MINI = '<svg class="ll21-mini" viewBox="0 0 250 90" aria-hidden="true">' +
    '<path class="ll21-mx" d="M 10 12 L 10 80 L 244 80"/>' +
    '<path class="ll21-m0" d="' + pathOf(decay([0], [MS[0]], 14, 40), mx, my) + '"/>' +
    '<path class="ll21-m1" d="' + pathOf(decay(MREV, MS, 14, 16), mx, my) + '"/>' +
    MREV.slice(1).map(function (t) { return '<circle class="ll21-mr" cx="' + mx(t).toFixed(1) + '" cy="' + my(1) + '" r="3.5"/>'; }).join('') +
    '</svg>';
  var FC_STEEP = [1, 2], FC_DAY = [3, 4], FC_TAIL = [5, 6, 7];
  var fcPts = function (a, ks) {
    ks.forEach(function (k, i) {
      a.later(i * 320, function () { a.draw('ll21-fc-s' + k); a.show('ll21-fc-d' + k + ' ll21-fc-v' + k + ' ll21-fc-x' + k); });
    });
  };
  var aiko = function (a, txt, t, m) { a.text('ll21-fc-tag', txt); tone(a, 'll21-fc-tag', t); mood(a, 'll21-fc-aiko', m); };
  S.push({
    level: 'core', id: 'forgetting-curve', title: '記憶はどう薄れるか（Ebbinghaus）', pillar: '記憶', file: 'forgetting-curve.md',
    tag: '私たちは<b>最初に速く</b>忘れ、その後はゆっくり忘れます。この曲線を知れば、<b>いつ</b>復習すべきかがわかります。',
    code: fcCode.join('\n'),
    html: svg(
      wire('ll21-fc-ax', 'M 60 60 L 60 330 L 492 330', { cls: 'll21-axis', marker: 'none' }) +
      wire('ll21-fc-g50', 'M 60 200 L 492 200', { cls: 'll21-grid', marker: 'none' }) +
      wire('ll21-fc-mean', 'M ' + MEAN.map(function (p, k) { return FX(k) + ' ' + FY(p).toFixed(1); }).join(' L '), { cls: 'll21-cv green dashed', marker: 'none' }) +
      EB.slice(1).map(function (e, i) { return wire('ll21-fc-s' + (i + 1), seg(i + 1), { cls: 'll21-cv purple', marker: 'none' }); }).join('')) +
      I('ll21-fc-yt', 8, 36, '保持率（%）', { cls: 'll21-ax hidden' }) +
      [[100, 'y0'], [50, 'y1'], [0, 'y2']].map(function (y) {
        return I('ll21-fc-' + y[1], 10, FY(y[0]) - 8, y[0] + '%', { w: 42, cls: 'll21-yl hidden' });
      }).join('') +
      EB.map(function (e, k) {
        return I('ll21-fc-d' + k, FX(k) - 7, FY(e[1]) - 7, '', { w: 14, h: 14, cls: 'll21-dot purple hidden' }) +
          I('ll21-fc-v' + k, FX(k) + 4, FY(e[1]) - 26, e[1] + '%', { w: 46, cls: 'll21-val purple hidden' }) +
          I('ll21-fc-x' + k, FX(k) - 32, 338, e[0], { w: 64, cls: 'll21-xl hidden' });
      }).join('') +
      I('ll21-fc-xt', 150, 362, '学習からの経過時間 · 目盛りは等間隔ではない', { w: 280, cls: 'll21-xl ll21-xt hidden' }) +
      I('ll21-fc-z0', 150, 96, '急降下', { cls: 'll21-zone red hidden' }) +
      I('ll21-fc-z1', 330, 236, 'ゆるやかに薄れる', { cls: 'll21-zone green hidden' }) +
      I('ll21-fc-mn', 300, 116, '意味のある内容（イメージ）', { cls: 'll21-zone green hidden' }) +
      I('ll21-fc-side', 510, 56, '', { w: 270, cls: 'card gray hidden' }) +
      fig('ll21-fc-aiko', 520, 296, 'Aiko', '学習者', 'blue') +
      I('ll21-fc-tag', 600, 318, '', { w: 180, cls: 'll21-tag blue hidden' }) +
      moral('ll21-fc-moral', '忘れるのは普通のこと。薄れる前に復習しよう'),
    steps: [
      { line: fcAt('Hermann Ebbinghaus', '- 無意味な音節', '- 時間とともに'), say: '1885 年、<b>Hermann Ebbinghaus</b> は自分の記憶で実験しました。無意味な音節のリストを覚え、どれだけ残っているかを測ったのです。', run: function (a) {
        card(a, 'll21-fc-side', '<div class="hd">Ebbinghaus、1885 年</div>' +
          '<div class="ll21-p"><b>意味のない</b>音節を使ったので、それまでの知識は助けになりませんでした。</div>' +
          '<div class="row"><span class="chip purple">DAX</span><span class="chip purple">BOK</span><span class="chip purple">YAT</span><span class="chip purple">ZUG</span></div>' +
          '<div class="ll21-p">そして 20 分後、1 時間後、1 日後…と、1 か月後まで確かめました。</div>');
        tone(a, 'll21-fc-side', 'purple');
      }, wait: 3800 },
      { line: fcAt('# 忘却曲線'), say: '残っている量を時間に沿ってグラフにします。覚えた直後は <b>100%</b> です。Aiko は新しい単語を 20 個覚えたところです。', run: function (a) {
        a.draw('ll21-fc-ax ll21-fc-g50');
        a.show('ll21-fc-yt ll21-fc-y0 ll21-fc-y1 ll21-fc-y2 ll21-fc-xt ll21-fc-d0 ll21-fc-v0 ll21-fc-x0 ll21-fc-aiko ll21-fc-tag');
        aiko(a, '覚えた直後：100%', 'blue', 'hap');
        card(a, 'll21-fc-side', '<div class="hd">忘却曲線</div>' +
          '<div class="ll21-p">各点は、その間<b>一度も復習せずに</b>、一定時間後にどれだけ残っているかを示します。</div>');
        tone(a, 'll21-fc-side', 'purple');
      }, wait: 3400 },
      { line: fcAt('- 最初の数時間', '- 約 58%'), say: '減り方は<b>最初が最も急</b>です。20 分後には約 58%、1 時間後には 44% しか残りません。', run: function (a) {
        fcPts(a, FC_STEEP);
        aiko(a, '1 時間後: ' + EB[2][1] + '%', 'amber', null);
        card(a, 'll21-fc-side', '<div class="hd">最初の 1 時間</div>' +
          '<div class="ll21-p">最初の 1 時間で<b>半分以上</b>が失われます。新しい記憶はもろいのです。</div>');
        tone(a, 'll21-fc-side', 'amber');
      }, wait: 3600 },
      { line: fcAt('- 約 34%'), say: '<b>翌日</b>には、約 3 分の 1 しか残っていません: ' + EB[4][1] + '%.', run: function (a) {
        fcPts(a, FC_DAY);
        aiko(a, '翌日: ' + EB[4][1] + '%', 'red', 'sad');
        card(a, 'll21-fc-side', '<div class="hd">1 日後</div>' +
          '<div class="ll21-p">復習しないと、たった 1 日で約 <b>3 分の 2</b> が消えます。</div>');
        tone(a, 'll21-fc-side', 'red');
      }, wait: 3400 },
      { line: fcAt('- その後は緩やか'), say: 'その後、曲線は<b>緩やか</b>になります。最初の数日を乗り越えた記憶はゆっくり薄れ、1 か月後で約 21% です。', run: function (a) {
        fcPts(a, FC_TAIL);
        a.show('ll21-fc-z0 ll21-fc-z1');
        aiko(a, '1 か月後: ' + EB[7][1] + '%', 'gray', 'sad');
        card(a, 'll21-fc-side', '<div class="hd">2 つの段階</div>' +
          '<div class="ll21-li red"><i>1</i>数時間での急な減少</div>' +
          '<div class="ll21-li green"><i>2</i>数週間かけてのゆっくりした減少</div>');
        tone(a, 'll21-fc-side', 'gray');
      }, wait: 3600 },
      { line: fcAt('- 「節約率（savings）」を測定', '  （記憶は弱まった'), say: 'Ebbinghaus は<b>節約率</b>、つまり再学習がどれだけ速くなるかを測りました。記憶は弱まっていても、<b>消えてはいなかった</b>のです。', run: function (a) {
        a.hide('ll21-fc-z0 ll21-fc-z1');
        card(a, 'll21-fc-side', '<div class="hd">「34%」の意味</div>' +
          '<div class="ll21-p">1 日後にリストを覚え直すと、最初に覚えたときより<b>約 3 分の 1 短い時間</b>で済みました。</div>' +
          '<div class="ll21-p">つまり、復習は一からやり直すより<b>速い</b>のです。</div>');
        tone(a, 'll21-fc-side', 'blue');
        aiko(a, '覚え直しは速い', 'blue', null);
      }, wait: 4000 },
      { line: fcAt('# 傾きを変えるもの', '- 意味', '- 睡眠'), say: '実際に学ぶ内容は無意味ではありません。<b>意味</b>や既存の知識とのつながりが曲線を緩やかにし、<b>睡眠</b>が記憶の定着を助けます。', run: function (a) {
        a.draw('ll21-fc-mean'); a.show('ll21-fc-mn');
        card(a, 'll21-fc-side', '<div class="hd">緩やかな曲線</div>' +
          '<div class="ll21-li green"><i>✓</i>知っていることと結びつける</div>' +
          '<div class="ll21-li green"><i>✓</i>繰り返すだけでなく理解する</div>' +
          '<div class="ll21-li green"><i>✓</i>勉強した後は眠る</div>' +
          '<div class="ll21-cap">点線の曲線はイメージで、測定値ではありません。</div>');
        tone(a, 'll21-fc-side', 'green');
      }, wait: 3800 },
      { line: fcAt('- 復習するたびに'), say: '最も効く手段は<b>復習</b>です。復習するたびに曲線がリセットされ、次の減り方は<b>緩やか</b>になります。', run: function (a) {
        card(a, 'll21-fc-side', '<div class="hd">1、3、7 日目に復習</div>' + MINI +
          '<div class="ll21-cap"><b class="ll21-k green">緑</b>：復習あり · <b class="ll21-k gray">灰色</b>：復習なし<br>（説明用モデル）</div>');
        tone(a, 'll21-fc-side', 'green');
        aiko(a, '復習 → ゆっくり薄れる', 'green', 'hap');
      }, wait: 3800 },
      { line: fcAt('# つまり？', '- 忘れるのは普通', '- 復習は忘れる前に', '- 少し忘れかけ'), say: '忘れるのは<b>普通のこと</b>です。忘れる前に復習を計画しましょう。思い出そうとする努力が、記憶をより強くします。', run: function (a) {
        a.hide('ll21-fc-side');
        a.show('ll21-fc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Active Recall ======================= */
  /* Roediger & Karpicke (2006), experiment 1: % of idea units recalled. [delay, reread, recall] */
  var RK = [['5 分', 81, 75], ['2 日', 54, 68], ['1 週間', 42, 56]];
  if (!(RK[0][1] > RK[0][2] && RK[1][2] > RK[1][1] && RK[2][2] - RK[2][1] === 14)) throw new Error('active-recall: data');
  var rkLine = function (r) {
    return '- テストまで ' + r[0] + ': ' + (r[1] > r[2] ? '再読' : '想起') + ' のほうが好成績 (' + Math.max(r[1], r[2]) + '% 対 ' + Math.min(r[1], r[2]) + '%)';
  };
  var arCode = [
    '# アクティブリコール',
    '記憶に入れるだけでなく、記憶から「取り出す」',
    '- 再読やハイライトは、はかどった気になる',
    '- しかし「見覚えがある」と「思い出せる」は別物',
    '  （「流暢性の錯覚」）',
    '',
    '# テスト効果',
    '- Roediger & Karpicke (2006): students read a text,',
    '  then reread it, or wrote down all they recalled',
    rkLine(RK[0]),
    rkLine(RK[1]),
    rkLine(RK[2]),
    '',
    '# やり方',
    '- 本を閉じ、覚えていることを書くか声に出す',
    '- フラッシュカード：表に質問、裏に答え',
    '- 先に答えてから確認：答えをのぞかない',
    '- 見出しを質問に変える',
    '- 模擬試験や過去問を使う',
    '',
    '# 効果を上げるコツ',
    '- 努力が要るほど難しく感じるが、よく定着する',
    '- すぐに確認して間違いを直す',
    '- 間違えたカードは正解できるまで残す',
    '- 人に教えるつもりで声に出して説明する'
  ];
  var arAt = finder(arCode, 'active-recall');
  var BAR = 1.5; /* px per % */
  /* what Mia got down from memory: [text, ok] */
  var MIA = [['Ebbinghaus、1885 年、無意味な音節', 1], ['最初の数時間で最も急に減る', 1], ['1 日後に約 3 分の 1 が残る', 1], ['「節約率」の意味は？', 0]];
  var CONF = { ben: 90, mia: 55 };
  var meter = function (id) { return '<div class="ll21-mt"><span>自信度</span><div class="ll21-meter"><i id="' + id + '" style="width:0"></i></div><b id="' + id + 'v"></b></div>'; };
  var setMeter = function (a, id, v) { a.css(id, 'width', v + '%'); a.text(id + 'v', v + '%'); };
  var TXT = [[30, 50], [10, 70], [45, 35]]; /* faux text lines: [highlight start %, highlight width %] */
  var arBars = function (a, gs) {
    gs.forEach(function (g, i) {
      a.later(i * 350, function () {
        a.css('ll21-ar-b' + g + '0', 'height', RK[g][1] * BAR + 'px'); a.css('ll21-ar-b' + g + '1', 'height', RK[g][2] * BAR + 'px');
        a.show('ll21-ar-v' + g + '0 ll21-ar-v' + g + '1');
      });
    });
  };
  S.push({
    level: 'core', id: 'active-recall', title: 'アクティブリコール', pillar: '学習スキル', file: 'active-recall.md',
    tag: '読み返すだけでなく、<b>本を閉じて</b>記憶から取り出しましょう。自分をテストすることが学びになります。',
    code: arCode.join('\n'),
    html:
      I('ll21-ar-ch', 124, 12, '同じ章：「記憶はどう薄れるか」 · 1 回読んだ', { cls: 'll21-tag gray hidden' }) +
      fig('ll21-ar-ben', 36, 62, 'Ben', '再読する', 'blue') +
      fig('ll21-ar-mia', 36, 228, 'Mia', '想起する', 'green') +
      I('ll21-ar-bc', 124, 46, '<div class="hd">Ben · 再読 + ハイライト <em class="ll21-cnt" id="ll21-ar-rc">×1</em></div>' +
        TXT.map(function (t) { return '<div class="ll21-line"><i style="left:' + t[0] + '%;width:' + t[1] + '%"></i></div>'; }).join('') +
        meter('ll21-ar-cb'), { w: 340, cls: 'card blue hidden' }) +
      I('ll21-ar-il', 150, 178, '見覚えがある ≠ 思い出せる', { w: 290, cls: 'll21-tag red hidden' }) +
      I('ll21-ar-mc', 124, 214, '<div class="hd">Mia · 本を閉じて書き出す</div>' +
        MIA.map(function (m, k) {
          return '<div class="ll21-li ' + (m[1] ? 'green' : 'amber') + ' hidden" id="ll21-ar-m' + k + '"><i>' + (m[1] ? '✓' : '?') + '</i>' + m[0] + '</div>';
        }).join('') + meter('ll21-ar-cm'), { w: 340, cls: 'card green hidden' }) +
      I('ll21-ar-res', 490, 52, '<div class="hd">文章の想起率（%）</div><div class="ll21-bars">' +
        RK.map(function (r, g) {
          return '<div class="ll21-grp"><div class="ll21-pair">' +
            [1, 2].map(function (c) {
              return '<div class="ll21-bc"><em class="hidden" id="ll21-ar-v' + g + (c - 1) + '">' + r[c] + '</em>' +
                '<span class="ll21-bar ' + (c === 1 ? 'blue' : 'green') + '" id="ll21-ar-b' + g + (c - 1) + '" style="height:0"></span></div>';
            }).join('') + '</div></div>';
        }).join('') + '</div><div class="ll21-glab">' + RK.map(function (r) { return '<small>' + r[0] + '</small>'; }).join('') + '</div>' +
        '<div class="ll21-leg"><span class="blue"><i></i>再読</span><span class="green"><i></i>想起</span></div>' +
        '<div class="ll21-cap">Roediger &amp; Karpicke, 2006</div>', { w: 290, cls: 'card gray hidden' }) +
      I('ll21-ar-win', 560, 350, '1 週間後：想起 +' + (RK[2][2] - RK[2][1]) + ' ポイント', { w: 200, cls: 'll21-tag green hidden' }) +
      /* view B */
      I('ll21-ar-fc', 50, 64, '<div class="ll21-fq"><small>表 · 質問</small><b>忘却曲線は、なぜ最初が最も急なのか？</b></div>' +
        '<div class="ll21-fa"><small>裏 · 答え</small><b>新しい記憶はもろく、大半が最初の数時間で失われるから。</b></div>', { w: 400, h: 190, cls: 'll21-fc purple hidden' }) +
      I('ll21-ar-ft', 50, 276, '先に紙に書くか声に出して答える → それから裏返す', { w: 400, cls: 'll21-tag purple hidden' }) +
      I('ll21-ar-side', 490, 52, '', { w: 290, cls: 'card gray hidden' }) +
      moral('ll21-ar-moral', '入れるだけでなく、取り出そう'),
    steps: [
      { line: arAt('# アクティブリコール', '記憶から「取り出す」'), say: 'Ben と Mia は同じ章を 1 回読みました。これからそれぞれ 10 分間で復習します。2 人は<b>違う方法</b>を選びます。', run: function (a) {
        a.show('ll21-ar-ch ll21-ar-ben ll21-ar-mia');
      }, wait: 3200 },
      { line: arAt('- 再読やハイライト'), say: 'Ben は<b>読み返して</b>ハイライトを引きます。すらすら読めて楽なので、わかっていると<b>自信</b>を持ちます。', run: function (a) {
        a.show('ll21-ar-bc'); a.add('ll21-ar-bc', 'll21-hlon'); a.text('ll21-ar-rc', '×3');
        setMeter(a, 'll21-ar-cb', CONF.ben); mood(a, 'll21-ar-ben', 'hap');
      }, wait: 3400 },
      { line: arAt('- 本を閉じ'), say: 'Mia は<b>本を閉じて</b>、覚えていることをすべて書き出します。こちらのほうが大変で、自信も持てません。', run: function (a) {
        a.show('ll21-ar-mc');
        MIA.forEach(function (m, k) { a.later(k * 300, function () { a.show('ll21-ar-m' + k); }); });
        setMeter(a, 'll21-ar-cm', CONF.mia);
      }, wait: 3800 },
      { line: arAt('- しかし「見覚えがある」', '  （「流暢性'), say: '再読がすらすら感じるのは、文章に<b>見覚え</b>があるからです。しかし、見覚えがあることは思い出せることではありません。Mia の抜けは、何を確認すべきかを教えてくれます。', run: function (a) {
        a.show('ll21-ar-il'); a.flash('ll21-ar-il');
        a.add('ll21-ar-m3', 'glow');
      }, wait: 3800 },
      { line: arAt('# テスト効果', '- Roediger', '  then reread', '- テストまで 5 分'), say: 'ある古典的な研究がまさにこれを調べました。<b>5 分後</b>のテストでは、再読したグループのほうが少しだけ好成績でした: ' + RK[0][1] + '% 対 ' + RK[0][2] + '%.', run: function (a) {
        a.rm('ll21-ar-m3', 'glow');
        a.show('ll21-ar-res'); arBars(a, [0]);
      }, wait: 3800 },
      { line: arAt('- テストまで 2 日', '- テストまで 1 週間'), say: 'しかし <b>2 日後</b>と <b>1 週間後</b>では、想起したグループがはっきり上回りました: ' + RK[2][2] + '% 対 ' + RK[2][1] + '%（1 週間後）。これが<b>テスト効果</b>です。', run: function (a) {
        arBars(a, [1, 2]); a.show('ll21-ar-win');
        mood(a, 'll21-ar-ben', 'sad'); mood(a, 'll21-ar-mia', 'hap');
      }, wait: 4200 },
      { line: arAt('- フラッシュカード', '- 先に答えて'), say: '<b>フラッシュカード</b>を使えば、想起を手軽に練習できます。質問を読み、<b>先に答えてから</b>、裏返して確認します。', run: function (a) {
        a.hide('ll21-ar-ch ll21-ar-ben ll21-ar-mia ll21-ar-bc ll21-ar-mc ll21-ar-il ll21-ar-res ll21-ar-win');
        a.show('ll21-ar-fc ll21-ar-ft');
        a.later(1600, function () { a.add('ll21-ar-fc', 'll21-back'); a.flash('ll21-ar-fc'); });
        card(a, 'll21-ar-side', '<div class="hd">想起の方法</div>' +
          '<div class="ll21-li green"><i>1</i>本を閉じて書き出す</div>' +
          '<div class="ll21-li green"><i>2</i>フラッシュカード：答えてから確認</div>' +
          '<div class="ll21-li green"><i>3</i>模擬試験、過去問</div>');
        tone(a, 'll21-ar-side', 'green');
      }, wait: 3800 },
      { line: arAt('- 見出しを', '- 模擬試験'), say: 'カードがない？ それなら、すべての<b>見出しを質問に変えて</b>、先を読む前に答えましょう。', run: function (a) {
        card(a, 'll21-ar-side', '<div class="hd">見出し → 質問</div>' +
          '<div class="ll21-hq"><s>忘却曲線</s><b>忘却曲線は何を示している？</b></div>' +
          '<div class="ll21-hq"><s>節約率</s><b>覚え直しはなぜ速い？</b></div>' +
          '<div class="ll21-hq"><s>睡眠と記憶</s><b>睡眠は記憶をどう助ける？</b></div>');
        tone(a, 'll21-ar-side', 'blue');
      }, wait: 3800 },
      { line: arAt('# 効果を上げるコツ', '- 努力が要る', '- すぐに確認', '- 間違えたカード', '- 人に教えるつもりで'), say: '想起は難しく感じますが、それこそが大事な点です。すぐに確認して間違いを直し、間違えたカードは残し、<b>声に出して説明</b>しましょう。', run: function (a) {
        card(a, 'll21-ar-side', '<div class="hd">効果を上げるコツ</div>' +
          '<div class="ll21-li amber"><i>!</i>難しい = 効いている証拠。失敗ではない</div>' +
          '<div class="ll21-li blue"><i>✓</i>すぐに確認し、間違いを直す</div>' +
          '<div class="ll21-li blue"><i>↺</i>間違えたカードは束に残す</div>' +
          '<div class="ll21-li purple"><i>◎</i>教えるつもりで説明する</div>');
        tone(a, 'll21-ar-side', 'purple');
        a.show('ll21-ar-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Spaced Repetition ======================= */
  var REV = [1, 3, 7, 14, 30];             /* review days after first learning (day 0) */
  var SREV = [0].concat(REV), SS = [1.5, 3, 6, 10.5, 24, 48]; /* illustrative stability (days) after each session */
  var CRAM_S = 2, END = 32;
  var SPRE = preReview(SREV, SS);
  var REVIEW_AT = SPRE[0];
  if (SPRE.some(function (r) { return Math.abs(r - REVIEW_AT) > 1e-9; }) || Math.abs(REVIEW_AT - Math.exp(-2 / 3)) > 1e-9 ||
    Math.exp(-END / CRAM_S) > 0.01 || Math.exp(-(END - 30) / SS[5]) < 0.9) throw new Error('spaced-repetition: model');
  /* rough guide (Cepeda et al., 2008): gap ≈ 10–20% of how long you need it */
  var GOAL = 90, GAP = [Math.round(GOAL * 0.1), Math.round(GOAL * 0.2)];
  if (GAP[0] !== 9 || GAP[1] !== 18) throw new Error('spaced-repetition: guide');
  var srCode = [
    '# 間隔反復',
    '忘れる直前に復習する',
    '',
    '# 詰め込み vs 分散',
    '- 詰め込み：すべての復習を一度にまとめて行う',
    '- 分散：同じ回数の復習を数日に分けて行う',
    '- 同じ時間でも、分散した記憶のほうがはるかに長持ち',
    '',
    '# 間隔を広げる',
    '- 復習日（学習日から）: ' + REV.join(', ') + ' 日',
    '- うまく思い出せたら、次の間隔を長くする',
    '- 忘れていたら？ そのカードは短い間隔からやり直す',
    '- 間隔 ≈ 覚えておく必要がある期間の 10–20%',
    '  （目安。Cepeda et al., 2008）',
    '',
    '# ライトナーボックス',
    '- 5 つのボックス：ボックス 1 は毎日 … ボックス 5 は毎月',
    '- 正解 → カードを 1 つ上のボックスへ',
    '- 不正解 → ボックス 1 に戻す',
    '',
    '# SRS アプリがスケジュールを管理',
    '- 今日が期日のカードだけを表示',
    '- 各回答を正直に評価：again / hard / good',
    '',
    '# ポイント',
    '- 毎日少しずつのほうが、週 1 回のまとめ学習に勝る',
    '- 1 日の復習枚数を無理のない量に保つ',
    '- 1 枚に 1 つの事実。カードは自分で作る'
  ];
  var srAt = finder(srCode, 'spaced-repetition');
  var SX = function (t) { return 120 + 340 * Math.sqrt(t / END); }, SY = function (r) { return 330 - 180 * r; };
  var RY = SY(REVIEW_AT).toFixed(1);
  /* Leitner boxes: [label, interval]; cards: [kanji, reading, box, slot] */
  var BOX = [['ボックス 1', '毎日'], ['ボックス 2', '3 日'], ['ボックス 3', '1 週間'], ['ボックス 4', '2 週間'], ['ボックス 5', '1 か月']];
  var KC = [['山', 'yama', 2, 0], ['森', 'mori', 1, 0], ['駅', 'eki', 1, 1], ['働', 'hataraku', 0, 0], ['曜', 'yō', 3, 0], ['川', 'kawa', 4, 0]];
  var BX = function (b) { return 30 + b * 88; };
  var KX = function (b) { return BX(b) + 8; }, KY = function (s) { return 158 + s * 64; };
  var UP = 1, DOWN = 4; /* card indexes: 森 answered right, 曜 answered wrong */
  if (BOX.length !== 5 || KC[UP][2] !== 1 || KC[DOWN][2] !== 3) throw new Error('spaced-repetition: box data');
  var VIEW_A = 'll21-sr-rl0 ll21-sr-rl1 ll21-sr-cram ll21-sr-yl0 ll21-sr-yl1 ll21-sr-xt ' +
    SREV.map(function (t, k) { return 'll21-sr-d' + k + ' ll21-sr-x' + k; }).join(' ') + ' ' + REV.map(function (t, k) { return 'll21-sr-g' + k; }).join(' ') + ' ll21-sr-rv';
  var VIEW_B = 'll21-sr-lt ll21-sr-res ' + BOX.map(function (b, k) { return 'll21-sr-b' + k; }).join(' ') + ' ' + KC.map(function (c, k) { return 'll21-sr-k' + k; }).join(' ');
  S.push({
    level: 'core', id: 'spaced-repetition', title: '間隔反復', pillar: '見直し', file: 'spaced-repetition.md',
    tag: '同じ学習時間を分散させましょう。<b>忘れる直前</b>に、間隔を<b>広げながら</b>復習します。',
    code: srCode.join('\n'),
    html: svg(
      wire('ll21-sr-ax', 'M 110 146 L 110 330 L 468 330', { cls: 'll21-axis', marker: 'none' }) +
      wire('ll21-sr-line', 'M 110 ' + RY + ' L 468 ' + RY, { cls: 'll21-cv amber dashed', marker: 'none' }) +
      wire('ll21-sr-c0', pathOf(decay([0], [CRAM_S], END, 60), SX, SY), { cls: 'll21-cv red', marker: 'none' }) +
      wire('ll21-sr-c1', pathOf(decay(SREV, SS, END, 18), SX, SY), { cls: 'll21-cv green', marker: 'none' })) +
      I('ll21-sr-rl0', 14, 48, '詰め込み', { w: 84, cls: 'll21-rowl red hidden' }) +
      I('ll21-sr-rl1', 14, 94, '分散', { w: 84, cls: 'll21-rowl green hidden' }) +
      I('ll21-sr-cram', 112, 44, 'day 0 に 6 回すべて', { cls: 'll21-tag red hidden' }) +
      SREV.map(function (t, k) {
        return I('ll21-sr-d' + k, SX(t) - 8, 96, '', { w: 16, h: 16, cls: 'll21-dot green hidden' }) +
          I('ll21-sr-x' + k, SX(t) - 22, 338, 'day ' + t, { w: 44, cls: 'll21-xl hidden' });
      }).join('') +
      REV.map(function (t, k) {
        return I('ll21-sr-g' + k, (SX(SREV[k]) + SX(t)) / 2 - 22, 118, '+' + (t - SREV[k]) + ' d', { w: 44, cls: 'll21-gap hidden' });
      }).join('') +
      I('ll21-sr-yl0', 52, SY(1) - 8, '100%', { w: 50, cls: 'll21-yl hidden' }) +
      I('ll21-sr-yl1', 52, SY(0) - 8, '0%', { w: 50, cls: 'll21-yl hidden' }) +
      I('ll21-sr-xt', 150, 362, '時間とともに覚えている量 · 説明用モデル', { w: 300, cls: 'll21-xl ll21-xt hidden' }) +
      I('ll21-sr-rv', 360, Math.round(SY(REVIEW_AT)) + 5, '復習ポイント', { w: 96, cls: 'll21-zone amber hidden' }) +
      /* view B: Leitner box */
      I('ll21-sr-lt', 30, 50, 'Aiko のライトナーボックス · 漢字カード', { cls: 'll21-tag purple hidden' }) +
      BOX.map(function (b, k) {
        return I('ll21-sr-b' + k, BX(k), 96, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', { w: 80, h: 236, cls: 'll21-box ' + ['red', 'amber', 'blue', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      KC.map(function (c, k) {
        return I('ll21-sr-k' + k, KX(c[2]), KY(c[3]), '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 64, h: 54, cls: 'll21-kc gray hidden' });
      }).join('') +
      I('ll21-sr-res', 30, 344, '', { w: 432, cls: 'll21-tag gray hidden' }) +
      I('ll21-sr-side', 490, 52, '', { w: 290, cls: 'card gray hidden' }) +
      fig('ll21-sr-aiko', 506, 300, 'Aiko', 'JLPT N3 の漢字', 'blue') +
      I('ll21-sr-tag', 584, 318, '', { w: 196, cls: 'll21-tag blue hidden' }) +
      moral('ll21-sr-moral', '忘れる直前に、少しずつ何度も復習しよう'),
    steps: [
      { line: srAt('# 間隔反復', '忘れる直前に復習'), say: 'Aiko は JLPT のために<b>漢字 50 字</b>を覚える必要があります。<b>短い学習を 6 回</b>行う時間があります。いつ行うのがよいでしょうか？', run: function (a) {
        a.show('ll21-sr-aiko ll21-sr-tag ll21-sr-rl0 ll21-sr-rl1 ll21-sr-yl0 ll21-sr-yl1 ll21-sr-xt');
        a.draw('ll21-sr-ax');
        a.text('ll21-sr-tag', '漢字 50 字 · 6 回');
        card(a, 'll21-sr-side', '<div class="hd">労力が同じ 2 つの計画</div>' +
          '<div class="ll21-li red"><i>A</i>詰め込み：6 回すべてを 1 日で</div>' +
          '<div class="ll21-li green"><i>B</i>分散：6 回を 1 か月かけて</div>');
      }, wait: 3400 },
      { line: srAt('- 詰め込み'), say: '<b>詰め込み</b>：6 回すべてを 1 日で行います。その夜は手応えがありますが、記憶はすぐに落ちていきます。', run: function (a) {
        a.show('ll21-sr-cram'); a.draw('ll21-sr-c0'); a.show('ll21-sr-x0');
        card(a, 'll21-sr-side', '<div class="hd">計画 A · 詰め込み</div>' +
          '<div class="ll21-p">1 日は強く残ります。曲線は 1 本、急な落ち込みも 1 回。翌週には<b>大半が消えて</b>います。</div>');
        tone(a, 'll21-sr-side', 'red'); mood(a, 'll21-sr-aiko', 'sad');
      }, wait: 3600 },
      { line: srAt('- 分散', '- 同じ時間'), say: '<b>分散</b>：同じ 6 回を間隔を空けて行います。復習のたびに曲線が持ち上がり、そのたびに<b>ゆっくり</b>落ちるようになります。', run: function (a) {
        SREV.forEach(function (t, k) { a.later(k * 220, function () { a.show('ll21-sr-d' + k + ' ll21-sr-x' + k); }); });
        a.draw('ll21-sr-c1');
        card(a, 'll21-sr-side', '<div class="hd">計画 B · 分散</div>' +
          '<div class="ll21-p">合計時間は同じです。最終日、分散した計画は<b>まだしっかり残って</b>いますが、詰め込んだほうはほとんど忘れています。</div>');
        tone(a, 'll21-sr-side', 'green'); mood(a, 'll21-sr-aiko', 'hap');
      }, wait: 3800 },
      { line: srAt('# 間隔を広げる', '- 復習日', '- うまく思い出せたら'), say: '間隔は 1、2、4、7、そして 16 日と<b>広がって</b>いきます。どの復習も、記憶が薄れる<b>直前</b>のほぼ同じ地点でとらえます。', run: function (a) {
        REV.forEach(function (t, k) { a.later(k * 220, function () { a.show('ll21-sr-g' + k); }); });
        a.draw('ll21-sr-line'); a.show('ll21-sr-rv');
        card(a, 'll21-sr-side', '<div class="hd">広がる間隔</div>' +
          '<div class="ll21-p">うまく復習できるたびに記憶が長持ちするので、<b>次の復習までの間隔を長くできます</b>。</div>' +
          '<div class="ll21-cap">復習の前に少し忘れているのは有益です。思い出す努力が記憶を強くします。</div>');
        tone(a, 'll21-sr-side', 'amber');
      }, wait: 4000 },
      { line: srAt('- 間隔 ≈', '  （目安'), say: '間隔はどこまで広げればよいでしょうか？ 目安は、覚えておく必要がある期間の約 <b>10–20%</b> です。', run: function (a) {
        card(a, 'll21-sr-side', '<div class="hd">目安</div>' +
          '<div class="ll21-p">試験まで <b>' + GOAL + ' 日</b> → その頃には間隔を約 <b>' + GAP[0] + '–' + GAP[1] + ' 日</b>まで広げます。</div>' +
          '<div class="ll21-p">何年も覚えておく必要がある？ それなら数か月の間隔で復習を続けます。</div>' +
          '<div class="ll21-cap">Cepeda et al., 2008</div>');
        tone(a, 'll21-sr-side', 'blue');
        a.text('ll21-sr-tag', '試験まで残り ' + GOAL + ' 日');
      }, wait: 3800 },
      { line: srAt('# ライトナーボックス', '- 5 つのボックス'), say: 'これを紙で行う簡単な方法が<b>ライトナーボックス</b>です。5 つのボックスがあり、後ろのボックスほど復習の頻度が低くなります。', run: function (a) {
        a.hide(VIEW_A); a.rm('ll21-sr-ax ll21-sr-line ll21-sr-c0 ll21-sr-c1', 'drawn');
        a.show('ll21-sr-lt');
        BOX.forEach(function (b, k) { a.later(k * 180, function () { a.show('ll21-sr-b' + k); }); });
        KC.forEach(function (c, k) { a.later(900 + k * 120, function () { a.show('ll21-sr-k' + k); }); });
        card(a, 'll21-sr-side', '<div class="hd">仕組み</div>' +
          '<div class="ll21-p">新しいカードはボックス 1 から始めます。各ボックスは決められた日にだけ学習します。</div>');
        tone(a, 'll21-sr-side', 'purple'); a.text('ll21-sr-tag', '今日：ボックス 1、2、4');
      }, wait: 3800 },
      { line: srAt('- 正解 →'), say: 'Aiko は <b>森</b> を見て「mori」と答えます。正解なので、カードはボックス 3 へ<b>上がり</b>、次の復習は 1 週間後です。', run: function (a) {
        a.move('ll21-sr-k' + UP, KX(2), KY(1)); tone(a, 'll21-sr-k' + UP, 'green');
        a.show('ll21-sr-res'); a.text('ll21-sr-res', '森 mori ✓ 正解 → ボックス 3 へ · 次の復習は 1 週間後'); tone(a, 'll21-sr-res', 'green');
        card(a, 'll21-sr-side', '<div class="hd">正解</div><div class="ll21-p">カードを<b>1 つ上のボックス</b>へ移します。次の出番まで長く待ちます。</div>');
        tone(a, 'll21-sr-side', 'green'); mood(a, 'll21-sr-aiko', 'hap');
      }, wait: 3600 },
      { line: srAt('- 不正解 →', '- 忘れていたら？'), say: '次は <b>曜</b>。思い出せません。不正解なので<b>ボックス 1 に戻り</b>、明日また出てきます。', run: function (a) {
        a.move('ll21-sr-k' + DOWN, KX(0), KY(1)); tone(a, 'll21-sr-k' + DOWN, 'red'); a.flash('ll21-sr-k' + DOWN, 'shake');
        a.text('ll21-sr-res', '曜 yō ✗ 忘れた → ボックス 1 へ戻す · 明日もう一度'); tone(a, 'll21-sr-res', 'red');
        card(a, 'll21-sr-side', '<div class="hd">不正解</div><div class="ll21-p"><b>ボックス 1</b> に戻します。難しいカードは頻繁に、簡単なカードはたまにしか出ません。気に病む必要はありません。仕組みが正しく働いている証拠です。</div>');
        tone(a, 'll21-sr-side', 'red'); mood(a, 'll21-sr-aiko', null);
      }, wait: 3800 },
      { line: srAt('# SRS アプリ', '- 今日が期日', '- 各回答を正直に'), say: '<b>間隔反復（SRS）</b>機能のあるフラッシュカードアプリなら、スケジュールを自動で組んでくれます。各回答を<b>正直に</b>評価するだけです。', run: function (a) {
        card(a, 'll21-sr-side', '<div class="hd">SRS アプリ · 今日</div>' +
          '<div class="ll21-p"><b>今日が期日</b>のカードだけを表示します。</div>' +
          '<div class="ll21-p">どのくらい思い出せましたか？</div>' +
          '<div class="row"><span class="chip red">again</span><span class="chip amber">hard</span><span class="chip green">good</span><span class="chip blue">easy</span></div>' +
          '<div class="ll21-cap">「good」→ 間隔を長く · 「again」→ 短い間隔に戻す</div>');
        tone(a, 'll21-sr-side', 'blue'); a.text('ll21-sr-tag', '今日の期日：20 枚');
      }, wait: 3800 },
      { line: srAt('# ポイント', '- 毎日少しずつ', '- 1 日の復習枚数', '- 1 枚に 1 つ'), say: '週 1 回のまとめ学習より、<b>毎日</b>少しずつのほうが効果的です。1 日の量は少なめにし、カード 1 枚に事実は 1 つ。そして忘れる直前に復習しましょう。', run: function (a) {
        a.hide('ll21-sr-res');
        card(a, 'll21-sr-side', '<div class="hd">ポイント</div>' +
          '<div class="ll21-li green"><i>1</i>毎日少しずつ</div>' +
          '<div class="ll21-li green"><i>2</i>1 日の新規カード数を制限する</div>' +
          '<div class="ll21-li green"><i>3</i>カード 1 枚に事実 1 つ</div>' +
          '<div class="ll21-li green"><i>4</i>カードは自分で作る</div>');
        tone(a, 'll21-sr-side', 'green'); mood(a, 'll21-sr-aiko', 'hap');
        a.show('ll21-sr-moral');
      }, wait: 3800 }
    ]
  });
  if (VIEW_B.split(' ').length !== 2 + BOX.length + KC.length) throw new Error('spaced-repetition: view ids');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'forgetting-curve': {
      facts: [
        ['忘却曲線', '復習しない場合に、学んだことが時間とともにどれだけ残るかを表す曲線。最初に急に減り、その後ゆっくり薄れる'],
        ['Ebbinghaus (1885)', '<i>Über das Gedächtnis</i>（記憶について）：学習と忘却に関する初の厳密な実験。自分自身を被験者として行った'],
        ['節約率（savings）', '覚え直しにかかる時間がどれだけ短くなるか。記憶が消えたのではなく、弱まっただけであることを示す'],
        ['再現', 'Murre &amp; Dros（2015）が同じ実験を繰り返し、非常によく似た曲線を得た'],
        ['睡眠', '睡眠は新しい記憶の定着を助ける。勉強してから眠るほうが、勉強後に夜更かしするより効果的なことが多い'],
        ['望ましい困難', 'Robert Bjork の考え方。少し薄れかけたものを思い出すほうが、簡単な復習よりも記憶を強くする']
      ],
      pitfalls: [
        '具体的なパーセンテージを普遍的なものと受け取ること。これは無意味な音節での数値で、意味のある内容はもっとゆっくり薄れます。',
        '忘れるのは自分が「記憶力が悪い」からだと考えること。誰の記憶もこのように働きます。',
        'テスト直前に 1 回だけ復習すること。',
        '「時間を節約する」ために夜遅くまで勉強し、睡眠を削ること。'
      ],
      uses: [
        '授業の当日か翌日に、短い復習を予定に入れる。',
        '語彙（例：JLPT の単語）の復習を 1、3、7 日目に計画する。',
        '社内研修を受けたら、翌朝に記憶だけを頼りに要点をまとめる。',
        'オンボーディングが 1 回では足りない理由をチームに説明する。'
      ],
      interview: [
        { q: '忘却曲線から、勉強の仕方について何がわかりますか？', a: '忘却の大半は学習直後に起こり、その後ゆるやかになります。だから早めに（1 日以内に）復習し、その後は間隔を広げながら復習します。さらに内容に意味を持たせて、薄れるのを遅らせます。' },
        { q: 'そんなに速く忘れるなら、なぜ復習する価値があるのですか？', a: '記憶は消えたのではなく弱まっただけだからです。覚え直しは速く（Ebbinghaus の節約率）、復習するたびに次の減り方が緩やかになります。' }
      ]
    },
    'active-recall': {
      facts: [
        ['アクティブリコール', '読み返す代わりに、記憶から情報を取り出すこと（答える、書く、説明する）'],
        ['テスト効果', '想起の練習は、同じ内容を学び直すよりも長期記憶を高める'],
        ['Roediger &amp; Karpicke (2006)', '5 分後は再学習が上回ったが、2 日後と 1 週間後は想起の練習が上回った'],
        ['流暢性の錯覚', '見慣れた文章は読みやすく感じられ、それを「わかっている」と勘違いしてしまう'],
        ['Dunlosky et al. (2013)', '大規模なレビューで、練習テストと分散学習は「有用性が高い」、ハイライトと再読は「有用性が低い」と評価された'],
        ['フィードバック', '思い出した直後に答え合わせをすると、誤りが定着する前に直せる']
      ],
      pitfalls: [
        '本気で考える前に答えをのぞくこと。',
        '想起ではなく、再認（選択式）しか試さないフラッシュカード。',
        '1 回正解しただけでカードを外すこと。',
        '勉強が楽に感じるかどうかで、学習の成果を判断すること。'
      ],
      uses: [
        '各セクションの後に本を閉じ、要点を 3 つ書く。',
        '見出しやスライドのタイトルを質問に変える。',
        '本番と同じ条件で過去問を解き、間違いを見直す。',
        '会議や研修の後、メモを見る前に覚えていることを書き出す。'
      ],
      interview: [
        { q: '再読はなぜ自己テストより効果が低いのですか？', a: '再読で生まれるのは見慣れた感覚で、それが「わかっている」ように感じられるだけです。自己テストは本当に必要なスキル（想起）を練習し、記憶を強め、抜けている部分を教えてくれます。' },
        { q: '忙しい学習日に、アクティブリコールをどう取り入れますか？', a: '再読の一部を想起に置き換えます。各セクションの後にノートを閉じ、要点を書くか声に出してから確認します。短い休憩時間にはフラッシュカードを使います。' }
      ]
    },
    'spaced-repetition': {
      facts: [
        ['分散効果', '時間を空けて行う復習は、同じ回数をまとめて行うよりも長く続く記憶をつくる'],
        ['Cepeda et al. (2006)', '数百件の研究のレビューで、さまざまな学習内容において分散効果が確認された'],
        ['最適な間隔', 'Cepeda et al.（2008）：最適な間隔は、覚えておく必要がある期間が長いほど広がる。目安はその期間の約 10–20%、非常に長期の目標ではそれより短い'],
        ['ライトナー方式', 'Sebastian Leitner が 1970 年代に考案したボックス法。正解したカードは頻度の低いボックスへ上がり、間違えたカードはボックス 1 に戻る'],
        ['SRS', '間隔反復ソフトウェア。自分の評価をもとに各カードの出題日を決める（1980 年代後半の SuperMemo の SM-2 アルゴリズムが多くのアプリに影響を与えた）'],
        ['想起 + 分散', '間隔反復は、毎回の復習が再読ではなくアクティブリコールであるときに最も効果を発揮する']
      ],
      pitfalls: [
        '1 日に新しいカードを追加しすぎて、大量の復習を抱えること。',
        '何日もさぼり、1 回の長時間学習で取り戻そうとすること。',
        '自信がないのに「good」と評価すること。',
        '1 枚に複数の事実を詰め込んだカードや、理解していないのに写しただけのカード。'
      ],
      uses: [
        'SRS アプリで JLPT の語彙と漢字を 1 日 15 分学習する。',
        '試験対策：試験日まで、間隔を広げながら各分野の復習を計画する。',
        '仕事の知識：コマンド、製品情報、顧客の名前。',
        '研修の 1 日後、1 週間後、1 か月後に、重要な手順についてチームでクイズを行う。'
      ],
      interview: [
        { q: '3 週間後の試験に向けて、勉強に使える時間が 6 時間あります。どう使いますか？', a: '一度にまとめては使いません。短いセッションに分けます。早めに学び、1 日後、数日後、1 週間後、そして試験前にもう一度復習し、毎回自己テストを行います。' },
        { q: 'ライトナーボックスでは、何を復習するかをどう決めますか？', a: '各ボックスには予定（毎日、3 日ごと、毎週…）があります。正解したカードは 1 つ上のボックスへ移り、出番が減ります。間違えたカードはボックス 1 に戻ります。こうして、必要なところに労力が向かいます。' }
      ]
    }
  });
})();
