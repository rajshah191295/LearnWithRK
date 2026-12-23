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
    '# 原因・理由 · cause & reason',
    'から kara · my reason (spoken, direct)',
    'ので node · a softer, factual reason',
    'ため(に) tame (ni) · formal: news, notices',
    'せいで sei de · cause of a BAD result',
    'おかげで okage de · cause of a GOOD result',
    '',
    '# How they connect',
    'V / い-adj plain + ので・ため・せいで',
    'な-adj + な + ので・ため・せいで',
    'N + な + ので  (雪なので)',
    'N + の + ため・せい・おかげ  (雪のため)',
    '',
    '# Choosing',
    '- Request or “let’s” after it? から / ので',
    '- ため: no request, no “let’s” after it',
    '- Blame or regret → せいで',
    '- Thanks or relief → おかげで',
    '- Polite speech: ので sounds softer than から',
    '',
    '# Check the result first',
    'Good or bad? Formal or casual?',
    'Then pick the word'
  ];
  var caAt = finder(caCode, 'n3-cause');
  /* the five links: key, word, kana link used in the sentence, romaji, gloss, tone, note text */
  var CA_L = [
    ['kara', 'から', 'kara', 'my reason · direct', 'blue', 'から kara'],
    ['node', 'ので', 'node', 'softer · factual', 'green', 'ので node'],
    ['tame', 'ため', 'tame', 'formal · notices', 'purple', 'ため(に) tame'],
    ['sei', 'せいで', 'sei de', 'bad result · blame', 'red', 'せいで sei de'],
    ['okage', 'おかげで', 'okage de', 'good result · thanks', 'amber', 'おかげで okage de']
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
    ['verb', '降った', 'futta', '降ったので', 'futta node', '降ったため', 'futta tame'],
    ['い-adj', '寒い', 'samui', '寒いので', 'samui node', '寒いため', 'samui tame'],
    ['な-adj', '静か', 'shizuka', '静かなので', 'shizuka na node', '静かなため', 'shizuka na tame'],
    ['noun', '雪', 'yuki', '雪なので', 'yuki na node', '雪のため', 'yuki no tame']
  ];
  if (CA_F.length !== 4 || CA_F.some(function (f) { return f.length !== 7 || f[3].indexOf(f[1]) !== 0 || f[5].indexOf(f[1]) !== 0; })) throw new Error('n3-cause: form data');
  /* ✗ / ✓ pairs */
  var CA_P = [
    [['時間がないため、急いでください。', 'じかんがないため、いそいでください。', 'jikan ga nai tame, isoide kudasai'], ['時間がないので、急いでください。', 'じかんがないので、いそいでください。', 'jikan ga nai node, isoide kudasai'], 'a request follows → ので (or から), not ため'],
    [['友だちのせいで、合格できた。', 'ともだちのせいで、ごうかくできた。', 'tomodachi no sei de, gōkaku dekita'], ['友だちのおかげで、合格できた。', 'ともだちのおかげで、ごうかくできた。', 'tomodachi no okage de, gōkaku dekita'], 'passing is a GOOD result → おかげで']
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
    a.text('jn3-a-c1-rs', '<div class="hd">reason · 理由</div>' + J(x.r));
    a.text('jn3-a-c1-rz', '<div class="hd">result · 結果</div>' + J(x.z));
    a.text('jn3-a-c1-cn', '<b>' + x.j[0] + '</b><small>' + x.j[2] + '</small>');
    tone(a, 'jn3-a-c1-cn', l ? l[4] : 'gray');
    a.text('jn3-a-c1-bu', J(caFull(x)));
    CA_L.forEach(function (c, k) { a.rm('jn3-a-c1-s' + k, 'jn3-a-on jn3-a-dim'); if (l) a.add('jn3-a-c1-s' + k, k === x.l ? 'jn3-a-on' : 'jn3-a-dim'); });
    paint(a, CA_ALL, CA_BASE);
    mood(a, 'jn3-a-c1-kai', key === 'sei' ? 'sad' : key === 'okage' ? 'hap' : null);
    a.flash('jn3-a-c1-cn');
  };
  S.push({
    level: 'core', id: 'n3-cause', title: 'Grammar: Cause & Reason', pillar: 'Grammar', file: 'n3-cause-reason.md',
    tag: 'Five ways to say “because” — <b>から</b>, <b>ので</b>, <b>ため</b>, <b>せいで</b>, <b>おかげで</b> — and how to choose by result and tone.',
    code: caCode.join('\n'),
    html: strip('jn3-a-c1-st', 110, 14, 580) +
      I('jn3-a-c1-rs', 24, 82, '', { w: 296, cls: 'card blue jn3-a-box hidden' }) +
      I('jn3-a-c1-cn', 344, 100, '', { w: 112, cls: 'jn3-a-conn gray hidden' }) +
      I('jn3-a-c1-rz', 480, 82, '', { w: 296, cls: 'card green jn3-a-box hidden' }) +
      bub('jn3-a-c1-bu', 40, 212, 620, 'bl', 'blue') +
      fig('jn3-a-c1-kai', 40, 318, 'Kai', 'learner', 'blue') +
      I('jn3-a-c1-sc', 150, 340, '<div class="jn3-a-scl">' + CA_L.map(function (l, k) {
        return '<span class="chip ' + l[4] + '" id="jn3-a-c1-s' + k + '"><b>' + l[1] + '</b> ' + l[3] + '</span>';
      }).join('') + '</div>', { w: 630, cls: 'hidden' }) +
      I('jn3-a-c1-tb', 20, 80, '<div class="hd">how they connect · 降る furu (fall) · 寒い samui (cold) · 静か shizuka (quiet) · 雪 yuki (snow)</div>' +
        '<div class="jn3-a-grid jn3-a-g3"><div class="jn3-a-th">word type</div><div class="jn3-a-th green">+ ので</div><div class="jn3-a-th purple">+ ため · せい · おかげ</div>' +
        CA_F.map(function (f, k) {
          return '<div id="jn3-a-c1-f' + k + '"><b>' + f[0] + '</b><small>' + f[1] + ' ' + f[2] + '</small></div>' +
            '<div class="green"><b>' + f[3] + '</b><small>' + f[4] + '</small></div><div class="purple"><b>' + f[5] + '</b><small>' + f[6] + '</small></div>';
        }).join('') + '</div><div class="jn3-a-note">nouns: ので needs <b>な</b> (雪なので) · ため, せい, おかげ need <b>の</b> (雪のため)</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jn3-a-c1-pr', 20, 206, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + CA_P.map(function (p) {
        return '<div class="jn3-a-pair"><div class="jn3-a-li jn3-a-no">✗ ' + J(p[0]) + '</div><div class="jn3-a-li jn3-a-yes">✓ ' + J(p[1]) + '</div>' +
          '<div class="jn3-a-why">' + p[2] + '</div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      I('jn3-a-c1-ch', 20, 80, '<div class="hd">fill the gap · which “because”?</div>' + CA_Q.map(function (q, k) {
        return '<div class="jn3-a-li jn3-a-q"><span class="jn3-a-jp">' + q[0] + '<i class="jn3-a-gap" id="jn3-a-c1-q' + k + '">＿＿</i>' + q[1] + '</span>' +
          '<span class="jn3-a-rd"><span class="jn3-a-ka">' + q[3] + '</span><span class="jn3-a-ro">' + q[4] + '</span></span><span class="jn3-a-en">' + q[5] + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      moral('jn3-a-c1-moral', 'Look at the result first: good, bad, formal or casual — then choose the “because”'),
    steps: [
      { line: caAt('# 原因・理由'), say: 'Every “because” sentence has two halves: a <b>reason</b> and a <b>result</b>. The word in the middle sets the tone.', run: function (a) {
        caShow(a, 'intro', ['原因と結果', 'げんいんとけっか', 'gen’in to kekka', 'cause and result']);
      }, wait: 3800 },
      { line: caAt('から kara', '- Request'), say: '<b>から</b> gives <b>your own</b> reason, directly. It is common in speech, and an invitation like 急ごう can follow it.', run: function (a) {
        caShow(a, 'kara', ['から', 'から', 'kara', 'because (my reason)']);
      }, wait: 4000 },
      { line: caAt('ので node', '- Polite speech'), say: '<b>ので</b> presents the reason as a plain fact. It sounds softer, so it suits explanations and apologies.', run: function (a) {
        caShow(a, 'node', ['ので', 'ので', 'node', 'because (softer)']);
      }, wait: 4000 },
      { line: caAt('# How they connect', 'V / い-adj', 'な-adj + な', 'N + な + ので', 'N + の + ため'), say: 'Verbs and い-adjectives join directly. <b>な</b>-adjectives keep な. Nouns take <b>な</b> before ので but <b>の</b> before ため.', run: function (a) {
        a.text('jn3-a-c1-st', J(['接続', 'せつぞく', 'setsuzoku', 'how words connect']));
        paint(a, CA_ALL, 'jn3-a-c1-st jn3-a-c1-tb');
        CA_F.forEach(function (f, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-c1-f' + k); }); });
      }, wait: 4400 },
      { line: caAt('ため(に) tame'), say: '<b>ため</b> is formal: train announcements, news and notices. Here it follows a noun, so it needs の: 大雪<b>の</b>ため.', run: function (a) {
        caShow(a, 'tame', ['〜のため', 'のため', 'no tame', 'due to … (formal)']);
      }, wait: 4000 },
      { line: caAt('- ため: no request', '- Request'), say: 'A rule the test likes: don’t put a <b>request</b> or “let’s” after ため. Use ので or から there.', run: function (a) {
        caShow(a, 'tame', ['ため ✗ + request', 'ため', 'tame', 'not before a request']);
        paint(a, CA_ALL, 'jn3-a-c1-st jn3-a-c1-rs jn3-a-c1-cn jn3-a-c1-rz jn3-a-c1-pr');
        a.flash('jn3-a-c1-pr', 'shake');
      }, wait: 4600 },
      { line: caAt('せいで sei de', '- Blame'), say: '<b>せいで</b> points at the cause of something <b>bad</b>. It often sounds like blame or regret.', run: function (a) {
        caShow(a, 'sei', ['〜せいで', 'せいで', 'sei de', 'because of … (bad result)']);
      }, wait: 4000 },
      { line: caAt('おかげで okage', '- Thanks'), say: '<b>おかげで</b> is the opposite: the cause of something <b>good</b>, said with thanks.', run: function (a) {
        caShow(a, 'okage', ['〜おかげで', 'おかげで', 'okage de', 'thanks to …']);
      }, wait: 4000 },
      { line: caAt('# Check the result first', 'Good or bad?', 'Then pick'), say: 'Try it: read the <b>result</b> first. Good → おかげで, a formal sign → ため, a bad result → せいで.', run: function (a) {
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
    '# なる = it happens · する = someone chooses',
    '',
    '# Change of state',
    'い-adj → 〜く + なる  (寒くなる)',
    'な-adj / N → 〜に + なる  (静かになる)',
    '',
    '# ようになる yō ni naru · a gradual change',
    'V (potential) + ようになる · can now',
    '  読めるようになった (can read now)',
    'V (dictionary) + ようになる · new habit',
    'V-ない → 〜なくなる · no longer',
    '',
    '# ことにする koto ni suru · I decide',
    '  留学することにしました',
    '',
    '# ことになる koto ni naru · it was decided',
    '  (by the company, a team, circumstances)',
    '  大阪で働くことになりました',
    '- Personal news + ことになりました = modest',
    '',
    '# Rules and routines',
    'ことにしている · my own rule (habit)',
    'ことになっている · a rule / the plan'
  ];
  var chAt = finder(chCode, 'n3-change');
  /* change of state rows: [type, base, romaji, result, kana, romaji] */
  var CH_N = [
    ['い-adj', '寒い', 'samui (cold)', '寒くなる', 'さむくなる', 'samuku naru'],
    ['な-adj', '静か', 'shizuka (quiet)', '静かになる', 'しずかになる', 'shizuka ni naru'],
    ['noun', '医者', 'isha (doctor)', '医者になる', 'いしゃになる', 'isha ni naru']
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
    a.text('jn3-a-c2-b0', '<div class="hd">before · 前</div>' + J(t.b));
    a.text('jn3-a-c2-b1', '<div class="hd">now · 今</div>' + J(t.n));
    a.text('jn3-a-c2-ar', arrow);
    a.text('jn3-a-c2-bu', J(t.s));
    a.later(500, function () { a.flash('jn3-a-c2-b1'); });
  };
  /* the two decision cards: active 0 = ことになる (others decided), 1 = ことにする (I decided) */
  var chDecide = function (a, active) {
    chKinds(a, '<div class="hd">ことになる · it was decided</div>' + J(['働くことになりました', 'はたらくことになりました', 'hataraku koto ni narimashita', 'by others, or said modestly']),
      '<div class="hd">ことにする · I decide</div>' + J(['留学することにしました', 'りゅうがくすることにしました', 'ryūgaku suru koto ni shimashita', 'clearly my own choice']));
    a.rm('jn3-a-c2-k0 jn3-a-c2-k1', 'jn3-a-dim jn3-a-on');
    if (active === 0) { a.add('jn3-a-c2-k0', 'jn3-a-on'); a.add('jn3-a-c2-k1', 'jn3-a-dim'); }
    if (active === 1) { a.add('jn3-a-c2-k1', 'jn3-a-on'); a.add('jn3-a-c2-k0', 'jn3-a-dim'); }
  };
  var chTag = function (a, html, t) { a.text('jn3-a-c2-tg', html); tone(a, 'jn3-a-c2-tg', t); };
  S.push({
    level: 'core', id: 'n3-change', title: 'Grammar: Change & Decisions (ようになる・ことになる・ことにする)', pillar: 'Grammar', file: 'n3-change-decisions.md',
    tag: 'Things that <b>become</b> (なる) vs things someone <b>chooses</b> (する): ようになる, ことにする, ことになる and their “rule” forms.',
    code: chCode.join('\n'),
    html: strip('jn3-a-c2-st', 110, 14, 580) +
      I('jn3-a-c2-k0', 40, 80, '', { w: 340, cls: 'card green jn3-a-kind hidden' }) +
      I('jn3-a-c2-k1', 420, 80, '', { w: 340, cls: 'card purple jn3-a-kind hidden' }) +
      I('jn3-a-c2-b0', 24, 80, '', { w: 304, cls: 'card gray jn3-a-box hidden' }) +
      I('jn3-a-c2-ar', 340, 104, '', { w: 120, cls: 'jn3-a-conn green hidden' }) +
      I('jn3-a-c2-b1', 472, 80, '', { w: 304, cls: 'card green jn3-a-box hidden' }) +
      I('jn3-a-c2-tb', 30, 80, '<div class="hd">change of state · 〜くなる / 〜になる</div><div class="jn3-a-grid jn3-a-g3n">' + CH_N.map(function (n) {
        return '<div><b>' + n[0] + '</b></div><div><b>' + n[1] + '</b><small>' + n[2] + '</small></div><div class="green"><b>' + n[3] + '</b><small>' + n[4] + ' · ' + n[5] + '</small></div>';
      }).join('') + '</div>', { w: 740, cls: 'card gray hidden' }) +
      bub('jn3-a-c2-bu', 120, 222, 600, 'bl', 'blue') +
      fig('jn3-a-c2-aya', 136, 320, 'Aya', 'learner', 'blue') +
      fig('jn3-a-c2-ren', 136, 320, 'Ren', 'office worker', 'green') +
      I('jn3-a-c2-co', 560, 330, '<div class="hd">本社 · head office</div><div class="jn3-a-small">人事部 jinjibu · HR decides</div>', { w: 200, cls: 'card purple hidden' }) +
      I('jn3-a-c2-tg', 260, 344, '', { w: 270, cls: 'jn3-a-tag gray hidden' }) +
      I('jn3-a-c2-cal', 30, 84, '<div class="hd">my rule · ' + CH_PER + ' words a night</div><div class="jn3-a-cal">' + CH_DAYS.map(function (d, k) {
        return '<div id="jn3-a-c2-d' + k + '"><i>' + d + '</i><b>' + CH_PER + '</b><small>✓</small></div>';
      }).join('') + '<div class="jn3-a-tot" id="jn3-a-c2-tot"></div></div>', { w: 740, cls: 'card amber hidden' }) +
      I('jn3-a-c2-sign', 170, 84, '<div class="jn3-a-sign"><b>館内飲食禁止</b><small>かんないいんしょくきんし · kannai inshoku kinshi</small><small>no food or drink inside</small></div>', { w: 460, cls: 'card red hidden' }) +
      moral('jn3-a-c2-moral', 'Ask: did it just happen (なる), or did someone choose it (する)?'),
    steps: [
      { line: chAt('# なる = it happens'), say: 'One question sorts this whole lesson: did something <b>happen</b> (なる), or did someone <b>choose</b> it (する)?', run: function (a) {
        a.text('jn3-a-c2-st', J(['なる と する', 'なる と する', 'naru to suru', 'become vs do']));
        chKinds(a, '<div class="hd">なる naru · it happens</div>' + J(['〜ようになる · 〜ことになる', '', '', 'a change, or a decision made for you']),
          '<div class="hd">する suru · someone chooses</div>' + J(['〜ようにする · 〜ことにする', '', '', 'an effort, or your own decision']));
        a.rm('jn3-a-c2-k0 jn3-a-c2-k1', 'jn3-a-dim jn3-a-on');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
      }, wait: 3800 },
      { line: chAt('# Change of state', 'い-adj → 〜く', 'な-adj / N'), say: 'Review first: い-adjectives change with <b>く</b>なる, な-adjectives and nouns with <b>に</b>なる.', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜くなる / 〜になる', '', 'ku naru / ni naru', 'to become …']));
        a.text('jn3-a-c2-bu', J(CH_T.state.s));
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-tb jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
      }, wait: 3800 },
      { line: chAt('V (potential) + ようになる', '読めるようになった'), say: 'With a <b>potential</b> verb, ようになる means a skill grew slowly: before you couldn’t, <b>now you can</b>.', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ようになる', 'ようになる', 'yō ni naru', 'come to (be able to) …']));
        chTime(a, 'can', '<b>→</b><small>ようになる</small>');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-b0 jn3-a-c2-ar jn3-a-c2-b1 jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', 'hap');
      }, wait: 4200 },
      { line: chAt('V (dictionary) + ようになる', 'V-ない → 〜なくなる'), say: 'With a dictionary verb it is a new <b>habit</b>. For “no longer”, the usual form is <b>〜なくなる</b>.', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ようになる · 〜なくなる', '', 'yō ni naru · naku naru', 'start doing · stop doing']));
        chTime(a, 'habit', '<b>→</b><small>なくなる</small>');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-b0 jn3-a-c2-ar jn3-a-c2-b1 jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
      }, wait: 4200 },
      { line: chAt('# ことにする', '留学することにしました'), say: 'Aya made up their mind: <b>ことにする</b> = “I decide to”. The decision belongs to the speaker.', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことにする', 'ことにする', 'koto ni suru', 'decide to …']));
        a.text('jn3-a-c2-bu', J(CH_SURU));
        chTag(a, 'who decided? <b>Aya</b> · する', 'purple');
        chDecide(a, 1);
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-bu jn3-a-c2-aya jn3-a-c2-tg');
        mood(a, 'jn3-a-c2-aya', 'hap');
      }, wait: 4000 },
      { line: chAt('# ことになる', '(by the company', '大阪で働く'), say: 'Ren did not choose this: the company did. <b>ことになる</b> = “it has been decided (for me)”.', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことになる', 'ことになる', 'koto ni naru', 'it has been decided that …']));
        a.text('jn3-a-c2-bu', J(CH_NARU));
        chTag(a, 'who decided? <b>the company</b> · なる', 'green');
        chDecide(a, 0);
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-bu jn3-a-c2-ren jn3-a-c2-co jn3-a-c2-tg');
        mood(a, 'jn3-a-c2-ren', null);
        a.later(600, function () { a.flash('jn3-a-c2-co'); });
      }, wait: 4200 },
      { line: chAt('- Personal news', '# ことにする', '# ことになる'), say: 'People also use ことになりました for <b>their own</b> news. It sounds modest, as if things simply turned out that way.', run: function (a) {
        a.text('jn3-a-c2-st', J(['自分で決めた？ 決まった？', 'じぶんできめた？ きまった？', 'jibun de kimeta? kimatta?', 'I decided? or it was decided?']));
        chDecide(a, -1);
        a.text('jn3-a-c2-bu', J(CH_MOD));
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-k0 jn3-a-c2-k1 jn3-a-c2-bu jn3-a-c2-ren');
        mood(a, 'jn3-a-c2-ren', 'hap');
      }, wait: 4400 },
      { line: chAt('ことにしている'), say: 'Add <b>〜ている</b> and a decision becomes a <b>personal rule</b>: ' + CH_PER + ' words × ' + CH_DAYS.length + ' nights = <b>' + CH_WEEK + '</b> a week.', run: function (a) {
        a.text('jn3-a-c2-st', J(['〜ことにしている', 'ことにしている', 'koto ni shite iru', 'I make it a rule to …']));
        a.text('jn3-a-c2-bu', J(CH_HAB));
        CH_DAYS.forEach(function (d, k) { a.rm('jn3-a-c2-d' + k, 'jn3-a-on'); });
        a.text('jn3-a-c2-tot', '= <b>0</b> words');
        paint(a, CH_ALL, 'jn3-a-c2-st jn3-a-c2-cal jn3-a-c2-bu jn3-a-c2-aya');
        mood(a, 'jn3-a-c2-aya', null);
        CH_DAYS.forEach(function (d, k) {
          a.later(300 + k * 260, function () { a.add('jn3-a-c2-d' + k, 'jn3-a-on'); a.text('jn3-a-c2-tot', '= <b>' + (k + 1) * CH_PER + '</b> words'); });
        });
      }, wait: 4600 },
      { line: chAt('ことになっている'), say: '<b>ことになっている</b> states a rule or plan that someone else set — common on signs and in workplace rules.', run: function (a) {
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
    '# 複合動詞 fukugō dōshi · compound verbs',
    'V1 stem + V2 → one new verb',
    'Stem = ます-form minus ます (書き·食べ)',
    'The second verb adds the meaning',
    '',
    '# Common second verbs at N3',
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
    '# Learn these as words',
    '思い出す omoidasu · remember',
    '落ち着く ochitsuku · calm down',
    '申し込む mōshikomu · apply',
    '取り消す torikesu · cancel',
    '',
    '# Tips',
    '- The verb type follows V2',
    '- Guess from the parts, then check'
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
    a.text('jn3-a-c3-v1', '<div class="hd">V1 · stem</div><b class="jn3-a-big">' + b.v1[2] + '</b><small>' + b.v1[0] + ' ' + b.v1[1] + '</small>');
    a.text('jn3-a-c3-v2', '<div class="hd">V2 · meaning</div><b class="jn3-a-big">' + (v ? v[1] : '換える') + '</b><small>' + (v ? v[2] + ' · ' + v[3] : 'kaeru · change') + '</small>');
    a.text('jn3-a-c3-r', '<div class="hd">compound</div>' + (guess ? '<b class="jn3-a-big">？</b><small>guess the meaning</small>' : J(b.r)));
    a.text('jn3-a-c3-bu', J(b.s)); a.move('jn3-a-c3-bu', 30, 208);
    a.rm('jn3-a-c3-r', 'jn3-a-on');
    a.later(700, function () { a.add('jn3-a-c3-r', 'jn3-a-on'); });
  };
  S.push({
    level: 'core', id: 'n3-compound-verbs', title: 'Vocabulary: Compound Verbs', pillar: 'Vocabulary', file: 'n3-compound-verbs.md',
    tag: 'Stem + verb = a new verb. Nine <b>second verbs</b> (始める, 出す, 込む, 直す …) unlock hundreds of N3 words.',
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
      I('jn3-a-c3-stem', 30, 82, '<div class="hd">the stem = ます-form minus ます</div><div class="jn3-a-stems">' +
        [['書きます', 'kakimasu', '書き', 'kaki'], ['読みます', 'yomimasu', '読み', 'yomi'], ['食べます', 'tabemasu', '食べ', 'tabe'], ['話します', 'hanashimasu', '話し', 'hanashi']].map(function (s, k) {
          return '<div id="jn3-a-c3-s' + k + '"><span>' + s[0] + '<small>' + s[1] + '</small></span><i>→</i><b>' + s[2] + '<small>' + s[3] + '</small></b></div>';
        }).join('') + '</div><div class="jn3-a-note">書き<b>始める</b> conjugates like 始める (a ru-verb): 書き始めた, 書き始めない</div>', { w: 740, cls: 'card gray hidden' }) +
      I('jn3-a-c3-tl', 30, 82, '<div class="hd">one action, three moments · 読む yomu (read)</div><div class="jn3-a-tline"><i class="jn3-a-rail"></i>' + CV_TL.map(function (t, k) {
        return '<div class="jn3-a-tp" id="jn3-a-c3-t' + k + '"><span class="jn3-a-dot"></span>' + J(t) + '</div>';
      }).join('') + '</div>', { w: 740, cls: 'card blue hidden' }) +
      I('jn3-a-c3-fx', 30, 82, '<div class="hd">learn as whole words · the parts only hint</div><div class="jn3-a-grid jn3-a-g4">' + CV_FX.map(function (f, k) {
        return '<div id="jn3-a-c3-x' + k + '"><b>' + f[0] + '</b><small>' + f[1] + ' · ' + f[2] + '</small></div><div class="jn3-a-lit">' + f[3] + '</div><div class="jn3-a-ar2">→</div><div class="green"><b class="jn3-a-mean">' + f[4] + '</b></div>';
      }).join('') + '</div>', { w: 740, cls: 'card purple hidden' }) +
      I('jn3-a-c3-tg', 230, 294, '', { w: 340, cls: 'jn3-a-tag amber hidden' }) +
      moral('jn3-a-c3-moral', 'Split it into stem + second verb — the second verb tells you the meaning'),
    steps: [
      { line: cvAt('# 複合動詞', 'V1 stem + V2'), say: 'A <b>compound verb</b> joins two verbs: the stem of the first plus a whole second verb. 書き + 始める = <b>書き始める</b>.', run: function (a) {
        a.text('jn3-a-c3-st', J(['複合動詞', 'ふくごうどうし', 'fukugō dōshi', 'compound verbs']));
        cvBuild(a, 'kaki'); cvChips(a, ['hajime']);
        paint(a, CV_ALL, CV_BUILD);
      }, wait: 4200 },
      { line: cvAt('Stem = ます-form', '- The verb type follows V2'), say: 'The <b>stem</b> is the ます-form without ます. The whole compound then conjugates like the <b>second</b> verb.', run: function (a) {
        a.text('jn3-a-c3-st', J(['連用形', 'れんようけい', 'ren’yōkei', 'the stem (ます-stem)']));
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-stem');
        [0, 1, 2, 3].forEach(function (k) { a.later(300 + k * 280, function () { a.flash('jn3-a-c3-s' + k); }); });
      }, wait: 4000 },
      { line: cvAt('〜始める', '〜続ける', '〜終わる'), say: 'Three second verbs mark <b>time</b>: start, keep on, finish. Same verb, three moments.', run: function (a) {
        a.text('jn3-a-c3-st', J(['始める · 続ける · 終わる', 'はじめる · つづける · おわる', 'hajimeru · tsuzukeru · owaru', 'start · continue · finish']));
        cvChips(a, ['hajime', 'tsuzuke', 'owa']);
        CV_TL.forEach(function (t, k) { a.rm('jn3-a-c3-t' + k, 'jn3-a-on'); });
        a.text('jn3-a-c3-bu', J(['借りた本をやっと読み終わった。', 'かりたほんをやっとよみおわった。', 'karita hon o yatto yomiowatta', '“I finally finished reading the book I borrowed.”'])); a.move('jn3-a-c3-bu', 30, 232);
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-tl jn3-a-c3-bu jn3-a-c3-ch');
        CV_TL.forEach(function (t, k) { a.later(300 + k * 600, function () { a.add('jn3-a-c3-t' + k, 'jn3-a-on'); }); });
      }, wait: 4400 },
      { line: cvAt('〜出す dasu'), say: '<b>出す</b> has two jobs: something <b>suddenly starts</b> (降り出す), or you take something <b>out</b> (取り出す).', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜出す', 'だす', 'dasu', 'burst out · take out']));
        cvBuild(a, 'furi'); cvChips(a, ['dasu']);
        a.text('jn3-a-c3-tg', 'also: 取り出す toridasu · take out');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4200 },
      { line: cvAt('〜込む komu'), say: '<b>込む</b> means going <b>into</b> something — a pool, or a form you fill in (書き込む).', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜込む', 'こむ', 'komu', 'into']));
        cvBuild(a, 'tobi'); cvChips(a, ['komu']);
        a.text('jn3-a-c3-tg', 'also: 書き込む kakikomu · fill in');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4000 },
      { line: cvAt('〜直す naosu', '〜合う au'), say: '<b>直す</b> = do it again, properly. <b>合う</b> = do it to <b>each other</b> or together (話し合う, 助け合う).', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜直す · 〜合う', 'なおす · あう', 'naosu · au', 'again · each other']));
        cvBuild(a, 'yari'); cvChips(a, ['naosu', 'au']);
        a.text('jn3-a-c3-tg', 'also: 話し合う hanashiau · discuss');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4200 },
      { line: cvAt('〜忘れる wasureru', '〜過ぎる sugiru'), say: '<b>忘れる</b> = forget to do it. <b>過ぎる</b> = too much — it works with adjectives too (高すぎる).', run: function (a) {
        a.text('jn3-a-c3-st', J(['〜忘れる · 〜過ぎる', 'わすれる · すぎる', 'wasureru · sugiru', 'forget to · too much']));
        cvBuild(a, 'tabe'); cvChips(a, ['wasure', 'sugi']);
        a.text('jn3-a-c3-tg', 'also: 言い忘れる iiwasureru · forget to say');
        paint(a, CV_ALL, CV_BUILD + ' jn3-a-c3-tg');
      }, wait: 4200 },
      { line: cvAt('# Learn these as words', '思い出す', '落ち着く', '申し込む', '取り消す'), say: 'Some compounds drift from their parts. The parts <b>hint</b>, but learn these as whole words.', run: function (a) {
        a.text('jn3-a-c3-st', J(['決まった言い方', 'きまったいいかた', 'kimatta iikata', 'set words']));
        a.text('jn3-a-c3-bu', J(['落ち着いて、もう一度ゆっくり説明してください。', 'おちついて、もういちどゆっくりせつめいしてください。', 'ochitsuite, mō ichido yukkuri setsumei shite kudasai', '“Calm down and explain it again, slowly.”']));
        a.move('jn3-a-c3-bu', 30, 296);
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-fx jn3-a-c3-bu');
        CV_FX.forEach(function (f, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-c3-x' + k); }); });
      }, wait: 4200 },
      { line: cvAt('- Guess from the parts'), say: 'A new word on the test? <b>Split it</b>: 乗る (ride) + 換える (change) → change trains.', run: function (a) {
        a.text('jn3-a-c3-st', J(['分けて考える', 'わけてかんがえる', 'wakete kangaeru', 'split it and think']));
        cvBuild(a, 'nori', true); cvChips(a, []);
        paint(a, CV_ALL, 'jn3-a-c3-st jn3-a-c3-v1 jn3-a-c3-p jn3-a-c3-v2 jn3-a-c3-eq jn3-a-c3-r jn3-a-c3-bu');
        a.later(1200, function () { a.text('jn3-a-c3-r', '<div class="hd">compound</div>' + J(CV_B.nori.r)); a.show('jn3-a-c3-moral'); });
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-cause': {
      facts: [
        ['から vs ので', 'both mean “because”; から is more direct and speaker-centred, ので presents the reason as a fact and sounds softer in polite talk'],
        ['ため(に)', 'formal cause, common in news, announcements and written notices; the same word also means “in order to” (勉強のために) — context decides'],
        ['せいで / せいか', 'the cause of a bad result; せいか adds “perhaps because” (疲れているせいか, 頭が痛い)'],
        ['おかげで', 'the cause of a good result, with gratitude; said about a bad result it becomes sarcastic'],
        ['Connections', 'N + な + ので (雪なので); N + の + ため / せい / おかげ (雪のため)'],
        ['This is unofficial practice', 'every sentence here is original; JLPT is the official test name, and this track is not affiliated with it']
      ],
      pitfalls: [
        'Putting a request after ため: 時間がないため、急いでください ✗ → ので ✓.',
        'Using せいで for a good result (友だちのせいで合格できた ✗).',
        'Forgetting な with nouns before ので: 雪ので ✗ → 雪なので ✓.',
        'Overusing から with a teacher or client — ので sounds softer.'
      ],
      uses: [
        'Explaining why you were late: 電車が遅れたので、遅れました。',
        'Reading signs and announcements: 工事のため、通行止め。',
        'Thanking someone: 田中さんのおかげで、うまくいきました。'
      ],
      interview: [
        { q: 'Why does 「大雪のため、電車が止まっています」 sound like an announcement?', a: 'ため(に) is the formal, written way to give a cause — the style of news, signs and station announcements.' },
        { q: 'Change the tone: 「先輩が手伝ってくれた＿、早く終わった」 — which word, and why?', a: 'おかげで — the result is good, and the speaker is grateful.' }
      ]
    },

    'n3-change': {
      facts: [
        ['ようになる', 'a gradual change in ability or habit; with a potential verb = “can now”'],
        ['なくなる', '“no longer”: 飲まなくなった. 〜ないようになる exists but is less common'],
        ['ことにする', 'the speaker decides; ことにした = “I’ve decided”'],
        ['ことになる', 'it was decided by others or by circumstances; also used modestly for one’s own news'],
        ['ことにしている / ことになっている', 'a personal rule or habit / a rule, custom or plan set by others'],
        ['ようにする', 'the する partner of ようになる: try to make something happen (毎日歩くようにしている)']
      ],
      pitfalls: [
        'Using ことにする when someone else decided (会社が決めたのに 転勤することにしました ✗ → 転勤することになりました ✓).',
        'Mixing ようになる with plain なる: 読めるになった ✗ → 読めるようになった ✓.',
        'Forgetting く with い-adjectives: 寒いになる ✗ → 寒くなる ✓.'
      ],
      uses: [
        'Sharing news at work: 来月から東京支社に異動することになりました。',
        'Talking about progress: 日本語でメールが書けるようになりました。',
        'Stating a habit: 寝る前にスマホを見ないことにしています。'
      ],
      interview: [
        { q: 'Your company has moved you to a new team. Say it in one sentence.', a: '「来月から新しいチームで働くことになりました。」 — ことになる, because the company decided.' },
        { q: 'What is the difference between ことにしている and ことになっている?', a: 'ことにしている is your own rule or habit; ことになっている is a rule, custom or plan that others set.' }
      ]
    },

    'n3-compound-verbs': {
      facts: [
        ['Structure', 'V1 in the ます-stem + V2; the compound conjugates like V2'],
        ['Time V2s', '始める (start), 続ける (continue), 終わる / 終える (finish)'],
        ['Meaning V2s', '出す (burst out / out), 込む (into), 直す (again), 合う (each other), 忘れる (forget to), 過ぎる (too much)'],
        ['〜出す vs 〜始める', '降り出す sounds sudden or unexpected; 降り始める is neutral'],
        ['Fixed compounds', '思い出す, 落ち着く, 申し込む, 取り消す, 引き出す (withdraw money) — learn as single words']
      ],
      pitfalls: [
        'Using the dictionary form: 書く始める ✗ → 書き始める ✓.',
        'Conjugating V1 instead of V2: 書いた始める ✗ → 書き始めた ✓.',
        'Translating word by word when the compound is fixed: 落ち着く is not “fall and arrive”.'
      ],
      uses: [
        'Reading notices: 申し込みは金曜日までです (applications close Friday).',
        'Station Japanese: 次の駅で乗り換えてください。',
        'Work: もう一度見直してから送ります (I’ll check it again before sending).'
      ],
      interview: [
        { q: 'Guess the meaning of 見直す from its parts.', a: '見る (look) + 直す (again) → look over again, re-check (also: see in a better light).' },
        { q: 'Why is 雨が降り出した more vivid than 雨が降り始めた?', a: '〜出す suggests a sudden or unexpected start; 〜始める simply marks the beginning.' }
      ]
    }
  });
})();
