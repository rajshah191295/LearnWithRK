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
    '# 読解 dokkai · 短い文章を読む',
    '1 まず問題を読む',
    '2 問題の種類を見極める',
    '  main point（一番言いたいこと）· 理由 · 「それ」が指すもの',
    '3 1 回だけ読む、1 文ずつ',
    '4 転換点に印: しかし shikashi · but',
    '5 要点: 終わり近くにあることが多い',
    '  〜こそ · 〜のではないか · 〜かもしれない',
    '6 選択肢を 1 つずつ本文と照合',
    '  ✗ 本文にない · ✗ 逆 · ✗ 細部',
    '',
    '# 時間（練習用の目安で、ルールではない）',
    '問題 20 秒 · 読む 90 秒 · 選択肢 40 秒',
    '',
    '# 合図になる言葉',
    'しかし・ところが · 逆接（話の転換）',
    'つまり · 言い換え（まとめ）',
    'そのため・だから · 結果',
    'たとえば · 例（細部）'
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
    ['バスより歩くほうが早く駅に着く。', 'Walking gets you to the station sooner than the bus.', '本文にない'],
    ['足が痛いときは、無理に歩かないほうがいい。', 'If your legs hurt, don’t force yourself to walk.', '本文にない · 細部にすぎない'],
    ['忙しい朝にも、自分のための時間を持つことが大切だ。', 'Even on busy mornings, it is important to have time for yourself.', null],
    ['一日の予定は、前の日の夜に決めておくべきだ。', 'You should plan your day the night before.', '逆 · 予定は歩きながら立てる']
  ];
  var RD_ANS = 2;
  if (RD_OPT.length !== 4 || RD_OPT[RD_ANS][2] !== null || RD_OPT.filter(function (o) { return o[2] === null; }).length !== 1) throw new Error('n3-reading: options');
  /* a practice time budget in seconds */
  var RD_BUD = [['問題', 20, 'blue'], ['本文を読む', 90, 'green'], ['選択肢を確認', 40, 'amber']];
  var RD_TOT = RD_BUD.reduce(function (s, b) { return s + b[1]; }, 0);
  if (RD_TOT !== 150) throw new Error('n3-reading: budget');
  var RD_ALL = ['r-strip', 'r-pas', 'r-q', 'r-gl', 'r-opt', 'r-bud', 'r-sig', 'r-tip', 'r-moral'];
  var rdShow = function (x, o) {
    x.t('r-strip', jp('読解', 'どっかい', 'dokkai', 'reading — まず問題、次に文章、最後にすべての選択肢を確認'));
    range(RD.length).forEach(function (k) {
      x.on('r-s' + k, 'hl', (o.hl || []).indexOf(k) >= 0);
      x.on('r-s' + k, 'dim', !!o.hl && o.hl.length > 0 && o.hl.indexOf(k) < 0);
    });
    range(RD_KW).forEach(function (k) { x.on('r-k' + k, 'on', (o.kw || []).indexOf(k) >= 0); });
    x.on('r-qt', 'on', !!o.qkey);
    x.on('r-q', 'short', !!o.panel);
    if (o.gl !== undefined) {
      var s = RD[o.gl];
      x.t('r-gl', '<div class="jn3-b-lab">文 ' + (o.gl + 1) + ' · ' + o.lab + '</div>' + jp(rdPlain(s), s.kn, s.ro, s.en) +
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
    level: 'adv', id: 'n3-reading', title: '短文読解', pillar: '読解', file: 'n3-reading.md',
    tag: 'まず<b>問題</b>を読み、転換（しかし）を追い、終わり近くの要点を見つけ、<b>すべての</b>選択肢を本文と照らし合わせます。',
    code: rdCode.join('\n'),
    html: strip('r-strip', 110, 10, 580) +
      it('r-pas', 24, 62, '<div class="hd">文章 bunshō · オリジナルの文章（' + RD_LEN + ' 字）</div><div class="jn3-b-pas">' +
        RD.map(rdSent).join('') + '</div>', { w: 360, cls: 'jn3-b-card hidden' }) +
      it('r-q', 400, 62, '<div class="jn3-b-lab">問題 mondai · question</div><div id="' + P + 'r-qt" class="jn3-b-qt">' + RD_Q + '</div>', { w: 376, cls: 'jn3-b-card blue hidden' }) +
      it('r-gl', 400, 156, '', { w: 376, cls: 'jn3-b-card green hidden' }) +
      it('r-opt', 400, 156, RD_OPT.map(function (op, k) {
        return '<div id="' + P + 'r-o' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + op[0] + '</span>' +
          '<span class="jn3-b-en">' + op[1] + '</span><i>' + (op[2] ? '✗ ' + op[2] : '✓ 要点') + '</i></span></div>';
      }).join(''), { w: 376, cls: 'jn3-b-card jn3-b-opts hidden' }) +
      it('r-bud', 400, 156, '<div class="jn3-b-lab">練習用の時間配分 · 公式のルールではない</div>' + RD_BUD.map(function (b) {
        return '<div class="jn3-b-bar ' + b[2] + '"><span>' + b[0] + '</span><i style="width:' + Math.round(b[1] / RD_TOT * 150) + 'px"></i><b>' + b[1] + ' s</b></div>';
      }).join('') + '<div class="jn3-b-tot">合計 ≈ ' + RD_TOT + ' s · 約 ' + (RD_TOT / 60) + ' 分で ' + RD_LEN + ' 字</div>', { w: 376, cls: 'jn3-b-card amber hidden' }) +
      it('r-sig', 400, 156, '<div class="jn3-b-lab">合図になる言葉 · 次に何が来るか</div>' +
        '<div class="jn3-b-row"><b>しかし・ところが</b><span>shikashi · tokoro ga — <em>転換</em>：その後に要点が来ることが多い</span></div>' +
        '<div class="jn3-b-row"><b>つまり</b><span>tsumari — <em>言い換え</em>：まとめ</span></div>' +
        '<div class="jn3-b-row"><b>そのため・だから</b><span>sono tame · dakara — <em>順接</em>：結果</span></div>' +
        '<div class="jn3-b-row"><b>たとえば</b><span>tatoeba — <em>例示</em>：細部</span></div>', { w: 376, cls: 'jn3-b-card purple hidden' }) +
      it('r-tip', 24, 352, '', { w: 360, cls: 'jn3-b-tip hidden' }) +
      moral('r-moral', 'まず問題 · 転換を追う · 要点は終わり近く · すべての選択肢を確認'),
    steps: [
      { line: rdAt('1 まず問題を読む'), say: '文章を読む前に<b>問題</b>を読みます。これで何を探せばよいかがわかります。', run: function (a) {
        rdShow(X(a), { hl: [], tip: 'まず問題を読めば、<b>目的を持って</b>文章を読めます。' });
      }, wait: 3600 },
      { line: rdAt('2 問題の種類を見極める', '  main point'), say: '<b>一番言いたいこと</b> (ichiban iitai koto) は筆者の<b>要点</b>のことです。要点はふつう終わり近く、または転換の直後にあります。', run: function (a) {
        rdShow(X(a), { hl: [], qkey: true, tip: '種類：<b>要点</b>（一番言いたいこと）。細部でも、中ほどにある事実でもありません。' });
      }, wait: 4000 },
      { line: rdAt('3 1 回だけ読む'), say: '1 回だけ、1 文ずつ読みます。1〜2 文目は背景です：以前はバス、そして決定 — <b>ことにした</b>。', run: function (a) {
        rdShow(X(a), { hl: [0, 1], kw: [0, 1], gl: 1, lab: '背景', panel: 'gl', note: '以前は… <b>before</b> · ことにした <b>decided to</b>（自分の選択）' });
      }, wait: 4000 },
      { line: rdAt('3 1 回だけ読む'), say: '3 文目は<b>細部</b>です：最初の 1 週間は足が痛かった。細部は、つい選びたくなる誤りの選択肢になります。', run: function (a) {
        rdShow(X(a), { hl: [2], gl: 2, lab: '細部', panel: 'gl', note: '細部であって、要点ではありません。これを元にした選択肢に注意。' });
      }, wait: 3600 },
      { line: rdAt('4 転換点に印'), say: '<b>しかし</b> — 転換です。その後のほうが重要です：筆者は朝の空気を楽しむ<b>ようになりました</b>（<b>ようになった</b>）。', run: function (a) {
        rdShow(X(a), { hl: [3], kw: [2, 3], gl: 3, lab: '転換', panel: 'gl', note: 'しかし <b>but</b> = 話が転換する · ようになった <b>came to</b> = 変化' });
      }, wait: 4000 },
      { line: rdAt('3 1 回だけ読む'), say: '<b>今では</b> — 「今は」：変化の結果です。その日の予定を立てるのは<b>歩きながら</b>です。覚えておきましょう。', run: function (a) {
        rdShow(X(a), { hl: [4], kw: [4], gl: 4, lab: '現在', panel: 'gl', note: '今では <b>now</b> · 〜ながら <b>while</b> doing — 予定は歩きながら立てる' });
      }, wait: 3800 },
      { line: rdAt('5 要点', '  〜こそ'), say: '最後の文は筆者の<b>意見</b>を述べています：<b>こそ</b>（何よりも）と<b>かもしれない</b>（もしかすると）。これが要点です。', run: function (a) {
        rdShow(X(a), { hl: [5], kw: [5, 6], gl: 5, lab: '要点', panel: 'gl', note: 'こそ <b>above all</b> · かもしれない <b>perhaps</b> — 筆者自身の考え' });
      }, wait: 4200 },
      { line: rdAt('6 選択肢を', '  ✗ 本文にない'), say: 'では、<b>それぞれの</b>選択肢を本文と照らし合わせましょう。選択肢 3 は最後の文と一致します。ほかは、書かれていない、細部、または逆です。', run: function (a) {
        rdShow(X(a), { hl: [4, 5], kw: [4, 5, 6], panel: 'opt', judge: true,
          tip: '✓ 3 · ' + RD_OPT[RD_ANS][0] + '<small>いそがしい あさにも、じぶんの ための じかんを もつ ことが たいせつだ。 · isogashii asa ni mo, jibun no tame no jikan o motsu koto ga taisetsu da.</small>' });
      }, wait: 4600 },
      { line: rdAt('# 時間', '問題 20 秒'), say: '時間配分を決めておきましょう。この文章は <b>' + RD_LEN + '</b> 字です。全体で約 <b>' + RD_TOT + '</b> 秒が練習の目標として適切です。', run: function (a) {
        rdShow(X(a), { hl: [], panel: 'bud', tip: '行き詰まったら？ 最善と思う答えを選んで印を付け、<b>先に進みましょう</b>。時間が余ったら戻ります。' });
      }, wait: 4000 },
      { line: rdAt('# 合図になる言葉', 'しかし・ところが', 'つまり', 'そのため', 'たとえば'), say: '<b>合図になる言葉</b>を覚えましょう：次の文が転換、まとめ、結果、細部のどれなのかを教えてくれます。', run: function (a) {
        rdShow(X(a), { hl: [], kw: [2, 5, 6], panel: 'sig', moral: true });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Listening strategy (text-only) ======================= */
  var lsCode = [
    '# 聴解 chōkai · 聴解（ここではテキストのみ）',
    '音声なし：聞いたつもりでスクリプトを 1 回読む',
    '',
    '# 課題理解（次に何をするか）',
    '1 まず問題を聞く',
    '2 キーワードをメモ（文ではなく）',
    '3 予定は変わる: あ、〜の前に…',
    '4 順序の言葉: まず・前に・てから・それから',
    '5 もう済んだ？ もう〜てあります',
    '6 最初にやるべきことを選ぶ',
    '',
    '# 即時応答',
    '1 行、3 つの応答、選択肢は印刷されない',
    '誰が誰のためにする？ 〜てもらえる？ → 〜ておきます',
    '',
    '# 習慣',
    'スクリプトをシャドーイング（自然な速さで声に出して）',
    'くだけた発音: 〜てる · 〜とく · 〜ちゃう',
    '聞き逃した？ 気にせず聞き続ける'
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
  var LS_OPT = [['資料をコピーする', 'copy the papers', 'グラフの後'], ['グラフを直す', 'fix the graph', null],
    ['会議室を予約する', 'book the room', 'もう済んでいる'], ['森さんに資料を見せる', 'show Mori the papers', '言っていない']];
  if (LS_OPT.filter(function (o) { return o[2] === null; }).length !== 1 || LS_OPT[1][2] !== null) throw new Error('n3-listening: options');
  /* the to-do timeline: [label, state] state: todo / done */
  var LS_TASK = [['グラフを直す', 'fix graph', 'todo'], ['コピーする', 'copy', 'todo'], ['会議室', 'room', 'done']];
  var LS_LEFT = LS_TASK.filter(function (t) { return t[2] === 'todo'; }).length;
  if (LS_LEFT !== 2) throw new Error('n3-listening: tasks');
  /* the memo: what a good listener writes down */
  var LS_MEMO = ['コピー? <small>予定</small>', 'グラフ → コピー <small>前に</small>', '会議室 ✓ <small>もう</small>'];
  /* quick-response items: line + three replies [ja, kana, romaji, en, ok] */
  var QR = [
    { who: ['Ren', '電車で'], line: ['すみません、この席、空いていますか。', 'すみません、この せき、あいて いますか。', 'sumimasen, kono seki, aite imasu ka.', '“Excuse me, is this seat free?”'],
      r: [['はい、どうぞ。', 'hai, dōzo.', '“Yes, go ahead.”', 1], ['いいえ、空いています。', 'iie, aite imasu.', '“No, it’s free.” — はい/いいえの食い違い', 0],
        ['はい、座りました。', 'hai, suwarimashita.', '“Yes, I sat down.” — 話題がずれている', 0]] },
    { who: ['Mori', '上司'], line: ['このメール、明日までに送っておいてもらえる？', 'この メール、あしたまでに おくって おいて もらえる？', 'kono mēru, ashita made ni okutte oite moraeru?', '“Could you send this email by tomorrow?”'],
      r: [['はい、送ってもらいます。', 'hai, okutte moraimasu.', '“I’ll have someone send it.” — 方向が逆', 0],
        ['はい、明日までに送っておきます。', 'hai, ashita made ni okutte okimasu.', '“Sure, I’ll send it by tomorrow.”', 1],
        ['いいえ、送ってもいいです。', 'iie, okutte mo ii desu.', '“No, you may send it.” — 合わない', 0]] }
  ];
  QR.forEach(function (q) { if (q.r.filter(function (r) { return r[3]; }).length !== 1) throw new Error('n3-listening: quick response'); });
  var LS_ALL = ['l-strip', 'l-scr', 'l-q', 'l-memo', 'l-tl', 'l-fig', 'l-bub', 'l-rep', 'l-hab', 'l-tip', 'l-moral'];
  var lsScript = function (x, o) {
    x.t('l-strip', jp('聴解', 'ちょうかい', 'chōkai', 'listening — テキストのみの練習：聞いたつもりで各スクリプトを 1 回読む'));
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
    x.t('l-strip', jp('即時応答', 'そくじ おうとう', 'sokuji ōtō', 'quick response — 短い 1 行を聞き、自然な応答を選ぶ'));
    x.t('l-fig-n', q.who[0]); x.t('l-fig-r', q.who[1]);
    x.t('l-bub', jp(q.line[0], q.line[1], q.line[2], q.line[3]));
    x.t('l-rep', q.r.map(function (r, k) {
      return '<div class="jn3-b-opt' + (judge ? (r[3] ? ' jn3-b-ok' : ' jn3-b-no') : '') + '"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + r[0] + '</span>' +
        '<span class="jn3-b-ro">' + r[1] + '</span>' + (judge ? '<span class="jn3-b-en">' + r[2] + '</span>' : '') + '</span></div>';
    }).join(''));
    x.paint(LS_ALL, 'l-strip l-fig l-bub l-rep l-tip');
  };
  S.push({
    level: 'adv', id: 'n3-listening', title: '聴解の戦略', pillar: '聴解', file: 'n3-listening.md',
    tag: 'テキストのみの練習：まず問題を聞き、キーワードをメモし、<b>変わった予定</b>と<b>もう済んだ</b>作業を追ってから答えます。',
    code: lsCode.join('\n'),
    html: strip('l-strip', 110, 10, 580) +
      it('l-scr', 24, 62, '<div class="hd">スクリプト · script（オリジナル、テキストのみ）</div>' + LS.map(function (l, k) {
        var w = LS_WHO[l[0]];
        return '<div id="' + P + 'l-l' + k + '" class="jn3-b-line ' + w[2] + '"><span class="jn3-b-who">' + w[0] + ' <small>' + w[1] + '</small></span>' +
          '<span class="jn3-b-say"><span class="jn3-b-jp">' + l[1] + '</span><span class="jn3-b-gl"><span class="jn3-b-kn">' + l[2] + '</span>' +
          '<span class="jn3-b-ro">' + l[3] + '</span><span class="jn3-b-en">' + l[4] + '</span></span></span></div>';
      }).join(''), { w: 470, cls: 'jn3-b-card hidden' }) +
      it('l-q', 514, 62, '<div class="jn3-b-lab">問題 · スクリプトの前に聞く</div>' + LS_Q +
        '<div class="jn3-b-mini">' + LS_OPT.map(function (op, k) {
          return '<div id="' + P + 'l-o' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + op[0] + '</span><span class="jn3-b-en">' + op[1] +
            '</span><i>' + (op[2] ? '✗ ' + op[2] : '✓ 最初にすること') + '</i></span></div>';
        }).join('') + '</div>', { w: 262, cls: 'jn3-b-card blue jn3-b-opts hidden' }) +
      it('l-memo', 514, 344, '<div class="jn3-b-lab">メモ · 自分のメモ</div>' + LS_MEMO.map(function (m, k) {
        return '<span id="' + P + 'l-m' + k + '" class="jn3-b-memo">' + m + '</span>';
      }).join(''), { w: 262, cls: 'jn3-b-card amber hidden' }) +
      it('l-tl', 24, 312, '<div class="jn3-b-lab">Satō のやることリスト（順番どおり）</div><div class="jn3-b-tl">' + LS_TASK.map(function (t, k) {
        return '<span id="' + P + 'l-t' + k + '" class="jn3-b-task jn3-b-' + t[2] + '">' + (t[2] === 'done' ? '✓ ' : (k + 1) + ' ') + t[0] + ' <small>' + t[1] + (t[2] === 'done' ? ' · 済み' : '') + '</small></span>';
      }).join('<i>→</i>') + '</div>', { w: 470, cls: 'jn3-b-card green hidden' }) +
      fig('l-fig', 40, 92, 'Ren', '', 'blue') +
      it('l-bub', 130, 70, '', { w: 520, cls: 'jn3-b-bub blue hidden' }) +
      it('l-rep', 130, 190, '', { w: 646, cls: 'jn3-b-reps hidden' }) +
      it('l-hab', 24, 62, '<div class="hd">毎日の聴解の習慣（テキストのみのスクリプトで）</div>' +
        '<div class="jn3-b-row"><b>シャドーイング</b><span>shadōingu · スクリプトを<em>自然な速さで声に出して</em> 3 回読む。その後、見ずに挑戦</span></div>' +
        '<div class="jn3-b-row"><b>メモ</b><span>memo · 文ではなく<em>キーワード</em>（前に, てから, もう）を書く</span></div>' +
        '<div class="jn3-b-row"><b>〜てる · 〜とく</b><span>くだけた発音：見てる = 見ている · 送っとく = 送っておく · 忘れちゃう = 忘れてしまう</span></div>' +
        '<div class="jn3-b-row"><b>聞き逃した</b><span>kikinogashita · 聞き逃した？ <em>気にしない</em>。要点は繰り返されることが多い</span></div>', { w: 752, cls: 'jn3-b-card purple hidden' }) +
      it('l-tip', 24, 336, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      moral('l-moral', 'まず問題 · 文ではなくキーワード · 変更と「もう済んだ」を追う'),
    steps: [
      { line: lsAt('# 聴解', '音声なし'), say: 'このレッスンは<b>テキストのみ</b>です：聞いたつもりで各スクリプトを 1 回読み、それから隠します。まずは<b>問題</b>です。課題理解では、問題は会話の前に流れます。', run: function (a) {
        lsScript(X(a), { upto: -1, tip: 'ここには音声ファイルはありません。話す速さで、1 回だけ、戻らずに読みましょう。' });
      }, wait: 4200 },
      { line: lsAt('1 まず問題を聞く'), say: '問題に<b>まず</b>とあります。だから、すべての言葉ではなく、動作の<b>順番</b>を聞き取ります。', run: function (a) {
        lsScript(X(a), { upto: -1, tip: 'まず mazu = <b>first</b>。動作の順番を聞き取りましょう。' });
      }, wait: 3600 },
      { line: lsAt('2 キーワードをメモ'), say: 'Mori が資料について尋ねます。Satō はちょうどコピーを<b>しようとしていた</b>ところです（〜ようと思っていたところ）。メモしておきましょう。予定は変わることがあります。', run: function (a) {
        lsScript(X(a), { upto: 1, open: [1], memo: 1 });
      }, wait: 4000 },
      { line: lsAt('3 予定は変わる'), say: '<b>あ、コピーの前に</b> — 「あ、コピーする前に」。予定が変わります：グラフがコピーの<b>前</b>に来ます。', run: function (a) {
        lsScript(X(a), { upto: 2, open: [2], memo: 2 });
      }, wait: 4000 },
      { line: lsAt('4 順序の言葉'), say: '<b>直してから、コピーします</b>で確定します：まず直し、<b>それから</b>コピー。てから = 「〜した後で」。', run: function (a) {
        lsScript(X(a), { upto: 3, open: [3], memo: 2 });
      }, wait: 3800 },
      { line: lsAt('5 もう済んだ'), say: '新しい作業、会議室です。でも<b>もう予約してあります</b>：<b>もう済んでいます</b>。典型的な誤りの選択肢です。', run: function (a) {
        lsScript(X(a), { upto: 5, open: [4, 5], memo: 3 });
      }, wait: 4000 },
      { line: lsAt('6 最初に'), say: '順番に並べます：グラフ → コピー。会議室は済み。Satō が<b>最初に</b>することは選択肢 <b>2</b>：グラフを直す、です。', run: function (a) {
        lsScript(X(a), { upto: 5, memo: 3, tl: true, judge: true });
      }, wait: 4400 },
      { line: lsAt('# 即時応答', '1 行、3 つの応答'), say: 'もう 1 つの問題形式：<b>即時応答</b>。短い 1 行に 3 つの応答があり、選択肢は印刷されていません。自然な応答を選びます。', run: function (a) {
        var x = X(a);
        lsQuick(x, 0, true);
        x.t('l-tip', 'いいえ + 空いています は食い違い：“No — it’s free.” 自然な答えは <b>はい、どうぞ</b>。');
      }, wait: 4200 },
      { line: lsAt('誰が誰のために'), say: '<b>送っておいてもらえる？</b>は<b>あなた</b>にしてほしいという依頼です。自分の行動で答えます：<b>送っておきます</b> — 「（前もって）送っておきます」。', run: function (a) {
        var x = X(a);
        lsQuick(x, 1, true);
        x.t('l-tip', '〜てもらえる？ = 「（私のために）〜してくれる？」→ 自分の行動として <b>〜ておきます</b> で答える。');
      }, wait: 4400 },
      { line: lsAt('# 習慣', 'スクリプトをシャドーイング', 'くだけた発音', '聞き逃した'), say: '習慣にしましょう：スクリプトを声に出して<b>シャドーイング</b>し、くだけた発音（〜てる、〜とく、〜ちゃう）を覚え、聞き逃した 1 語で固まらないこと。', run: function (a) {
        var x = X(a);
        x.t('l-strip', jp('毎日の練習', 'まいにちの れんしゅう', 'mainichi no renshū', 'daily practice'));
        x.paint(LS_ALL, 'l-strip l-hab l-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Hearsay & guessing ======================= */
  var hsCode = [
    '# どうやって知った？ 3 つの情報源',
    '聞 聞いた · 見 見た感じ · 推 手がかりから',
    '',
    '# そうだ ① 伝聞（聞いた）',
    '普通形 + そうだ · 降るそうだ',
    '〜によると … そうだ · 情報源を示す',
    '',
    '# そうだ ② 様態（見てそう思う）',
    '連用形・語幹 + そうだ · 降りそうだ',
    'い-adj: 高い → 高そうだ',
    'いい → よさそう · ない → なさそう',
    '',
    '# ようだ / みたいだ（自分の推量）',
    '手がかり → 判断 · 降ったようだ',
    'みたいだ = くだけた言い方の ようだ',
    '',
    '# らしい（〜ようだ / 〜と聞いた）',
    'second-hand（伝え聞き）、少し距離を置く · 〜らしいよ',
    '名詞 + らしい = 典型 · 春らしい',
    '',
    '# 名詞',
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
    x.t('h-strip', jp('伝聞と推量', 'でんぶんと すいりょう', 'denbun to suiryō', 'hearsay & guessing — どうやって知ったか？'));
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
    level: 'adv', id: 'n3-hearsay', title: '伝聞と推量（らしい・ようだ・そうだ）', pillar: '文法', file: 'n3-hearsay.md',
    tag: '<b>どうやって知ったか</b>で選びます：聞いた（そうだ）、そう見える（連用形・語幹 + そうだ）、手がかりから推測する（ようだ・みたいだ・らしい）。',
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
      moral('h-moral', 'まず考える：聞いたのか、見たのか、推測したのか？ それから形を選ぶ'),
    steps: [
      { line: hsAt('# どうやって知った', '聞 聞いた'), say: '4 つの形はどれも断定を和らげます。<b>どうやって知ったか</b>で選びましょう：<b>聞いた</b>のか、そう<b>見える</b>のか、手がかりから<b>推理した</b>のか。', run: function (a) {
        hsShow(X(a), { src: [], tip: 'まず考えます：<b>どうやってこれを知った？</b> その答えで形が決まります。' });
      }, wait: 4000 },
      { line: hsAt('# そうだ ① 伝聞', '普通形 + そうだ', '〜によると'), say: '<b>伝聞の そうだ</b>：普通形 + そうだ — 「〜と聞いた」。<b>〜によると</b>（〜によれば）とよく一緒に使われます。', run: function (a) {
        hsShow(X(a), { src: [0], rows: [0], cells: [[0, 0]],
          ex: src(0, '天気予報から') + jp('天気予報によると、明日は雨が降るそうです。', 'てんき よほうに よると、あしたは あめが ふる そうです。', 'tenki yohō ni yoru to, ashita wa ame ga furu sō desu.', '“According to the forecast, it will rain tomorrow.”') });
      }, wait: 4200 },
      { line: hsAt('# そうだ ② 様態', '連用形・語幹 + そうだ'), say: '<b>様態の そうだ</b>：<b>連用形・語幹</b> + そうだ — 今見ているもの。「今にも起きそう」という意味になることが多いです。', run: function (a) {
        hsShow(X(a), { src: [1], rows: [1], cells: [[0, 0], [1, 0]],
          ex: src(1, '空を見て') + jp('空が暗くなってきた。今にも雨が降りそうだ。', 'そらが くらく なって きた。いまにも あめが ふりそうだ。', 'sora ga kuraku natte kita. ima ni mo ame ga furisō da.', '“The sky has gone dark. It looks like it will rain any minute.”'),
          tip: '同じ そうだ でも意味は 2 つ：<b>降る</b>そうだ（聞いた）· <b>降り</b>そうだ（そう見える）。前に来る形で決まります。' });
      }, wait: 4400 },
      { line: hsAt('い-adj: 高い', 'いい → よさそう'), say: 'い形容詞は い を取ります：高い → <b>高そう</b>。例外が 2 つあります：いい → <b>よさそう</b>、ない → <b>なさそう</b>。', run: function (a) {
        hsShow(X(a), { src: [1], rows: [0, 1], cells: [[0, 0], [1, 0], [0, 1], [1, 1]],
          ex: src(1, '店のショーウィンドウで') + jp('このケーキ、おいしそう！', 'この ケーキ、おいしそう！', 'kono kēki, oishisō!', '“This cake looks delicious!”') +
            '<div class="jn3-b-also">' + jp('この店、よさそうですね。', 'この みせ、よさそうですね。', 'kono mise, yosasō desu ne.', '“This shop looks good.”') + '</div>',
          tip: '高<b>い</b>そうだ = “I hear it’s expensive” · 高そうだ = “it looks expensive”.' });
      }, wait: 4400 },
      { line: hsAt('# ようだ', '手がかり → 判断'), say: '<b>ようだ</b>：<b>手がかり</b>に基づく自分の判断です。道がぬれているので、夜のうちに雨が降ったに違いありません。', run: function (a) {
        hsShow(X(a), { src: [2], rows: [2], cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]],
          ex: src(2, '手がかり：ぬれた道') + jp('道がぬれている。夜のうちに雨が降ったようだ。', 'みちが ぬれて いる。よるの うちに あめが ふった ようだ。', 'michi ga nurete iru. yoru no uchi ni ame ga futta yō da.', '“The road is wet. It seems it rained during the night.”') });
      }, wait: 4200 },
      { line: hsAt('みたいだ = くだけた'), say: '<b>みたいだ</b>は ようだ と同じ意味ですが、<b>くだけた</b>言い方で、友だちとの会話でよく使われます。', run: function (a) {
        hsShow(X(a), { src: [2], rows: [3], cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1]],
          ex: src(2, '手がかり：電気がついている') + jp('あれ、電気がついている。だれか来たみたい。', 'あれ、でんきが ついて いる。だれか きた みたい。', 'are, denki ga tsuite iru. dareka kita mitai.', '“Huh, the light is on. Looks like someone came.”'),
          tip: '書き言葉や丁寧な会話 → <b>ようです</b> · 友だちとのおしゃべり → <b>みたい</b>。' });
      }, wait: 4000 },
      { line: hsAt('# らしい', 'second-hand'), say: '<b>らしい</b>：「〜ようだ / 〜と聞いた」— <b>外から</b>の情報を、少し距離を置いて伝えます。そうだ ほど直接的ではありません。', run: function (a) {
        hsShow(X(a), { src: [0, 2], rows: [4], cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [4, 1]],
          ex: src(0, '周りから聞いた、未確認') + jp('駅前に新しいパン屋ができたらしいよ。', 'えきまえに あたらしい パンやが できた らしいよ。', 'ekimae ni atarashii pan-ya ga dekita rashii yo.', '“Apparently a new bakery has opened by the station.”') });
      }, wait: 4200 },
      { line: hsAt('# 名詞', '雨だそうだ', '名詞 + らしい'), say: '<b>名詞</b>の場合：雨<b>だ</b>そうだ、雨<b>の</b>ようだ、雨みたいだ、雨らしい。様態の そうだ は使えません。名詞 + らしい は<b>典型</b>の意味にもなります：春らしい。', run: function (a) {
        hsShow(X(a), { src: [], all: true, rows: [],
          ex: '<div class="jn3-b-lab">らしい ② · 典型</div>' + jp('今日は春らしい暖かい日ですね。', 'きょうは はるらしい あたたかい ひですね。', 'kyō wa harurashii atatakai hi desu ne.', '“It’s a warm, spring-like day today.”'),
          tip: '✗ 雨そうだ — 様態の そうだ は名詞に付きません。<b>雨が降りそうだ</b>と言います。' });
      }, wait: 4600 },
      { line: hsAt('# どうやって知った', '聞 聞いた'), say: '確認しましょう：Lin から<b>聞いた</b> → そうだ、<b>手がかり</b>（赤い顔、せき）→ ようだ、丈夫に<b>見える</b> → 丈夫そう。', run: function (a) {
        hsShow(X(a), { src: [0, 1, 2], all: true, rows: [0, 1, 2], moral: true,
          ex: '<div class="jn3-b-lab">どの形？ · 情報源で決まる</div>' +
            '<div class="jn3-b-qz">' + src(0, 'Lin から聞いた') + '<span class="jn3-b-jp">リンさんは来月引っ越す<u>そうだ</u>。</span><span class="jn3-b-ro">rin-san wa raigetsu hikkosu sō da.</span><span class="jn3-b-en">“I hear Lin is moving next month.”</span></div>' +
            '<div class="jn3-b-qz">' + src(2, '赤い顔、せき') + '<span class="jn3-b-jp">熱がある<u>ようだ</u>。</span><span class="jn3-b-ro">netsu ga aru yō da.</span><span class="jn3-b-en">“It seems they have a fever.”</span></div>' +
            '<div class="jn3-b-qz">' + src(1, '見た感じ') + '<span class="jn3-b-jp">このかばんは丈夫<u>そう</u>だ。</span><span class="jn3-b-ro">kono kaban wa jōbu sō da.</span><span class="jn3-b-en">“This bag looks sturdy.”</span></div>' });
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-reading': {
      facts: [
        ['非公式の練習', 'ここの文章と問題はオリジナルで、一般的な形式をまねているだけです。実際の形式は JLPT 公式サイトで確認してください'],
        ['文章の種類', 'N3 の読解では一般に日常的な文章が使われる：短いメモやお知らせ、短いエッセイ、長めの説明文、情報検索（表、チラシ）'],
        ['一番言いたいこと', 'ichiban iitai koto · 「要点」。ふつうは終わり近く、または しかし の直後にある'],
        ['筆者 hissha', '筆者。筆者の考え = 筆者の意見であり、中ほどにある事実ではない'],
        ['それ / この〜', '指示語は前の内容を指す。ふつうは直前の文']
      ],
      pitfalls: [
        '本文と同じ言葉が使われているという理由で選択肢を選ぶ。誤りの選択肢は言葉をまねつつ意味を変えていることが多い。',
        '問題が要点を尋ねているのに、正しい細部を選ぶ。',
        '問題を見る前に文章を 2 回読む。',
        '難しい 1 問に 5 分かけて、残りを急いで解く。'
      ],
      uses: [
        '毎日：オリジナルまたは学習者向けの短い文章（約 150〜300 字）を 1 つ読み、その要点を日本語 1 文で書く。',
        '合図になる言葉（しかし, つまり, そのため, たとえば）の一覧を作り、それぞれに例を 1 つ付ける。',
        '間違えた答えごとに、なぜ誤りなのかを書く：本文にない、細部、または逆。'
      ],
      interview: [
        { q: '日本語の短いエッセイの要点は、ふつうどこにありますか？', a: '多くは最後の 1〜2 文と、しかし や ところが のような転換の言葉の直後です。こそ、〜のではないか、〜かもしれない のような言葉が筆者の考えを示すことがよくあります。' },
        { q: 'ある選択肢に本文の言葉が 3 つ使われています。それは正解ですか？', a: '必ずしもそうではありません。誤りの選択肢は言葉を再利用しながら意味を変えていることがよくあります。本文がその言葉について実際に何と言っているかを確認しましょう。' }
      ]
    },
    'n3-listening': {
      facts: [
        ['ここではテキストのみ', 'このサイトには音声がない。話す速さでスクリプトを読み、その後声に出してシャドーイングして練習する'],
        ['問題の種類（一般）', 'N3 の聴解では一般に、次に何をするか、理由や要点は何か、短い応答、短い説明についての問題が混ざる。詳しくは公式サイトを参照'],
        ['〜ようと思っていたところ', '「ちょうど〜しようと思っていた」：変わるかもしれない予定'],
        ['〜てある', '何かがされていて（その状態が続いている）：予約してあります = 予約済み'],
        ['〜ておく / 〜とく', '前もってする。話し言葉では 送っておく がよく 送っとく のように聞こえる']
      ],
      pitfalls: [
        '予定が変わる前に聞いた最初の動作を選ぶ（あ、その前に…）。',
        'もう済んだことを選ぶ（もう〜てあります / もう〜ました）。',
        'メモに完全な文を書いて、次の行を聞き逃す。',
        '知らない 1 語で固まる。'
      ],
      uses: [
        '短いスクリプトを 1 日 1 つ、自然な速さで 3 回シャドーイングする。',
        'くだけた発音を練習する：〜ている → 〜てる、〜ておく → 〜とく、〜てしまう → 〜ちゃう。',
        '練習問題のたびに、動作の順番を小さなリストにして書く：① ② ③。'
      ],
      interview: [
        { q: '「最初に何をするか」の問題では、何を聞き取るべきですか？', a: '順序の言葉（まず, 前に, てから, それから）、予定の変更（あ、〜の前に）、もう済んだこと（もう〜てあります）です。' },
        { q: '「このメール、送っておいてもらえる？」に対する自然な応答は何ですか？', a: '「はい、送っておきます。」 相手はあなたにしてほしいと頼んでいるので、自分の行動で答えます。' }
      ]
    },
    'n3-hearsay': {
      facts: [
        ['そうだ ① 伝聞', '普通形 + そうだ：行くそうだ, 高いそうだ, 静かだそうだ, 学生だそうだ'],
        ['そうだ ② 様態', '連用形・語幹 + そうだ：行きそうだ, 高そうだ, 静かそうだ。名詞には付かない'],
        ['ようだ / みたいだ', '証拠に基づく自分の判断。名詞 + のようだ / 名詞 + みたいだ、な形容詞 + なようだ'],
        ['らしい', '受け取った情報に基づく判断。名詞 + らしい = 〜に典型的（春らしい, 子どもらしい）の意味もある'],
        ['否定形', '様態：降りそうにない / 降りそうもない (it doesn’t look like it will rain)']
      ],
      pitfalls: [
        '様態の そうだ に辞書形を使う：“it looks like rain” の意味で ✗ 降るそうだ。',
        '“looks good” の意味で ✗ いいそうだ と言う。これは「いいと聞いた」の意味になる。looks good = よさそうだ。',
        '様態の そうだ を名詞に付ける：✗ 明日は雨そうだ → 明日は雨が降りそうだ。',
        '改まった報告で みたい を使う。ようです を使う。'
      ],
      uses: [
        'ニュースを伝える：部長によると、会議は3時からだそうです。',
        '職場で柔らかく判断を伝える：どうやら、サーバーが止まっているようです。',
        '見たものに反応する：雨が降りそうだから、傘を持っていこう。'
      ],
      interview: [
        { q: '降るそうだ と 降りそうだ の違いは何ですか？', a: '降るそうだ：“I heard it will rain”（伝聞、普通形）。降りそうだ：“it looks like it will rain”（様態、連用形）。' },
        { q: 'ようだ ではなく らしい を選ぶのはどんなときですか？', a: 'らしい は外からの情報（聞いたり読んだりしたこと）に基づき、少し距離のある言い方です。ようだ は自分が観察したことに基づく判断です。' }
      ]
    }
  });
})();
