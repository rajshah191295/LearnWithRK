/* JLPT N1 (original practice) track — Foundations (level 'core'): formal written grammar, emphasis & extremes,
 * abstract vocabulary. Unofficial practice: every sentence here is original and is not taken from any
 * JLPT paper or published book. Grammar points themselves are general knowledge.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is shown with a kana or Hepburn reading and an English meaning. Names are fictional.
 * CSS: core.css (every class and id prefixed jn1-a-; shared with intermediate.js). */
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
        if (hit < 0) throw new Error('jlpt-n1 ' + name + ': note line not found: ' + arguments[k]);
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
  /* a phrase: Japanese, reading, English */
  var jp = function (j, r, e) {
    return '<span class="jn1-a-jp">' + j + '</span>' + (r ? '<span class="jn1-a-ro">' + r + '</span>' : '') + (e ? '<span class="jn1-a-en">' + e + '</span>' : '');
  };
  var row = function (j, r, e, cls) { return '<div class="jn1-a-row ' + (cls || '') + '">' + jp(j, r, e) + '</div>'; };
  var strip = function (id) { return I(id, 110, 10, '', { w: 580, cls: 'jn1-a-strip purple hidden' }); };
  /* a grammar point card body: { hd, m, f, ex: [[j, r, e]], n } */
  var point = function (p) {
    return '<div class="hd">' + p.hd + '</div>' +
      (p.m ? '<div class="jn1-a-mean">' + p.m + '</div>' : '') +
      (p.f ? '<div class="jn1-a-form">' + p.f + '</div>' : '') +
      p.ex.map(function (e) { return row(e[0], e[1], e[2], e[3]); }).join('') +
      (p.n ? '<div class="jn1-a-note">' + p.n + '</div>' : '');
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="jn1-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jn1-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="jn1-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jn1-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="jn1-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jn1-a-mo jn1-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jn1-a-mo jn1-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jn1-a-mo jn1-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'jn1-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'jn1-a-hap jn1-a-sad'); if (m) a.add(id, 'jn1-a-' + m); };

  var S = [];

  /* ======================= 1. Formal written grammar ======================= */
  var fmCode = [
    '# 書き言葉 kakikotoba · formal written style',
    'Unofficial original practice (not JLPT items)',
    'For reports, essays, editorials, notices',
    'Not for chat, speeches or casual email',
    '',
    '# 1. である調 de-aru style',
    'だ・です → である',
    '〜のだ → 〜のである',
    '〜だろう → 〜であろう',
    '',
    '# 2. 連用中止形 · the stem as a comma',
    '〜て、→ stem、: 収集し、分析した',
    '〜ないで → 〜ず(に): 確認せず',
    '〜くて → 〜く: 費用が高く、',
    'Native verb → kango: 集める → 収集する',
    '',
    '# 3. 〜べく · in order to (with resolve)',
    'dict. form + べく: 究明すべく',
    'する → すべく (するべく also seen)',
    'Never before a request: ✗べく、来てください',
    '',
    '# 4. 〜をもって · as of / by means of',
    '本日をもって終了する (as of today)',
    '書面をもって通知する (in writing)',
    '',
    '# 5. 〜に即して · in line with (facts, rules)',
    '実態に即して判断する',
    'Plans and wishes take に沿って instead',
    '',
    '# 6. 〜いかん · depending on',
    '結果いかんでは… (depending on the result)',
    '理由のいかんを問わず (whatever the reason)',
    '',
    '# Check: one register per text',
    'Notices to customers: ます + formal words',
    'Essays and reports: である throughout'
  ];
  var fmAt = finder(fmCode, 'n1-formal');
  /* each step: strip [j, r, e]; spoken rows [j, r]; written rows [j, r, e] (<mark> = changed part); pattern tag */
  var FM = [
    { st: ['話し言葉 → 書き言葉', 'hanashikotoba → kakikotoba', 'spoken → written: same meaning, different register'],
      sp: [['今日で終わりです。', 'kyō de owari desu']],
      wr: [['本日<mark>をもって</mark>終了<mark>する</mark>。', 'honjitsu o motte shūryō suru', '“It ends as of today.”']],
      pat: 'same message · new grammar + kango words', t: 'gray' },
    { st: ['である調', 'de-aru chō', 'the plain written style of essays and reports'],
      sp: [['問題は時間なんです。', 'mondai wa jikan nan desu'], ['大きな課題だろう。', 'ōkina kadai darō']],
      wr: [['問題は時間<mark>なのである</mark>。', 'mondai wa jikan na no de aru', '“The problem is time.”'],
        ['大きな課題<mark>であろう</mark>。', 'ōkina kadai de arō', '“It is probably a major issue.”']],
      pat: 'だ・です → である · だろう → であろう', t: 'blue' },
    { st: ['連用中止形', 'ren’yō chūshikei', 'the verb stem used as a comma'],
      sp: [['データを集めて、分析しました。', 'dēta o atsumete, bunseki shimashita'], ['確認しないで公開した。', 'kakunin shinaide kōkai shita']],
      wr: [['データを<mark>収集し、</mark>分析した。', 'dēta o shūshū shi, bunseki shita', '“The data was collected and analysed.”'],
        ['確認<mark>せず</mark>公開した。', 'kakunin sezu kōkai shita', '“It was published without being checked.”']],
      pat: '〜て、→ stem、 · 〜ないで → 〜ず', t: 'blue' },
    { st: ['〜べく', 'beku', 'in order to — purpose with resolve'],
      sp: [['原因を調べるために、チームを作った。', 'gen’in o shiraberu tame ni, chīmu o tsukutta']],
      wr: [['原因を究明<mark>すべく</mark>、調査チームが発足した。', 'gen’in o kyūmei subeku, chōsa chīmu ga hossoku shita', '“A team was set up to get to the bottom of the cause.”'],
        ['✗ 参加すべく、申し込んでください。', 'sanka subeku, mōshikonde kudasai', 'never before a request or command', 'jn1-a-bad']],
      pat: 'dict. form + べく · する → すべく', t: 'purple' },
    { st: ['〜をもって', 'o motte', 'as of (an end point) · by means of'],
      sp: [['今日で受付を終わります。', 'kyō de uketsuke o owarimasu'], ['手紙でお知らせします。', 'tegami de oshirase shimasu']],
      wr: [['本日<mark>をもって</mark>受付を終了いたします。', 'honjitsu o motte uketsuke o shūryō itashimasu', '“Applications close as of today.”'],
        ['書面<mark>をもって</mark>通知する。', 'shomen o motte tsūchi suru', '“Notice will be given in writing.”']],
      pat: 'time → as of · means → by', t: 'purple' },
    { st: ['〜に即して', 'ni sokushite', 'in line with facts or rules'],
      sp: [['実際の状況に合わせて判断する。', 'jissai no jōkyō ni awasete handan suru']],
      wr: [['実態<mark>に即して</mark>判断する。', 'jittai ni sokushite handan suru', '“Judge in line with the actual situation.”'],
        ['規則<mark>に即した</mark>対応', 'kisoku ni sokushita taiō', '“a response that follows the rules”']],
      pat: 'facts, rules → に即して · plans, wishes → に沿って', t: 'purple' },
    { st: ['〜いかん', 'ikan', 'depending on · regardless of'],
      sp: [['結果によっては、やめるかもしれない。', 'kekka ni yotte wa, yameru kamo shirenai'], ['理由が何でも、無断欠席はだめです。', 'riyū ga nan demo, mudan kesseki wa dame desu']],
      wr: [['交渉の結果<mark>いかんでは</mark>、計画を中止することもあり得る。', 'kōshō no kekka ikan de wa, keikaku o chūshi suru koto mo arieru', '“Depending on the talks, the plan may be cancelled.”'],
        ['理由<mark>のいかんを問わず</mark>、無断欠席は認めない。', 'riyū no ikan o towazu, mudan kesseki wa mitomenai', '“Unexcused absence is not accepted, whatever the reason.”']],
      pat: 'N + いかんでは · N + のいかんを問わず', t: 'purple' }
  ];
  if (FM.length !== 7 || FM.some(function (f) { return !f.sp.length || !f.wr.length || f.st.length !== 3; })) throw new Error('n1-formal: step data');
  /* the full rewrite: spoken, written (with marks), reading of the written text, English, key readings */
  var FM_RW = {
    sp: 'みんなの意見を聞いて、実際の状況に合った制度に直すために、この制度は今日でいったん止めます。調べた結果によっては、また始めることもあります。',
    wr: '利用者の意見を<mark>聴取し、</mark>実態<mark>に即した</mark>制度に改める<mark>べく</mark>、本制度は本日<mark>をもって</mark>一時停止<mark>する</mark>。検証の結果<mark>いかんでは</mark>、再開もあり得る。',
    ro: 'riyōsha no iken o chōshu shi, jittai ni sokushita seido ni aratameru beku, honseido wa honjitsu o motte ichiji teishi suru. kenshō no kekka ikan de wa, saikai mo arieru.',
    en: '“To reshape the scheme to fit reality after hearing users’ views, it is suspended as of today. Depending on the review, it may restart.”',
    keys: [['聴取', 'ちょうしゅ', 'hear (formally)'], ['実態', 'じったい', 'actual state'], ['検証', 'けんしょう', 'review, verify'], ['再開', 'さいかい', 'restart']]
  };
  /* every pattern in the rewrite has its own step: count the marks */
  var fmMarks = FM_RW.wr.split('<mark>').length - 1;
  if (fmMarks !== 6) throw new Error('n1-formal: rewrite marks ' + fmMarks);
  var FM_ALL = ['jn1-a-f1-st', 'jn1-a-f1-bu', 'jn1-a-f1-mio', 'jn1-a-f1-pp', 'jn1-a-f1-pt', 'jn1-a-f1-rw', 'jn1-a-f1-ck', 'jn1-a-f1-moral'];
  var FM_BASE = 'jn1-a-f1-st jn1-a-f1-bu jn1-a-f1-mio jn1-a-f1-pp jn1-a-f1-pt';
  var fmShow = function (a, k) {
    var f = FM[k];
    a.text('jn1-a-f1-st', jp(f.st[0], f.st[1], f.st[2]));
    a.text('jn1-a-f1-bu', '<div class="jn1-a-lb">話し言葉 · spoken</div>' + f.sp.map(function (s) { return row(s[0], s[1]); }).join(''));
    a.text('jn1-a-f1-pp', '<div class="jn1-a-lb">書き言葉 · written</div>' + f.wr.map(function (w) { return row(w[0], w[1], w[2], w[3]); }).join(''));
    a.text('jn1-a-f1-pt', f.pat); tone(a, 'jn1-a-f1-pt', f.t);
    paint(a, FM_ALL, FM_BASE);
    mood(a, 'jn1-a-f1-mio', k === 0 ? 'hap' : null);
    a.rm('jn1-a-f1-pp', 'jn1-a-lit');
    a.later(450, function () { a.add('jn1-a-f1-pp', 'jn1-a-lit'); });
  };
  var FM_CK = [
    ['✓', 'である (or ます for notices) from start to end'],
    ['✓', 'stems and ず as commas, not 〜て / 〜ないで'],
    ['✓', 'kango verbs: 収集する, 究明する, 終了する'],
    ['✗', 'mixing だ / です in one essay'],
    ['✗', 'べく, をもって, いかん in a chat message']
  ];
  S.push({
    level: 'core', id: 'n1-formal', title: 'Formal Written Grammar', pillar: 'Grammar', file: 'n1-formal.md',
    tag: 'Turn spoken Japanese into the <b>written register</b> of reports and editorials: である, stems as commas, べく, をもって, に即して, いかん.',
    code: fmCode.join('\n'),
    html: strip('jn1-a-f1-st') +
      I('jn1-a-f1-bu', 20, 90, '', { w: 310, cls: 'jn1-a-bub jn1-a-bl blue hidden' }) +
      fig('jn1-a-f1-mio', 60, 270, 'Mio', 'says it', 'blue') +
      I('jn1-a-f1-pp', 350, 90, '', { w: 430, cls: 'jn1-a-paper purple hidden' }) +
      I('jn1-a-f1-pt', 350, 360, '', { w: 430, cls: 'jn1-a-tag gray hidden' }) +
      I('jn1-a-f1-rw', 20, 84, '<div class="hd">the whole notice · spoken → written</div>' +
        '<div class="jn1-a-sp">' + FM_RW.sp + '</div>' +
        '<div class="jn1-a-wr"><span class="jn1-a-jp">' + FM_RW.wr + '</span><span class="jn1-a-ro">' + FM_RW.ro + '</span><span class="jn1-a-en">' + FM_RW.en + '</span></div>' +
        '<div class="jn1-a-keys">' + FM_RW.keys.map(function (k) { return '<span class="chip purple"><b>' + k[0] + '</b> ' + k[1] + ' · ' + k[2] + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card purple hidden' }) +
      I('jn1-a-f1-ck', 120, 96, '<div class="hd">before you hand it in</div>' + FM_CK.map(function (c) {
        return '<div class="jn1-a-li ' + (c[0] === '✓' ? 'jn1-a-yes' : 'jn1-a-no') + '">' + c[0] + ' ' + c[1] + '</div>';
      }).join(''), { w: 560, cls: 'card gray hidden' }) +
      moral('jn1-a-f1-moral', 'Pick one register per text — then every ending and connector follows it'),
    steps: [
      { line: fmAt('# 書き言葉', 'For reports', 'Not for chat'), say: 'Mio says it one way; a report says it <b>another</b>. N1 reading is full of this written register.', run: function (a) { fmShow(a, 0); }, wait: 3800 },
      { line: fmAt('だ・です → である', '〜のだ → 〜のである', '〜だろう → 〜であろう'), say: 'Essays and reports end in <b>である</b>: だ・です become である, and だろう becomes <b>であろう</b>.', run: function (a) { fmShow(a, 1); }, wait: 4000 },
      { line: fmAt('〜て、→ stem', '〜ないで → 〜ず', 'Native verb → kango'), say: 'Written Japanese links clauses with the <b>bare stem</b> (収集し、) and <b>ず</b>, and prefers kango verbs like 収集する.', run: function (a) { fmShow(a, 2); }, wait: 4400 },
      { line: fmAt('# 3. 〜べく', 'dict. form + べく', 'Never before a request'), say: '<b>べく</b> is “in order to”, with a sense of resolve. It is never followed by a request or command.', run: function (a) { fmShow(a, 3); }, wait: 4400 },
      { line: fmAt('# 4. 〜をもって', '本日をもって', '書面をもって'), say: '<b>をもって</b> marks a point in time, usually an end (本日をもって, as of today), or a means (書面をもって, in writing).', run: function (a) { fmShow(a, 4); }, wait: 4200 },
      { line: fmAt('# 5. 〜に即して', '実態に即して', 'に沿って instead'), say: '<b>に即して</b> means “matching facts or rules exactly”. For plans and wishes, use に沿って.', run: function (a) { fmShow(a, 5); }, wait: 4200 },
      { line: fmAt('# 6. 〜いかん', '結果いかんでは', '理由のいかんを問わず'), say: '<b>いかん</b> is a formal “how it turns out”: いかんでは (depending on), のいかんを問わず (regardless of).', run: function (a) { fmShow(a, 6); }, wait: 4600 },
      { line: fmAt('〜て、→ stem', '# 3. 〜べく', '# 4. 〜をもって', '# 5. 〜に即して', '# 6. 〜いかん'), say: 'Put together, a casual explanation becomes an <b>official notice</b>. Every marked part is one pattern from this lesson.', run: function (a) {
        paint(a, FM_ALL, 'jn1-a-f1-rw');
        a.text('jn1-a-f1-st', '');
      }, wait: 5200 },
      { line: fmAt('# Check', 'Notices to customers', 'Essays and reports'), say: 'Last check: <b>one register</b> per text. Notices may keep ます with formal words; essays use である throughout.', run: function (a) {
        paint(a, FM_ALL, 'jn1-a-f1-ck jn1-a-f1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Emphasis & extremes ======================= */
  var emCode = [
    '# 強調 kyōchō · emphasis at N1',
    'Each has a fixed frame: learn it whole',
    '',
    '# Even X (a minimal case)',
    '〜すら / ですら: written さえ',
    '  さえ〜ば (if only) has no すら version',
    '〜だに: 想像するだに / 微動だにしない',
    '',
    '# Not even one',
    '一 + counter + たりとも + negative',
    '誰一人として / 一日として + negative',
    '',
    '# Extreme degree',
    'na-adj + 極まりない: 失礼極まりない',
    'N + の極み: 贅沢の極み (peak of …)',
    'N + の至り: 光栄の至り (fixed nouns)',
    '',
    '# Strong feeling',
    'V-て + やまない: 願ってやまない',
    'N + を禁じ得ない: 驚きを禁じ得ない',
    '',
    '# Tip',
    'Match the noun: 光栄の至り ✓ 嬉しいの至り ✗'
  ];
  var emAt = finder(emCode, 'n1-emphasis');
  var EM_G = [
    ['even X', 'a minimal case', 'blue'],
    ['not even one', 'one + counter + negative', 'green'],
    ['extreme degree', 'the peak of a quality', 'amber'],
    ['strong feeling', 'feelings that will not stop', 'purple']
  ];
  /* chips: [group index, label] in step order */
  var EM_C = [[0, 'すら'], [0, 'だに'], [1, 'たりとも'], [1, '一〜として'], [2, '極まりない'], [2, 'の極み'], [2, 'の至り'], [3, 'てやまない'], [3, 'を禁じ得ない']];
  /* each chip must have its note line so the map and the notes cannot drift */
  [['すら', '〜すら'], ['だに', '〜だに'], ['たりとも', 'たりとも'], ['一〜として', '誰一人として'], ['極まりない', '極まりない'], ['の極み', 'の極み'], ['の至り', 'の至り'], ['てやまない', 'やまない'], ['を禁じ得ない', '禁じ得ない']]
    .forEach(function (p, k) { if (EM_C[k][1] !== p[0]) throw new Error('n1-emphasis: chip order'); emAt(p[1]); });
  /* point cards; c = how many chips are on the map after this step, now = chips that glow */
  var EM_P = [
    { c: 0, now: [], st: ['強調', 'kyōchō'], hd: '驚いた · odoroita', m: 'a plain fact: “I was surprised.”', f: 'N1 patterns add weight — each inside a fixed frame',
      ex: [['被害の大きさに驚いた。', 'higai no ōkisa ni odoroita', '“I was surprised by the scale of the damage.” (plain)', 'jn1-a-plain'],
        ['被害の大きさに、驚きを禁じ得ない。', 'higai no ōkisa ni, odoroki o kinjienai', '“One cannot help being shocked by the scale of the damage.”']],
      n: 'Four jobs: even X · not even one · extreme degree · strong feeling' },
    { c: 1, now: [0], st: ['〜すら', 'sura'], hd: '〜すら / ですら · sura', m: 'even (X, the minimum you would expect)', f: 'N + すら · a person + ですら',
      ex: [['忙しすぎて、昼食をとる時間すらなかった。', 'isogashi-sugite, chūshoku o toru jikan sura nakatta', '“I was so busy I didn’t even have time for lunch.”'],
        ['専門家ですら判断に迷う問題だ。', 'senmonka de sura handan ni mayou mondai da', '“It is a problem that even experts struggle to judge.”']],
      n: 'Like さえ but more written. The さえ〜ば “if only” frame has no すら version.' },
    { c: 2, now: [1], st: ['〜だに', 'dani'], hd: '〜だに · dani', m: 'even just (thinking / hearing it) · not even (move)', f: '想像する・考える・聞く + だに · 微動だにしない',
      ex: [['事故の様子は、想像するだに恐ろしい。', 'jiko no yōsu wa, sōzō suru dani osoroshii', '“Even just imagining the accident is frightening.”'],
        ['名前を呼ばれても、彼は微動だにしなかった。', 'namae o yobarete mo, kare wa bidō dani shinakatta', '“Even when his name was called, he did not move a muscle.”']],
      n: 'A small, fixed set of verbs. Do not build new ones: 食べるだに ✗' },
    { c: 4, now: [2, 3], st: ['一日たりとも', 'ichinichi taritomo'], hd: '〜たりとも · 一〜として', m: 'not even one (time, yen, person …)', f: '一 + counter + たりとも / として + negative',
      ex: [['本番まで、一日たりとも練習を休まなかった。', 'honban made, ichinichi taritomo renshū o yasumanakatta', '“Not a single day of practice was skipped before the performance.”'],
        ['会議では、誰一人として反対しなかった。', 'kaigi de wa, dare hitori to shite hantai shinakatta', '“Not one person objected at the meeting.”']],
      n: 'たりとも = “not even this tiny amount is allowed”; it needs the negative at the end.' },
    { c: 6, now: [4, 5], st: ['〜極まりない · 〜の極み', 'kiwamarinai · no kiwami'], hd: '〜極まりない · 〜の極み', m: 'extremely X · the very peak of X', f: 'na-adj stem + 極まりない · N + の極み',
      ex: [['連絡もなく約束を破るとは、失礼極まりない。', 'renraku mo naku yakusoku o yaburu to wa, shitsurei kiwamarinai', '“Breaking a promise without a word is utterly rude.”'],
        ['山頂の温泉で星を眺めるとは、贅沢の極みだ。', 'sanchō no onsen de hoshi o nagameru to wa, zeitaku no kiwami da', '“Gazing at stars from a mountaintop hot spring is the height of luxury.”']],
      n: '極まりない mostly judges something bad (失礼, 危険, 不愉快). の極み can be good or bad.' },
    { c: 7, now: [6], st: ['光栄の至り', 'kōei no itari'], hd: '〜の至り · no itari', m: 'the utmost (in fixed set phrases)', f: '光栄・恐縮・赤面・若気 + の至り',
      ex: [['このような賞をいただき、光栄の至りです。', 'kono yō na shō o itadaki, kōei no itari desu', '“Receiving such an award is the greatest honour.”'],
        ['今思えば、あの無謀な計画は若気の至りだった。', 'ima omoeba, ano mubō na keikaku wa wakage no itari datta', '“Looking back, that reckless plan was youthful folly.”']],
      n: 'Fixed nouns only. Learn the whole phrase, not the rule.' },
    { c: 8, now: [7], st: ['〜てやまない', 'te yamanai'], hd: '〜てやまない · te yamanai', m: 'a feeling that never stops', f: '願う・祈る・期待する・愛する + てやまない',
      ex: [['皆様のご健康を心より願ってやみません。', 'minasama no go-kenkō o kokoro yori negatte yamimasen', '“I sincerely and always wish you all good health.”'],
        ['彼女が愛してやまない故郷の海', 'kanojo ga aishite yamanai kokyō no umi', '“the sea of the hometown she loves so deeply”']],
      n: 'Speeches, letters, prefaces. The speaker’s lasting wish or love, not a one-time action.' },
    { c: 9, now: [8], st: ['〜を禁じ得ない', 'o kinjienai'], hd: '〜を禁じ得ない · o kinjienai', m: 'cannot help feeling X', f: '驚き・同情・怒り・涙・失望 + を禁じ得ない',
      ex: [['被害の大きさに、驚きを禁じ得ない。', 'higai no ōkisa ni, odoroki o kinjienai', '“One cannot help being shocked by the scale of the damage.”'],
        ['彼の置かれた境遇には、同情を禁じ得ない。', 'kare no okareta kyōgū ni wa, dōjō o kinjienai', '“I cannot help feeling sympathy for his situation.”']],
      n: 'A feeling noun + を禁じ得ない. Stiff and written; in speech say 〜ずにはいられない.' }
  ];
  if (EM_P[EM_P.length - 1].c !== EM_C.length) throw new Error('n1-emphasis: chip count');
  EM_P.forEach(function (p, k) { if (k && p.c < EM_P[k - 1].c) throw new Error('n1-emphasis: chip order ' + k); });
  var EM_FIT = [
    ['光栄の至り', true], ['嬉しいの至り', false], ['一円たりとも無駄にしない', true], ['一円たりとも無駄にする', false], ['驚きを禁じ得ない', true], ['驚くを禁じ得ない', false]
  ];
  var EM_ALL = ['jn1-a-e2-st', 'jn1-a-e2-pt', 'jn1-a-e2-map', 'jn1-a-e2-fit', 'jn1-a-e2-moral'];
  var emMap = function (a, k) {
    var p = EM_P[k];
    EM_C.forEach(function (c, j) {
      a.rm('jn1-a-e2-c' + j, 'jn1-a-now');
      if (j < p.c) a.show('jn1-a-e2-c' + j); else a.hide('jn1-a-e2-c' + j);
      if (p.now.indexOf(j) !== -1) a.add('jn1-a-e2-c' + j, 'jn1-a-now');
    });
    EM_G.forEach(function (g, j) {
      var lit = p.now.some(function (n) { return EM_C[n][0] === j; });
      a.rm('jn1-a-e2-g' + j, 'jn1-a-on'); if (lit) a.add('jn1-a-e2-g' + j, 'jn1-a-on');
    });
  };
  var emShow = function (a, k) {
    var p = EM_P[k];
    a.text('jn1-a-e2-st', jp(p.st[0], p.st[1], p.m));
    a.text('jn1-a-e2-pt', point(p));
    emMap(a, k);
    paint(a, EM_ALL, 'jn1-a-e2-st jn1-a-e2-pt jn1-a-e2-map');
  };
  S.push({
    level: 'core', id: 'n1-emphasis', title: 'Emphasis & Extremes', pillar: 'Grammar', file: 'n1-emphasis.md',
    tag: 'Nine N1 patterns that add weight — すら, だに, たりとも, 極まりない, の至り, てやまない, を禁じ得ない — each with its fixed frame.',
    code: emCode.join('\n'),
    html: strip('jn1-a-e2-st') +
      I('jn1-a-e2-pt', 20, 86, '', { w: 480, cls: 'card jn1-a-pt purple hidden' }) +
      I('jn1-a-e2-map', 516, 86, EM_G.map(function (g, j) {
        return '<div class="jn1-a-grp ' + g[2] + '" id="jn1-a-e2-g' + j + '"><div class="jn1-a-gh"><b>' + g[0] + '</b><small>' + g[1] + '</small></div><div class="jn1-a-gc">' +
          EM_C.map(function (c, n) { return c[0] === j ? '<span class="chip ' + g[2] + ' hidden" id="jn1-a-e2-c' + n + '">' + c[1] + '</span>' : ''; }).join('') + '</div></div>';
      }).join(''), { w: 264, cls: 'hidden' }) +
      I('jn1-a-e2-fit', 120, 92, '<div class="hd">the frame decides · does it fit?</div><div class="jn1-a-fitg">' + EM_FIT.map(function (f) {
        return '<div class="jn1-a-li ' + (f[1] ? 'jn1-a-yes' : 'jn1-a-no') + '">' + (f[1] ? '✓ ' : '✗ ') + '<span class="jn1-a-jp">' + f[0] + '</span></div>';
      }).join('') + '</div><div class="jn1-a-note">至り takes fixed nouns · たりとも needs a negative · 禁じ得ない takes a feeling noun</div>', { w: 560, cls: 'card gray hidden' }) +
      moral('jn1-a-e2-moral', 'Learn each emphasis pattern as a whole frame, not a free rule'),
    steps: [
      { line: emAt('# 強調', 'fixed frame'), say: 'A plain 驚いた states a fact. N1 patterns add <b>weight</b> — and each one lives inside a fixed frame.', run: function (a) { emShow(a, 0); }, wait: 4000 },
      { line: emAt('〜すら / ですら', 'さえ〜ば'), say: '<b>すら</b> is a written さえ: “even the minimum was missing”. People take <b>ですら</b>.', run: function (a) { emShow(a, 1); }, wait: 4200 },
      { line: emAt('〜だに'), say: '<b>だに</b> works with a tiny set of verbs: 想像するだに恐ろしい, and the set phrase 微動だにしない.', run: function (a) { emShow(a, 2); }, wait: 4200 },
      { line: emAt('たりとも', '誰一人として'), say: '“Not even one”: <b>one + counter + たりとも</b>, or 一〜として, always closed by a negative.', run: function (a) { emShow(a, 3); }, wait: 4400 },
      { line: emAt('極まりない', 'の極み'), say: '<b>極まりない</b> mostly condemns (失礼極まりない); <b>の極み</b> names a peak, good or bad.', run: function (a) { emShow(a, 4); }, wait: 4400 },
      { line: emAt('の至り'), say: '<b>の至り</b> only lives in set phrases: 光栄の至り, 恐縮の至り, 若気の至り.', run: function (a) { emShow(a, 5); }, wait: 4000 },
      { line: emAt('やまない'), say: '<b>てやまない</b> is a lasting wish or love, heard in speeches and letters: 願ってやみません.', run: function (a) { emShow(a, 6); }, wait: 4200 },
      { line: emAt('禁じ得ない'), say: '<b>を禁じ得ない</b>: a feeling noun you cannot hold back. In speech, 〜ずにはいられない does the job.', run: function (a) { emShow(a, 7); }, wait: 4400 },
      { line: emAt('# Tip', '光栄の至り ✓'), say: 'Most mistakes break the <b>frame</b>: the wrong noun, a missing “one”, a verb where a noun belongs.', run: function (a) {
        a.text('jn1-a-e2-st', jp('型を守る', 'kata o mamoru', 'keep the frame'));
        paint(a, EM_ALL, 'jn1-a-e2-st jn1-a-e2-fit jn1-a-e2-moral');
        a.flash('jn1-a-e2-fit', 'shake');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Abstract vocabulary ======================= */
  var avCode = [
    '# 抽象語彙 chūshō goi · editorial words',
    'Kango nouns that also work as する verbs',
    '',
    '# Change',
    '促進 そくしん promote ⇔ 抑制 よくせい restrain',
    '緩和 かんわ ease ⇔ 強化 きょうか tighten',
    '拡大 かくだい widen ⇔ 縮小 しゅくしょう shrink',
    '是正 ぜせい put right (an unfair state)',
    '',
    '# Evaluation',
    '顕著な けんちょ marked · 著しい いちじるしい',
    '妥当な だとう valid, reasonable',
    '深刻な しんこく serious · 画期的な かっきてき',
    '',
    '# Relations',
    '均衡 きんこう balance · 矛盾 むじゅん',
    '相関 そうかん correlation · 依存 いぞん',
    '',
    '# Concerns & effects',
    '懸念 けねん concern · 弊害 へいがい harm',
    '恩恵 おんけい benefit · 波及 はきゅう ripple',
    '',
    '# Collocations (learn the verb too)',
    '懸念を抱く · 弊害が生じる · 均衡を保つ',
    '是正を図る · 恩恵を受ける · 打撃を受ける',
    '',
    '# Prefixes & suffixes',
    '不透明 · 非効率 · 未解決 · 無関心',
    '形骸化 · 透明性 · 画一的',
    '',
    '# Near-synonyms',
    '心配 everyday · 懸念 formal, future risk',
    '適切 fits the case · 妥当 logically sound'
  ];
  var avAt = finder(avCode, 'n1-abstract-vocab');
  /* clusters: [name, tone, words [kanji, kana, english]] */
  var AV_CL = [
    ['change · 変化', 'blue', [['促進', 'そくしん', 'promote'], ['抑制', 'よくせい', 'restrain'], ['緩和', 'かんわ', 'ease'], ['強化', 'きょうか', 'tighten'], ['拡大', 'かくだい', 'widen'], ['是正', 'ぜせい', 'put right']]],
    ['evaluation · 評価', 'amber', [['顕著な', 'けんちょ', 'marked'], ['著しい', 'いちじるしい', 'striking'], ['妥当な', 'だとう', 'valid'], ['深刻な', 'しんこく', 'serious'], ['画期的な', 'かっきてき', 'pioneering'], ['有益な', 'ゆうえき', 'useful']]],
    ['relations · 関係', 'green', [['均衡', 'きんこう', 'balance'], ['矛盾', 'むじゅん', 'conflict'], ['相関', 'そうかん', 'correlate'], ['依存', 'いぞん', 'reliance'], ['両者', 'りょうしゃ', 'the two'], ['因果', 'いんが', 'cause-effect']]],
    ['concerns & effects · 影響', 'red', [['懸念', 'けねん', 'concern'], ['弊害', 'へいがい', 'harm'], ['恩恵', 'おんけい', 'benefit'], ['波及', 'はきゅう', 'ripple'], ['打撃', 'だげき', 'blow'], ['格差', 'かくさ', 'disparity']]]
  ];
  AV_CL.forEach(function (c) { if (c[2].length !== 6) throw new Error('n1-abstract-vocab: cluster size'); });
  /* the editorial: pieces; a piece [text, cluster, word index] is a key word */
  var AV_S = [
    ['規制の'], ['緩和', 0, 2], ['は経済活動を'], ['促進', 0, 0], ['する一方、'], ['格差', 3, 5], ['の'], ['拡大', 0, 4], ['という'], ['弊害', 3, 1], ['も'], ['懸念', 3, 0],
    ['される。<br>'], ['両者', 2, 4], ['の'], ['均衡', 2, 0], ['をいかに保つかが問われている。']
  ];
  AV_S.forEach(function (p) { if (p.length === 3 && AV_CL[p[1]][2][p[2]][0] !== p[0]) throw new Error('n1-abstract-vocab: sentence key ' + p[0]); });
  var AV_KEYS = AV_S.filter(function (p) { return p.length === 3; });
  if (AV_KEYS.length !== 8) throw new Error('n1-abstract-vocab: key count');
  var AV_RO = 'kisei no kanwa wa keizai katsudō o sokushin suru ippō, kakusa no kakudai to iu heigai mo kenen sareru. ryōsha no kinkō o ikani tamotsu ka ga towarete iru.';
  var AV_EN = '“Deregulation boosts economic activity, but there is concern about a side effect: a widening gap. The question is how to keep the two in balance.”';
  var AV_COL = [
    ['懸念', 'を', '抱く・示す', 'have / voice a concern'], ['弊害', 'が', '生じる', 'harm arises'], ['均衡', 'を', '保つ ⇔ 崩す', 'keep ⇔ upset the balance'],
    ['是正', 'を', '図る', 'work to correct'], ['恩恵', 'を', '受ける・もたらす', 'receive / bring a benefit'], ['打撃', 'を', '受ける・与える', 'take / deal a blow']
  ];
  var AV_AF = [
    ['不', 'ふ', '不透明 ふとうめい', 'unclear'], ['非', 'ひ', '非効率 ひこうりつ', 'inefficient'], ['未', 'み', '未解決 みかいけつ', 'not yet solved'], ['無', 'む', '無関心 むかんしん', 'indifferent'],
    ['〜化', 'か', '形骸化 けいがいか', 'become an empty shell'], ['〜性', 'せい', '透明性 とうめいせい', 'transparency'], ['〜的', 'てき', '画一的 かくいつてき', 'uniform, one-size']
  ];
  var AV_NU = [
    ['心配', 'しんぱい', 'everyday worry, any topic', '懸念', 'けねん', 'formal; a risk that may come'],
    ['適切', 'てきせつ', 'fits the situation', '妥当', 'だとう', 'logically sound, justified'],
    ['著しい', 'いちじるしい', 'adjective; any big change', '顕著', 'けんちょ', 'な-adj; a visible trend or effect']
  ];
  var AV_ALL = ['jn1-a-v3-st', 'jn1-a-v3-g0', 'jn1-a-v3-g1', 'jn1-a-v3-g2', 'jn1-a-v3-g3', 'jn1-a-v3-se', 'jn1-a-v3-col', 'jn1-a-v3-af', 'jn1-a-v3-nu', 'jn1-a-v3-dc', 'jn1-a-v3-moral'];
  var AV_GRID = 'jn1-a-v3-st jn1-a-v3-g0 jn1-a-v3-g1 jn1-a-v3-g2 jn1-a-v3-g3 jn1-a-v3-se';
  /* light cluster `on` (or -1), reveal the sentence key words that belong to clusters in `known` */
  var avGrid = function (a, on, known) {
    AV_CL.forEach(function (c, k) {
      a.rm('jn1-a-v3-g' + k, 'jn1-a-on jn1-a-dim jn1-a-open');
      if (known.indexOf(k) !== -1) a.add('jn1-a-v3-g' + k, 'jn1-a-open');
      if (on >= 0) a.add('jn1-a-v3-g' + k, k === on ? 'jn1-a-on' : 'jn1-a-dim');
    });
    AV_S.forEach(function (p, k) {
      if (p.length !== 3) return;
      a.rm('jn1-a-v3-s' + k, 'jn1-a-got jn1-a-now');
      if (known.indexOf(p[1]) !== -1) a.add('jn1-a-v3-s' + k, 'jn1-a-got');
      if (p[1] === on) a.add('jn1-a-v3-s' + k, 'jn1-a-now');
    });
  };
  S.push({
    level: 'core', id: 'n1-abstract-vocab', title: 'Abstract Vocabulary', pillar: 'Vocabulary', file: 'n1-abstract-vocab.md',
    tag: 'The kango of editorials — 促進, 抑制, 懸念, 弊害, 均衡 — learned in clusters and with the verbs they take.',
    code: avCode.join('\n'),
    html: strip('jn1-a-v3-st') +
      AV_CL.map(function (c, k) {
        return I('jn1-a-v3-g' + k, 20 + (k % 2) * 385, 82 + Math.floor(k / 2) * 136,
          '<div class="hd">' + c[0] + '</div><div class="jn1-a-wg">' + c[2].map(function (w) {
            return '<div class="jn1-a-w"><b>' + w[0] + '</b><small>' + w[1] + '</small><i>' + w[2] + '</i></div>';
          }).join('') + '</div>', { w: 375, cls: 'card jn1-a-cl ' + c[1] + ' hidden' });
      }).join('') +
      I('jn1-a-v3-se', 20, 358, AV_S.map(function (p, k) {
        return p.length === 3 ? '<span class="jn1-a-u" id="jn1-a-v3-s' + k + '">' + p[0] + '</span>' : p[0];
      }).join(''), { w: 760, cls: 'jn1-a-sent hidden' }) +
      I('jn1-a-v3-col', 20, 84, '<div class="hd">noun + particle + its usual verb</div>' + AV_COL.map(function (c) {
        return '<div class="jn1-a-col"><span class="chip red">' + c[0] + '</span><span class="jn1-a-op">' + c[1] + '</span><span class="chip blue">' + c[2] + '</span><i>' + c[3] + '</i></div>';
      }).join(''), { w: 560, cls: 'card gray hidden' }) +
      I('jn1-a-v3-af', 20, 84, '<div class="hd">one prefix or suffix · a whole family of words</div><div class="jn1-a-afg">' + AV_AF.map(function (f) {
        return '<div class="jn1-a-af"><b>' + f[0] + '</b><small>' + f[1] + '</small><span class="jn1-a-jp">' + f[2] + '</span><i>' + f[3] + '</i></div>';
      }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-v3-nu', 20, 84, '<div class="hd">near-synonyms · everyday ↔ editorial</div>' + AV_NU.map(function (n) {
        return '<div class="jn1-a-nu"><div class="blue"><b>' + n[0] + '</b><small>' + n[1] + '</small><i>' + n[2] + '</i></div><span class="jn1-a-op">↔</span>' +
          '<div class="purple"><b>' + n[3] + '</b><small>' + n[4] + '</small><i>' + n[5] + '</i></div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-v3-dc', 20, 84, '<div class="hd">decode the editorial</div><div class="jn1-a-wr"><span class="jn1-a-jp">' + AV_S.map(function (p) {
        return p.length === 3 ? '<mark>' + p[0] + '</mark>' : p[0];
      }).join('') + '</span><span class="jn1-a-ro">' + AV_RO + '</span><span class="jn1-a-en">' + AV_EN + '</span></div><div class="jn1-a-keys">' +
        AV_KEYS.map(function (p) { var w = AV_CL[p[1]][2][p[2]]; return '<span class="chip ' + AV_CL[p[1]][1] + '"><b>' + w[0] + '</b> ' + w[1] + ' · ' + w[2] + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card purple hidden' }) +
      moral('jn1-a-v3-moral', 'Learn editorial words in clusters, with their opposite and their verb'),
    steps: [
      { line: avAt('# 抽象語彙', 'Kango nouns'), say: 'An editorial line, ' + AV_KEYS.length + ' key words. Each is a <b>kango</b> noun, most also used as する verbs. Let’s sort them into clusters.', run: function (a) {
        a.text('jn1-a-v3-st', jp('抽象語彙', 'chūshō goi', 'abstract vocabulary'));
        avGrid(a, -1, []);
        paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# Change', '促進 そくしん', '緩和 かんわ', '拡大 かくだい', '是正'), say: '<b>Change</b> words come in opposite pairs: 促進 ⇔ 抑制, 緩和 ⇔ 強化. 是正 means putting an unfair state right.', run: function (a) {
        a.text('jn1-a-v3-st', jp('変化', 'henka', 'change'));
        avGrid(a, 0, [0]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4400 },
      { line: avAt('# Evaluation', '顕著な', '妥当な', '深刻な'), say: '<b>Evaluation</b> words judge a result: 顕著な (marked), 妥当な (valid), 深刻な (serious).', run: function (a) {
        a.text('jn1-a-v3-st', jp('評価', 'hyōka', 'evaluation'));
        avGrid(a, 1, [0, 1]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# Relations', '均衡 きんこう', '相関 そうかん'), say: '<b>Relations</b> words describe how two things connect: 均衡 (balance), 矛盾, 相関, 依存.', run: function (a) {
        a.text('jn1-a-v3-st', jp('関係', 'kankei', 'relations'));
        avGrid(a, 2, [0, 1, 2]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# Concerns & effects', '懸念 けねん', '恩恵 おんけい'), say: '<b>Concerns & effects</b>: 懸念, 弊害, 恩恵. Now every key word in the line is decoded.', run: function (a) {
        a.text('jn1-a-v3-st', jp('影響', 'eikyō', 'concerns & effects'));
        avGrid(a, 3, [0, 1, 2, 3]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# Collocations', '懸念を抱く', '是正を図る'), say: 'Learn the <b>verb</b> with the noun: 懸念を抱く, 弊害が生じる, 均衡を保つ. Questions test these pairs.', run: function (a) {
        a.text('jn1-a-v3-st', jp('連語', 'rengo', 'collocations'));
        paint(a, AV_ALL, 'jn1-a-v3-st jn1-a-v3-col');
      }, wait: 4400 },
      { line: avAt('# Prefixes', '不透明', '形骸化'), say: 'Prefixes and suffixes build families: <b>不・非・未・無</b> negate; <b>化・性・的</b> turn words into processes and qualities.', run: function (a) {
        a.text('jn1-a-v3-st', jp('接頭辞・接尾辞', 'settōji · setsubiji', 'prefixes & suffixes'));
        paint(a, AV_ALL, 'jn1-a-v3-st jn1-a-v3-af');
      }, wait: 4400 },
      { line: avAt('# Near-synonyms', '心配 everyday', '適切 fits'), say: 'Near-synonyms differ in <b>register</b> and focus: 懸念 is a formal worry about a coming risk; 妥当 means logically sound.', run: function (a) {
        a.text('jn1-a-v3-st', jp('類義語', 'ruigigo', 'near-synonyms'));
        paint(a, AV_ALL, 'jn1-a-v3-st jn1-a-v3-nu');
      }, wait: 4600 },
      { line: avAt('# Change', '# Relations', '# Concerns & effects'), say: 'Back to the editorial: with the clusters, the whole line reads cleanly — <b>' + AV_KEYS.length + '</b> words, four families.', run: function (a) {
        a.text('jn1-a-v3-st', '');
        paint(a, AV_ALL, 'jn1-a-v3-dc jn1-a-v3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n1-formal': {
      facts: [
        ['Unofficial practice', 'this track is original practice material; it is not affiliated with or taken from the JLPT'],
        ['である調', 'the plain written style of essays, papers and editorials; です・ます調 is the polite style of notices and letters'],
        ['連用中止形', 'the masu-stem (or 〜く for adjectives, 〜ず for negatives) used where speech would use 〜て'],
        ['〜べく', 'from the classical べし; “in order to”, often with resolve. する → すべく; the main clause is not a request or command'],
        ['〜をもって', 'as of (usually an end: 本日をもって) or by means of (書面をもって); 〜をもってすれば = “with X, even …”'],
        ['〜に即して', 'matching facts, reality or rules; に沿って follows a plan, policy or someone’s wishes'],
        ['〜いかん', 'N(の)いかんで/では = depending on; N のいかんを問わず / にかかわらず / によらず = regardless of']
      ],
      pitfalls: [
        'Mixing です・ます and である in the same essay.',
        'Ending a sentence with べく: it needs a main clause (〜べく、…した).',
        'Reading をもって only as “by means of”: with a date it means “as of” — most often an end (本日をもって終了), sometimes when a rule takes effect (4月1日をもって施行).',
        'Writing every 〜て as a stem: two or three in a row reads stiffly; vary with 〜た後, 〜ことで.',
        'Using these patterns in chat: they sound like a press release.'
      ],
      uses: [
        'Reading editorials and official notices in the N1 reading section.',
        'Writing reports and essays at work or university.',
        'Turning meeting notes into minutes (議事録).'
      ],
      interview: [
        { q: 'Rewrite in である style: 「準備が足りなかったんだと思います。」', a: '「準備が不十分であったと考えられる。」 (junbi ga fujūbun de atta to kangaerareru)' },
        { q: 'Why is 「合格すべく、頑張ってください。」 wrong?', a: 'べく expresses the subject’s own purpose; it cannot lead into a request or command. Use 「合格できるよう、頑張ってください。」' }
      ]
    },
    'n1-emphasis': {
      facts: [
        ['すら', 'even (a minimum); written equivalent of さえ, but without the さえ〜ば “if only” use'],
        ['だに', 'even just; mostly 想像するだに, 考えるだに, 聞くだに + a feeling, and the set phrase 微動だにしない'],
        ['たりとも', 'one + counter + たりとも + negative: “not even one”'],
        ['極まりない / 極まる', 'na-adjective stem + 極まりない; usually negative judgments (無礼, 危険, 不愉快)'],
        ['の至り', 'fixed set: 光栄の至り, 恐縮の至り, 赤面の至り, 若気の至り'],
        ['てやまない', 'lasting wish or feeling of the speaker: 願って/祈って/期待して/愛してやまない'],
        ['を禁じ得ない', 'cannot hold back a feeling: 驚き, 同情, 怒り, 涙, 失望を禁じ得ない']
      ],
      pitfalls: [
        'Using a free noun with の至り (嬉しさの至り ✗).',
        'Forgetting the negative after たりとも.',
        'Using を禁じ得ない for your own planned action: it is for feelings that arise.',
        'Overusing these in speech: they sound dramatic or stiff.'
      ],
      uses: [
        'Speeches and award acceptances: 光栄の至りです, 願ってやみません.',
        'Editorials expressing outrage or sympathy: 怒りを禁じ得ない.',
        'Reading questions that ask how strongly the writer feels.'
      ],
      interview: [
        { q: 'Say “Not even one minute can be wasted” in N1 style.', a: '「一分たりとも無駄にはできない。」 (ippun taritomo muda ni wa dekinai)' },
        { q: 'What is the difference between 失礼極まりない and 贅沢の極み?', a: '極まりない attaches to na-adjective stems and usually condemns; の極み attaches to nouns and names the peak, which can be positive.' }
      ]
    },
    'n1-abstract-vocab': {
      facts: [
        ['Kango', 'Sino-Japanese words; most abstract nouns are two-kanji kango that also take する'],
        ['Opposite pairs', '促進 ⇔ 抑制, 緩和 ⇔ 強化, 拡大 ⇔ 縮小, 増加 ⇔ 減少'],
        ['Collocations', '懸念を抱く, 弊害が生じる, 均衡を保つ, 是正を図る, 恩恵を受ける'],
        ['Affixes', '不・非・未・無 negate; 〜化 (becoming), 〜性 (quality), 〜的 (-like, -ic)'],
        ['依存', 'both いぞん and いそん are heard; いぞん is now the common reading']
      ],
      pitfalls: [
        'Learning single words without their verb: 懸念をする ✗ → 懸念を抱く / 懸念される.',
        'Mixing up 未 (not yet) and 不 (not): 未解決 = not yet solved; 不解決 is not a word.',
        'Using 懸念 for a small everyday worry; 心配 fits better.',
        'Reading 著しい as ちょしい: it is いちじるしい.'
      ],
      uses: [
        'Editorials, white papers and opinion essays in the reading section.',
        'Business reports: 課題の是正を図る, リスクへの懸念.',
        'Vocabulary questions on usage (用法) — which sentence uses the word correctly.'
      ],
      interview: [
        { q: 'Give the opposite of 緩和 and of 促進.', a: '強化 (きょうか, tighten) and 抑制 (よくせい, restrain).' },
        { q: 'What does 形骸化 mean? Use it in a sentence.', a: 'Becoming an empty formality. 「毎週の会議が形骸化している。」 (The weekly meeting has become a mere formality.)' }
      ]
    }
  });
})();
