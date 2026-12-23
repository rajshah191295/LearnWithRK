/* JLPT N3 (original practice) track — Foundations (level 'core'): cause & reason, change & decisions,
 * compound verbs.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is always shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * Every example sentence is original, written for this track. Unofficial practice; not JLPT material.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: core.css (every class and id prefixed jn3-a-). */
(function () {
  'use strict';
  var I = LL.item;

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
        if (hit < 0) throw new Error('jlpt-n3 ' + name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="jn3-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jn3-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jn3-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jn3-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jn3-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="jn3-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jn3-a-mo jn3-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jn3-a-mo jn3-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jn3-a-mo jn3-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'jn3-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'jn3-a-hap jn3-a-sad'); if (m) a.add(id, 'jn3-a-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'jn3-a-bub jn3-a-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* Japanese · kana · romaji · English. s = [japanese, kana, romaji, english] (kana/romaji/english optional) */
  var J = function (s) {
    var rd = (s[1] ? '<span class="jn3-a-ka">' + s[1] + '</span>' : '') + (s[2] ? '<span class="jn3-a-ro">' + s[2] + '</span>' : '');
    return '<span class="jn3-a-jp">' + s[0] + '</span>' + (rd ? '<span class="jn3-a-rd">' + rd + '</span>' : '') +
      (s[3] ? '<span class="jn3-a-en">' + s[3] + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'jn3-a-strip purple hidden' }); };
  var checkS = function (s, name) { if (!s || s.length !== 4 || s.some(function (v) { return typeof v !== 'string' || !v; })) throw new Error('jlpt-n3 ' + name + ': sentence data'); };

  var S = [];

  /* ======================= 1. Cause & reason ======================= */
  var caCode = [
    '# 原因・理由 · 原因と理由を表す言葉',
    'から kara · 自分の理由（話し言葉、直接的）',
    'ので node · 柔らかく、事実として述べる理由',
    'ため(に) tame (ni) · 改まった表現：ニュース、お知らせ',
    'せいで sei de · 悪い結果の原因',
    'おかげで okage de · 良い結果の原因',
    '',
    '# つながり方',
    'V / い-adj 普通形 + ので・ため・せいで',
    'な-adj + な + ので・ため・せいで',
    'N + な + ので  (雪なので)',
    'N + の + ため・せい・おかげ  (雪のため)',
    '',
    '# 選び方',
    '- 依頼・勧誘が後に続く？ から / ので',
    '- ため：後に依頼・勧誘は続かない',
    '- 非難や後悔 → せいで',
    '- 感謝や安心 → おかげで',
    '- 丁寧な会話：ので は から より柔らかく聞こえる',
    '',
    '# まず結果を確認',
    '良いか悪いか？ 改まっているか、くだけているか？',
    'それから言葉を選ぶ'
  ];
  var caAt = finder(caCode, 'n3-cause');
  /* the five links: key, word, kana link used in the sentence, romaji, gloss, tone, note text */
  var CA_L = [
    ['kara', 'から', 'kara', '自分の理由 · 直接的', 'blue', 'から kara'],
    ['node', 'ので', 'node', '柔らかい · 事実として', 'green', 'ので node'],
    ['tame', 'ため', 'tame', '改まった · お知らせ', 'purple', 'ため(に) tame'],
    ['sei', 'せいで', 'sei de', '悪い結果 · 非難', 'red', 'せいで sei de'],
    ['okage', 'おかげで', 'okage de', '良い結果 · 感謝', 'amber', 'おかげで okage de']
  ];
  if (CA_L.length !== 5) throw new Error('n3-cause: link data');
  CA_L.forEach(function (l) { caAt(l[5]); });
  /* each example: link index (-1 = unknown), joint as written (jp, kana, romaji), reason, result, English */
  var CA_X = {
    intro: { l: -1, j: ['？', '？', '?'], r: ['雨が降った', 'あめがふった', 'ame ga futta', 'it rained'], z: ['試合は中止になった', 'しあいはちゅうしになった', 'shiai wa chūshi ni natta', 'the game was cancelled'], en: '“It rained, ? the game was cancelled.”' },
    kara: { l: 0, j: ['から', 'から', 'kara'], r: ['時間がない', 'じかんがない', 'jikan ga nai', 'there is no time'], z: ['急ごう', 'いそごう', 'isogō', 'let’s hurry'], en: '“We have no time, so let’s hurry.”' },
    node: { l: 1, j: ['ので', 'ので', 'node'], r: ['電車が遅れた', 'でんしゃがおくれた', 'densha ga okureta', 'the train was late'], z: ['授業に遅刻しました', 'じゅぎょうにちこくしました', 'jugyō ni chikoku shimashita', 'I was late for class'], en: '“The train was late, so I was late for class.”' },
    tame: { l: 2, j: ['のため', 'のため', 'no tame'], r: ['大雪', 'おおゆき', 'ōyuki', 'heavy snow'], z: ['電車が止まっています', 'でんしゃがとまっています', 'densha ga tomatte imasu', 'trains are stopped'], en: '“Due to heavy snow, trains are not running.”' },
    sei: { l: 3, j: ['せいで', 'せいで', 'sei de'], r: ['寝坊した', 'ねぼうした', 'nebō shita', 'I overslept'], z: ['バスに乗り遅れた', 'バスにのりおくれた', 'basu ni noriokureta', 'I missed the bus'], en: '“Because I overslept, I missed the bus.”' },
    okage: { l: 4, j: ['おかげで', 'おかげで', 'okage de'], r: ['先輩が手伝ってくれた', 'せんぱいがてつだってくれた', 'senpai ga tetsudatte kureta', 'my senior helped me'], z: ['早く終わった', 'はやくおわった', 'hayaku owatta', 'we finished early'], en: '“Thanks to my senior’s help, we finished early.”' }
  };
  /* the full sentence is built from its parts, so the boxes and the bubble cannot drift */
  var caFull = function (x) {
    return [x.r[0] + x.j[0] + '、' + x.z[0] + '。', x.r[1] + x.j[1] + '、' + x.z[1] + '。', x.r[2] + ' ' + x.j[2] + ', ' + x.z[2], x.en];
  };
  Object.keys(CA_X).forEach(function (k) { var x = CA_X[k]; checkS(caFull(x), 'n3-cause'); if (k !== 'intro' && CA_L[x.l][0] !== k) throw new Error('n3-cause: link index'); });
  /* connecting forms: [type, base jp, base romaji, ので form, romaji, ため form, romaji] */
  var CA_F = [
    ['動詞', '降った', 'futta', '降ったので', 'futta node', '降ったため', 'futta tame'],
    ['い-adj', '寒い', 'samui', '寒いので', 'samui node', '寒いため', 'samui tame'],
    ['な-adj', '静か', 'shizuka', '静かなので', 'shizuka na node', '静かなため', 'shizuka na tame'],
    ['名詞', '雪', 'yuki', '雪なので', 'yuki na node', '雪のため', 'yuki no tame']
  ];
  if (CA_F.length !== 4 || CA_F.some(function (f) { return f.length !== 7 || f[3].indexOf(f[1]) !== 0 || f[5].indexOf(f[1]) !== 0; })) throw new Error('n3-cause: form data');
  /* ✗ / ✓ pairs */
  var CA_P = [
    [['時間がないため、急いでください。', 'じかんがないため、いそいでください。', 'jikan ga nai tame, isoide kudasai'], ['時間がないので、急いでください。', 'じかんがないので、いそいでください。', 'jikan ga nai node, isoide kudasai'], '後に依頼が続く → ため ではなく ので（または から）'],
    [['友だちのせいで、合格できた。', 'ともだちのせいで、ごうかくできた。', 'tomodachi no sei de, gōkaku dekita'], ['友だちのおかげで、合格できた。', 'ともだちのおかげで、ごうかくできた。', 'tomodachi no okage de, gōkaku dekita'], '合格は良い結果 → おかげで']
  ];
  /* fill the gap: [before, after, answer link index, kana, romaji, English] */
  var CA_Q = [
    ['友だちが道を教えてくれた', '、迷わずに着いた。', 4, 'ともだちがみちをおしえてくれた＿、まよわずについた。', 'tomodachi ga michi o oshiete kureta ___, mayowazu ni tsuita', '… I arrived without getting lost.'],
    ['工事の', '、この道は通れません。', 2, 'こうじの＿、このみちはとおれません。', 'kōji no ___, kono michi wa tōremasen', '… this road is closed. (a sign)'],
    ['隣の人がうるさかった', '、よく眠れなかった。', 3, 'となりのひとがうるさかった＿、よくねむれなかった。', 'tonari no hito ga urusakatta ___, yoku nemurenakatta', '… I couldn’t sleep well.']
  ];
  if (CA_Q.length !== 3 || CA_Q.some(function (q) { return !CA_L[q[2]]; })) throw new Error('n3-cause: quiz data');
  var CA_ALL = ['jn3-a-c1-st', 'jn3-a-c1-rs', 'jn3-a-c1-cn', 'jn3-a-c1-rz', 'jn3-a-c1-bu', 'jn3-a-c1-kai', 'jn3-a-c1-sc', 'jn3-a-c1-tb',
    'jn3-a-c1-pr', 'jn3-a-c1-ch', 'jn3-a-c1-moral'];
  var CA_BASE = 'jn3-a-c1-st jn3-a-c1-rs jn3-a-c1-cn jn3-a-c1-rz jn3-a-c1-bu jn3-a-c1-kai jn3-a-c1-sc';
  var caShow = function (a, key, head) {
    var x = CA_X[key], l = x.l >= 0 ? CA_L[x.l] : null;
    a.text('jn3-a-c1-st', J(head));
    a.text('jn3-a-c1-rs', '<div class="hd">理由</div>' + J(x.r));
    a.text('jn3-a-c1-rz', '<div class="hd">結果</div>' + J(x.z));
    a.text('jn3-a-c1-cn', '<b>' + x.j[0] + '</b><small>' + x.j[2] + '</small>');
    tone(a, 'jn3-a-c1-cn', l ? l[4] : 'gray');
    a.text('jn3-a-c1-bu', J(caFull(x)));
    CA_L.forEach(function (c, k) { a.rm('jn3-a-c1-s' + k, 'jn3-a-on jn3-a-dim'); if (l) a.add('jn3-a-c1-s' + k, k === x.l ? 'jn3-a-on' : 'jn3-a-dim'); });
    paint(a, CA_ALL, CA_BASE);
    mood(a, 'jn3-a-c1-kai', key === 'sei' ? 'sad' : key === 'okage' ? 'hap' : null);
    a.flash('jn3-a-c1-cn');
  };
  S.push({
    level: 'core', id: 'n3-cause', title: '文法：原因・理由', pillar: '文法', file: 'n3-cause-reason.md',
    tag: '「なぜなら」を表す 5 つの言い方（<b>から</b>、<b>ので</b>、<b>ため</b>、<b>せいで</b>、<b>おかげで</b>）と、結果と語調による使い分け。',
    code: caCode.join('\n'),
    html: strip('jn3-a-c1-st', 110, 14, 580) +
      I('jn3-a-c1-rs', 24, 82, '', { w: 296, cls: 'card blue jn3-a-box hidden' }) +
      I('jn3-a-c1-cn', 344, 100, '', { w: 112, cls: 'jn3-a-conn gray hidden' }) +
      I('jn3-a-c1-rz', 480, 82, '', { w: 296, cls: 'card green jn3-a-box hidden' }) +
      bub('jn3-a-c1-bu', 40, 212, 620, 'bl', 'blue') +
      fig('jn3-a-c1-kai', 40, 318, 'Kai', '学習者', 'blue') +
      I('jn3-a-c1-sc', 150, 340, '<div class="jn3-a-scl">' + CA_L.map(function (l, k) {
        return '<span class="chip ' + l[4] + '" id="jn3-a-c1-s' + k + '"><b>' + l[1] + '</b> ' + l[3] + '</span>';
      }).join('') + '</div>', { w: 630, cls: 'hidden' }) +
      I('jn3-a-c1-tb', 20, 80, '<div class="hd">つながり方 · 降る furu (fall) · 寒い samui (cold) · 静か shizuka (quiet) · 雪 yuki (snow)</div>' +
        '<div class="jn3-a-grid jn3-a-g3"><div class="jn3-a-th">品詞</div><div class="jn3-a-th green">+ ので</div><div class="jn3-a-th purple">+ ため · せい · おかげ</div>' +
        CA_F.map(function (f, k) {
          return '<div id="jn3-a-c1-f' + k + '"><b>' + f[0] + '</b><small>' + f[1] + ' ' + f[2] + '</small></div>' +
            '<div class="green"><b>' + f[3] + '</b><small>' + f[4] + '</small></div><div class="purple"><b>' + f[5] + '</b><small>' + f[6] + '</small></div>';
        }).join('') + '</div><div class="jn3-a-note">名詞：ので の前には <b>な</b>（雪なので）· ため、せい、おかげ の前には <b>の</b>（雪のため）</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jn3-a-c1-pr', 20, 206, '<div class="hd">間違い探し · ✗ 誤 → ✓ 正</div>' + CA_P.map(function (p) {
        return '<div class="jn3-a-pair"><div class="jn3-a-li jn3-a-no">✗ ' + J(p[0]) + '</div><div class="jn3-a-li jn3-a-yes">✓ ' + J(p[1]) + '</div>' +
          '<div class="jn3-a-why">' + p[2] + '</div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      I('jn3-a-c1-ch', 20, 80, '<div class="hd">空所を埋める · どの「なぜなら」？</div>' + CA_Q.map(function (q, k) {
        return '<div class="jn3-a-li jn3-a-q"><span class="jn3-a-jp">' + q[0] + '<i class="jn3-a-gap" id="jn3-a-c1-q' + k + '">＿＿</i>' + q[1] + '</span>' +
          '<span class="jn3-a-rd"><span class="jn3-a-ka">' + q[3] + '</span><span class="jn3-a-ro">' + q[4] + '</span></span><span class="jn3-a-en">' + q[5] + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      moral('jn3-a-c1-moral', 'まず結果を見る：良いか、悪いか、改まっているか、くだけているか。それから「なぜなら」の言葉を選ぶ'),
    steps: [
      { line: caAt('# 原因・理由'), say: '「なぜなら」の文には 2 つの部分があります：<b>理由</b>と<b>結果</b>です。真ん中の言葉が語調を決めます。', run: function (a) {
        caShow(a, 'intro', ['原因と結果', 'げんいんとけっか', 'gen’in to kekka', 'cause and result']);
      }, wait: 3800 },
      { line: caAt('から kara', '- 依頼'), say: '<b>から</b>は<b>自分の</b>理由を直接伝えます。話し言葉でよく使われ、急ごう のような誘いが後に続くこともあります。', run: function (a) {
        caShow(a, 'kara', ['から', 'から', 'kara', 'because (my reason)']);
      }, wait: 4000 },
      { line: caAt('ので node', '- 丁寧な会話'), say: '<b>ので</b>は理由を客観的な事実として示します。柔らかく聞こえるので、説明やおわびに向いています。', run: function (a) {
        caShow(a, 'node', ['ので', 'ので', 'node', 'because (softer)']);
      }, wait: 4000 },
      { line: caAt('# つながり方', 'V / い-adj', 'な-adj + な', 'N + な + ので', 'N + の + ため'), say: '動詞と い形容詞はそのままつながります。<b>な</b>形容詞は な を残します。名詞は ので の前では<b>な</b>、ため の前では<b>の</b>を付けます。', run: function (a) {
        a.text('jn3-a-c1-st', J(['接続', 'せつぞく', 'setsuzoku', 'how words connect']));
        paint(a, CA_ALL, 'jn3-a-c1-st jn3-a-c1-tb');
        CA_F.forEach(function (f, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-c1-f' + k); }); });
      }, wait: 4400 },
      { line: caAt('ため(に) tame'), say: '<b>ため</b>は改まった表現で、電車のアナウンス、ニュース、お知らせで使われます。ここでは名詞の後なので の が必要です：大雪<b>の</b>ため。', run: function (a) {
        caShow(a, 'tame', ['〜のため', 'のため', 'no tame', 'due to … (formal)']);
      }, wait: 4000 },
      { line: caAt('- ため：後に依頼', '- 依頼'), say: '試験によく出るルール：ため の後に<b>依頼</b>や「〜よう」（誘い）を置きません。そこでは ので か から を使います。', run: function (a) {
        caShow(a, 'tame', ['ため ✗ + 依頼', 'ため', 'tame', '依頼の前には使わない']);
        paint(a, CA_ALL, 'jn3-a-c1-st jn3-a-c1-rs jn3-a-c1-cn jn3-a-c1-rz jn3-a-c1-pr');
        a.flash('jn3-a-c1-pr', 'shake');
      }, wait: 4600 },
      { line: caAt('せいで sei de', '- 非難'), say: '<b>せいで</b>は<b>悪い</b>ことの原因を指します。非難や後悔のように聞こえることがよくあります。', run: function (a) {
        caShow(a, 'sei', ['〜せいで', 'せいで', 'sei de', 'because of … (bad result)']);
      }, wait: 4000 },
      { line: caAt('おかげで okage', '- 感謝'), say: '<b>おかげで</b>はその反対で、<b>良い</b>ことの原因を感謝を込めて言います。', run: function (a) {
        caShow(a, 'okage', ['〜おかげで', 'おかげで', 'okage de', 'thanks to …']);
      }, wait: 4000 },
      { line: caAt('# まず結果を確認', '良いか悪いか？', 'それから'), say: 'やってみよう：まず<b>結果</b>を読みます。良い結果 → おかげで、改まった掲示 → ため、悪い結果 → せいで。', run: function (a) {
        a.text('jn3-a-c1-st', J(['どれを使う？', 'どれをつかう？', 'dore o tsukau?', 'Which one fits?']));
        CA_Q.forEach(function (q, k) { a.text('jn3-a-c1-q' + k, '＿＿'); a.rm('jn3-a-c1-q' + k, 'jn3-a-on'); tone(a, 'jn3-a-c1-q' + k, null); });
        paint(a, CA_ALL, 'jn3-a-c1-st jn3-a-c1-ch');
        CA_Q.forEach(function (q, k) {
          a.later(900 + k * 700, function () {
            var l = CA_L[q[2]];
            a.text('jn3-a-c1-q' + k, l[1]);
            a.add('jn3-a-c1-q' + k, 'jn3-a-on'); tone(a, 'jn3-a-c1-q' + k, l[4]);
          });
        });
        a.later(900 + CA_Q.length * 700, function () { a.show('jn3-a-c1-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 2. Change & decisions ======================= */
  var chCode = [
    '# なる = 自然にそうなる · する = 誰かが選ぶ',
    '',
    '# 状態の変化',
    'い-adj → 〜く + なる  (寒くなる)',
    'な-adj / N → 〜に + なる  (静かになる)',
    '',
    '# ようになる yō ni naru · 少しずつの変化',
    'V（可能形）+ ようになる · 今はできる',
    '  読めるようになった (can read now)',
    'V（辞書形）+ ようになる · 新しい習慣',
    'V-ない → 〜なくなる · もう〜しない',
    '',
    '# ことにする koto ni suru · 自分で決める',
    '  留学することにしました',
    '',
    '# ことになる koto ni naru · 決まった',
    '  （会社・チーム・状況によって）',
    '  大阪で働くことになりました',
    '- 自分のニュース + ことになりました = 控えめ',
    '',
    '# 決まりと習慣',
    'ことにしている · 自分のルール（習慣）',
    'ことになっている · 決まり / 予定'
  ];
  var chAt = finder(chCode, 'n3-change');
  /* change of state rows: [type, base, romaji, result, kana, romaji] */
  var CH_N = [
    ['い-adj', '寒い', 'samui (cold)', '寒くなる', 'さむくなる', 'samuku naru'],
    ['な-adj', '静か', 'shizuka (quiet)', '静かになる', 'しずかになる', 'shizuka ni naru'],
    ['名詞', '医者', 'isha (doctor)', '医者になる', 'いしゃになる', 'isha ni naru']
  ];
  if (CH_N.length !== 3) throw new Error('n3-change: state data');
  /* before / now pairs and the key sentence */
  var CH_T = {
    state: { b: ['10月：朝は涼しかった', 'じゅうがつ：あさはすずしかった', 'jū-gatsu: asa wa suzushikatta', 'October: cool mornings'], n: ['12月：朝が寒くなった', 'じゅうにがつ：あさがさむくなった', 'jūni-gatsu: asa ga samuku natta', 'December: mornings got cold'],
      s: ['12月になって、朝がずいぶん寒くなった。', 'じゅうにがつになって、あさがずいぶんさむくなった。', 'jūni-gatsu ni natte, asa ga zuibun samuku natta', '“It’s December, and the mornings have got much colder.”'] },
    can: { b: ['前：ひらがなしか読めなかった', 'まえ：ひらがなしかよめなかった', 'mae: hiragana shika yomenakatta', 'before: could only read hiragana'], n: ['今：見出しが読めるようになった', 'いま：みだしがよめるようになった', 'ima: midashi ga yomeru yō ni natta', 'now: can read headlines'],
      s: ['新聞の見出しが読めるようになった。', 'しんぶんのみだしがよめるようになった。', 'shinbun no midashi ga yomeru yō ni natta', '“I can now read newspaper headlines.”'] },
    habit: { b: ['前：夜もコーヒーを飲んでいた', 'まえ：よるもコーヒーをのんでいた', 'mae: yoru mo kōhī o nonde ita', 'before: drank coffee at night too'], n: ['今：夜は飲まなくなった', 'いま：よるはのまなくなった', 'ima: yoru wa nomanaku natta', 'now: no longer at night'],
      s: ['健康のために、毎朝歩くようになった。', 'けんこうのために、まいあさあるくようになった。', 'kenkō no tame ni, maiasa aruku yō ni natta', '“For my health, I’ve started walking every morning.”'] }
  };
  Object.keys(CH_T).forEach(function (k) { checkS(CH_T[k].b, 'n3-change'); checkS(CH_T[k].n, 'n3-change'); checkS(CH_T[k].s, 'n3-change'); });
  var CH_SURU = ['来年の春、日本に留学することにしました。', 'らいねんのはる、にほんにりゅうがくすることにしました。', 'rainen no haru, Nihon ni ryūgaku suru koto ni shimashita', '“I’ve decided to study in Japan next spring.”'];
  var CH_NARU = ['来月から大阪支社で働くことになりました。', 'らいげつからおおさかししゃではたらくことになりました。', 'raigetsu kara Ōsaka shisha de hataraku koto ni narimashita', '“It’s been decided that I’ll work at the Osaka branch from next month.”'];
  var CH_MOD = ['結婚することになりました。', 'けっこんすることになりました。', 'kekkon suru koto ni narimashita', '“I’m getting married.” (a modest way to share it)'];
  var CH_HAB = ['毎晩寝る前に、単語を10個覚えることにしている。', 'まいばんねるまえに、たんごをじゅっこおぼえることにしている。', 'maiban neru mae ni, tango o jukko oboeru koto ni shite iru', '“I make it a rule to learn 10 words every night before bed.”'];
  var CH_RULE = ['館内では、飲食しないことになっています。', 'かんないでは、いんしょくしないことになっています。', 'kannai de wa, inshoku shinai koto ni natte imasu', '“Eating and drinking are not allowed in the building.” (the rule)'];
  [CH_SURU, CH_NARU, CH_MOD, CH_HAB, CH_RULE].forEach(function (s) { checkS(s, 'n3-change'); });
  /* the routine: 10 words a night for 7 nights */
  var CH_PER = 10, CH_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var CH_WEEK = CH_PER * CH_DAYS.length;
  if (CH_HAB[0].indexOf(String(CH_PER)) < 0 || CH_WEEK !== 70) throw new Error('n3-change: routine data');
  var CH_ALL = ['jn3-a-c2-st', 'jn3-a-c2-k0', 'jn3-a-c2-k1', 'jn3-a-c2-b0', 'jn3-a-c2-ar', 'jn3-a-c2-b1', 'jn3-a-c2-tb', 'jn3-a-c2-bu',
    'jn3-a-c2-aya', 'jn3-a-c2-ren', 'jn3-a-c2-co', 'jn3-a-c2-tg', 'jn3-a-c2-cal', 'jn3-a-c2-sign', 'jn3-a-c2-moral'];
  var chKinds = function (a, k0, k1) {
    a.text('jn3-a-c2-k0', k0); a.text('jn3-a-c2-k1', k1);
  };
  var chTime = function (a, key, arrow) {
    var t = CH_T[key];
    a.text('jn3-a-c2-b0', '<div class="hd">前</div>' + J(t.b));
    a.text('jn3-a-c2-b1', '<div class="hd">今</div>' + J(t.n));
    a.text('jn3-a-c2-ar', arrow);
    a.text('jn3-a-c2-bu', J(t.s));
    a.later(500, function () { a.flash('jn3-a-c2-b1'); });
  };
  /* the two decision cards: active 0 = ことになる (others decided), 1 = ことにする (I decided) */
  var chDecide = function (a, active) {
    chKinds(a, '<div class="hd">ことになる · 決まった</div>' + J(['働くことになりました', 'はたらくことになりました', 'hataraku koto ni narimashita', 'by others, or said modestly']),
      '<div class="hd">ことにする · 自分で決める</div>' + J(['留学することにしました', 'りゅうがくすることにしました', 'ryūgaku suru koto ni shimashita', 'clearly my own choice']));
    a.rm('jn3-a-c2-k0 jn3-a-c2-k1', 'jn3-a-dim jn3-a-on');
    if (active === 0) { a.add('jn3-a-c2-k0', 'jn3-a-on'); a.add('jn3-a-c2-k1', 'jn3-a-dim'); }
    if (active === 1) { a.add('jn3-a-c2-k1', 'jn3-a-on'); a.add('jn3-a-c2-k0', 'jn3-a-dim'); }
  };
  var chTag = function (a, html, t) { a.text('jn3-a-c2-tg', html); tone(a, 'jn3-a-c2-tg', t); };
  S.push({
    level: 'core', id: 'n3-change', title: '文法：変化と決定（ようになる・ことになる・ことにする）', pillar: '文法', file: 'n3-change-decisions.md',
    tag: '自然に<b>そうなる</b>こと（なる）と、誰かが<b>選ぶ</b>こと（する）：ようになる、ことにする、ことになる と、その「決まり」の形。',
    code: chCode.join('\n'),
    html: strip('jn3-a-c2-st', 110, 14, 580) +
      I('jn3-a-c2-k0', 40, 80, '', { w: 340, cls: 'card green jn3-a-kind hidden' }) +
      I('jn3-a-c2-k1', 420, 80, '', { w: 340, cls: 'card purple jn3-a-kind hidden' }) +
      I('jn3-a-c2-b0', 24, 80, '', { w: 304, cls: 'card gray jn3-a-box hidden' }) +
      I('jn3-a-c2-ar', 340, 104, '', { w: 120, cls: 'jn3-a-conn green hidden' }) +
      I('jn3-a-c2-b1', 472, 80, '', { w: 304, cls: 'card green jn3-a-box hidden' }) +
      I('jn3-a-c2-tb', 30, 80, '<div class="hd">状態の変化 · 〜くなる / 〜になる</div><div class="jn3-a-grid jn3-a-g3n">' + CH_N.map(function (n) {
        return '<div><b>' + n[0] + '</b></div><div><b>' + n[1] + '</b><small>' + n[2] + '</small></div><div class="green"><b>' + n[3] + '</b><small>' + n[4] + ' · ' + n[5] + '</small></div>';
      }).join('') + '</div>', { w: 740, cls: 'card gray hidden' }) +
      bub('jn3-a-c2-bu', 120, 222, 600, 'bl', 'blue') +
      fig('jn3-a-c2-aya', 136, 320, 'Aya', '学習者', 'blue') +
      fig('jn3-a-c2-ren', 136, 320, 'Ren', '会社員', 'green') +
      I('jn3-a-c2-co', 560, 330, '<div class="hd">本社</div><div class="jn3-a-small">人事部 jinjibu · 人事部が決定</div>', { w: 200, cls: 'card purple hidden' }) +
      I('jn3-a-c2-tg', 260, 344, '', { w: 270, cls: 'jn3-a-tag gray hidden' }) +
      I('jn3-a-c2-cal', 30, 84, '<div class="hd">自分のルール · 毎晩 ' + CH_PER + ' 語</div><div class="jn3-a-cal">' + CH_DAYS.map(function (d, k) {
        return '<div id="jn3-a-c2-d' + k + '"><i>' + d + '</i><b>' + CH_PER + '</b><small>✓</small></div>';
      }).join('') + '<div class="jn3-a-tot" id="jn3-a-c2-tot"></div></div>', { w: 740, cls: 'card amber hidden' }) +
      I('jn3-a-c2-sign', 170, 84, '<div class="jn3-a-sign"><b>館内飲食禁止</b><small>かんないいんしょくきんし · kannai inshoku kinshi</small><small>no food or drink inside</small></div>', { w: 460, cls: 'card red hidden' }) +
      moral('jn3-a-c2-moral', '考えよう：自然にそうなった（なる）のか、誰かが選んだ（する）のか？'),
    steps: [
      { line: chAt('# なる = 自然にそうなる'), say: 'この課全体は 1 つの問いで整理できます：自然に<b>そうなった</b>（なる）のか、誰かが<b>選んだ</b>（する）のか？', run: function (a) {
        a.text('jn3-a-c2-st', J(['なる と する', 'なる と する', 'naru to suru', 'become vs do']));
        chKinds(a, '<div class="hd">なる naru · 自然にそうなる</div>' + J(['〜ようになる · 〜ことになる', '', '', '変化、または自分以外が決めたこと']),
          '<div class="hd">する suru · 誰かが選ぶ</div>' + J(['〜ようにする · 〜ことにする', '', '', '努力、または自分の決定']));
        a.rm('jn3-a-c2-k0 jn3-a-c2-k1', 'jn3-a-dim jn3-a-on');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
      }, wait: 3800 },
      { line: chAt('# 状態の変化', 'い-adj → 〜く', 'な-adj / N'), say: 'まず復習：い形容詞は<b>く</b>なる、な形容詞と名詞は<b>に</b>なる で変化します。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜くなる / 〜になる', '', 'ku naru / ni naru', 'to become …']));
        a.text('jn3-a-c2-bu', J(CH_T.state.s));
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-tb jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
      }, wait: 3800 },
      { line: chAt('V（可能形）+ ようになる', '読めるようになった'), say: '<b>可能形</b>の動詞と使うと、ようになる は能力が少しずつ伸びたことを表します：前はできなかったが、<b>今はできる</b>。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ようになる', 'ようになる', 'yō ni naru', 'come to (be able to) …']));
        chTime(a, 'can', '<b>→</b><small>ようになる</small>');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-b0 jn3-a-c2-ar jn3-a-c2-b1 jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', 'hap');
      }, wait: 4200 },
      { line: chAt('V（辞書形）+ ようになる', 'V-ない → 〜なくなる'), say: '辞書形の動詞と使うと、新しい<b>習慣</b>を表します。「もう〜しない」には、ふつう<b>〜なくなる</b>を使います。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ようになる · 〜なくなる', '', 'yō ni naru · naku naru', 'start doing · stop doing']));
        chTime(a, 'habit', '<b>→</b><small>なくなる</small>');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-b0 jn3-a-c2-ar jn3-a-c2-b1 jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
      }, wait: 4200 },
      { line: chAt('# ことにする', '留学することにしました'), say: 'Aya は心を決めました：<b>ことにする</b> = 「〜することに決める」。決定は話し手のものです。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことにする', 'ことにする', 'koto ni suru', 'decide to …']));
        a.text('jn3-a-c2-bu', J(CH_SURU));
        chTag(a, '誰が決めた？ <b>Aya</b> · する', 'purple');
        chDecide(a, 1);
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-bu jn3-a-c2-aya jn3-a-c2-tg');
        mood(a, 'jn3-a-c2-aya', 'hap');
      }, wait: 4000 },
      { line: chAt('# ことになる', '（会社', '大阪で働く'), say: 'Ren が選んだのではなく、会社が決めました。<b>ことになる</b> = 「（自分について）〜と決まった」。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことになる', 'ことになる', 'koto ni naru', 'it has been decided that …']));
        a.text('jn3-a-c2-bu', J(CH_NARU));
        chTag(a, '誰が決めた？ <b>会社</b> · なる', 'green');
        chDecide(a, 0);
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-bu jn3-a-c2-ren jn3-a-c2-co jn3-a-c2-tg');
        mood(a, 'jn3-a-c2-ren', null);
        a.later(600, function () { a.flash('jn3-a-c2-co'); });
      }, wait: 4200 },
      { line: chAt('- 自分のニュース', '# ことにする', '# ことになる'), say: 'ことになりました は<b>自分自身の</b>ニュースにも使います。物事が自然にそうなったかのように聞こえ、控えめな印象になります。', run: function (a) {
        a.text('jn3-a-c2-st', J(['自分で決めた？ 決まった？', 'じぶんできめた？ きまった？', 'jibun de kimeta? kimatta?', 'I decided? or it was decided?']));
        chDecide(a, -1);
        a.text('jn3-a-c2-bu', J(CH_MOD));
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-bu jn3-a-c2-ren');
        mood(a, 'jn3-a-c2-ren', 'hap');
      }, wait: 4400 },
      { line: chAt('ことにしている'), say: '<b>〜ている</b>を付けると、決定が<b>自分のルール</b>になります： ' + CH_PER + ' 語 × ' + CH_DAYS.length + ' 晩 = <b>' + CH_WEEK + '</b> 語（1 週間）。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことにしている', 'ことにしている', 'koto ni shite iru', 'I make it a rule to …']));
        a.text('jn3-a-c2-bu', J(CH_HAB));
        CH_DAYS.forEach(function (d, k) { a.rm('jn3-a-c2-d' + k, 'jn3-a-on'); });
        a.text('jn3-a-c2-tot', '= <b>0</b> 語');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-cal jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
        CH_DAYS.forEach(function (d, k) {
          a.later(300 + k * 260, function () { a.add('jn3-a-c2-d' + k, 'jn3-a-on'); a.text('jn3-a-c2-tot', '= <b>' + (k + 1) * CH_PER + '</b> 語'); });
        });
      }, wait: 4600 },
      { line: chAt('ことになっている'), say: '<b>ことになっている</b>は、他の人が決めた決まりや予定を表します。掲示や職場の規則でよく使われます。', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことになっている', 'ことになっている', 'koto ni natte iru', 'the rule / the plan is …']));
        a.text('jn3-a-c2-bu', J(CH_RULE));
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-sign jn3-a-c2-bu jn3-a-c2-ren');
        mood(a, 'jn3-a-c2-ren', null);
        a.later(1400, function () { a.show('jn3-a-c2-moral'); a.hide('jn3-a-c2-ren'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Compound verbs ======================= */
  var cvCode = [
    '# 複合動詞 fukugō dōshi · 動詞 + 動詞',
    'V1 の連用形 + V2 → 新しい 1 つの動詞',
    '連用形 = ます形から ます を取った形 (書き·食べ)',
    '後ろの動詞が意味を加える',
    '',
    '# N3 によく出る後ろの動詞',
    '〜始める hajimeru · start to',
    '〜続ける tsuzukeru · keep on',
    '〜終わる owaru · finish',
    '〜出す dasu · suddenly start / take out',
    '〜込む komu · into / fill in',
    '〜直す naosu · do again',
    '〜合う au · each other',
    '〜忘れる wasureru · forget to',
    '〜過ぎる sugiru · too much',
    '',
    '# 単語として覚える',
    '思い出す omoidasu · remember',
    '落ち着く ochitsuku · calm down',
    '申し込む mōshikomu · apply',
    '取り消す torikesu · cancel',
    '',
    '# ポイント',
    '- 動詞の活用の種類は V2 に従う',
    '- 部分から推測し、確かめる'
  ];
  var cvAt = finder(cvCode, 'n3-compound-verbs');
  /* second verbs: key, V2, romaji, short meaning, tone */
  var CV_V = [
    ['hajime', '始める', 'hajimeru', 'start', 'blue'],
    ['tsuzuke', '続ける', 'tsuzukeru', 'keep on', 'blue'],
    ['owa', '終わる', 'owaru', 'finish', 'blue'],
    ['dasu', '出す', 'dasu', 'burst out / out', 'amber'],
    ['komu', '込む', 'komu', 'into', 'amber'],
    ['naosu', '直す', 'naosu', 'again', 'green'],
    ['au', '合う', 'au', 'each other', 'green'],
    ['wasure', '忘れる', 'wasureru', 'forget to', 'purple'],
    ['sugi', '過ぎる', 'sugiru', 'too much', 'purple']
  ];
  if (CV_V.length !== 9) throw new Error('n3-compound-verbs: V2 data');
  CV_V.forEach(function (v) { cvAt('〜' + v[1] + ' '); });
  var cvIdx = function (key) { for (var k = 0; k < CV_V.length; k++) if (CV_V[k][0] === key) return k; throw new Error('n3-compound-verbs: no V2 ' + key); };
  /* builds: V1 [dict, romaji, stem], V2 key, result [jp, kana, romaji, English], sentence */
  var CV_B = {
    kaki: { v1: ['書く', 'kaku · write', '書き'], v2: 'hajime', r: ['書き始める', 'かきはじめる', 'kakihajimeru', 'start writing'],
      s: ['先月から日記を書き始めた。', 'せんげつからにっきをかきはじめた。', 'sengetsu kara nikki o kakihajimeta', '“I started keeping a diary last month.”'] },
    furi: { v1: ['降る', 'furu · fall (rain)', '降り'], v2: 'dasu', r: ['降り出す', 'ふりだす', 'furidasu', 'start to rain (suddenly)'],
      s: ['駅を出たとたん、雨が降り出した。', 'えきをでたとたん、あめがふりだした。', 'eki o deta totan, ame ga furidashita', '“The moment I left the station, it started to rain.”'] },
    tori: { v1: ['取る', 'toru · take', '取り'], v2: 'dasu', r: ['取り出す', 'とりだす', 'toridasu', 'take out'],
      s: ['かばんから財布を取り出した。', 'かばんからさいふをとりだした。', 'kaban kara saifu o toridashita', '“I took my wallet out of my bag.”'] },
    tobi: { v1: ['飛ぶ', 'tobu · jump, fly', '飛び'], v2: 'komu', r: ['飛び込む', 'とびこむ', 'tobikomu', 'jump into'],
      s: ['子どもたちが次々にプールに飛び込んだ。', 'こどもたちがつぎつぎにプールにとびこんだ。', 'kodomotachi ga tsugitsugi ni pūru ni tobikonda', '“The children jumped into the pool one after another.”'] },
    kakikomu: { v1: ['書く', 'kaku · write', '書き'], v2: 'komu', r: ['書き込む', 'かきこむ', 'kakikomu', 'fill in, write in'],
      s: ['この用紙に住所を書き込んでください。', 'このようしにじゅうしょをかきこんでください。', 'kono yōshi ni jūsho o kakikonde kudasai', '“Please fill in your address on this form.”'] },
    yari: { v1: ['やる', 'yaru · do', 'やり'], v2: 'naosu', r: ['やり直す', 'やりなおす', 'yarinaosu', 'do over again'],
      s: ['計算を間違えたので、最初からやり直した。', 'けいさんをまちがえたので、さいしょからやりなおした。', 'keisan o machigaeta node, saisho kara yarinaoshita', '“I made a mistake in the sums, so I redid it from the start.”'] },
    hanashi: { v1: ['話す', 'hanasu · talk', '話し'], v2: 'au', r: ['話し合う', 'はなしあう', 'hanashiau', 'discuss together'],
      s: ['旅行の予定を家族で話し合った。', 'りょこうのよていをかぞくではなしあった。', 'ryokō no yotei o kazoku de hanashiatta', '“We talked over the trip plans as a family.”'] },
    ii: { v1: ['言う', 'iu · say', '言い'], v2: 'wasure', r: ['言い忘れる', 'いいわすれる', 'iiwasureru', 'forget to say'],
      s: ['すみません、大事なことを言い忘れていました。', 'すみません、だいじなことをいいわすれていました。', 'sumimasen, daiji na koto o iiwasurete imashita', '“Sorry, I forgot to mention something important.”'] },
    tabe: { v1: ['食べる', 'taberu · eat', '食べ'], v2: 'sugi', r: ['食べ過ぎる', 'たべすぎる', 'tabesugiru', 'eat too much'],
      s: ['ゆうべ食べ過ぎて、今朝はおなかが痛い。', 'ゆうべたべすぎて、けさはおなかがいたい。', 'yūbe tabesugite, kesa wa onaka ga itai', '“I ate too much last night, and my stomach hurts this morning.”'] },
    nori: { v1: ['乗る', 'noru · ride', '乗り'], v2: null, r: ['乗り換える', 'のりかえる', 'norikaeru', 'change (trains)'],
      s: ['次の駅で、地下鉄に乗り換えてください。', 'つぎのえきで、ちかてつにのりかえてください。', 'tsugi no eki de, chikatetsu ni norikaete kudasai', '“Please change to the subway at the next station.”'] }
  };
  Object.keys(CV_B).forEach(function (k) {
    var b = CV_B[k]; checkS(b.r, 'n3-compound-verbs'); checkS(b.s, 'n3-compound-verbs');
    if (b.r[0].indexOf(b.v1[2]) !== 0) throw new Error('n3-compound-verbs: stem ' + k);
    if (b.v2 && b.r[0] !== b.v1[2] + CV_V[cvIdx(b.v2)][1]) throw new Error('n3-compound-verbs: build ' + k);
  });
  /* the read-start / middle / end timeline */
  var CV_TL = [
    ['読み始める', 'よみはじめる', 'yomihajimeru', 'start reading', 'hajime'],
    ['読み続ける', 'よみつづける', 'yomitsuzukeru', 'keep reading', 'tsuzuke'],
    ['読み終わる', 'よみおわる', 'yomiowaru', 'finish reading', 'owa']
  ];
  CV_TL.forEach(function (t) { if (t[0] !== '読み' + CV_V[cvIdx(t[4])][1]) throw new Error('n3-compound-verbs: timeline'); });
  /* fixed compounds: jp, kana, romaji, literal parts, real meaning */
  var CV_FX = [
    ['思い出す', 'おもいだす', 'omoidasu', 'think + take out', 'remember, recall'],
    ['落ち着く', 'おちつく', 'ochitsuku', 'fall + arrive', 'calm down, settle'],
    ['申し込む', 'もうしこむ', 'mōshikomu', 'say (humble) + into', 'apply, sign up'],
    ['取り消す', 'とりけす', 'torikesu', 'take + erase', 'cancel']
  ];
  CV_FX.forEach(function (f) { cvAt(f[0] + ' ' + f[2]); });
  var CV_ALL = ['jn3-a-c3-st', 'jn3-a-c3-v1', 'jn3-a-c3-p', 'jn3-a-c3-v2', 'jn3-a-c3-eq', 'jn3-a-c3-r', 'jn3-a-c3-bu', 'jn3-a-c3-ch',
    'jn3-a-c3-stem', 'jn3-a-c3-tl', 'jn3-a-c3-fx', 'jn3-a-c3-tg', 'jn3-a-c3-moral'];
  var CV_BUILD = 'jn3-a-c3-st jn3-a-c3-v1 jn3-a-c3-p jn3-a-c3-v2 jn3-a-c3-eq jn3-a-c3-r jn3-a-c3-bu jn3-a-c3-ch';
  var cvChips = function (a, keys) {
    var on = {}; keys.forEach(function (k) { on[cvIdx(k)] = 1; });
    CV_V.forEach(function (v, k) { a.rm('jn3-a-c3-c' + k, 'jn3-a-on jn3-a-dim'); if (keys.length) a.add('jn3-a-c3-c' + k, on[k] ? 'jn3-a-on' : 'jn3-a-dim'); });
  };
  var cvBuild = function (a, key, guess) {
    var b = CV_B[key], v = b.v2 ? CV_V[cvIdx(b.v2)] : null;
    a.text('jn3-a-c3-v1', '<div class="hd">V1 · 連用形</div><b class="jn3-a-big">' + b.v1[2] + '</b><small>' + b.v1[0] + ' ' + b.v1[1] + '</small>');
    a.text('jn3-a-c3-v2', '<div class="hd">V2 · 意味</div><b class="jn3-a-big">' + (v ? v[1] : '換える') + '</b><small>' + (v ? v[2] + ' · ' + v[3] : 'kaeru · change') + '</small>');
    a.text('jn3-a-c3-r', '<div class="hd">複合動詞</div>' + (guess ? '<b class="jn3-a-big">？</b><small>意味を推測</small>' : J(b.r)));
    a.text('jn3-a-c3-bu', J(b.s)); a.move('jn3-a-c3-bu', 30, 208);
    a.rm('jn3-a-c3-r', 'jn3-a-on');
    a.later(700, function () { a.add('jn3-a-c3-r', 'jn3-a-on'); });
  };
  S.push({
    level: 'core', id: 'n3-compound-verbs', title: '語彙：複合動詞', pillar: '語彙', file: 'n3-compound-verbs.md',
    tag: '連用形 + 動詞 = 新しい動詞。9 つの<b>後ろの動詞</b>（始める、出す、込む、直す …）で、N3 の単語が何百も理解できます。',
    code: cvCode.join('\n'),
    html: strip('jn3-a-c3-st', 110, 14, 580) +
      I('jn3-a-c3-v1', 30, 82, '', { w: 200, h: 108, cls: 'card blue jn3-a-part hidden' }) +
      I('jn3-a-c3-p', 236, 122, '+', { w: 34, cls: 'jn3-a-op hidden' }) +
      I('jn3-a-c3-v2', 276, 82, '', { w: 200, h: 108, cls: 'card amber jn3-a-part hidden' }) +
      I('jn3-a-c3-eq', 482, 122, '=', { w: 34, cls: 'jn3-a-op hidden' }) +
      I('jn3-a-c3-r', 522, 82, '', { w: 248, h: 108, cls: 'card green jn3-a-part jn3-a-res hidden' }) +
      I('jn3-a-c3-bu', 30, 208, '', { w: 740, cls: 'jn3-a-bub jn3-a-flat blue hidden' }) +
      I('jn3-a-c3-ch', 30, 336, '<div class="jn3-a-chips">' + CV_V.map(function (v, k) {
        return '<span class="chip ' + v[4] + '" id="jn3-a-c3-c' + k + '"><b>' + v[1] + '</b><small>' + v[3] + '</small></span>';
      }).join('') + '</div>', { w: 740, cls: 'hidden' }) +
      I('jn3-a-c3-stem', 30, 82, '<div class="hd">連用形 = ます形から ます を取った形</div><div class="jn3-a-stems">' +
        [['書きます', 'kakimasu', '書き', 'kaki'], ['読みます', 'yomimasu', '読み', 'yomi'], ['食べます', 'tabemasu', '食べ', 'tabe'], ['話します', 'hanashimasu', '話し', 'hanashi']].map(function (s, k) {
          return '<div id="jn3-a-c3-s' + k + '"><span>' + s[0] + '<small>' + s[1] + '</small></span><i>→</i><b>' + s[2] + '<small>' + s[3] + '</small></b></div>';
        }).join('') + '</div><div class="jn3-a-note">書き<b>始める</b>は 始める（る動詞）と同じように活用します：書き始めた、書き始めない</div>', { w: 740, cls: 'card gray hidden' }) +
      I('jn3-a-c3-tl', 30, 82, '<div class="hd">1 つの動作、3 つの瞬間 · 読む yomu (read)</div><div class="jn3-a-tline"><i class="jn3-a-rail"></i>' + CV_TL.map(function (t, k) {
        return '<div class="jn3-a-tp" id="jn3-a-c3-t' + k + '"><span class="jn3-a-dot"></span>' + J(t) + '</div>';
      }).join('') + '</div>', { w: 740, cls: 'card blue hidden' }) +
      I('jn3-a-c3-fx', 30, 82, '<div class="hd">単語ごと覚える · 部分はヒントにすぎない</div><div class="jn3-a-grid jn3-a-g4">' + CV_FX.map(function (f, k) {
        return '<div id="jn3-a-c3-x' + k + '"><b>' + f[0] + '</b><small>' + f[1] + ' · ' + f[2] + '</small></div><div class="jn3-a-lit">' + f[3] + '</div><div class="jn3-a-ar2">→</div><div class="green"><b class="jn3-a-mean">' + f[4] + '</b></div>';
      }).join('') + '</div>', { w: 740, cls: 'card purple hidden' }) +
      I('jn3-a-c3-tg', 230, 294, '', { w: 340, cls: 'jn3-a-tag amber hidden' }) +
      moral('jn3-a-c3-moral', '連用形 + 後ろの動詞に分ける。後ろの動詞が意味を教えてくれる'),
    steps: [
      { line: cvAt('# 複合動詞', 'V1 の連用形 + V2'), say: '<b>複合動詞</b>は 2 つの動詞をつなげたものです：1 つ目の動詞の連用形 + 2 つ目の動詞そのまま。書き + 始める = <b>書き始める</b>。', run: function (a) {
        a.text('jn3-a-c3-st', J(['複合動詞', 'ふくごうどうし', 'fukugō dōshi', 'compound verbs']));
        cvBuild(a, 'kaki'); cvChips(a, ['hajime']);
        paint(a, CV_ALL, CV_BUILD);
      }, wait: 4200 },
      { line: cvAt('連用形 = ます形', '- 動詞の活用の種類は V2 に従う'), say: '<b>連用形</b>は ます形から ます を取った形です。複合動詞全体は<b>後ろの</b>動詞と同じように活用します。', run: function (a) {
        a.text('jn3-a-c3-st', J(['連用形', 'れんようけい', 'ren’yōkei', 'the stem (ます-stem)']));
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-stem');
        [0, 1, 2, 3].forEach(function (k) { a.later(300 + k * 280, function () { a.flash('jn3-a-c3-s' + k); }); });
      }, wait: 4000 },
      { line: cvAt('〜始める', '〜続ける', '〜終わる'), say: '3 つの後ろの動詞は<b>時間</b>を表します：始める、続ける、終わる。同じ動詞の 3 つの瞬間です。', run: function (a) {
        a.text('jn3-a-c3-st', J(['始める · 続ける · 終わる', 'はじめる · つづける · おわる', 'hajimeru · tsuzukeru · owaru', 'start · continue · finish']));
        cvChips(a, ['hajime', 'tsuzuke', 'owa']);
        CV_TL.forEach(function (t, k) { a.rm('jn3-a-c3-t' + k, 'jn3-a-on'); });
        a.text('jn3-a-c3-bu', J(['借りた本をやっと読み終わった。', 'かりたほんをやっとよみおわった。', 'karita hon o yatto yomiowatta', '“I finally finished reading the book I borrowed.”'])); a.move('jn3-a-c3-bu', 30, 232);
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-tl jn3-a-c3-bu jn3-a-c3-ch');
        CV_TL.forEach(function (t, k) { a.later(300 + k * 600, function () { a.add('jn3-a-c3-t' + k, 'jn3-a-on'); }); });
      }, wait: 4400 },
      { line: cvAt('〜出す dasu'), say: '<b>出す</b>には 2 つの役割があります：何かが<b>突然始まる</b>（降り出す）、または何かを<b>外に出す</b>（取り出す）。', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜出す', 'だす', 'dasu', 'burst out · take out']));
        cvBuild(a, 'furi'); cvChips(a, ['dasu']);
        a.text('jn3-a-c3-tg', 'ほかに：取り出す toridasu · take out');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4200 },
      { line: cvAt('〜込む komu'), say: '<b>込む</b>は何かの<b>中に</b>入ることを表します。プールや、書き込む用紙などです。', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜込む', 'こむ', 'komu', 'into']));
        cvBuild(a, 'tobi'); cvChips(a, ['komu']);
        a.text('jn3-a-c3-tg', 'ほかに：書き込む kakikomu · fill in');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4000 },
      { line: cvAt('〜直す naosu', '〜合う au'), say: '<b>直す</b> = もう一度、きちんとやる。<b>合う</b> = <b>お互いに</b>、または一緒にする（話し合う、助け合う）。', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜直す · 〜合う', 'なおす · あう', 'naosu · au', 'again · each other']));
        cvBuild(a, 'yari'); cvChips(a, ['naosu', 'au']);
        a.text('jn3-a-c3-tg', 'ほかに：話し合う hanashiau · discuss');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4200 },
      { line: cvAt('〜忘れる wasureru', '〜過ぎる sugiru'), say: '<b>忘れる</b> = するのを忘れる。<b>過ぎる</b> = 〜しすぎる。形容詞にも使えます（高すぎる）。', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜忘れる · 〜過ぎる', 'わすれる · すぎる', 'wasureru · sugiru', 'forget to · too much']));
        cvBuild(a, 'tabe'); cvChips(a, ['wasure', 'sugi']);
        a.text('jn3-a-c3-tg', 'ほかに：言い忘れる iiwasureru · forget to say');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4200 },
      { line: cvAt('# 単語として覚える', '思い出す', '落ち着く', '申し込む', '取り消す'), say: '部分の意味から離れた複合動詞もあります。部分は<b>ヒント</b>になりますが、単語ごと覚えましょう。', run: function (a) {
        a.text('jn3-a-c3-st', J(['決まった言い方', 'きまったいいかた', 'kimatta iikata', 'set words']));
        a.text('jn3-a-c3-bu', J(['落ち着いて、もう一度ゆっくり説明してください。', 'おちついて、もういちどゆっくりせつめいしてください。', 'ochitsuite, mō ichido yukkuri setsumei shite kudasai', '“Calm down and explain it again, slowly.”']));
        a.move('jn3-a-c3-bu', 30, 296);
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-fx jn3-a-c3-bu');
        CV_FX.forEach(function (f, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-c3-x' + k); }); });
      }, wait: 4200 },
      { line: cvAt('- 部分から推測'), say: '試験で知らない単語が出たら？ <b>分けてみましょう</b>：乗る (ride) + 換える (change) → 乗り換える (change trains)。', run: function (a) {
        a.text('jn3-a-c3-st', J(['分けて考える', 'わけてかんがえる', 'wakete kangaeru', 'split it and think']));
        cvBuild(a, 'nori', true); cvChips(a, []);
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-v1 jn3-a-c3-p jn3-a-c3-v2 jn3-a-c3-eq jn3-a-c3-r jn3-a-c3-bu');
        a.later(1200, function () { a.text('jn3-a-c3-r', '<div class="hd">複合動詞</div>' + J(CV_B.nori.r)); a.show('jn3-a-c3-moral'); });
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-cause': {
      facts: [
        ['から と ので', 'どちらも「なぜなら」の意味。から はより直接的で話し手中心、ので は理由を事実として示し、丁寧な会話では柔らかく聞こえる'],
        ['ため(に)', '改まった原因の表現で、ニュース、アナウンス、掲示文でよく使われる。同じ語は「〜するために」の意味にもなる（勉強のために）。どちらの意味かは文脈で決まる'],
        ['せいで / せいか', '悪い結果の原因。せいか にすると「〜のせいだろうか」の意味が加わる（疲れているせいか, 頭が痛い）'],
        ['おかげで', '良い結果の原因で、感謝を込めて使う。悪い結果に使うと皮肉になる'],
        ['接続', 'N + な + ので (雪なので); N + の + ため / せい / おかげ (雪のため)'],
        ['これは非公式の練習です', 'ここの文はすべてオリジナルです。JLPT は公式試験の名称であり、このトラックはそれとは無関係です']
      ],
      pitfalls: [
        'ため の後に依頼を置く：時間がないため、急いでください ✗ → ので ✓。',
        '良い結果に せいで を使う（友だちのせいで合格できた ✗）。',
        '名詞の後の ので で な を忘れる：雪ので ✗ → 雪なので ✓。',
        '先生や取引先に から を使いすぎる。ので のほうが柔らかく聞こえる。'
      ],
      uses: [
        '遅れた理由を説明する：電車が遅れたので、遅れました。',
        '掲示やアナウンスを読む：工事のため、通行止め。',
        '人にお礼を言う：田中さんのおかげで、うまくいきました。'
      ],
      interview: [
        { q: '「大雪のため、電車が止まっています」がアナウンスのように聞こえるのはなぜですか？', a: 'ため(に) は原因を述べる改まった書き言葉的な表現で、ニュース、掲示、駅のアナウンスの文体だからです。' },
        { q: '語調を変える：「先輩が手伝ってくれた＿、早く終わった」にはどの言葉を、なぜ使いますか？', a: 'おかげで。結果が良く、話し手が感謝しているからです。' }
      ]
    },

    'n3-change': {
      facts: [
        ['ようになる', '能力や習慣の少しずつの変化。可能形の動詞と使うと「今はできる」'],
        ['なくなる', '「もう〜しない」：飲まなくなった。〜ないようになる もあるが、あまり使われない'],
        ['ことにする', '話し手が決める。ことにした = 「〜することに決めた」'],
        ['ことになる', '他の人や状況によって決まった。自分のニュースを控えめに伝えるときにも使う'],
        ['ことにしている / ことになっている', '自分のルールや習慣 / 他の人が決めたルール、慣習、予定'],
        ['ようにする', 'ようになる と対になる する の形：何かが実現するよう努める（毎日歩くようにしている）']
      ],
      pitfalls: [
        '他の人が決めたのに ことにする を使う（会社が決めたのに 転勤することにしました ✗ → 転勤することになりました ✓）。',
        'ようになる と普通の なる を混同する：読めるになった ✗ → 読めるようになった ✓。',
        'い形容詞で く を忘れる：寒いになる ✗ → 寒くなる ✓。'
      ],
      uses: [
        '職場でニュースを伝える：来月から東京支社に異動することになりました。',
        '上達について話す：日本語でメールが書けるようになりました。',
        '習慣を述べる：寝る前にスマホを見ないことにしています。'
      ],
      interview: [
        { q: '会社の決定で、新しいチームに移ることになりました。1 文で言ってください。', a: '「来月から新しいチームで働くことになりました。」 会社が決めたので ことになる を使います。' },
        { q: 'ことにしている と ことになっている の違いは何ですか？', a: 'ことにしている は自分のルールや習慣、ことになっている は他の人が決めたルール、慣習、予定です。' }
      ]
    },

    'n3-compound-verbs': {
      facts: [
        ['構造', 'V1 の連用形 + V2。複合動詞は V2 と同じように活用する'],
        ['時間を表す V2', '始める (start), 続ける (continue), 終わる / 終える (finish)'],
        ['意味を表す V2', '出す (burst out / out), 込む (into), 直す (again), 合う (each other), 忘れる (forget to), 過ぎる (too much)'],
        ['〜出す と 〜始める', '降り出す は突然・予想外に聞こえる。降り始める は中立的'],
        ['決まった複合動詞', '思い出す、落ち着く、申し込む、取り消す、引き出す (withdraw money)：1 つの単語として覚える']
      ],
      pitfalls: [
        '辞書形を使う：書く始める ✗ → 書き始める ✓。',
        'V2 ではなく V1 を活用させる：書いた始める ✗ → 書き始めた ✓。',
        '決まった複合動詞を 1 語ずつ訳す：落ち着く は “fall and arrive” ではない。'
      ],
      uses: [
        'お知らせを読む：申し込みは金曜日までです (applications close Friday)。',
        '駅の日本語：次の駅で乗り換えてください。',
        '仕事：もう一度見直してから送ります (I’ll check it again before sending)。'
      ],
      interview: [
        { q: '見直す の意味を部分から推測してください。', a: '見る (look) + 直す (again) → look over again, re-check (also: see in a better light).' },
        { q: '雨が降り出した が 雨が降り始めた より生き生きと聞こえるのはなぜですか？', a: '〜出す は突然の、または予想外の始まりを表し、〜始める は単に始まりを示すからです。' }
      ]
    }
  });
})();
