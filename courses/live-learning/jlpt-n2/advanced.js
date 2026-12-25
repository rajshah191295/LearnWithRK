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
    '# 見出し · headline grammar',
    '助詞・です を落とす · particles and です are dropped',
    '〜へ · will, plans to (= 〜する予定だ)',
    '〜か · suspected, not confirmed',
    '体言止め · ends on a noun: the verb する is dropped',
    '〜も · this too (others already did)',
    '',
    '# 主張を探す · finding the claim',
    '① 最後の段落を先に読む · read the last paragraph first',
    '② 文末 · endings: 〜べきだ・〜ではないだろうか',
    '③ 確かに A。しかし B · a concession, then the claim',
    '',
    '# 事実と意見 · fact vs opinion',
    '〜という・〜とされる · reported, not the writer’s view',
    '',
    '# まとめ · say the claim in one line'
  ];
  var hlAt = finder(hlCode, 'n2-headlines');
  /* headlines: headline, full sentence (<mark> = restored words), kana, English, rule, note key, tone */
  var HL = [
    ['北山市、図書館を24時間開放へ', '北山市<mark>は</mark>、図書館を24時間開放<mark>する予定だ</mark>。', 'きたやましは、としょかんをにじゅうよじかんかいほうするよていだ。',
      'Kitayama City plans to open its library 24 hours a day.', '〜へ = will / plans to', '〜へ ·', 'blue'],
    ['新駅建設費、3割増か', '新駅<mark>の</mark>建設費<mark>が</mark>3割<mark>増えるのではないかと見られている</mark>。', 'しんえきのけんせつひがさんわりふえるのではないかとみられている。',
      'The cost of building the new station is expected to rise by about 30%.', '〜か = suspected, not yet confirmed', '〜か ·', 'amber'],
    ['高校生チーム、ロボット大会で優勝', '高校生<mark>の</mark>チーム<mark>が</mark>、ロボット大会で優勝<mark>した</mark>。', 'こうこうせいのチームが、ロボットたいかいでゆうしょうした。',
      'A high-school team won the robot contest.', '体言止め = ends on a noun: 優勝(した)', '体言止め', 'green'],
    ['猛暑で野菜価格も上昇', '猛暑<mark>のため</mark>、野菜<mark>の</mark>価格も上昇<mark>している</mark>。', 'もうしょのため、やさいのかかくもじょうしょうしている。',
      'Because of the heatwave, vegetable prices are rising too.', '〜も = this too: other prices already rose', '〜も ·', 'purple']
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
  var HL_R = [['fact', 'green'], ['fact', 'green'], ['fact', 'green'], ['reported', 'amber'], ['concession', 'blue'], ['claim', 'purple']];
  var HL_S = []; HL_A.forEach(function (p) { p[0].forEach(function (s) { HL_S.push(s); }); });
  if (HL_S.length !== HL_R.length || HL_S[0].indexOf('24時間') < 0 || HL_S[3].indexOf('2千万円') < 0) fail('n2-headlines: article data');
  var HL_ALL = ['tjlptn2-adv-h-st', 'tjlptn2-adv-h-hd', 'tjlptn2-adv-h-fu', 'tjlptn2-adv-h-ru', 'tjlptn2-adv-h-ls', 'tjlptn2-adv-h-ar', 'tjlptn2-adv-h-g0', 'tjlptn2-adv-h-g1', 'tjlptn2-adv-h-g2',
    'tjlptn2-adv-h-key', 'tjlptn2-adv-h-cl', 'tjlptn2-adv-h-moral'];
  var hlHead = function (a, k, bare) {
    var h = HL[k];
    a.text('tjlptn2-adv-h-st', J(['見出し', 'みだし', 'headline grammar']));
    a.text('tjlptn2-adv-h-hd', '<small>北山新聞 · local news</small><b>' + h[0] + '</b>');
    a.text('tjlptn2-adv-h-fu', '<div class="hd">the full sentence · restored words marked</div>' + J([h[1], h[2], h[3]]));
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
  var HL_GUIDE = [['①', 'Read the last paragraph first', 'the claim usually lives at the end'], ['②', 'Watch the endings', '〜べきだ · 〜ではないだろうか · 〜と考える'], ['③', '確かに A。しかし B', 'A is conceded; B is the claim']];
  S.push({
    level: 'adv', id: 'n2-headlines', title: 'Reading Headlines and Finding the Claim', pillar: 'Reading', file: 'n2-headlines.md',
    tag: 'Headlines drop particles and verbs: learn <b>〜へ</b>, <b>〜か</b>, <b>〜も</b> and 体言止め. Then find the writer’s <b>claim</b> in a short article.',
    code: hlCode.join('\n'),
    html: strip('tjlptn2-adv-h-st') +
      I('tjlptn2-adv-h-hd', 60, 64, '', { w: 520, cls: 'tjlptn2-adv-paper hidden' }) +
      I('tjlptn2-adv-h-ls', 596, 64, '<div class="hd">four patterns</div>' + HL.map(function (h, k) {
        return '<div class="tjlptn2-adv-hl ' + h[6] + '" id="tjlptn2-adv-h-l' + k + '">' + h[4].split(' = ')[0] + '</div>';
      }).join(''), { w: 184, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-h-fu', 60, 190, '', { w: 520, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-adv-h-ru', 60, 320, '', { w: 520, cls: 'tjlptn2-tag blue hidden' }) +
      I('tjlptn2-adv-h-ar', 20, 62, '<div class="hd">北山新聞 · opinion · 24時間図書館</div>' + HL_A.map(function (p, k) {
        return '<p class="tjlptn2-adv-par" id="tjlptn2-adv-h-p' + k + '">' + p[0].map(function (s) {
          var n = HL_S.indexOf(s);
          return '<span class="tjlptn2-adv-sen" id="tjlptn2-adv-h-s' + n + '">' + s + '<i class="tjlptn2-adv-lb ' + HL_R[n][1] + '">' + HL_R[n][0] + '</i></span>';
        }).join('') + '</p>';
      }).join(''), { w: 500, cls: 'card gray tjlptn2-adv-art hidden' }) +
      HL_GUIDE.map(function (g, k) {
        return I('tjlptn2-adv-h-g' + k, 536, 62 + k * 86, '<div class="hd">' + g[0] + ' ' + g[1] + '</div><div class="tjlptn2-note" style="margin:0">' + g[2] + '</div>', { w: 244, cls: 'card purple tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-adv-h-key', 536, 62, '<div class="hd">labels</div><div class="tjlptn2-adv-key"><i class="green">fact</i> what happened<br><i class="amber">reported</i> 〜という: someone else said it<br><i class="blue">concession</i> 確かに: granted …<br><i class="purple">claim</i> the writer’s view</div>', { w: 244, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-h-cl', 536, 62, '<div class="hd">the claim in one line</div>' + J(['', '', 'Despite the cost, a 24-hour library should be seen as an investment in the town’s future.']), { w: 244, cls: 'card purple tjlptn2-box hidden' }) +
      moral('tjlptn2-adv-h-moral', 'Restore the missing words · read the end first · the claim follows しかし'),
    steps: [
      { line: hlAt('# 見出し', '助詞・です'), say: 'Headlines save space: they drop particles, です and often the verb. Your job is to <b>put the missing words back</b>.', run: function (a) {
        hlHead(a, 0, true);
        a.later(400, function () { a.flash('tjlptn2-adv-h-hd'); });
      }, wait: 3600 },
      { line: hlAt('〜へ ·', '助詞・です'), say: 'A headline ending in <b>へ</b> means a plan: “will, is set to”. Restore は and する予定だ.', run: function (a) {
        hlHead(a, 0);
      }, wait: 4200 },
      { line: hlAt('〜か ·'), say: '<b>か</b> at the end = suspected, not confirmed. The full sentence needs a hedge like 〜のではないかと見られている.', run: function (a) {
        hlHead(a, 1);
      }, wait: 4200 },
      { line: hlAt('体言止め'), say: '<b>体言止め</b>: the headline stops on a noun. 優勝 really means 優勝した — the team won.', run: function (a) {
        hlHead(a, 2);
      }, wait: 4000 },
      { line: hlAt('〜も ·'), say: '<b>も</b> in a headline says “this too”: other prices have already gone up, and now vegetables have joined them.', run: function (a) {
        hlHead(a, 3);
      }, wait: 4000 },
      { line: hlAt('# 主張を探す', '① 最後の段落'), say: 'Now a short opinion article. Strategy ①: read the <b>last paragraph first</b> — the writer’s claim usually lives there.', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['主張を探す', 'しゅちょうをさがす', 'find the claim']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-g0 tjlptn2-adv-h-g1 tjlptn2-adv-h-g2');
        hlArt(a, [0, 1, 2], null, false); hlGuide(a, 0);
        a.later(700, function () { hlArt(a, [2], null, false); });
      }, wait: 4400 },
      { line: hlAt('② 文末', '③ 確かに'), say: '<b>確かに</b> A。<b>しかし</b> B: the writer grants a point, then turns. B, ending in <b>〜べきではないだろうか</b>, is the claim.', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['確かに…しかし', 'たしかに…しかし', 'concession, then the claim']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-g0 tjlptn2-adv-h-g1 tjlptn2-adv-h-g2');
        hlArt(a, [2], { 4: 'blue' }, false); hlGuide(a, 2);
        a.later(900, function () { hlArt(a, [2], { 4: 'blue', 5: 'purple' }, false); hlGuide(a, 1); });
      }, wait: 4600 },
      { line: hlAt('# 事実と意見', '〜という'), say: 'Label every sentence. Facts report events; <b>〜という</b> passes on what someone else said; only the last line is the writer’s own view.', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['事実と意見', 'じじつといけん', 'fact or opinion?']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-key');
        var m = {}; HL_R.forEach(function (r, k) { m[k] = r[1]; });
        hlArt(a, [0, 1, 2], m, true);
      }, wait: 4800 },
      { line: hlAt('# まとめ'), say: 'Say the claim in one line, in your own words. If you can do that, you can answer the “what does the writer think?” question.', run: function (a) {
        a.text('tjlptn2-adv-h-st', J(['まとめ', 'まとめ', 'the claim in one line']));
        a.text('tjlptn2-adv-h-cl', '<div class="hd">the claim in one line</div>' + J(['費用がかかっても、24時間図書館はまちの将来への投資だ。', 'ひようがかかっても、にじゅうよじかんとしょかんはまちのしょうらいへのとうしだ。', 'Even if it costs money, a 24-hour library is an investment in the town’s future.']));
        paint(a, HL_ALL, 'tjlptn2-adv-h-st tjlptn2-adv-h-ar tjlptn2-adv-h-cl tjlptn2-adv-h-moral');
        hlArt(a, [2], { 5: 'purple' }, false);
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Long sentences ======================= */
  var lsCode = [
    '# 長い文 · reading a long sentence',
    '① 文末を見る · find the main verb at the very end',
    '② 「は」を探す · find the topics',
    '③ 名詞修飾を外す · peel off the clauses before nouns',
    '④ 接続を見る · bracket the connectors (ものの, ため …)',
    '⑤ 骨組み · keep only the skeleton',
    '',
    '# 名詞修飾 · modifiers come BEFORE the noun',
    '[ 駅前に新しくできた ] 書店',
    '節の中の「が」 · the が inside a clause is that clause’s subject',
    '',
    '# 骨組み → 細部 · skeleton first, details after'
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
    level: 'adv', id: 'n2-long-sentences', title: 'Parsing a Long Sentence', pillar: 'Reading', file: 'n2-long-sentences.md',
    tag: 'An 84-character sentence, taken apart in five moves: <b>end verb</b>, <b>topics</b>, <b>modifiers</b>, <b>connectors</b>, <b>skeleton</b>.',
    code: lsCode.join('\n'),
    html: strip('tjlptn2-adv-l-st') +
      I('tjlptn2-adv-l-se', 40, 62, '<span class="tjlptn2-sgs tjlptn2-adv-long">' + LS.map(function (s, k) {
        return '<span class="tjlptn2-sg" id="tjlptn2-adv-l-s' + k + '">' + s[0] + '</span>';
      }).join('') + '</span>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-l-cnt', 610, 206, '84 characters', { w: 150, cls: 'tjlptn2-tag gray hidden' }) +
      I('tjlptn2-adv-l-ex', 40, 236, '', { w: 720, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-adv-l-sk', 40, 236, '<div class="hd">⑤ the skeleton</div>' + J(['大型書店は、カフェと読書スペースを設けたものの、客数は予想を下回っている。', 'おおがたしょてんは、カフェとどくしょスペースをもうけたものの、きゃくすうはよそうをしたまわっている。', 'The bookshop set up a café and a reading corner, but customer numbers are below expectations.']), { w: 720, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-adv-l-tr', 40, 236, '', { w: 720, cls: 'card purple tjlptn2-box hidden' }) +
      moral('tjlptn2-adv-l-moral', 'End verb → topics → peel modifiers → connectors → skeleton'),
    steps: [
      { line: lsAt('# 長い文'), say: 'N2 reading is full of sentences like this one: 84 characters, one full stop. Don’t read left to right and hope — take it apart.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['長い文', 'ながいぶん', 'one sentence, 84 characters']));
        lsMark(a, null, null, null);
        lsEx(a, 'the plan', '<div class="tjlptn2-chips" style="justify-content:flex-start">' + ['① end verb', '② topics', '③ modifiers', '④ connectors', '⑤ skeleton'].map(function (t) { return '<span class="chip blue">' + t + '</span>'; }).join('') + '</div>');
        paint(a, LS_ALL, LS_BASE + ' tjlptn2-adv-l-cnt');
      }, wait: 3800 },
      { line: lsAt('① 文末'), say: '① Japanese keeps the main verb for the <b>very end</b>. Read it first: 下回っている — “is below”. Something is below something.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['① 文末', 'ぶんまつ', 'the main verb is last']));
        var m = {}; m[14] = 'red'; lsMark(a, m, null, null);
        lsEx(a, '① main verb', J(['下回っている', 'したまわっている', 'is below, falls short of']));
        paint(a, LS_ALL, LS_BASE);
      }, wait: 4000 },
      { line: lsAt('② 「は」'), say: '② Find the <b>は</b> topics. There are two — 大型書店は and 客数は — so the sentence has two halves.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['② 主題', 'しゅだい', 'the topics']));
        var m = {}; m[14] = 'red'; LS_IDX('topic').forEach(function (k) { m[k] = 'blue'; }); lsMark(a, m, null, null);
        lsEx(a, '② two topics → two halves', J(['大型書店は … / 客数は …', 'おおがたしょてんは … / きゃくすうは …', 'the big bookshop … / customer numbers …']));
        paint(a, LS_ALL, LS_BASE);
      }, wait: 4000 },
      { line: lsAt('③ 名詞修飾', '# 名詞修飾', '[ 駅前に'), say: '③ A clause <b>before a noun</b> describes it. 駅前に新しくできた just tells us which bookshop. Bracket it and set it aside.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['③ 名詞修飾', 'めいししゅうしょく', 'modifiers before nouns']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[0] = 'amber'; lsMark(a, m, null, null);
        lsEx(a, '③ [ modifier ] + noun', J(['[ 駅前に新しくできた ] 大型書店', 'えきまえにあたらしくできた おおがたしょてん', 'the big bookshop [ that newly opened by the station ]']));
        paint(a, LS_ALL, LS_BASE);
        a.later(900, function () { lsMark(a, m, null, [0]); });
      }, wait: 4400 },
      { line: lsAt('③ 名詞修飾', '節の中の「が」'), say: 'The second one is longer. Careful: the <b>が</b> in 若い家族が belongs to the clause only — young families are not the subject of the whole sentence.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['③ 名詞修飾', 'めいししゅうしょく', 'a clause with its own が']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[3] = 'amber'; m[11] = 'amber'; lsMark(a, m, null, [0]);
        lsEx(a, '③ [ clause with its own subject ] + 場所', J(['[ 若い家族が週末に気軽に立ち寄れる ] 場所', 'わかいかぞくがしゅうまつにきがるにたちよれる ばしょ', 'a place [ young families can easily drop into at weekends ]']));
        paint(a, LS_ALL, LS_BASE);
        a.later(900, function () { lsMark(a, m, null, [0, 3, 11]); });
      }, wait: 4600 },
      { line: lsAt('④ 接続'), say: '④ Find the <b>connector</b>. ものの splits the sentence: the shop did A (set up a café), <b>but</b> B (numbers are low). B is the point.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['④ 接続', 'せつぞく', 'the connector']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[9] = 'purple'; m[8] = 'green'; lsMark(a, m, null, [0, 3, 11]);
        lsEx(a, '④ A ものの B', '<div class="tjlptn2-pair" style="margin-top:0"><div class="tjlptn2-li">' + J(['A · 設けた', 'もうけた', 'set up (a café …)']) + '</div><div class="tjlptn2-li" style="--c: var(--red)">' + J(['B · 下回っている', 'したまわっている', 'but is below expectations ← the point']) + '</div></div>');
        paint(a, LS_ALL, LS_BASE);
      }, wait: 4400 },
      { line: lsAt('⑤ 骨組み'), say: '⑤ Dim everything that isn’t the skeleton. What is left is a short, clear sentence.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['⑤ 骨組み', 'ほねぐみ', 'the skeleton']));
        var dim = []; LS.forEach(function (s, k) { if (LS_SKEL.indexOf(k) < 0 && s[1]) dim.push(k); });
        var m = {}; LS_SKEL.forEach(function (k) { m[k] = 'green'; }); m[14] = 'red';
        lsMark(a, m, dim, null);
        paint(a, LS_ALL, 'tjlptn2-adv-l-st tjlptn2-adv-l-se tjlptn2-adv-l-sk');
      }, wait: 4400 },
      { line: lsAt('# 骨組み → 細部'), say: 'Now add the details back, one layer at a time, and the full meaning appears without guessing.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['骨組み → 細部', 'ほねぐみ → さいぶ', 'skeleton first, details after']));
        lsMark(a, null, null, null);
        var parts = ['The big new bookshop by the station', ' set up a café and a children’s reading corner,', ' aiming to be a place young families can drop into at weekends —', ' but weekday customer numbers are still below expectations.'];
        a.text('tjlptn2-adv-l-tr', '<div class="hd">the whole sentence, rebuilt</div><div class="tjlptn2-adv-tr">' + parts.map(function (p, k) { return '<span id="tjlptn2-adv-l-t' + k + '">' + p + '</span>'; }).join('') + '</div>');
        paint(a, LS_ALL, 'tjlptn2-adv-l-st tjlptn2-adv-l-se tjlptn2-adv-l-tr');
        parts.forEach(function (p, k) { a.rm('tjlptn2-adv-l-t' + k, ON); a.later(300 + k * 600, function () { a.add('tjlptn2-adv-l-t' + k, ON); }); });
      }, wait: 4800 },
      { line: lsAt('① 文末', '② 「は」', '③ 名詞修飾', '④ 接続', '⑤ 骨組み'), say: 'Five moves, every time: end verb, topics, modifiers, connectors, skeleton. Long sentences stop being scary.', run: function (a) {
        a.text('tjlptn2-adv-l-st', J(['まとめ', 'まとめ', 'five moves']));
        var m = {}; m[14] = 'red'; m[1] = 'blue'; m[12] = 'blue'; m[9] = 'purple'; m[0] = 'amber'; m[3] = 'amber'; m[11] = 'amber'; lsMark(a, m, null, null);
        lsEx(a, 'colour key', '<div class="tjlptn2-chips" style="justify-content:flex-start"><span class="chip red">main verb</span><span class="chip blue">topic は</span><span class="chip amber">modifier</span><span class="chip purple">connector</span></div>');
        paint(a, LS_ALL, LS_BASE + ' tjlptn2-adv-l-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Kanji compounds ======================= */
  var kjCode = [
    '# 音読み・訓読み · on and kun readings',
    '音 · on: from Chinese, mostly in compounds (熟語)',
    '訓 · kun: native Japanese, alone or with okurigana',
    '',
    '# 熟語の基本 · compounds',
    '二字熟語 → 音 + 音 (安全・発表)',
    '送り仮名 → 訓 (安い・表す)',
    '',
    '# 音の変化 · sound changes',
    '促音 っ · 学 + 校 → がっこう',
    '半濁音 · 発 + 表 → はっぴょう',
    '連濁 · 手 + 紙 → てがみ',
    '',
    '# 例外 · mixed readings',
    '重箱読み · 音 + 訓 (台所・本屋)',
    '湯桶読み · 訓 + 音 (手本・場所)',
    '',
    '# 接頭語 · prefixes 不・無・未・非',
    '# 意味を推測 · guess from the parts'
  ];
  var kjAt = finder(kjCode, 'n2-kanji-compounds');
  /* the readings of 生: reading, type, example, example reading, meaning */
  var KJ_SEI = [['せい', 'on', '生活', 'せいかつ', 'daily life'], ['しょう', 'on', '一生', 'いっしょう', 'a lifetime'], ['い(きる)', 'kun', '生きる', 'いきる', 'to live'], ['なま', 'kun', '生野菜', 'なまやさい', 'raw vegetables']];
  /* compounds: kanji 1, reading 1, kanji 2, reading 2, joined reading (<mark> = changed sound), meaning, rule, note key, kun example */
  var KJ_C = {
    anzen: ['安', 'あん', '全', 'ぜん', 'あんぜん', 'safety', 'on + on: no change', '二字熟語', ['安い', 'やすい', 'cheap (kun + okurigana)']],
    happyo: ['発', 'はつ', '表', 'ひょう', 'は<mark>っぴ</mark>ょう', 'announcement', 'つ → っ, ひ → ぴ', '半濁音', ['表す', 'あらわす', 'to express (kun)']],
    gakko: ['学', 'がく', '校', 'こう', 'が<mark>っ</mark>こう', 'school', 'く → っ before k', '促音', ['学ぶ', 'まなぶ', 'to learn (kun)']],
    tegami: ['手', 'て', '紙', 'かみ', 'て<mark>が</mark>み', 'letter', 'か → が (rendaku)', '連濁', ['人々', 'ひと<mark>び</mark>と', 'people: ひと + ひと → ひとびと']]
  };
  Object.keys(KJ_C).forEach(function (k) {
    var c = KJ_C[k]; kjAt(c[7]);
    if (plain(c[4]).length < 3) fail('n2-kanji-compounds: reading data');
  });
  if (plain(KJ_C.anzen[4]) !== KJ_C.anzen[1] + KJ_C.anzen[3]) fail('n2-kanji-compounds: 安全 must not change');
  /* mixed readings: word, part1 [kanji, reading, on/kun], part2, meaning, type */
  var KJ_X = [
    ['台所', ['台', 'だい', 'on'], ['所', 'どころ', 'kun'], 'kitchen', '重箱'], ['本屋', ['本', 'ほん', 'on'], ['屋', 'や', 'kun'], 'bookshop', '重箱'],
    ['手本', ['手', 'て', 'kun'], ['本', 'ほん', 'on'], 'a model, example', '湯桶'], ['場所', ['場', 'ば', 'kun'], ['所', 'しょ', 'on'], 'place', '湯桶']
  ];
  KJ_X.forEach(function (x) { if (x[0] !== x[1][0] + x[2][0] || (x[4] === '重箱') !== (x[1][2] === 'on')) fail('n2-kanji-compounds: mixed data'); });
  var KJ_P = [['不', 'not', '不便', 'ふべん', 'inconvenient'], ['無', 'without', '無料', 'むりょう', 'free of charge'], ['未', 'not yet', '未定', 'みてい', 'not decided yet'], ['非', 'non-', '非公開', 'ひこうかい', 'not public']];
  KJ_P.forEach(function (p) { if (p[2].charAt(0) !== p[0]) fail('n2-kanji-compounds: prefix data'); });
  var KJ_G = [['再', 'again', '利用', 'use', '再利用', 'さいりよう', 'reuse'], ['低', 'low', '価格', 'price', '低価格', 'ていかかく', 'low price'], ['高', 'high', '性能', 'performance', '高性能', 'こうせいのう', 'high performance']];
  KJ_G.forEach(function (g) { if (g[4] !== g[0] + g[2]) fail('n2-kanji-compounds: guess data'); });
  var KJ_ALL = ['tjlptn2-adv-k-st', 'tjlptn2-adv-k-big', 'tjlptn2-adv-k-r0', 'tjlptn2-adv-k-r1', 'tjlptn2-adv-k-r2', 'tjlptn2-adv-k-r3', 'tjlptn2-adv-k-t0', 'tjlptn2-adv-k-t1', 'tjlptn2-adv-k-op',
    'tjlptn2-adv-k-res', 'tjlptn2-adv-k-kun', 'tjlptn2-adv-k-mx', 'tjlptn2-adv-k-px', 'tjlptn2-adv-k-gs', 'tjlptn2-adv-k-moral'];
  var tile = function (k, r, on) { return '<b>' + k + '</b><small>' + r + '</small><i>' + (on ? 'on 音' : 'kun 訓') + '</i>'; };
  var kjJoin = function (a, key, head) {
    var c = KJ_C[key], kunOnly = key === 'tegami';
    a.text('tjlptn2-adv-k-st', J(head));
    a.text('tjlptn2-adv-k-t0', tile(c[0], c[1], !kunOnly));
    a.text('tjlptn2-adv-k-t1', tile(c[2], c[3], !kunOnly));
    tone(a, 'tjlptn2-adv-k-t0 tjlptn2-adv-k-t1', kunOnly ? 'green' : 'blue');
    a.text('tjlptn2-adv-k-res', '<b class="tjlptn2-adv-cmp">' + c[0] + c[2] + '</b>' + J(['', c[4], c[5]]) + '<div class="tjlptn2-adv-rule">' + c[6] + '</div>');
    a.text('tjlptn2-adv-k-kun', '<div class="hd">' + (kunOnly ? 'one more' : 'the same kanji, kun reading') + '</div>' + J(c[8]));
    a.move('tjlptn2-adv-k-t0', 210, 70); a.move('tjlptn2-adv-k-t1', 490, 70);
    paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-t0 tjlptn2-adv-k-t1 tjlptn2-adv-k-op');
    a.later(600, function () { a.move('tjlptn2-adv-k-t0', 300, 70); a.move('tjlptn2-adv-k-t1', 400, 70); a.hide('tjlptn2-adv-k-op'); });
    a.later(1300, function () { a.show('tjlptn2-adv-k-res tjlptn2-adv-k-kun'); });
  };
  S.push({
    level: 'adv', id: 'n2-kanji-compounds', title: 'Kanji Compounds and On/Kun Patterns', pillar: 'Kanji', file: 'n2-kanji.md',
    tag: 'Why 生 has four readings, how 発 + 表 becomes <b>はっぴょう</b>, the 重箱 / 湯桶 exceptions, and how prefixes and suffixes let you <b>guess</b> new words.',
    code: kjCode.join('\n'),
    html: strip('tjlptn2-adv-k-st') +
      I('tjlptn2-adv-k-big', 330, 120, '<b>生</b>', { w: 140, cls: 'tjlptn2-adv-tile tjlptn2-adv-huge purple hidden' }) +
      KJ_SEI.map(function (r, k) {
        var pos = [[40, 80], [560, 80], [40, 240], [560, 240]][k];
        return I('tjlptn2-adv-k-r' + k, pos[0], pos[1], '<div class="hd">' + (r[1] === 'on' ? 'on 音' : 'kun 訓') + ' · ' + r[0] + '</div>' + J([r[2], r[3], r[4]]), { w: 200, cls: 'card ' + (r[1] === 'on' ? 'blue' : 'green') + ' tjlptn2-box hidden' });
      }).join('') +
      I('tjlptn2-adv-k-t0', 210, 70, '', { w: 100, cls: 'tjlptn2-adv-tile blue hidden' }) +
      I('tjlptn2-adv-k-op', 360, 100, '+', { w: 80, cls: 'tjlptn2-adv-op hidden' }) +
      I('tjlptn2-adv-k-t1', 490, 70, '', { w: 100, cls: 'tjlptn2-adv-tile blue hidden' }) +
      I('tjlptn2-adv-k-res', 80, 220, '', { w: 340, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-adv-k-kun', 450, 220, '', { w: 270, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-adv-k-mx', 40, 64, '<div class="hd">mixed readings · <span class="tjlptn2-adv-on">on 音</span> <span class="tjlptn2-adv-kun">kun 訓</span></div><div class="tjlptn2-adv-mix">' +
        KJ_X.map(function (x, k) {
          return '<div id="tjlptn2-adv-k-x' + k + '"><small>' + x[4] + '読み</small><b><span class="tjlptn2-adv-' + x[1][2] + '">' + x[1][0] + '</span><span class="tjlptn2-adv-' + x[2][2] + '">' + x[2][0] + '</span></b>' +
            '<i><span class="tjlptn2-adv-' + x[1][2] + '">' + x[1][1] + '</span><span class="tjlptn2-adv-' + x[2][2] + '">' + x[2][1] + '</span></i><small>' + x[3] + '</small></div>';
        }).join('') + '</div><div class="tjlptn2-note">重箱 (じゅうばこ) is itself <b>on + kun</b>; 湯桶 (ゆとう) is <b>kun + on</b>. Learn these words one by one.</div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-k-px', 40, 64, '<div class="hd">negative prefixes · 不・無・未・非</div><div class="tjlptn2-grid" style="grid-template-columns: 70px 120px 1fr">' +
        KJ_P.map(function (p, k) { return '<div class="tjlptn2-c red" id="tjlptn2-adv-k-p' + k + '"><b>' + p[0] + '</b></div><div><small>' + p[1] + '</small></div><div><b>' + p[2] + '</b><small>' + p[3] + ' · ' + p[4] + '</small></div>'; }).join('') +
        '</div><div class="tjlptn2-note">Suffixes work the same way: 〜化 (高齢化), 〜性 (安全性), 〜的 (具体的), 〜感 (達成感 · sense of achievement).</div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-adv-k-gs', 40, 64, '<div class="hd">guess a new word from its parts</div>' + KJ_G.map(function (g, k) {
        return '<div class="tjlptn2-adv-guess" id="tjlptn2-adv-k-g' + k + '"><span><b>' + g[0] + '</b><small>' + g[1] + '</small></span><i>+</i><span><b>' + g[2] + '</b><small>' + g[3] + '</small></span><i>=</i>' +
          '<span class="tjlptn2-adv-ans" id="tjlptn2-adv-k-a' + k + '"><b>' + g[4] + '</b><small>' + g[5] + ' · ' + g[6] + '</small></span></div>';
      }).join(''), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-adv-k-moral', 'Compounds use on, okurigana means kun — then watch for っ, ぱ and rendaku'),
    steps: [
      { line: kjAt('# 音読み・訓読み', '音 · on', '訓 · kun'), say: 'One kanji, several readings. 生 has <b>on</b> readings from Chinese (せい, しょう) and <b>kun</b> readings that are native Japanese (い・きる, なま).', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['音読み・訓読み', 'おんよみ・くんよみ', 'on and kun readings']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-big');
        KJ_SEI.forEach(function (r, k) { a.later(300 + k * 400, function () { a.show('tjlptn2-adv-k-r' + k); }); });
      }, wait: 4400 },
      { line: kjAt('# 熟語の基本', '二字熟語', '送り仮名'), say: 'Rule of thumb: in a two-kanji compound, read both <b>on</b> — 安 + 全 = あんぜん. A kanji with okurigana (安い) takes its <b>kun</b> reading.', run: function (a) {
        kjJoin(a, 'anzen', ['熟語', 'じゅくご', 'on + on']);
      }, wait: 4400 },
      { line: kjAt('半濁音'), say: 'Sounds can change at the join. はつ + ひょう → <b>はっぴょう</b>: つ shrinks to っ and ひ hardens to ぴ.', run: function (a) {
        kjJoin(a, 'happyo', ['音の変化', 'おんのへんか', 'sound changes']);
      }, wait: 4400 },
      { line: kjAt('促音 っ'), say: 'がく + こう → <b>がっこう</b>. A final く or つ often becomes っ before k, s, t or h sounds.', run: function (a) {
        kjJoin(a, 'gakko', ['促音', 'そくおん', 'the small っ']);
      }, wait: 4000 },
      { line: kjAt('連濁'), say: '<b>Rendaku</b>: the second part’s first sound becomes voiced. て + かみ → てがみ, ひと + ひと → ひとびと.', run: function (a) {
        kjJoin(a, 'tegami', ['連濁', 'れんだく', 'か → が']);
      }, wait: 4200 },
      { line: kjAt('# 例外', '重箱読み', '湯桶読み'), say: 'Some words mix: <b>重箱読み</b> is on + kun (台所, 本屋), <b>湯桶読み</b> is kun + on (手本, 場所). Learn them as words.', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['例外', 'れいがい', 'mixed readings']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-mx');
        KJ_X.forEach(function (x, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-adv-k-x' + k); }); });
      }, wait: 4600 },
      { line: kjAt('# 接頭語'), say: 'Four <b>negative prefixes</b> carry a lot of N2 vocabulary: 不 (not), 無 (without), 未 (not yet), 非 (non-).', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['接頭語', 'せっとうご', 'prefixes']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-px');
        KJ_P.forEach(function (p, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-adv-k-p' + k); }); });
      }, wait: 4400 },
      { line: kjAt('# 意味を推測'), say: 'Meet a new word? Split it. 再 (again) + 利用 (use) = <b>reuse</b>. Most kango compounds can be decoded this way.', run: function (a) {
        a.text('tjlptn2-adv-k-st', J(['意味を推測', 'いみをすいそく', 'guess from the parts']));
        paint(a, KJ_ALL, 'tjlptn2-adv-k-st tjlptn2-adv-k-gs');
        KJ_G.forEach(function (g, k) { a.rm('tjlptn2-adv-k-a' + k, ON); a.later(500 + k * 600, function () { a.add('tjlptn2-adv-k-a' + k, ON); }); });
      }, wait: 4600 },
      { line: kjAt('二字熟語', '送り仮名', '# 音の変化'), say: 'Your reading routine: compound → on; okurigana → kun; then check the join for っ, ぱ-row sounds and rendaku.', run: function (a) {
        kjJoin(a, 'happyo', ['まとめ', 'まとめ', 'the routine']);
        a.show('tjlptn2-adv-k-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-headlines': {
      facts: [
        ['見出し grammar', 'particles (は, が, を), です and verbs are dropped; the reader restores them'],
        ['〜へ', 'a plan or a direction: 開放へ = is set to open'],
        ['〜か', 'suspected or unconfirmed: 値上げか = a price rise is possible'],
        ['体言止め', 'ending on a noun; a する-noun (優勝, 発表, 開始) usually stands for the past or present verb'],
        ['Claim signals', '〜べきだ, 〜ではないだろうか, 〜と考える, 〜必要がある, つまり, 要するに']
      ],
      pitfalls: [
        'Reading 〜か in a headline as a question to the reader; it means “possibly, reportedly”.',
        'Taking 〜という or 〜とされる sentences as the writer’s own opinion.',
        'Choosing the concession (確かに …) as the main claim; the claim follows しかし.'
      ],
      uses: [
        'Skimming news apps and station screens quickly.',
        'N2 reading questions such as 筆者の考えに合うものはどれか.',
        'Writing short report titles at work in the same compressed style.'
      ],
      interview: [
        { q: 'How would you read the headline 「市バス、来月から値上げへ」?', a: 'The city buses are set to raise fares from next month: へ marks a plan, and the particles and verb are left out.' },
        { q: 'What is the fastest way to find the writer’s opinion in an N2 passage?', a: 'Read the last paragraph first, look for opinion endings like 〜べきだ or 〜ではないだろうか, and take the part after しかし in a 確かに … しかし pattern.' }
      ]
    },
    'n2-long-sentences': {
      facts: [
        ['Verb-final', 'the main predicate is at the end; read it first to know what kind of sentence it is'],
        ['Topics', 'は marks what the sentence is about; two は often mean two contrasting halves'],
        ['名詞修飾', 'a whole clause can sit before a noun and describe it; it has no particle like “which” or “that”'],
        ['Clause subjects', 'a が inside a modifying clause is that clause’s subject, not the main subject'],
        ['Connectors', 'ものの, ため, にもかかわらず, が split long sentences into parts you can weigh']
      ],
      pitfalls: [
        'Taking the first noun with が as the subject of the whole sentence.',
        'Translating word by word from the left and losing the main verb.',
        'Ignoring the connector, so the contrast (but …) is missed.'
      ],
      uses: [
        'N2 reading passages and the long instructions in exam questions.',
        'Contracts, manuals and internal rules at work.',
        'Checking your own writing: if the skeleton is unclear, split the sentence.'
      ],
      interview: [
        { q: 'In 「私が昨日買った本は面白い」, who or what is 面白い?', a: 'The book: 私が昨日買った is a modifying clause on 本, and its が belongs only to that clause.' },
        { q: 'How do you approach an 80-character sentence?', a: 'Main verb at the end, then the は topics, bracket the modifiers, find the connectors, and keep the skeleton before adding details.' }
      ]
    },
    'n2-kanji-compounds': {
      facts: [
        ['音読み', 'readings borrowed from Chinese; the default inside kango compounds (安全, 発表)'],
        ['訓読み', 'native readings; used alone and with okurigana (安い, 表す)'],
        ['Sound changes', '促音化 (がっこう), 半濁音化 (はっぴょう), 連濁 (てがみ, ひとびと)'],
        ['重箱読み · 湯桶読み', 'on + kun (台所, 本屋) and kun + on (手本, 場所): exceptions to learn word by word'],
        ['Prefixes', '不 (不便), 無 (無料), 未 (未定), 非 (非公開); suffixes 〜化, 〜性, 〜的, 〜感']
      ],
      pitfalls: [
        'Reading every compound on + on without checking for common exceptions.',
        'Forgetting the small っ: はつひょう ✗ → はっぴょう ✓.',
        'Mixing up 未 (not yet) and 不 (not): 未定 = not decided yet, 不定 = indefinite.'
      ],
      uses: [
        'Guessing unknown words in N2 reading from their parts.',
        'The 漢字読み section, which tests exactly these readings.',
        'Typing Japanese: knowing the reading lets you input the word.'
      ],
      interview: [
        { q: 'How would you guess the meaning of 未払い?', a: '未 = not yet, 払い = payment: an unpaid amount.' },
        { q: 'Why is 学校 read がっこう and not がくこう?', a: 'When がく is followed by a k-sound, the final く becomes a small っ (促音化).' }
      ]
    }
  });
})();
