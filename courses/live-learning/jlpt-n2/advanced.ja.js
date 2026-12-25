/* JLPT N2 (original) track — Advanced (level 'adv'): newspaper-style reading (headlines, finding the claim),
 * parsing long sentences, kanji compounds and on/kun patterns.
 * Stage is 800 x 450 px. NOTES panel lines are found by text with `at` (throws if missing); finder keys are
 * Japanese / symbols, so the Japanese copy keeps them. Every step paints its full end state (paint()), so a deep
 * link or a jump lands on the same picture as live playback.
 * Every headline, article and sentence is original, written for this track (the newspaper, city and companies are
 * fictional). Unofficial practice; not JLPT material.
 * CSS: core.css (shared tjlptn2- kit) + advanced.css (tjlptn2-adv- styles). */
(function () {
  'use strict';
  var I = LL.item;

  /* ---------------- shared stage kit (same in every level file) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var ON = 'tjlptn2-on', DIM = 'tjlptn2-dim';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fail = function (m) { throw new Error('jlpt-n2 ' + m); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* [japanese, kana, english]; kana and english optional */
  var J = function (s) {
    return '<span class="tjlptn2-jp">' + s[0] + '</span>' + (s[1] ? '<span class="tjlptn2-ka">' + s[1] + '</span>' : '') +
      (s[2] ? '<span class="tjlptn2-en">' + s[2] + '</span>' : '');
  };
  var strip = function (id) { return I(id, 90, 12, '', { w: 620, cls: 'tjlptn2-strip purple hidden' }); };
  var FIG = '<svg class="tjlptn2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tjlptn2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn2-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'tjlptn2-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'tjlptn2-hap tjlptn2-sad'); if (m) a.add(id, 'tjlptn2-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'tjlptn2-bub tjlptn2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* ✗ / ✓ pairs: [[bad [jp, kana, en]], [good], why] */
  var pairs = function (P) {
    return P.map(function (p) {
      return '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-no">✗ ' + J(p[0]) + '</div><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(p[1]) + '</div>' +
        '<div class="tjlptn2-why">' + p[2] + '</div></div>';
    }).join('');
  };
  /* fill the gap: Q = [before, after, answer, english, why] */
  var gaps = function (id, Q) {
    return Q.map(function (q, k) {
      return '<div class="tjlptn2-li tjlptn2-q"><span class="tjlptn2-jp">' + q[0] + '<i class="tjlptn2-gap" id="' + id + '-q' + k + '">＿＿</i>' + q[1] +
        '<span class="tjlptn2-why2" id="' + id + '-w' + k + '">' + q[4] + '</span></span><span class="tjlptn2-en">' + q[3] + '</span></div>';
    }).join('');
  };
  var gapsRun = function (a, id, Q, t0, step, after) {
    Q.forEach(function (q, k) { a.text(id + '-q' + k, '＿＿'); a.rm(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    Q.forEach(function (q, k) {
      a.later(t0 + k * step, function () { a.text(id + '-q' + k, q[2]); a.add(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    });
    if (after) a.later(t0 + Q.length * step, after);
  };
  var checkQ = function (Q, name) { if (Q.length !== 3 || Q.some(function (q) { return q.length !== 5 || !q[2]; })) fail(name + ': gap data'); };
  var checkP = function (P, name) { if (!P.length || P.some(function (p) { return p.length !== 3 || p[0].length !== 3 || p[1].length !== 3; })) fail(name + ': pair data'); };

  var S = [];

  /* ======================= 1. Headlines and the writer's claim ======================= */
  var hlCode = [
    '# 見出し · 見出しの文法',
    '助詞・です を落とす · 助詞と です は省かれます',
    '〜へ · 〜する予定・方針 (= 〜する予定だ)',
    '〜か · 疑い。まだ確定していない',
    '体言止め · 名詞で終わる。動詞の する は省かれる',
    '〜も · これも（ほかはすでにそうなった）',
    '',
    '# 主張を探す · 主張を見つける',
    '① 最後の段落を先に読む · 最後の段落から読む',
    '② 文末 · 文末に注目：〜べきだ・〜ではないだろうか',
    '③ 確かに A。しかし B · 譲歩のあとに主張',
    '',
    '# 事実と意見 · 事実か意見か',
    '〜という・〜とされる · 伝聞。筆者の意見ではない',
    '',
    '# まとめ · 主張を一行で言う'
  ];
  var hlAt = finder(hlCode, 'n2-headlines');
  /* headlines: headline, full sentence (<mark> = restored words), kana, English, rule, note key, tone */
  var HL = [
    ['北山市、図書館を24時間開放へ', '北山市<mark>は</mark>、図書館を24時間開放<mark>する予定だ</mark>。', 'きたやましは、としょかんをにじゅうよじかんかいほうするよていだ。',
      '北山市は図書館を24時間開館にする予定だ。', '〜へ = 〜する予定・方針', '〜へ ·', 'blue'],
    ['新駅建設費、3割増か', '新駅<mark>の</mark>建設費<mark>が</mark>3割<mark>増えるのではないかと見られている</mark>。', 'しんえきのけんせつひがさんわりふえるのではないかとみられている。',
      '新駅の建設費は約30%増える見込みだ。', '〜か = 疑い。まだ確定していない', '〜か ·', 'amber'],
    ['高校生チーム、ロボット大会で優勝', '高校生<mark>の</mark>チーム<mark>が</mark>、ロボット大会で優勝<mark>した</mark>。', 'こうこうせいのチームが、ロボットたいかいでゆうしょうした。',
      '高校のチームがロボットコンテストで優勝した。', '体言止め = 名詞で終わる：優勝(した)', '体言止め', 'green'],
    ['猛暑で野菜価格も上昇', '猛暑<mark>のため</mark>、野菜<mark>の</mark>価格も上昇<mark>している</mark>。', 'もうしょのため、やさいのかかくもじょうしょうしている。',
      '猛暑の影響で、野菜の値段も上がっている。', '〜も = これも：ほかの物の値段はすでに上がった', '〜も ·', 'purple']
  ];
  var plain = function (s) { return s.replace(/<[^>]+>/g, ''); };
  HL.forEach(function (h) {
    hlAt(h[5]);
    /* the full sentence starts like the headline: words are restored, not replaced */
    if (plain(h[1]).indexOf(h[0].slice(0, 2)) !== 0) fail('n2-headlines: headline data');
  });
  if (HL[0][0].indexOf('24時間') < 0 || HL[1][0].indexOf('3割') < 0) fail('n2-headlines: numbers drifted');
  /* the article: sentences with a role: fact / report / concession / claim */
  var HL_A = [
    [['北山市は来年4月から、市立図書館を24時間開放すると発表した。', '夜に働く人や、静かな場所で勉強したい学生の利用を見込んでいる。']],
    [['一方で、夜間の安全管理や費用を心配する声もある。', '市によると、運営費は年間約2千万円増える見通しだという。']],
    [['確かに費用は小さくない。', 'しかし、学びたい人がいつでも学べる場所は、まちの将来への投資と考えるべきではないだろうか。']]
  ];
  var HL_R = [['事実', 'green'], ['事実', 'green'], ['事実', 'green'], ['伝聞', 'amber'], ['譲歩', 'blue'], ['主張', 'purple']];
  var HL_S = []; HL_A.forEach(function (p) { p[0].forEach(function (s) { HL_S.push(s); }); });
  if (HL_S.length !== HL_R.length || HL_S[0].indexOf('24時間') < 0 || HL_S[3].indexOf('2千万円') < 0) fail('n2-headlines: article data');
  var HL_ALL = ['tjlptn2-adv-h-st', 'tjlptn2-adv-h-hd', 'tjlptn2-adv-h-fu', 'tjlptn2-adv-h-ru', 'tjlptn2-adv-h-ls', 'tjlptn2-adv-h-ar', 'tjlptn2-adv-h-g0', 'tjlptn2-adv-h-g1', 'tjlptn2-adv-h-g2',
    'tjlptn2-adv-h-key', 'tjlptn2-adv-h-cl', 'tjlptn2-adv-h-moral'];
  var hlHead = function (a, k, bare) {
    var h = HL[k];
    a.text('tjlptn2-adv-h-st', J(['見出し', 'みだし', '見出しの文法']));
    a.text('tjlptn2-adv-h-hd', '<small>北山新聞 · 地域ニュース</small><b>' + h[0] + '</b>');
    a.text('tjlptn2-adv-h-fu', '<div class="hd">元の文 · 補った言葉に印</div>' + J([h[1], h[2], h[3]]));
    a.text('tjlptn2-adv-h-ru', h[4]);
    tone(a, 'tjlptn2-adv-h-ru tjlptn2-adv-h-fu', h[6]);
    HL.forEach(function (x, j) { a.rm('tjlptn2-adv-h-l' + j, ON + ' ' + DIM); a.add('tjlptn2-adv-h-l' + j, j === k ? ON : DIM); });
    paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-hd tjlptn2-adv-h-ls');
    if (!bare) a.later(700, function () { a.show('tjlptn2-adv-h-fu tjlptn2-adv-h-ru'); });
  };
  /* article view: which paragraphs are bright, which sentences are marked, labels on or off */
  var hlArt = function (a, bright, marks, labels) {
    HL_A.forEach(function (p, k) { a.rm('tjlptn2-adv-h-p' + k, DIM); if (bright && bright.indexOf(k) < 0) a.add('tjlptn2-adv-h-p' + k, DIM); });
    HL_S.forEach(function (s, k) { a.rm('tjlptn2-adv-h-s' + k, ON + ' ' + TONES); if (marks && marks[k]) { a.add('tjlptn2-adv-h-s' + k, ON); tone(a, 'tjlptn2-adv-h-s' + k, marks[k]); } });
    a.rm('tjlptn2-adv-h-ar', 'tjlptn2-adv-labels'); if (labels) a.add('tjlptn2-adv-h-ar', 'tjlptn2-adv-labels');
  };
  var hlGuide = function (a, k) { [0, 1, 2].forEach(function (j) { a.rm('tjlptn2-adv-h-g' + j, ON + ' ' + DIM); a.add('tjlptn2-adv-h-g' + j, j === k ? ON : DIM); }); };
  var HL_GUIDE = [['①', '最後の段落から読む', '主張はたいてい最後にある'], ['②', '文末に注目', '〜べきだ · 〜ではないだろうか · 〜と考える'], ['③', '確かに A。しかし B', 'A は譲歩、B が主張']];
  S.push({
    level: 'adv', id: 'n2-headlines', title: '見出しを読み、主張を見つける', pillar: '読解', file: 'n2-headlines.md',
    tag: '見出しでは助詞や動詞が省かれます。<b>〜へ</b>、<b>〜か</b>、<b>〜も</b>、体言止めを学び、短い記事から筆者の<b>主張</b>を見つけます。',
    code: hlCode.join('\n'),
    html: strip('tjlptn2-adv-h-st') +
      I('tjlptn2-adv-h-hd', 60, 64, '', { w: 520, cls: 'tjlptn2-adv-paper hidden' }) +
      I('tjlptn2-adv-h-ls', 596, 64, '<div class="hd">四つのパターン</div>' + HL.map(function (h, k) {
        return '<div class="tjlptn2-adv-hl ' + h[6] + '" id="tjlptn2-adv-h-l' + k + '">' + h[4].split(' = ')[0] + '</div>';
      }).join(''), { w: 184, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-h-fu', 60, 190, '', { w: 520, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-adv-h-ru', 60, 320, '', { w: 520, cls: 'tjlptn2-tag blue hidden' }) +
      I('tjlptn2-adv-h-ar', 20, 62, '<div class="hd">北山新聞 · 論説 · 24時間図書館</div>' + HL_A.map(function (p, k) {
        return '<p class="tjlptn2-adv-par" id="tjlptn2-adv-h-p' + k + '">' + p[0].map(function (s) {
          var n = HL_S.indexOf(s);
          return '<span class="tjlptn2-adv-sen" id="tjlptn2-adv-h-s' + n + '">' + s + '<i class="tjlptn2-adv-lb ' + HL_R[n][1] + '">' + HL_R[n][0] + '</i></span>';
        }).join('') + '</p>';
      }).join(''), { w: 500, cls: 'card gray tjlptn2-adv-art hidden' }) +
      HL_GUIDE.map(function (g, k) {
        return I('tjlptn2-adv-h-g' + k, 536, 62 + k * 86, '<div class="hd">' + g[0] + ' ' + g[1] + '</div><div class="tjlptn2-note" style="margin:0">' + g[2] + '</div>', { w: 244, cls: 'card purple tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-adv-h-key', 536, 62, '<div class="hd">ラベル</div><div class="tjlptn2-adv-key"><i class="green">事実</i> 起きたこと<br><i class="amber">伝聞</i> 〜という：ほかの人が言ったこと<br><i class="blue">譲歩</i> 確かに：たしかに〜だが<br><i class="purple">主張</i> 筆者の意見</div>', { w: 244, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-h-cl', 536, 62, '<div class="hd">主張を一行で</div>' + J(['', '', '費用がかかっても、24時間図書館は町の未来への投資と考えるべきだ。']), { w: 244, cls: 'card purple tjlptn2-box hidden' }) +
      moral('tjlptn2-adv-h-moral', '省かれた言葉を補う · 最後から読む · 主張は しかし のあと'),
    steps: [
      { line: hlAt('# 見出し', '助詞・です'), say: '見出しは字数を節約するため、助詞や です、ときには動詞も省きます。<b>省かれた言葉を補う</b>のがあなたの仕事です。', run: function (a) {
        hlHead(a, 0, true);
        a.later(400, function () { a.flash('tjlptn2-adv-h-hd'); });
      }, wait: 3600 },
      { line: hlAt('〜へ ·', '助詞・です'), say: '<b>へ</b> で終わる見出しは予定や方針を表します。は と する予定だ を補いましょう。', run: function (a) {
        hlHead(a, 0);
      }, wait: 4200 },
      { line: hlAt('〜か ·'), say: '文末の <b>か</b> は「疑い・未確定」です。元の文には 〜のではないかと見られている のようなぼかしが必要です。', run: function (a) {
        hlHead(a, 1);
      }, wait: 4200 },
      { line: hlAt('体言止め'), say: '<b>体言止め</b>：見出しが名詞で止まっています。優勝 は本当は 優勝した。チームが勝ったという意味です。', run: function (a) {
        hlHead(a, 2);
      }, wait: 4000 },
      { line: hlAt('〜も ·'), say: '見出しの <b>も</b> は「これも」です。ほかの物の値段はすでに上がっていて、野菜もそれに加わりました。', run: function (a) {
        hlHead(a, 3);
      }, wait: 4000 },
      { line: hlAt('# 主張を探す', '① 最後の段落'), say: '次は短い論説です。作戦①：<b>最後の段落から読みます</b>。筆者の主張はたいていそこにあります。', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['主張を探す', 'しゅちょうをさがす', '主張を見つける']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-g0 tjlptn2-adv-h-g1 tjlptn2-adv-h-g2');
        hlArt(a, [0, 1, 2], null, false); hlGuide(a, 0);
        a.later(700, function () { hlArt(a, [2], null, false); });
      }, wait: 4400 },
      { line: hlAt('② 文末', '③ 確かに'), say: '<b>確かに</b> A。<b>しかし</b> B：筆者はいったん認めてから向きを変えます。<b>〜べきではないだろうか</b> で終わる B が主張です。', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['確かに…しかし', 'たしかに…しかし', '譲歩のあとに主張']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-g0 tjlptn2-adv-h-g1 tjlptn2-adv-h-g2');
        hlArt(a, [2], { 4: 'blue' }, false); hlGuide(a, 2);
        a.later(900, function () { hlArt(a, [2], { 4: 'blue', 5: 'purple' }, false); hlGuide(a, 1); });
      }, wait: 4600 },
      { line: hlAt('# 事実と意見', '〜という'), say: 'すべての文にラベルを付けます。事実は出来事を伝え、<b>〜という</b> はほかの人の言葉を伝えます。筆者自身の意見は最後の一行だけです。', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['事実と意見', 'じじつといけん', '事実か意見か']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-key');
        var m = {}; HL_R.forEach(function (r, k) { m[k] = r[1]; });
        hlArt(a, [0, 1, 2], m, true);
      }, wait: 4800 },
      { line: hlAt('# まとめ'), say: '主張を自分の言葉で一行にまとめます。それができれば「筆者の考えは？」という問題に答えられます。', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['まとめ', 'まとめ', '主張を一行で']));
        a.text('tjlptn2-adv-h-cl', '<div class="hd">主張を一行で</div>' + J(['費用がかかっても、24時間図書館はまちの将来への投資だ。', 'ひようがかかっても、にじゅうよじかんとしょかんはまちのしょうらいへのとうしだ。', 'お金がかかっても、24時間図書館は町の未来への投資である。']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-cl tjlptn2-adv-h-moral');
        hlArt(a, [2], { 5: 'purple' }, false);
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Long sentences ======================= */
  var lsCode = [
    '# 長い文 · 長い文の読み方',
    '① 文末を見る · いちばん最後の述語を見つける',
    '② 「は」を探す · 主題を見つける',
    '③ 名詞修飾を外す · 名詞の前の節を外す',
    '④ 接続を見る · 接続の言葉（ものの、ため …）をくくる',
    '⑤ 骨組み · 骨組みだけを残す',
    '',
    '# 名詞修飾 · 修飾は名詞の「前」に来る',
    '[ 駅前に新しくできた ] 書店',
    '節の中の「が」 · 節の中の が はその節の主語',
    '',
    '# 骨組み → 細部 · まず骨組み、細部はあと'
  ];
  var lsAt = finder(lsCode, 'n2-long-sentences');
  /* the sentence in segments: text, role */
  var LS = [
    ['駅前に新しくできた', 'mod'], ['大型書店は', 'topic'], ['、', ''], ['若い家族が週末に気軽に立ち寄れる', 'mod'], ['場所を目指して', 'side'], ['、', ''],
    ['店内に', 'side'], ['カフェと子ども向けの読書スペースを', 'obj'], ['設けた', 'verb'], ['ものの', 'conn'], ['、', ''],
    ['平日の', 'mod'], ['客数は', 'topic'], ['まだ予想を', 'obj'], ['下回っている', 'main'], ['。', '']
  ];
  var LS_FULL = LS.map(function (s) { return s[0]; }).join('');
  if (LS_FULL.length !== 84) fail('n2-long-sentences: sentence drifted (' + LS_FULL.length + ')');
  var LS_IDX = function (role) { var out = []; LS.forEach(function (s, k) { if (s[1] === role) out.push(k); }); return out; };
  var LS_SKEL = [1, 7, 8, 9, 12, 13, 14];
  var LS_ALL = ['tjlptn2-adv-l-st', 'tjlptn2-adv-l-se', 'tjlptn2-adv-l-ex', 'tjlptn2-adv-l-sk', 'tjlptn2-adv-l-tr', 'tjlptn2-adv-l-cnt', 'tjlptn2-adv-l-moral'];
  /* marks: { index: tone }, dim: array of dimmed indexes, cut: array of struck-through indexes */
  var lsMark = function (a, marks, dim, cut) {
    LS.forEach(function (s, k) {
      var id = 'tjlptn2-adv-l-s' + k;
      a.rm(id, ON + ' ' + DIM + ' tjlptn2-cut ' + TONES);
      if (marks && marks[k]) { a.add(id, ON); a.add(id, marks[k]); }
      if (dim && dim.indexOf(k) >= 0) a.add(id, DIM);
      if (cut && cut.indexOf(k) >= 0) a.add(id, 'tjlptn2-cut');
    });
  };
  var lsEx = function (a, hd, body) { a.text('tjlptn2-adv-l-ex', '<div class="hd">' + hd + '</div>' + body); };
  var LS_BASE = 'tjlptn2-adv-l-st tjlptn2-adv-l-se tjlptn2-adv-l-ex';
  S.push({
    level: 'adv', id: 'n2-long-sentences', title: '長い文を分解する', pillar: '読解', file: 'n2-long-sentences.md',
    tag: '84字の文を5つの手順で分解します：<b>文末の述語</b>、<b>主題</b>、<b>修飾</b>、<b>接続</b>、<b>骨組み</b>。',
    code: lsCode.join('\n'),
    html: strip('tjlptn2-adv-l-st') +
      I('tjlptn2-adv-l-se', 40, 62, '<span class="tjlptn2-sgs tjlptn2-adv-long">' + LS.map(function (s, k) {
        return '<span class="tjlptn2-sg" id="tjlptn2-adv-l-s' + k + '">' + s[0] + '</span>';
      }).join('') + '</span>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-l-cnt', 610, 206, '84字', { w: 150, cls: 'tjlptn2-tag gray hidden' }) +
      I('tjlptn2-adv-l-ex', 40, 236, '', { w: 720, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-adv-l-sk', 40, 236, '<div class="hd">⑤ 骨組み</div>' + J(['大型書店は、カフェと読書スペースを設けたものの、客数は予想を下回っている。', 'おおがたしょてんは、カフェとどくしょスペースをもうけたものの、きゃくすうはよそうをしたまわっている。', '書店はカフェと読書コーナーを設けたが、客数は予想を下回っている。']), { w: 720, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-adv-l-tr', 40, 236, '', { w: 720, cls: 'card purple tjlptn2-box hidden' }) +
      moral('tjlptn2-adv-l-moral', '文末の述語 → 主題 → 修飾を外す → 接続 → 骨組み'),
    steps: [
      { line: lsAt('# 長い文'), say: 'N2の読解にはこのような文がたくさん出ます。84字で句点は一つ。左から読んで祈るのではなく、分解しましょう。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['長い文', 'ながいぶん', '一文で84字']));
        lsMark(a, null, null, null);
        lsEx(a, '手順', '<div class="tjlptn2-chips" style="justify-content:flex-start">' + ['① 文末の述語', '② 主題', '③ 修飾', '④ 接続', '⑤ 骨組み'].map(function (t) { return '<span class="chip blue">' + t + '</span>'; }).join('') + '</div>');
        paint(a, LS_ALL, LS_BASE + ' tjlptn2-adv-l-cnt');
      }, wait: 3800 },
      { line: lsAt('① 文末'), say: '① 日本語では述語が<b>いちばん最後</b>に来ます。まずそこを読みます：下回っている。「何かが何かを下回っている」のです。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['① 文末', 'ぶんまつ', '述語は最後']));
        var m = {}; m[14] = 'red'; lsMark(a, m, null, null);
        lsEx(a, '① 述語', J(['下回っている', 'したまわっている', '下回っている']));
        paint(a, LS_ALL, LS_BASE);
      }, wait: 4000 },
      { line: lsAt('② 「は」'), say: '② <b>は</b> の主題を探します。大型書店は と 客数は の二つ。つまり文は前半と後半に分かれます。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['② 主題', 'しゅだい', '主題']));
        var m = {}; m[14] = 'red'; LS_IDX('topic').forEach(function (k) { m[k] = 'blue'; }); lsMark(a, m, null, null);
        lsEx(a, '② 主題が二つ → 前半と後半', J(['大型書店は … / 客数は …', 'おおがたしょてんは … / きゃくすうは …', '大型書店は … / 客数は …']));
        paint(a, LS_ALL, LS_BASE);
      }, wait: 4000 },
      { line: lsAt('③ 名詞修飾', '# 名詞修飾', '[ 駅前に'), say: '③ <b>名詞の前</b>の節はその名詞を説明します。駅前に新しくできた は、どの書店かを言っているだけです。かっこでくくって脇に置きます。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['③ 名詞修飾', 'めいししゅうしょく', '名詞の前の修飾']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[0] = 'amber'; lsMark(a, m, null, null);
        lsEx(a, '③ [ 修飾 ] + 名詞', J(['[ 駅前に新しくできた ] 大型書店', 'えきまえにあたらしくできた おおがたしょてん', '[ 駅前に新しくできた ] 大型書店']));
        paint(a, LS_ALL, LS_BASE);
        a.later(900, function () { lsMark(a, m, null, [0]); });
      }, wait: 4400 },
      { line: lsAt('③ 名詞修飾', '節の中の「が」'), say: '二つ目はもっと長い修飾です。注意：若い家族が の <b>が</b> は節の中だけのもの。若い家族は文全体の主語ではありません。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['③ 名詞修飾', 'めいししゅうしょく', '自分の が を持つ節']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[3] = 'amber'; m[11] = 'amber'; lsMark(a, m, null, [0]);
        lsEx(a, '③ [ 自分の主語を持つ節 ] + 場所', J(['[ 若い家族が週末に気軽に立ち寄れる ] 場所', 'わかいかぞくがしゅうまつにきがるにたちよれる ばしょ', '[ 若い家族が週末に気軽に立ち寄れる ] 場所']));
        paint(a, LS_ALL, LS_BASE);
        a.later(900, function () { lsMark(a, m, null, [0, 3, 11]); });
      }, wait: 4600 },
      { line: lsAt('④ 接続'), say: '④ <b>接続</b>を探します。ものの が文を分けます：店は A（カフェを設けた）、<b>しかし</b> B（客数が少ない）。言いたいのは B です。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['④ 接続', 'せつぞく', '接続']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[9] = 'purple'; m[8] = 'green'; lsMark(a, m, null, [0, 3, 11]);
        lsEx(a, '④ A ものの B', '<div class="tjlptn2-pair" style="margin-top:0"><div class="tjlptn2-li">' + J(['A · 設けた', 'もうけた', '（カフェ …を）設けた']) + '</div><div class="tjlptn2-li" style="--c: var(--red)">' + J(['B · 下回っている', 'したまわっている', 'しかし予想を下回っている ← 言いたいこと']) + '</div></div>');
        paint(a, LS_ALL, LS_BASE);
      }, wait: 4400 },
      { line: lsAt('⑤ 骨組み'), say: '⑤ 骨組み以外を薄くします。残るのは短くてわかりやすい文です。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['⑤ 骨組み', 'ほねぐみ', '骨組み']));
        var dim = []; LS.forEach(function (s, k) { if (LS_SKEL.indexOf(k) < 0 && s[1]) dim.push(k); });
        var m = {}; LS_SKEL.forEach(function (k) { m[k] = 'green'; }); m[14] = 'red';
        lsMark(a, m, dim, null);
        paint(a, LS_ALL, 'tjlptn2-adv-l-st tjlptn2-adv-l-se tjlptn2-adv-l-sk');
      }, wait: 4400 },
      { line: lsAt('# 骨組み → 細部'), say: '細部を一層ずつ戻していくと、推測しなくても全体の意味がわかります。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['骨組み → 細部', 'ほねぐみ → さいぶ', 'まず骨組み、細部はあと']));
        lsMark(a, null, null, null);
        var parts = ['駅前に新しくできた大型書店は', ' カフェと子ども向けの読書コーナーを設け、', ' 若い家族が週末に立ち寄れる場所を目指した——', ' しかし平日の客数はまだ予想を下回っている。'];
        a.text('tjlptn2-adv-l-tr', '<div class="hd">文全体を組み立て直す</div><div class="tjlptn2-adv-tr">' + parts.map(function (p, k) { return '<span id="tjlptn2-adv-l-t' + k + '">' + p + '</span>'; }).join('') + '</div>');
        paint(a, LS_ALL, 'tjlptn2-adv-l-st tjlptn2-adv-l-se tjlptn2-adv-l-tr');
        parts.forEach(function (p, k) { a.rm('tjlptn2-adv-l-t' + k, ON); a.later(300 + k * 600, function () { a.add('tjlptn2-adv-l-t' + k, ON); }); });
      }, wait: 4800 },
      { line: lsAt('① 文末', '② 「は」', '③ 名詞修飾', '④ 接続', '⑤ 骨組み'), say: '毎回この5つの手順：文末の述語、主題、修飾、接続、骨組み。長い文はもう怖くありません。', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['まとめ', 'まとめ', '五つの手順']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[9] = 'purple'; m[0] = 'amber'; m[3] = 'amber'; m[11] = 'amber'; lsMark(a, m, null, null);
        lsEx(a, '色の見方', '<div class="tjlptn2-chips" style="justify-content:flex-start"><span class="chip red">述語</span><span class="chip blue">主題 は</span><span class="chip amber">修飾</span><span class="chip purple">接続</span></div>');
        paint(a, LS_ALL, LS_BASE + ' tjlptn2-adv-l-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Kanji compounds ======================= */
  var kjCode = [
    '# 音読み・訓読み · 音読みと訓読み',
    '音 · 音読み：中国から来た読み。主に熟語で使う',
    '訓 · 訓読み：日本固有の読み。単独か送りがな付きで使う',
    '',
    '# 熟語の基本 · 熟語',
    '二字熟語 → 音 + 音 (安全・発表)',
    '送り仮名 → 訓 (安い・表す)',
    '',
    '# 音の変化 · 音の変化',
    '促音 っ · 学 + 校 → がっこう',
    '半濁音 · 発 + 表 → はっぴょう',
    '連濁 · 手 + 紙 → てがみ',
    '',
    '# 例外 · 混ざった読み',
    '重箱読み · 音 + 訓 (台所・本屋)',
    '湯桶読み · 訓 + 音 (手本・場所)',
    '',
    '# 接頭語 · 接頭語 不・無・未・非',
    '# 意味を推測 · 部分から推測する'
  ];
  var kjAt = finder(kjCode, 'n2-kanji-compounds');
  /* the readings of 生: reading, type, example, example reading, meaning */
  var KJ_SEI = [['せい', 'on', '生活', 'せいかつ', '生活'], ['しょう', 'on', '一生', 'いっしょう', '一生'], ['い(きる)', 'kun', '生きる', 'いきる', '生きる'], ['なま', 'kun', '生野菜', 'なまやさい', '生野菜']];
  /* compounds: kanji 1, reading 1, kanji 2, reading 2, joined reading (<mark> = changed sound), meaning, rule, note key, kun example */
  var KJ_C = {
    anzen: ['安', 'あん', '全', 'ぜん', 'あんぜん', '安全', '音 + 音：変化なし', '二字熟語', ['安い', 'やすい', '安い（訓 + 送りがな）']],
    happyo: ['発', 'はつ', '表', 'ひょう', 'は<mark>っぴ</mark>ょう', '発表', 'つ → っ, ひ → ぴ', '半濁音', ['表す', 'あらわす', '表す（訓）']],
    gakko: ['学', 'がく', '校', 'こう', 'が<mark>っ</mark>こう', '学校', 'k の前で く → っ', '促音', ['学ぶ', 'まなぶ', '学ぶ（訓）']],
    tegami: ['手', 'て', '紙', 'かみ', 'て<mark>が</mark>み', '手紙', 'か → が（連濁）', '連濁', ['人々', 'ひと<mark>び</mark>と', '人々：ひと + ひと → ひとびと']]
  };
  Object.keys(KJ_C).forEach(function (k) {
    var c = KJ_C[k]; kjAt(c[7]);
    if (plain(c[4]).length < 3) fail('n2-kanji-compounds: reading data');
  });
  if (plain(KJ_C.anzen[4]) !== KJ_C.anzen[1] + KJ_C.anzen[3]) fail('n2-kanji-compounds: 安全 must not change');
  /* mixed readings: word, part1 [kanji, reading, on/kun], part2, meaning, type */
  var KJ_X = [
    ['台所', ['台', 'だい', 'on'], ['所', 'どころ', 'kun'], '台所', '重箱'], ['本屋', ['本', 'ほん', 'on'], ['屋', 'や', 'kun'], '本屋', '重箱'],
    ['手本', ['手', 'て', 'kun'], ['本', 'ほん', 'on'], '手本、見本', '湯桶'], ['場所', ['場', 'ば', 'kun'], ['所', 'しょ', 'on'], '場所', '湯桶']
  ];
  KJ_X.forEach(function (x) { if (x[0] !== x[1][0] + x[2][0] || (x[4] === '重箱') !== (x[1][2] === 'on')) fail('n2-kanji-compounds: mixed data'); });
  var KJ_P = [['不', '〜でない', '不便', 'ふべん', '不便'], ['無', '〜がない', '無料', 'むりょう', '無料'], ['未', 'まだ〜ない', '未定', 'みてい', 'まだ決まっていない'], ['非', '〜以外・〜でない', '非公開', 'ひこうかい', '公開されていない']];
  KJ_P.forEach(function (p) { if (p[2].charAt(0) !== p[0]) fail('n2-kanji-compounds: prefix data'); });
  var KJ_G = [['再', 'もう一度', '利用', '利用', '再利用', 'さいりよう', '再利用'], ['低', '低い', '価格', '価格', '低価格', 'ていかかく', '低価格'], ['高', '高い', '性能', '性能', '高性能', 'こうせいのう', '高性能']];
  KJ_G.forEach(function (g) { if (g[4] !== g[0] + g[2]) fail('n2-kanji-compounds: guess data'); });
  var KJ_ALL = ['tjlptn2-adv-k-st', 'tjlptn2-adv-k-big', 'tjlptn2-adv-k-r0', 'tjlptn2-adv-k-r1', 'tjlptn2-adv-k-r2', 'tjlptn2-adv-k-r3', 'tjlptn2-adv-k-t0', 'tjlptn2-adv-k-t1', 'tjlptn2-adv-k-op',
    'tjlptn2-adv-k-res', 'tjlptn2-adv-k-kun', 'tjlptn2-adv-k-mx', 'tjlptn2-adv-k-px', 'tjlptn2-adv-k-gs', 'tjlptn2-adv-k-moral'];
  var tile = function (k, r, on) { return '<b>' + k + '</b><small>' + r + '</small><i>' + (on ? '音' : '訓') + '</i>'; };
  var kjJoin = function (a, key, head) {
    var c = KJ_C[key], kunOnly = key === 'tegami';
    a.text('tjlptn2-adv-k-st', J(head));
    a.text('tjlptn2-adv-k-t0', tile(c[0], c[1], !kunOnly));
    a.text('tjlptn2-adv-k-t1', tile(c[2], c[3], !kunOnly));
    tone(a, 'tjlptn2-adv-k-t0 tjlptn2-adv-k-t1', kunOnly ? 'green' : 'blue');
    a.text('tjlptn2-adv-k-res', '<b class="tjlptn2-adv-cmp">' + c[0] + c[2] + '</b>' + J(['', c[4], c[5]]) + '<div class="tjlptn2-adv-rule">' + c[6] + '</div>');
    a.text('tjlptn2-adv-k-kun', '<div class="hd">' + (kunOnly ? 'もう一つ' : '同じ漢字の訓読み') + '</div>' + J(c[8]));
    a.move('tjlptn2-adv-k-t0', 210, 70); a.move('tjlptn2-adv-k-t1', 490, 70);
    paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-t0 tjlptn2-adv-k-t1 tjlptn2-adv-k-op');
    a.later(600, function () { a.move('tjlptn2-adv-k-t0', 300, 70); a.move('tjlptn2-adv-k-t1', 400, 70); a.hide('tjlptn2-adv-k-op'); });
    a.later(1300, function () { a.show('tjlptn2-adv-k-res tjlptn2-adv-k-kun'); });
  };
  S.push({
    level: 'adv', id: 'n2-kanji-compounds', title: '漢字の熟語と音訓のパターン', pillar: '漢字', file: 'n2-kanji.md',
    tag: '生 に読みが四つある理由、発 + 表 が <b>はっぴょう</b> になるしくみ、重箱読み・湯桶読みの例外、そして接頭語・接尾語で新しい言葉を<b>推測</b>する方法。',
    code: kjCode.join('\n'),
    html: strip('tjlptn2-adv-k-st') +
      I('tjlptn2-adv-k-big', 330, 120, '<b>生</b>', { w: 140, cls: 'tjlptn2-adv-tile tjlptn2-adv-huge purple hidden' }) +
      KJ_SEI.map(function (r, k) {
        var pos = [[40, 80], [560, 80], [40, 240], [560, 240]][k];
        return I('tjlptn2-adv-k-r' + k, pos[0], pos[1], '<div class="hd">' + (r[1] === 'on' ? '音' : '訓') + ' · ' + r[0] + '</div>' + J([r[2], r[3], r[4]]), { w: 200, cls: 'card ' + (r[1] === 'on' ? 'blue' : 'green') + ' tjlptn2-box hidden' });
      }).join('') +
      I('tjlptn2-adv-k-t0', 210, 70, '', { w: 100, cls: 'tjlptn2-adv-tile blue hidden' }) +
      I('tjlptn2-adv-k-op', 360, 100, '+', { w: 80, cls: 'tjlptn2-adv-op hidden' }) +
      I('tjlptn2-adv-k-t1', 490, 70, '', { w: 100, cls: 'tjlptn2-adv-tile blue hidden' }) +
      I('tjlptn2-adv-k-res', 80, 220, '', { w: 340, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-adv-k-kun', 450, 220, '', { w: 270, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-adv-k-mx', 40, 64, '<div class="hd">混ざった読み · <span class="tjlptn2-adv-on">音</span> <span class="tjlptn2-adv-kun">訓</span></div><div class="tjlptn2-adv-mix">' +
        KJ_X.map(function (x, k) {
          return '<div id="tjlptn2-adv-k-x' + k + '"><small>' + x[4] + '読み</small><b><span class="tjlptn2-adv-' + x[1][2] + '">' + x[1][0] + '</span><span class="tjlptn2-adv-' + x[2][2] + '">' + x[2][0] + '</span></b>' +
            '<i><span class="tjlptn2-adv-' + x[1][2] + '">' + x[1][1] + '</span><span class="tjlptn2-adv-' + x[2][2] + '">' + x[2][1] + '</span></i><small>' + x[3] + '</small></div>';
        }).join('') + '</div><div class="tjlptn2-note">重箱（じゅうばこ）自体が<b>音 + 訓</b>、湯桶（ゆとう）は<b>訓 + 音</b>です。一つずつ覚えましょう。</div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-k-px', 40, 64, '<div class="hd">否定の接頭語 · 不・無・未・非</div><div class="tjlptn2-grid" style="grid-template-columns: 70px 120px 1fr">' +
        KJ_P.map(function (p, k) { return '<div class="tjlptn2-c red" id="tjlptn2-adv-k-p' + k + '"><b>' + p[0] + '</b></div><div><small>' + p[1] + '</small></div><div><b>' + p[2] + '</b><small>' + p[3] + ' · ' + p[4] + '</small></div>'; }).join('') +
        '</div><div class="tjlptn2-note">接尾語も同じです：〜化（高齢化）、〜性（安全性）、〜的（具体的）、〜感（達成感）。</div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-k-gs', 40, 64, '<div class="hd">部分から新しい言葉を推測する</div>' + KJ_G.map(function (g, k) {
        return '<div class="tjlptn2-adv-guess" id="tjlptn2-adv-k-g' + k + '"><span><b>' + g[0] + '</b><small>' + g[1] + '</small></span><i>+</i><span><b>' + g[2] + '</b><small>' + g[3] + '</small></span><i>=</i>' +
          '<span class="tjlptn2-adv-ans" id="tjlptn2-adv-k-a' + k + '"><b>' + g[4] + '</b><small>' + g[5] + ' · ' + g[6] + '</small></span></div>';
      }).join(''), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-adv-k-moral', '熟語は音読み、送りがなは訓読み。そして っ、ぱ、連濁に注意'),
    steps: [
      { line: kjAt('# 音読み・訓読み', '音 · 音読み', '訓 · 訓読み'), say: '一つの漢字に複数の読み。生 には中国から来た<b>音読み</b>（せい、しょう）と、日本固有の<b>訓読み</b>（い・きる、なま）があります。', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['音読み・訓読み', 'おんよみ・くんよみ', '音読みと訓読み']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-big');
        KJ_SEI.forEach(function (r, k) { a.later(300 + k * 400, function () { a.show('tjlptn2-adv-k-r' + k); }); });
      }, wait: 4400 },
      { line: kjAt('# 熟語の基本', '二字熟語', '送り仮名'), say: '目安：漢字二字の熟語は両方とも<b>音読み</b>。安 + 全 = あんぜん。送りがなのある漢字（安い）は<b>訓読み</b>です。', run: function (a) {
        kjJoin(a, 'anzen', ['熟語', 'じゅくご', '音 + 音']);
      }, wait: 4400 },
      { line: kjAt('半濁音'), say: 'つなぎ目で音が変わることがあります。はつ + ひょう → <b>はっぴょう</b>：つ が っ になり、ひ が ぴ になります。', run: function (a) {
        kjJoin(a, 'happyo', ['音の変化', 'おんのへんか', '音の変化']);
      }, wait: 4400 },
      { line: kjAt('促音 っ'), say: 'がく + こう → <b>がっこう</b>。最後の く や つ は、か・さ・た・は行の前でよく っ になります。', run: function (a) {
        kjJoin(a, 'gakko', ['促音', 'そくおん', '小さい っ']);
      }, wait: 4000 },
      { line: kjAt('連濁'), say: '<b>連濁</b>：後ろの語の最初の音が濁ります。て + かみ → てがみ、ひと + ひと → ひとびと。', run: function (a) {
        kjJoin(a, 'tegami', ['連濁', 'れんだく', 'か → が']);
      }, wait: 4200 },
      { line: kjAt('# 例外', '重箱読み', '湯桶読み'), say: '混ざる言葉もあります：<b>重箱読み</b>は音 + 訓（台所、本屋）、<b>湯桶読み</b>は訓 + 音（手本、場所）。言葉ごとに覚えましょう。', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['例外', 'れいがい', '混ざった読み']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-mx');
        KJ_X.forEach(function (x, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-adv-k-x' + k); }); });
      }, wait: 4600 },
      { line: kjAt('# 接頭語'), say: '四つの<b>否定の接頭語</b>はN2の語彙にたくさん出ます：不（〜でない）、無（〜がない）、未（まだ〜ない）、非（〜以外・〜でない）。', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['接頭語', 'せっとうご', '接頭語']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-px');
        KJ_P.forEach(function (p, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-adv-k-p' + k); }); });
      }, wait: 4400 },
      { line: kjAt('# 意味を推測'), say: '新しい言葉に出会ったら分けてみましょう。再（もう一度）+ 利用 = <b>再利用</b>。たいていの漢語はこうして読み解けます。', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['意味を推測', 'いみをすいそく', '部分から推測する']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-gs');
        KJ_G.forEach(function (g, k) { a.rm('tjlptn2-adv-k-a' + k, ON); a.later(500 + k * 600, function () { a.add('tjlptn2-adv-k-a' + k, ON); }); });
      }, wait: 4600 },
      { line: kjAt('二字熟語', '送り仮名', '# 音の変化'), say: '読むときの手順：熟語 → 音読み、送りがな → 訓読み。それからつなぎ目の っ、ぱ行の音、連濁を確認します。', run: function (a) {
        kjJoin(a, 'happyo', ['まとめ', 'まとめ', '手順']);
        a.show('tjlptn2-adv-k-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-headlines': {
      facts: [
        ['見出しの文法', '助詞（は、が、を）、です、動詞は省かれ、読み手が補う'],
        ['〜へ', '予定や方向：開放へ = 開放する予定だ'],
        ['〜か', '疑い・未確定：値上げか = 値上げの可能性がある'],
        ['体言止め', '名詞で終わる。する名詞（優勝、発表、開始）はたいてい過去か現在の動詞の代わり'],
        ['主張のサイン', '〜べきだ, 〜ではないだろうか, 〜と考える, 〜必要がある, つまり, 要するに']
      ],
      pitfalls: [
        '見出しの 〜か を読者への質問と読むこと。意味は「〜の可能性がある・〜らしい」。',
        '〜という や 〜とされる の文を筆者自身の意見と考えること。',
        '譲歩（確かに …）を主張と選ぶこと。主張は しかし のあとにある。'
      ],
      uses: [
        'ニュースアプリや駅の画面をすばやく読む。',
        '筆者の考えに合うものはどれか のようなN2読解問題。',
        '仕事で短い報告書のタイトルを同じ簡潔な形で書く。'
      ],
      interview: [
        { q: '見出し「市バス、来月から値上げへ」はどう読みますか。', a: '市バスは来月から運賃を値上げする予定です。へ は予定を表し、助詞と動詞が省かれています。' },
        { q: 'N2の文章で筆者の意見をいちばん早く見つける方法は？', a: '最後の段落から読み、〜べきだ や 〜ではないだろうか のような意見の文末を探し、確かに … しかし の形では しかし のあとを取ります。' }
      ]
    },
    'n2-long-sentences': {
      facts: [
        ['述語は最後', '主な述語は文末にある。まずそれを読んで、どんな文かをつかむ'],
        ['主題', 'は は文が何について述べるかを示す。は が二つあれば、対比する前半と後半であることが多い'],
        ['名詞修飾', '節全体が名詞の前に来て、その名詞を説明できる。英語の which や that のような言葉はない'],
        ['節の主語', '修飾節の中の が はその節の主語で、文全体の主語ではない'],
        ['接続', 'ものの、ため、にもかかわらず、が は長い文を、重みを比べられる部分に分ける']
      ],
      pitfalls: [
        'が の付いた最初の名詞を文全体の主語だと思うこと。',
        '左から一語ずつ訳して、述語を見失うこと。',
        '接続を無視して、対比（しかし …）を見落とすこと。'
      ],
      uses: [
        'N2読解の文章や、試験問題の長い指示文。',
        '仕事の契約書、マニュアル、社内規則。',
        '自分の文章の確認：骨組みがはっきりしなければ、文を分ける。'
      ],
      interview: [
        { q: '「私が昨日買った本は面白い」で、面白いのはだれ、または何ですか。', a: '本です。私が昨日買った は 本 を修飾する節で、その が は節の中だけのものです。' },
        { q: '80字の文にはどう取り組みますか。', a: '文末の述語、次に は の主題、修飾をくくり、接続を見つけ、細部を戻す前に骨組みを残します。' }
      ]
    },
    'n2-kanji-compounds': {
      facts: [
        ['音読み', '中国から取り入れた読み。漢語の熟語（安全、発表）では基本'],
        ['訓読み', '日本固有の読み。単独や送りがな付きで使う（安い、表す）'],
        ['音の変化', '促音化 (がっこう), 半濁音化 (はっぴょう), 連濁 (てがみ, ひとびと)'],
        ['重箱読み · 湯桶読み', '音 + 訓（台所、本屋）と 訓 + 音（手本、場所）：言葉ごとに覚える例外'],
        ['接頭語', '不（不便）、無（無料）、未（未定）、非（非公開）。接尾語 〜化、〜性、〜的、〜感']
      ],
      pitfalls: [
        'よくある例外を確かめずに、どの熟語も音 + 音で読むこと。',
        '小さい っ を忘れること：はつひょう ✗ → はっぴょう ✓。',
        '未（まだ〜ない）と 不（〜でない）を混同すること：未定 = まだ決まっていない、不定 = 定まっていない。'
      ],
      uses: [
        'N2読解で知らない言葉を部分から推測する。',
        '漢字読みの問題。まさにこの読みが問われる。',
        '日本語の入力：読みがわかれば言葉を入力できる。'
      ],
      interview: [
        { q: '未払い の意味はどう推測しますか。', a: '未 = まだ〜ない、払い = 支払い：まだ払っていないお金です。' },
        { q: '学校 はなぜ がくこう ではなく がっこう と読むのですか。', a: 'がく のあとに か行の音が続くと、最後の く が小さい っ になるからです（促音化）。' }
      ]
    }
  });
})();
