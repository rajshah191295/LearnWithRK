/* JLPT N3 (original practice) track — Advanced lessons (level 'adv'): reading short passages,
 * listening strategy (text-only scripts), hearsay & guessing (らしい・ようだ・そうだ).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * ALL passages, scripts, example sentences and questions are original, written for this site; they are not
 * taken from textbooks or past JLPT papers. Unofficial practice. People are fictional.
 * CSS: advanced.css (every class and id prefixed jn3-b-; shared phrase/card styles also used by realworld.js). */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'jn3-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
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

  /* the animation API with every id prefixed */
  var X = function (a) {
    return {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), P + c); else a.rm(px(k), P + c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      move: function (k, x, y) { a.move(px(k), x, y); },
      flash: function (k) { a.flash(px(k)); },
      /* show exactly the keys in `on` among the toggleable keys `all` */
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
  };

  /* a phrase: Japanese, kana reading, Hepburn romaji, English meaning */
  var jp = function (j, k, r, e) {
    return '<span class="jn3-b-jp">' + j + '</span>' + (k ? '<span class="jn3-b-kn">' + k + '</span>' : '') +
      (r ? '<span class="jn3-b-ro">' + r + '</span>' : '') + (e ? '<span class="jn3-b-en">' + e + '</span>' : '');
  };
  var strip = function (k, x, y, w) { return it(k, x, y, '', { w: w, cls: 'jn3-b-strip purple hidden' }); };

  /* a person: head, body, eyes, mouth (schematic, no gender) */
  var FIG = '<svg class="jn3-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jn3-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="jn3-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jn3-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="jn3-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jn3-b-mo" d="M26.5 25.5 Q32 29.5 37.5 25.5"/></svg>';
  var fig = function (k, x, y, name, role, tone) {
    return it(k, x, y, FIG + '<b id="' + P + k + '-n">' + name + '</b><small id="' + P + k + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'jn3-b-fig ' + (tone || 'gray') + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Reading short passages ======================= */
  var rdCode = [
    '# 読解 dokkai · reading short passages',
    '1 Read the question first',
    '2 Name the question type',
    '  main point · reason · what “それ” means',
    '3 Read once, sentence by sentence',
    '4 Mark the turn: しかし shikashi · but',
    '5 Main point: often near the end',
    '  〜こそ · 〜のではないか · 〜かもしれない',
    '6 Check each option against the text',
    '  ✗ not in the text · ✗ opposite · ✗ detail',
    '',
    '# Time (a practice budget, not a rule)',
    'question 20 s · read 90 s · options 40 s',
    '',
    '# Signal words',
    'しかし・ところが · but (a turn)',
    'つまり · in other words (summary)',
    'そのため・だから · so (a result)',
    'たとえば · for example (a detail)'
  ];
  var rdAt = finder(rdCode, 'n3-reading');
  /* the passage: segments are plain text or [keyword index, text] */
  var RD = [
    { seg: ['私は毎朝、駅まで歩いて行く。'], kn: 'わたしは まいあさ、えきまで あるいて いく。',
      ro: 'watashi wa maiasa, eki made aruite iku.', en: '“Every morning I walk to the station.”' },
    { seg: [[0, '以前は'], 'バスに乗っていたが、去年の春から歩く', [1, 'ことにした'], '。'], kn: 'いぜんは バスに のって いたが、きょねんの はるから あるく ことに した。',
      ro: 'izen wa basu ni notte ita ga, kyonen no haru kara aruku koto ni shita.', en: '“I used to take the bus, but last spring I decided to walk.”' },
    { seg: ['最初の一週間は、足が痛くて大変だった。'], kn: 'さいしょの いっしゅうかんは、あしが いたくて たいへんだった。',
      ro: 'saisho no isshūkan wa, ashi ga itakute taihen datta.', en: '“The first week was hard: my legs hurt.”' },
    { seg: [[2, 'しかし'], '、一か月ほど続けると、朝の空気が気持ちよく感じられる', [3, 'ようになった'], '。'],
      kn: 'しかし、いっかげつほど つづけると、あさの くうきが きもちよく かんじられる ように なった。',
      ro: 'shikashi, ikkagetsu hodo tsuzukeru to, asa no kūki ga kimochi yoku kanjirareru yō ni natta.',
      en: '“But after about a month, I came to find the morning air pleasant.”' },
    { seg: [[4, '今では'], '、歩きながらその日の予定を考えるのが楽しみだ。'], kn: 'いまでは、あるきながら そのひの よていを かんがえるのが たのしみだ。',
      ro: 'ima de wa, arukinagara sono hi no yotei o kangaeru no ga tanoshimi da.', en: '“Now I enjoy planning my day as I walk.”' },
    { seg: ['忙しい朝', [5, 'こそ'], '、自分のための時間が必要なの', [6, 'かもしれない'], '。'],
      kn: 'いそがしい あさこそ、じぶんの ための じかんが ひつような のかも しれない。',
      ro: 'isogashii asa koso, jibun no tame no jikan ga hitsuyō na no ka mo shirenai.',
      en: '“Perhaps it is on busy mornings, above all, that we need time for ourselves.”' }
  ];
  var rdPlain = function (s) { return s.seg.map(function (g) { return typeof g === 'string' ? g : g[1]; }).join(''); };
  var RD_LEN = RD.map(rdPlain).join('').length;
  var RD_KW = 7;
  var kwSeen = {};
  RD.forEach(function (s) { s.seg.forEach(function (g) { if (typeof g !== 'string') kwSeen[g[0]] = 1; }); });
  if (RD.length !== 6 || Object.keys(kwSeen).length !== RD_KW || RD_LEN < 140 || RD_LEN > 170) throw new Error('n3-reading: passage data');
  var RD_Q = jp('この文章で筆者が一番言いたいことは何か。', 'この ぶんしょうで ひっしゃが いちばん いいたい ことは なにか。',
    'kono bunshō de hissha ga ichiban iitai koto wa nani ka.', '“What does the writer most want to say in this passage?”');
  /* options: [Japanese, English, why it is wrong (null = correct)] */
  var RD_OPT = [
    ['バスより歩くほうが早く駅に着く。', 'Walking gets you to the station sooner than the bus.', 'not in the text'],
    ['足が痛いときは、無理に歩かないほうがいい。', 'If your legs hurt, don’t force yourself to walk.', 'not said · only a detail'],
    ['忙しい朝にも、自分のための時間を持つことが大切だ。', 'Even on busy mornings, it is important to have time for yourself.', null],
    ['一日の予定は、前の日の夜に決めておくべきだ。', 'You should plan your day the night before.', 'opposite · plans while walking']
  ];
  var RD_ANS = 2;
  if (RD_OPT.length !== 4 || RD_OPT[RD_ANS][2] !== null || RD_OPT.filter(function (o) { return o[2] === null; }).length !== 1) throw new Error('n3-reading: options');
  /* a practice time budget in seconds */
  var RD_BUD = [['question', 20, 'blue'], ['read the passage', 90, 'green'], ['check options', 40, 'amber']];
  var RD_TOT = RD_BUD.reduce(function (s, b) { return s + b[1]; }, 0);
  if (RD_TOT !== 150) throw new Error('n3-reading: budget');
  var RD_ALL = ['r-strip', 'r-pas', 'r-q', 'r-gl', 'r-opt', 'r-bud', 'r-sig', 'r-tip', 'r-moral'];
  var rdShow = function (x, o) {
    x.t('r-strip', jp('読解', 'どっかい', 'dokkai', 'reading — question first, then the passage, then check every option'));
    range(RD.length).forEach(function (k) {
      x.on('r-s' + k, 'hl', (o.hl || []).indexOf(k) >= 0);
      x.on('r-s' + k, 'dim', !!o.hl && o.hl.length > 0 && o.hl.indexOf(k) < 0);
    });
    range(RD_KW).forEach(function (k) { x.on('r-k' + k, 'on', (o.kw || []).indexOf(k) >= 0); });
    x.on('r-qt', 'on', !!o.qkey);
    x.on('r-q', 'short', !!o.panel);
    if (o.gl !== undefined) {
      var s = RD[o.gl];
      x.t('r-gl', '<div class="jn3-b-lab">Sentence ' + (o.gl + 1) + ' · ' + o.lab + '</div>' + jp(rdPlain(s), s.kn, s.ro, s.en) +
        (o.note ? '<div class="jn3-b-note">' + o.note + '</div>' : ''));
    }
    range(RD_OPT.length).forEach(function (k) {
      x.on('r-o' + k, 'ok', !!o.judge && RD_OPT[k][2] === null);
      x.on('r-o' + k, 'no', !!o.judge && RD_OPT[k][2] !== null);
    });
    x.t('r-tip', o.tip || '');
    x.paint(RD_ALL, 'r-strip r-pas r-q' + (o.panel ? ' r-' + o.panel : '') + (o.tip ? ' r-tip' : '') + (o.moral ? ' r-moral' : ''));
  };
  var rdSent = function (s, k) {
    return '<span id="' + P + 'r-s' + k + '" class="jn3-b-sent">' + s.seg.map(function (g) {
      return typeof g === 'string' ? g : '<span id="' + P + 'r-k' + g[0] + '" class="jn3-b-kw">' + g[1] + '</span>';
    }).join('') + '</span>';
  };
  S.push({
    level: 'adv', id: 'n3-reading', title: 'Reading Short Passages', pillar: 'Reading', file: 'n3-reading.md',
    tag: 'Read the <b>question first</b>, follow the turns (しかし), find the point near the end, then test <b>every</b> option against the text.',
    code: rdCode.join('\n'),
    html: strip('r-strip', 110, 10, 580) +
      it('r-pas', 24, 62, '<div class="hd">文章 bunshō · an original passage (' + RD_LEN + ' characters)</div><div class="jn3-b-pas">' +
        RD.map(rdSent).join('') + '</div>', { w: 360, cls: 'jn3-b-card hidden' }) +
      it('r-q', 400, 62, '<div class="jn3-b-lab">問題 mondai · question</div><div id="' + P + 'r-qt" class="jn3-b-qt">' + RD_Q + '</div>', { w: 376, cls: 'jn3-b-card blue hidden' }) +
      it('r-gl', 400, 156, '', { w: 376, cls: 'jn3-b-card green hidden' }) +
      it('r-opt', 400, 156, RD_OPT.map(function (op, k) {
        return '<div id="' + P + 'r-o' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + op[0] + '</span>' +
          '<span class="jn3-b-en">' + op[1] + '</span><i>' + (op[2] ? '✗ ' + op[2] : '✓ the main point') + '</i></span></div>';
      }).join(''), { w: 376, cls: 'jn3-b-card jn3-b-opts hidden' }) +
      it('r-bud', 400, 156, '<div class="jn3-b-lab">A practice time budget · not an official rule</div>' + RD_BUD.map(function (b) {
        return '<div class="jn3-b-bar ' + b[2] + '"><span>' + b[0] + '</span><i style="width:' + Math.round(b[1] / RD_TOT * 150) + 'px"></i><b>' + b[1] + ' s</b></div>';
      }).join('') + '<div class="jn3-b-tot">total ≈ ' + RD_TOT + ' s · about ' + (RD_TOT / 60) + ' minutes for ' + RD_LEN + ' characters</div>', { w: 376, cls: 'jn3-b-card amber hidden' }) +
      it('r-sig', 400, 156, '<div class="jn3-b-lab">Signal words · what comes next</div>' +
        '<div class="jn3-b-row"><b>しかし・ところが</b><span>shikashi · tokoro ga — <em>a turn</em>: the point often follows</span></div>' +
        '<div class="jn3-b-row"><b>つまり</b><span>tsumari — <em>in other words</em>: a summary</span></div>' +
        '<div class="jn3-b-row"><b>そのため・だから</b><span>sono tame · dakara — <em>so</em>: a result</span></div>' +
        '<div class="jn3-b-row"><b>たとえば</b><span>tatoeba — <em>for example</em>: a detail</span></div>', { w: 376, cls: 'jn3-b-card purple hidden' }) +
      it('r-tip', 24, 352, '', { w: 360, cls: 'jn3-b-tip hidden' }) +
      moral('r-moral', 'Question first · follow the turns · the point is near the end · test every option'),
    steps: [
      { line: rdAt('1 Read the question first'), say: 'Before reading the passage, read the <b>question</b>. Now you know what you are looking for.', run: function (a) {
        rdShow(X(a), { hl: [], tip: 'Read the question first, so you read the passage <b>with a goal</b>.' });
      }, wait: 3600 },
      { line: rdAt('2 Name the question type', '  main point'), say: '<b>一番言いたいこと</b> (ichiban iitai koto) means the writer’s <b>main point</b>. Main points are usually near the end, or right after a turn.', run: function (a) {
        rdShow(X(a), { hl: [], qkey: true, tip: 'Type: <b>main point</b> (一番言いたいこと) — not a detail, not a fact from the middle.' });
      }, wait: 4000 },
      { line: rdAt('3 Read once'), say: 'Read once, sentence by sentence. Sentences 1–2 are background: before, the bus; then a decision — <b>ことにした</b>.', run: function (a) {
        rdShow(X(a), { hl: [0, 1], kw: [0, 1], gl: 1, lab: 'background', panel: 'gl', note: '以前は… <b>before</b> · ことにした <b>decided to</b> (my own choice)' });
      }, wait: 4000 },
      { line: rdAt('3 Read once'), say: 'Sentence 3 is a <b>detail</b>: the first week hurt. Details make tempting wrong options.', run: function (a) {
        rdShow(X(a), { hl: [2], gl: 2, lab: 'a detail', panel: 'gl', note: 'A detail, not the point. Watch for an option built from it.' });
      }, wait: 3600 },
      { line: rdAt('4 Mark the turn'), say: '<b>しかし</b> — a turn. What follows matters more: the writer <b>came to</b> enjoy the morning air (<b>ようになった</b>).', run: function (a) {
        rdShow(X(a), { hl: [3], kw: [2, 3], gl: 3, lab: 'the turn', panel: 'gl', note: 'しかし <b>but</b> = the story turns · ようになった <b>came to</b> = a change' });
      }, wait: 4000 },
      { line: rdAt('3 Read once'), say: '<b>今では</b> — “now”: the result of the change. Planning the day happens <b>while walking</b>; remember that.', run: function (a) {
        rdShow(X(a), { hl: [4], kw: [4], gl: 4, lab: 'now', panel: 'gl', note: '今では <b>now</b> · 〜ながら <b>while</b> doing — plans are made on the walk' });
      }, wait: 3800 },
      { line: rdAt('5 Main point', '  〜こそ'), say: 'The last sentence gives the writer’s <b>opinion</b>: <b>こそ</b> (above all) and <b>かもしれない</b> (perhaps). This is the main point.', run: function (a) {
        rdShow(X(a), { hl: [5], kw: [5, 6], gl: 5, lab: 'the main point', panel: 'gl', note: 'こそ <b>above all</b> · かもしれない <b>perhaps</b> — the writer’s own view' });
      }, wait: 4200 },
      { line: rdAt('6 Check each option', '  ✗ not in the text'), say: 'Now test <b>each</b> option against the text. Option 3 matches the last sentence; the others are not said, a detail, or the opposite.', run: function (a) {
        rdShow(X(a), { hl: [4, 5], kw: [4, 5, 6], panel: 'opt', judge: true,
          tip: '✓ 3 · ' + RD_OPT[RD_ANS][0] + '<small>いそがしい あさにも、じぶんの ための じかんを もつ ことが たいせつだ。 · isogashii asa ni mo, jibun no tame no jikan o motsu koto ga taisetsu da.</small>' });
      }, wait: 4600 },
      { line: rdAt('# Time', 'question 20 s'), say: 'Keep a time budget. This passage is <b>' + RD_LEN + '</b> characters; about <b>' + RD_TOT + '</b> seconds in all is a good practice target.', run: function (a) {
        rdShow(X(a), { hl: [], panel: 'bud', tip: 'Stuck? Choose your best answer, mark it, and <b>move on</b>. Come back if time is left.' });
      }, wait: 4000 },
      { line: rdAt('# Signal words', 'しかし・ところが', 'つまり', 'そのため', 'たとえば'), say: 'Learn the <b>signal words</b>: they tell you whether the next sentence is a turn, a summary, a result or a detail.', run: function (a) {
        rdShow(X(a), { hl: [], kw: [2, 5, 6], panel: 'sig', moral: true });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Listening strategy (text-only) ======================= */
  var lsCode = [
    '# 聴解 chōkai · listening (text-only here)',
    'No audio: read the script once, as if heard',
    '',
    '# Task questions (what to do next)',
    '1 Hear the question first',
    '2 Note keywords, not sentences',
    '3 Plans change: あ、〜の前に…',
    '4 Order words: まず・前に・てから・それから',
    '5 Already done? もう〜てあります',
    '6 Pick the FIRST thing still to do',
    '',
    '# Quick response',
    'One line, three replies, nothing printed',
    'Who does it for whom? 〜てもらえる？ → 〜ておきます',
    '',
    '# Habits',
    'Shadow the script out loud at natural speed',
    'Casual sounds: 〜てる · 〜とく · 〜ちゃう',
    'Missed a word? Let it go, keep listening'
  ];
  var lsAt = finder(lsCode, 'n3-listening');
  /* the script: speaker 0 = Mori (manager), 1 = Satō */
  var LS_WHO = [['森', 'Mori', 'blue'], ['佐藤', 'Satō', 'green']];
  var LS = [
    [0, '佐藤さん、明日の会議の資料、もうできた？', 'さとうさん、あしたの かいぎの しりょう、もう できた？', 'Satō-san, ashita no kaigi no shiryō, mō dekita?', '“Satō-san, are the papers for tomorrow’s meeting ready?”'],
    [1, 'はい、できました。今からコピーしようと思っていたところです。', 'はい、できました。いまから コピー しようと おもって いた ところです。', 'hai, dekimashita. ima kara kopī shiyō to omotte ita tokoro desu.', '“Yes. I was just about to copy them.”'],
    [0, 'あ、コピーの前に、3ページ目のグラフを新しいデータに変えてくれる？', 'あ、コピーの まえに、さんページめの グラフを あたらしい データに かえて くれる？', 'a, kopī no mae ni, san-pēji-me no gurafu o atarashii dēta ni kaete kureru?', '“Oh — before you copy them, could you update the graph on page 3 with the new data?”'],
    [1, 'わかりました。じゃ、グラフを直してから、コピーします。', 'わかりました。じゃ、グラフを なおしてから、コピー します。', 'wakarimashita. ja, gurafu o naoshite kara, kopī shimasu.', '“Sure. Then I’ll fix the graph first, and copy them after.”'],
    [0, 'うん。それから、会議室の予約もお願いね。', 'うん。それから、かいぎしつの よやくも おねがいね。', 'un. sorekara, kaigishitsu no yoyaku mo onegai ne.', '“OK. And please book the meeting room, too.”'],
    [1, '会議室は、もう予約してあります。', 'かいぎしつは、もう よやく して あります。', 'kaigishitsu wa, mō yoyaku shite arimasu.', '“The meeting room is already booked.”']
  ];
  var LS_Q = jp('佐藤さんは、このあとまず何をしますか。', 'さとうさんは、このあと まず なにを しますか。', 'Satō-san wa, kono ato mazu nani o shimasu ka.', '“What will Satō do first?”');
  var LS_OPT = [['資料をコピーする', 'copy the papers', 'after the graph'], ['グラフを直す', 'fix the graph', null],
    ['会議室を予約する', 'book the room', 'already done'], ['森さんに資料を見せる', 'show Mori the papers', 'not said']];
  if (LS_OPT.filter(function (o) { return o[2] === null; }).length !== 1 || LS_OPT[1][2] !== null) throw new Error('n3-listening: options');
  /* the to-do timeline: [label, state] state: todo / done */
  var LS_TASK = [['グラフを直す', 'fix graph', 'todo'], ['コピーする', 'copy', 'todo'], ['会議室', 'room', 'done']];
  var LS_LEFT = LS_TASK.filter(function (t) { return t[2] === 'todo'; }).length;
  if (LS_LEFT !== 2) throw new Error('n3-listening: tasks');
  /* the memo: what a good listener writes down */
  var LS_MEMO = ['コピー? <small>plan</small>', 'グラフ → コピー <small>前に</small>', '会議室 ✓ <small>もう</small>'];
  /* quick-response items: line + three replies [ja, kana, romaji, en, ok] */
  var QR = [
    { who: ['Ren', 'on a train'], line: ['すみません、この席、空いていますか。', 'すみません、この せき、あいて いますか。', 'sumimasen, kono seki, aite imasu ka.', '“Excuse me, is this seat free?”'],
      r: [['はい、どうぞ。', 'hai, dōzo.', '“Yes, go ahead.”', 1], ['いいえ、空いています。', 'iie, aite imasu.', '“No, it’s free.” — yes/no clash', 0],
        ['はい、座りました。', 'hai, suwarimashita.', '“Yes, I sat down.” — off topic', 0]] },
    { who: ['Mori', 'manager'], line: ['このメール、明日までに送っておいてもらえる？', 'この メール、あしたまでに おくって おいて もらえる？', 'kono mēru, ashita made ni okutte oite moraeru?', '“Could you send this email by tomorrow?”'],
      r: [['はい、送ってもらいます。', 'hai, okutte moraimasu.', '“I’ll have someone send it.” — wrong direction', 0],
        ['はい、明日までに送っておきます。', 'hai, ashita made ni okutte okimasu.', '“Sure, I’ll send it by tomorrow.”', 1],
        ['いいえ、送ってもいいです。', 'iie, okutte mo ii desu.', '“No, you may send it.” — does not fit', 0]] }
  ];
  QR.forEach(function (q) { if (q.r.filter(function (r) { return r[3]; }).length !== 1) throw new Error('n3-listening: quick response'); });
  var LS_ALL = ['l-strip', 'l-scr', 'l-q', 'l-memo', 'l-tl', 'l-fig', 'l-bub', 'l-rep', 'l-hab', 'l-tip', 'l-moral'];
  var lsScript = function (x, o) {
    x.t('l-strip', jp('聴解', 'ちょうかい', 'chōkai', 'listening — text-only practice: read each script once, as if you heard it'));
    range(LS.length).forEach(function (k) {
      x.on('l-l' + k, 'off', k > o.upto);
      x.on('l-l' + k, 'open', (o.open || []).indexOf(k) >= 0);
      x.on('l-l' + k, 'dim', k <= o.upto && (o.open || []).length > 0 && o.open.indexOf(k) < 0);
    });
    range(LS_MEMO.length).forEach(function (k) { x.on('l-m' + k, 'off', k >= (o.memo || 0)); });
    range(LS_OPT.length).forEach(function (k) {
      x.on('l-o' + k, 'ok', !!o.judge && LS_OPT[k][2] === null);
      x.on('l-o' + k, 'no', !!o.judge && LS_OPT[k][2] !== null);
    });
    range(LS_TASK.length).forEach(function (k) { x.on('l-t' + k, 'first', !!o.judge && k === 0); });
    x.on('l-q', 'short', o.upto >= 1);
    x.t('l-tip', o.tip || '');
    x.paint(LS_ALL, 'l-strip l-scr l-q' + (o.memo ? ' l-memo' : '') + (o.tl ? ' l-tl' : '') + (o.tip ? ' l-tip' : ''));
  };
  var lsQuick = function (x, n, judge) {
    var q = QR[n];
    x.t('l-strip', jp('即時応答', 'そくじ おうとう', 'sokuji ōtō', 'quick response — one short line, pick the natural reply'));
    x.t('l-fig-n', q.who[0]); x.t('l-fig-r', q.who[1]);
    x.t('l-bub', jp(q.line[0], q.line[1], q.line[2], q.line[3]));
    x.t('l-rep', q.r.map(function (r, k) {
      return '<div class="jn3-b-opt' + (judge ? (r[3] ? ' jn3-b-ok' : ' jn3-b-no') : '') + '"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + r[0] + '</span>' +
        '<span class="jn3-b-ro">' + r[1] + '</span>' + (judge ? '<span class="jn3-b-en">' + r[2] + '</span>' : '') + '</span></div>';
    }).join(''));
    x.paint(LS_ALL, 'l-strip l-fig l-bub l-rep l-tip');
  };
  S.push({
    level: 'adv', id: 'n3-listening', title: 'Listening Strategy', pillar: 'Listening', file: 'n3-listening.md',
    tag: 'Text-only practice: hear the question first, note keywords, track <b>changed plans</b> and <b>already-done</b> tasks, then answer.',
    code: lsCode.join('\n'),
    html: strip('l-strip', 110, 10, 580) +
      it('l-scr', 24, 62, '<div class="hd">スクリプト · script (original, text-only)</div>' + LS.map(function (l, k) {
        var w = LS_WHO[l[0]];
        return '<div id="' + P + 'l-l' + k + '" class="jn3-b-line ' + w[2] + '"><span class="jn3-b-who">' + w[0] + ' <small>' + w[1] + '</small></span>' +
          '<span class="jn3-b-say"><span class="jn3-b-jp">' + l[1] + '</span><span class="jn3-b-gl"><span class="jn3-b-kn">' + l[2] + '</span>' +
          '<span class="jn3-b-ro">' + l[3] + '</span><span class="jn3-b-en">' + l[4] + '</span></span></span></div>';
      }).join(''), { w: 470, cls: 'jn3-b-card hidden' }) +
      it('l-q', 514, 62, '<div class="jn3-b-lab">問題 · heard before the script</div>' + LS_Q +
        '<div class="jn3-b-mini">' + LS_OPT.map(function (op, k) {
          return '<div id="' + P + 'l-o' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + op[0] + '</span><span class="jn3-b-en">' + op[1] +
            '</span><i>' + (op[2] ? '✗ ' + op[2] : '✓ first') + '</i></span></div>';
        }).join('') + '</div>', { w: 262, cls: 'jn3-b-card blue jn3-b-opts hidden' }) +
      it('l-memo', 514, 344, '<div class="jn3-b-lab">メモ · your notes</div>' + LS_MEMO.map(function (m, k) {
        return '<span id="' + P + 'l-m' + k + '" class="jn3-b-memo">' + m + '</span>';
      }).join(''), { w: 262, cls: 'jn3-b-card amber hidden' }) +
      it('l-tl', 24, 312, '<div class="jn3-b-lab">Satō’s to-do list, in order</div><div class="jn3-b-tl">' + LS_TASK.map(function (t, k) {
        return '<span id="' + P + 'l-t' + k + '" class="jn3-b-task jn3-b-' + t[2] + '">' + (t[2] === 'done' ? '✓ ' : (k + 1) + ' ') + t[0] + ' <small>' + t[1] + (t[2] === 'done' ? ' · done' : '') + '</small></span>';
      }).join('<i>→</i>') + '</div>', { w: 470, cls: 'jn3-b-card green hidden' }) +
      fig('l-fig', 40, 92, 'Ren', '', 'blue') +
      it('l-bub', 130, 70, '', { w: 520, cls: 'jn3-b-bub blue hidden' }) +
      it('l-rep', 130, 190, '', { w: 646, cls: 'jn3-b-reps hidden' }) +
      it('l-hab', 24, 62, '<div class="hd">Daily listening habits (with text-only scripts)</div>' +
        '<div class="jn3-b-row"><b>シャドーイング</b><span>shadōingu · read the script <em>aloud at natural speed</em>, three times; then try without looking</span></div>' +
        '<div class="jn3-b-row"><b>メモ</b><span>memo · write <em>keywords</em> (前に, てから, もう), not sentences</span></div>' +
        '<div class="jn3-b-row"><b>〜てる · 〜とく</b><span>casual sounds: 見てる = 見ている · 送っとく = 送っておく · 忘れちゃう = 忘れてしまう</span></div>' +
        '<div class="jn3-b-row"><b>聞き逃した</b><span>kikinogashita · missed a word? <em>Let it go</em> — the point is often said again</span></div>', { w: 752, cls: 'jn3-b-card purple hidden' }) +
      it('l-tip', 24, 336, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      moral('l-moral', 'Question first · keywords, not sentences · track changes and “already done”'),
    steps: [
      { line: lsAt('# 聴解', 'No audio'), say: 'This lesson is <b>text-only</b>: read each script once, as if you heard it, then cover it. First, the <b>question</b> — in task questions it comes before the talk.', run: function (a) {
        lsScript(X(a), { upto: -1, tip: 'No audio files here. Read at speaking speed, once, without going back.' });
      }, wait: 4200 },
      { line: lsAt('1 Hear the question first'), say: 'The question says <b>まず</b> (first). So you are listening for an <b>order</b> of actions, not for every word.', run: function (a) {
        lsScript(X(a), { upto: -1, tip: 'まず mazu = <b>first</b>. Listen for the order of actions.' });
      }, wait: 3600 },
      { line: lsAt('2 Note keywords'), say: 'Mori asks about the papers. Satō was <b>about to</b> copy them (〜ようと思っていたところ). Note it — plans can change.', run: function (a) {
        lsScript(X(a), { upto: 1, open: [1], memo: 1 });
      }, wait: 4000 },
      { line: lsAt('3 Plans change'), say: '<b>あ、コピーの前に</b> — “oh, before copying”. The plan changes: the graph comes <b>before</b> the copy.', run: function (a) {
        lsScript(X(a), { upto: 2, open: [2], memo: 2 });
      }, wait: 4000 },
      { line: lsAt('4 Order words'), say: '<b>直してから、コピーします</b> confirms it: fix first, <b>then</b> copy. てから = “after doing”.', run: function (a) {
        lsScript(X(a), { upto: 3, open: [3], memo: 2 });
      }, wait: 3800 },
      { line: lsAt('5 Already done'), say: 'A new task — the room. But <b>もう予約してあります</b>: it is <b>already done</b>. A classic wrong option.', run: function (a) {
        lsScript(X(a), { upto: 5, open: [4, 5], memo: 3 });
      }, wait: 4000 },
      { line: lsAt('6 Pick the FIRST thing'), say: 'Put it in order: graph → copy; the room is done. The <b>first</b> thing Satō will do is option <b>2</b>: fix the graph.', run: function (a) {
        lsScript(X(a), { upto: 5, memo: 3, tl: true, judge: true });
      }, wait: 4400 },
      { line: lsAt('# Quick response', 'One line, three replies'), say: 'Another task type: <b>quick response</b>. One short line, three replies, nothing printed. Pick the natural reply.', run: function (a) {
        var x = X(a);
        lsQuick(x, 0, true);
        x.t('l-tip', 'いいえ + 空いています clash: “No — it’s free.” Natural answer: <b>はい、どうぞ</b>.');
      }, wait: 4200 },
      { line: lsAt('Who does it for whom'), say: '<b>送っておいてもらえる？</b> asks <b>you</b> to do it. Answer with your own action: <b>送っておきます</b> — “I’ll send it (ahead of time)”.', run: function (a) {
        var x = X(a);
        lsQuick(x, 1, true);
        x.t('l-tip', '〜てもらえる？ = “could you do it (for me)?” → reply with <b>〜ておきます</b>, your own action.');
      }, wait: 4400 },
      { line: lsAt('# Habits', 'Shadow the script', 'Casual sounds', 'Missed a word'), say: 'Build the habit: <b>shadow</b> scripts aloud, learn casual sounds (〜てる, 〜とく, 〜ちゃう), and never freeze on one missed word.', run: function (a) {
        var x = X(a);
        x.t('l-strip', jp('毎日の練習', 'まいにちの れんしゅう', 'mainichi no renshū', 'daily practice'));
        x.paint(LS_ALL, 'l-strip l-hab l-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Hearsay & guessing ======================= */
  var hsCode = [
    '# How do you know? Three sources',
    '聞 heard it · 見 it looks like · 推 from clues',
    '',
    '# そうだ ① hearsay (I heard)',
    'plain form + そうだ · 降るそうだ',
    '〜によると … そうだ · name the source',
    '',
    '# そうだ ② it looks like (I see)',
    'stem + そうだ · 降りそうだ',
    'い-adj: 高い → 高そうだ',
    'いい → よさそう · ない → なさそう',
    '',
    '# ようだ / みたいだ (my guess)',
    'clues → judgement · 降ったようだ',
    'みたいだ = casual ようだ',
    '',
    '# らしい (it seems / I hear)',
    'second-hand, a little distant · 〜らしいよ',
    'noun + らしい = typical · 春らしい',
    '',
    '# Nouns',
    '雨だそうだ · 雨のようだ · 雨みたいだ · 雨らしい'
  ];
  var hsAt = finder(hsCode, 'n3-hearsay');
  var HS_SRC = [['聞', 'heard it', 'blue'], ['見', 'it looks like', 'green'], ['推', 'guess from clues', 'amber']];
  /* the form table, generated from the base words so the patterns are visible (and checked) */
  var B = { v: '降る', vs: '降り', a: '高い', as: '高', n: '雨' };
  var HS_ROWS = [
    ['そうだ ①', 'hearsay', 'blue', [B.v + 'そうだ', B.a + 'そうだ', B.n + 'だそうだ']],
    ['そうだ ②', 'looks like', 'green', [B.vs + 'そうだ', B.as + 'そうだ', null]],
    ['ようだ', 'my guess', 'amber', [B.v + 'ようだ', B.a + 'ようだ', B.n + 'のようだ']],
    ['みたいだ', 'casual guess', 'amber', [B.v + 'みたいだ', B.a + 'みたいだ', B.n + 'みたいだ']],
    ['らしい', 'it seems', 'purple', [B.v + 'らしい', B.a + 'らしい', B.n + 'らしい']]
  ];
  var HS_RO = [['furu sō da', 'takai sō da', 'ame da sō da'], ['furisō da', 'takasō da', '✗ 雨そうだ'], ['furu yō da', 'takai yō da', 'ame no yō da'],
    ['furu mitai da', 'takai mitai da', 'ame mitai da'], ['furu rashii', 'takai rashii', 'ame rashii']];
  var HS_FLAT = HS_ROWS.map(function (r) { return r[3].map(function (c) { return c || '-'; }).join(','); }).join('|');
  if (HS_FLAT !== '降るそうだ,高いそうだ,雨だそうだ|降りそうだ,高そうだ,-|降るようだ,高いようだ,雨のようだ|降るみたいだ,高いみたいだ,雨みたいだ|降るらしい,高いらしい,雨らしい') throw new Error('n3-hearsay: form table');
  var HS_COLS = [['降る', 'furu · verb'], ['高い', 'takai · い-adj'], ['雨', 'ame · noun']];
  var HS_ALL = ['h-strip', 'h-src', 'h-ex', 'h-tab', 'h-tip', 'h-moral'];
  /* cells: list of [row, col] to show */
  var hsShow = function (x, o) {
    x.t('h-strip', jp('伝聞と推量', 'でんぶんと すいりょう', 'denbun to suiryō', 'hearsay & guessing — how do you know?'));
    range(HS_SRC.length).forEach(function (k) { x.on('h-c' + k, 'on', (o.src || []).indexOf(k) >= 0); x.on('h-c' + k, 'dim', !!o.src && o.src.length > 0 && o.src.indexOf(k) < 0); });
    var cells = {};
    (o.cells || []).forEach(function (c) { cells[c[0] + '-' + c[1]] = 1; });
    range(HS_ROWS.length).forEach(function (r) {
      x.on('h-r' + r, 'hl', (o.rows || []).indexOf(r) >= 0);
      range(3).forEach(function (c) { x.on('h-f' + r + c, 'off', !o.all && !cells[r + '-' + c]); });
    });
    x.t('h-ex', o.ex || '');
    x.t('h-tip', o.tip || '');
    x.paint(HS_ALL, 'h-strip h-src h-tab' + (o.ex ? ' h-ex' : '') + (o.tip ? ' h-tip' : '') + (o.moral ? ' h-moral' : ''));
  };
  var src = function (k, txt) { return '<div class="jn3-b-src ' + HS_SRC[k][2] + '"><b>' + HS_SRC[k][0] + '</b>' + txt + '</div>'; };
  S.push({
    level: 'adv', id: 'n3-hearsay', title: 'Hearsay & Guessing (らしい・ようだ・そうだ)', pillar: 'Grammar', file: 'n3-hearsay.md',
    tag: 'Choose by <b>how you know</b>: you heard it (そうだ), it looks that way (stem + そうだ), or you guess from clues (ようだ・みたいだ・らしい).',
    code: hsCode.join('\n'),
    html: strip('h-strip', 110, 10, 580) +
      it('h-src', 24, 64, HS_SRC.map(function (s, k) {
        return '<span id="' + P + 'h-c' + k + '" class="jn3-b-chip ' + s[2] + '"><b>' + s[0] + '</b>' + s[1] + '</span>';
      }).join(''), { w: 752, cls: 'jn3-b-chips hidden' }) +
      it('h-ex', 24, 108, '', { w: 340, cls: 'jn3-b-card hidden' }) +
      it('h-tab', 376, 108, '<div class="jn3-b-tab"><div class="jn3-b-th"><span></span>' + HS_COLS.map(function (c) {
        return '<span><b>' + c[0] + '</b><small>' + c[1] + '</small></span>';
      }).join('') + '</div>' + HS_ROWS.map(function (r, ri) {
        return '<div id="' + P + 'h-r' + ri + '" class="jn3-b-tr ' + r[2] + '"><span class="jn3-b-tl0"><b>' + r[0] + '</b><small>' + r[1] + '</small></span>' +
          r[3].map(function (c, ci) {
            return '<span id="' + P + 'h-f' + ri + ci + '" class="jn3-b-td' + (c ? '' : ' jn3-b-na') + '"><b>' + (c || '—') + '</b><small>' + HS_RO[ri][ci] + '</small></span>';
          }).join('') + '</div>';
      }).join('') + '</div>', { w: 400, cls: 'jn3-b-card jn3-b-tabc hidden' }) +
      it('h-tip', 24, 366, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      moral('h-moral', 'First ask: did I hear it, see it, or work it out? Then pick the form'),
    steps: [
      { line: hsAt('# How do you know', '聞 heard it'), say: 'All four forms soften a statement. Choose by <b>how you know</b>: you <b>heard</b> it, it <b>looks</b> that way, or you <b>reasoned</b> from clues.', run: function (a) {
        hsShow(X(a), { src: [], tip: 'Ask first: <b>how do I know this?</b> The answer picks the form.' });
      }, wait: 4000 },
      { line: hsAt('# そうだ ① hearsay', 'plain form + そうだ', '〜によると'), say: '<b>Hearsay そうだ</b>: plain form + そうだ — “I heard that…”. It often pairs with <b>〜によると</b> (according to).', run: function (a) {
        hsShow(X(a), { src: [0], rows: [0], cells: [[0, 0]],
          ex: src(0, 'from the weather forecast') + jp('天気予報によると、明日は雨が降るそうです。', 'てんき よほうに よると、あしたは あめが ふる そうです。', 'tenki yohō ni yoru to, ashita wa ame ga furu sō desu.', '“According to the forecast, it will rain tomorrow.”') });
      }, wait: 4200 },
      { line: hsAt('# そうだ ② it looks like', 'stem + そうだ'), say: '<b>Looks-like そうだ</b>: <b>stem</b> + そうだ — what you see right now, often “about to happen”.', run: function (a) {
        hsShow(X(a), { src: [1], rows: [1], cells: [[0, 0], [1, 0]],
          ex: src(1, 'looking at the sky') + jp('空が暗くなってきた。今にも雨が降りそうだ。', 'そらが くらく なって きた。いまにも あめが ふりそうだ。', 'sora ga kuraku natte kita. ima ni mo ame ga furisō da.', '“The sky has gone dark. It looks like it will rain any minute.”'),
          tip: 'Same そうだ, two meanings: <b>降る</b>そうだ (I heard) · <b>降り</b>そうだ (it looks like). The form before it decides.' });
      }, wait: 4400 },
      { line: hsAt('い-adj: 高い', 'いい → よさそう'), say: 'With い-adjectives, drop the い: 高い → <b>高そう</b>. Two exceptions: いい → <b>よさそう</b>, ない → <b>なさそう</b>.', run: function (a) {
        hsShow(X(a), { src: [1], rows: [0, 1], cells: [[0, 0], [1, 0], [0, 1], [1, 1]],
          ex: src(1, 'in a shop window') + jp('このケーキ、おいしそう！', 'この ケーキ、おいしそう！', 'kono kēki, oishisō!', '“This cake looks delicious!”') +
            '<div class="jn3-b-also">' + jp('この店、よさそうですね。', 'この みせ、よさそうですね。', 'kono mise, yosasō desu ne.', '“This shop looks good.”') + '</div>',
          tip: '高<b>い</b>そうだ = “I hear it’s expensive” · 高そうだ = “it looks expensive”.' });
      }, wait: 4400 },
      { line: hsAt('# ようだ', 'clues → judgement'), say: '<b>ようだ</b>: your own judgement from <b>clues</b>. The road is wet, so it must have rained in the night.', run: function (a) {
        hsShow(X(a), { src: [2], rows: [2], cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]],
          ex: src(2, 'clue: a wet road') + jp('道がぬれている。夜のうちに雨が降ったようだ。', 'みちが ぬれて いる。よるの うちに あめが ふった ようだ。', 'michi ga nurete iru. yoru no uchi ni ame ga futta yō da.', '“The road is wet. It seems it rained during the night.”') });
      }, wait: 4200 },
      { line: hsAt('みたいだ = casual'), say: '<b>みたいだ</b> means the same as ようだ, but it is <b>casual</b> — common in speech with friends.', run: function (a) {
        hsShow(X(a), { src: [2], rows: [3], cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1]],
          ex: src(2, 'clue: the light is on') + jp('あれ、電気がついている。だれか来たみたい。', 'あれ、でんきが ついて いる。だれか きた みたい。', 'are, denki ga tsuite iru. dareka kita mitai.', '“Huh, the light is on. Looks like someone came.”'),
          tip: 'Writing or polite speech → <b>ようです</b> · chatting with friends → <b>みたい</b>.' });
      }, wait: 4000 },
      { line: hsAt('# らしい', 'second-hand'), say: '<b>らしい</b>: “it seems / I hear” — information from <b>outside</b>, passed on with a little distance. Less direct than そうだ.', run: function (a) {
        hsShow(X(a), { src: [0, 2], rows: [4], cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [4, 1]],
          ex: src(0, 'heard around, not checked') + jp('駅前に新しいパン屋ができたらしいよ。', 'えきまえに あたらしい パンやが できた らしいよ。', 'ekimae ni atarashii pan-ya ga dekita rashii yo.', '“Apparently a new bakery has opened by the station.”') });
      }, wait: 4200 },
      { line: hsAt('# Nouns', '雨だそうだ', 'noun + らしい'), say: 'With <b>nouns</b>: 雨<b>だ</b>そうだ, 雨<b>の</b>ようだ, 雨みたいだ, 雨らしい — and no looks-like そうだ. Noun + らしい can also mean <b>typical</b>: 春らしい.', run: function (a) {
        hsShow(X(a), { src: [], all: true, rows: [],
          ex: '<div class="jn3-b-lab">らしい ② · typical of</div>' + jp('今日は春らしい暖かい日ですね。', 'きょうは はるらしい あたたかい ひですね。', 'kyō wa harurashii atatakai hi desu ne.', '“It’s a warm, spring-like day today.”'),
          tip: '✗ 雨そうだ — the looks-like そうだ does not attach to nouns. Say <b>雨が降りそうだ</b>.' });
      }, wait: 4600 },
      { line: hsAt('# How do you know', '聞 heard it'), say: 'Check yourself: <b>heard</b> it from Lin → そうだ; <b>clues</b> (red face, cough) → ようだ; <b>looks</b> sturdy → 丈夫そう.', run: function (a) {
        hsShow(X(a), { src: [0, 1, 2], all: true, rows: [0, 1, 2], moral: true,
          ex: '<div class="jn3-b-lab">Which form? · source decides</div>' +
            '<div class="jn3-b-qz">' + src(0, 'Lin told me') + '<span class="jn3-b-jp">リンさんは来月引っ越す<u>そうだ</u>。</span><span class="jn3-b-ro">rin-san wa raigetsu hikkosu sō da.</span><span class="jn3-b-en">“I hear Lin is moving next month.”</span></div>' +
            '<div class="jn3-b-qz">' + src(2, 'red face, a cough') + '<span class="jn3-b-jp">熱がある<u>ようだ</u>。</span><span class="jn3-b-ro">netsu ga aru yō da.</span><span class="jn3-b-en">“It seems they have a fever.”</span></div>' +
            '<div class="jn3-b-qz">' + src(1, 'looking at it') + '<span class="jn3-b-jp">このかばんは丈夫<u>そう</u>だ。</span><span class="jn3-b-ro">kono kaban wa jōbu sō da.</span><span class="jn3-b-en">“This bag looks sturdy.”</span></div>' });
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-reading': {
      facts: [
        ['Unofficial practice', 'the passages and questions here are original and only imitate the general style; check the official JLPT site for the real format'],
        ['Kinds of text', 'N3 reading generally uses everyday texts: short notes and notices, short essays, longer explanations, and information to search (tables, leaflets)'],
        ['一番言いたいこと', 'ichiban iitai koto · “the main point” — usually near the end, or right after しかし'],
        ['筆者 hissha', 'the writer; 筆者の考え = the writer’s opinion, not a fact from the middle'],
        ['それ / この〜', 'pointing words refer back — usually to the sentence just before']
      ],
      pitfalls: [
        'Choosing an option because it uses the same words as the passage — wrong options often copy words but change the meaning.',
        'Picking a true detail when the question asks for the main point.',
        'Reading the passage twice before looking at the question.',
        'Spending five minutes on one hard question and rushing the rest.'
      ],
      uses: [
        'Daily: read one short original or graded text (about 150–300 characters) and write its main point in one Japanese sentence.',
        'Keep a list of signal words (しかし, つまり, そのため, たとえば) with one example each.',
        'For each wrong answer, write why it was wrong: not in the text, a detail, or the opposite.'
      ],
      interview: [
        { q: 'Where is the main point of a short Japanese essay usually found?', a: 'Often in the last sentence or two, and right after a turn word like しかし or ところが. Words like こそ, 〜のではないか and 〜かもしれない often mark the writer’s view.' },
        { q: 'An option uses three words from the passage. Is it right?', a: 'Not necessarily. Wrong options often reuse words but change the meaning. Check what the passage actually says about them.' }
      ]
    },
    'n3-listening': {
      facts: [
        ['Text-only here', 'this site has no audio: practise by reading scripts at speaking speed, then shadowing them aloud'],
        ['Task types (general)', 'N3 listening generally mixes questions about what to do next, why or what the point is, short replies, and short explanations — see the official site for details'],
        ['〜ようと思っていたところ', '“I was just about to…” — a plan that may change'],
        ['〜てある', 'something has been done (and stays done): 予約してあります = it is booked'],
        ['〜ておく / 〜とく', 'do in advance; in speech 送っておく often sounds like 送っとく']
      ],
      pitfalls: [
        'Choosing the first action you hear, before the plan changes (あ、その前に…).',
        'Choosing something already done (もう〜てあります / もう〜ました).',
        'Writing full sentences in your notes and missing the next line.',
        'Freezing on one unknown word.'
      ],
      uses: [
        'Shadow one short script a day, three times, at natural speed.',
        'Practise casual sounds: 〜ている → 〜てる, 〜ておく → 〜とく, 〜てしまう → 〜ちゃう.',
        'After each practice item, write the order of actions as a mini list: ① ② ③.'
      ],
      interview: [
        { q: 'In a “what will they do first” question, what should you listen for?', a: 'Order words (まず, 前に, てから, それから), changes of plan (あ、〜の前に), and things that are already done (もう〜てあります).' },
        { q: '“このメール、送っておいてもらえる？” — what is a natural reply?', a: '“はい、送っておきます.” The speaker asks you to do it, so you answer with your own action.' }
      ]
    },
    'n3-hearsay': {
      facts: [
        ['そうだ ① hearsay', 'plain form + そうだ: 行くそうだ, 高いそうだ, 静かだそうだ, 学生だそうだ'],
        ['そうだ ② appearance', 'stem + そうだ: 行きそうだ, 高そうだ, 静かそうだ; not with nouns'],
        ['ようだ / みたいだ', 'your judgement from evidence; noun + のようだ / noun + みたいだ; な-adj + なようだ'],
        ['らしい', 'judgement from information you received; also noun + らしい = typical of (春らしい, 子どもらしい)'],
        ['Negatives', 'looks-like: 降りそうにない / 降りそうもない (it doesn’t look like it will rain)']
      ],
      pitfalls: [
        'Using the dictionary form with looks-like そうだ: ✗ 降るそうだ when you mean “it looks like rain”.',
        'Saying ✗ いいそうだ for “looks good” — it means “I hear it’s good”; looks good = よさそうだ.',
        'Attaching looks-like そうだ to a noun: ✗ 明日は雨そうだ → 明日は雨が降りそうだ.',
        'Using みたい in a formal report — use ようです.'
      ],
      uses: [
        'Passing on news: 部長によると、会議は3時からだそうです.',
        'Giving a soft judgement at work: どうやら、サーバーが止まっているようです.',
        'Reacting to what you see: 雨が降りそうだから、傘を持っていこう.'
      ],
      interview: [
        { q: 'What is the difference between 降るそうだ and 降りそうだ?', a: '降るそうだ: “I heard it will rain” (hearsay, plain form). 降りそうだ: “it looks like it will rain” (appearance, stem).' },
        { q: 'When would you choose らしい over ようだ?', a: 'らしい leans on information from outside (something you heard or read) and sounds a little distant; ようだ is your own judgement from what you observe.' }
      ]
    }
  });
})();
