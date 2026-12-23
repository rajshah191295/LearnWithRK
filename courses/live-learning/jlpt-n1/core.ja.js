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
    '# 書き言葉 kakikotoba · 改まった書き言葉の文体',
    '非公式のオリジナル練習問題（JLPT の問題ではありません）',
    '用途：レポート、エッセイ、社説、お知らせ',
    '不向き：チャット、スピーチ、カジュアルなメール',
    '',
    '# 1. である調 de-aru 調',
    'だ・です → である',
    '〜のだ → 〜のである',
    '〜だろう → 〜であろう',
    '',
    '# 2. 連用中止形 · 連用形を読点のように使う',
    '〜て、→ 連用形、: 収集し、分析した',
    '〜ないで → 〜ず(に): 確認せず',
    '〜くて → 〜く: 費用が高く、',
    '和語動詞 → 漢語: 集める → 収集する',
    '',
    '# 3. 〜べく · 〜するために（決意を込めて）',
    '辞書形 + べく: 究明すべく',
    'する → すべく（するべく も見られる）',
    '依頼の前には使わない: ✗べく、来てください',
    '',
    '# 4. 〜をもって · 〜の時点で / 〜によって',
    '本日をもって終了する (as of today)',
    '書面をもって通知する (in writing)',
    '',
    '# 5. 〜に即して · 事実・規則に合わせて',
    '実態に即して判断する',
    '計画・希望には に沿って を使う',
    '',
    '# 6. 〜いかん · 〜次第で',
    '結果いかんでは… (depending on the result)',
    '理由のいかんを問わず (whatever the reason)',
    '',
    '# Check（評価）：1 つの文章に文体は 1 つ',
    '顧客向けのお知らせ: ます + 改まった語',
    '論文・レポート: 全体を である で統一'
  ];
  var fmAt = finder(fmCode, 'n1-formal');
  /* each step: strip [j, r, e]; spoken rows [j, r]; written rows [j, r, e] (<mark> = changed part); pattern tag */
  var FM = [
    { st: ['話し言葉 → 書き言葉', 'hanashikotoba → kakikotoba', '話し言葉 → 書き言葉：意味は同じ、文体が違う'],
      sp: [['今日で終わりです。', 'kyō de owari desu']],
      wr: [['本日<mark>をもって</mark>終了<mark>する</mark>。', 'honjitsu o motte shūryō suru', '“It ends as of today.”']],
      pat: '同じ内容 · 新しい文法 + 漢語', t: 'gray' },
    { st: ['である調', 'de-aru chō', 'エッセイやレポートで使う普通体の書き言葉'],
      sp: [['問題は時間なんです。', 'mondai wa jikan nan desu'], ['大きな課題だろう。', 'ōkina kadai darō']],
      wr: [['問題は時間<mark>なのである</mark>。', 'mondai wa jikan na no de aru', '“The problem is time.”'],
        ['大きな課題<mark>であろう</mark>。', 'ōkina kadai de arō', '“It is probably a major issue.”']],
      pat: 'だ・です → である · だろう → であろう', t: 'blue' },
    { st: ['連用中止形', 'ren’yō chūshikei', '動詞の連用形を読点のように使う形'],
      sp: [['データを集めて、分析しました。', 'dēta o atsumete, bunseki shimashita'], ['確認しないで公開した。', 'kakunin shinaide kōkai shita']],
      wr: [['データを<mark>収集し、</mark>分析した。', 'dēta o shūshū shi, bunseki shita', '“The data was collected and analysed.”'],
        ['確認<mark>せず</mark>公開した。', 'kakunin sezu kōkai shita', '“It was published without being checked.”']],
      pat: '〜て、→ 連用形、 · 〜ないで → 〜ず', t: 'blue' },
    { st: ['〜べく', 'beku', '〜するために：決意を伴う目的'],
      sp: [['原因を調べるために、チームを作った。', 'gen’in o shiraberu tame ni, chīmu o tsukutta']],
      wr: [['原因を究明<mark>すべく</mark>、調査チームが発足した。', 'gen’in o kyūmei subeku, chōsa chīmu ga hossoku shita', '“A team was set up to get to the bottom of the cause.”'],
        ['✗ 参加すべく、申し込んでください。', 'sanka subeku, mōshikonde kudasai', '依頼や命令の前には使わない', 'jn1-a-bad']],
      pat: '辞書形 + べく · する → すべく', t: 'purple' },
    { st: ['〜をもって', 'o motte', '〜の時点で（終わりの時点）· 〜によって'],
      sp: [['今日で受付を終わります。', 'kyō de uketsuke o owarimasu'], ['手紙でお知らせします。', 'tegami de oshirase shimasu']],
      wr: [['本日<mark>をもって</mark>受付を終了いたします。', 'honjitsu o motte uketsuke o shūryō itashimasu', '“Applications close as of today.”'],
        ['書面<mark>をもって</mark>通知する。', 'shomen o motte tsūchi suru', '“Notice will be given in writing.”']],
      pat: '時 → 〜の時点で · 手段 → 〜によって', t: 'purple' },
    { st: ['〜に即して', 'ni sokushite', '事実や規則に合わせて'],
      sp: [['実際の状況に合わせて判断する。', 'jissai no jōkyō ni awasete handan suru']],
      wr: [['実態<mark>に即して</mark>判断する。', 'jittai ni sokushite handan suru', '“Judge in line with the actual situation.”'],
        ['規則<mark>に即した</mark>対応', 'kisoku ni sokushita taiō', '“a response that follows the rules”']],
      pat: '事実・規則 → に即して · 計画・希望 → に沿って', t: 'purple' },
    { st: ['〜いかん', 'ikan', '〜次第で · 〜にかかわらず'],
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
    a.text('jn1-a-f1-bu', '<div class="jn1-a-lb">話し言葉 · 口頭</div>' + f.sp.map(function (s) { return row(s[0], s[1]); }).join(''));
    a.text('jn1-a-f1-pp', '<div class="jn1-a-lb">書き言葉 · 文書</div>' + f.wr.map(function (w) { return row(w[0], w[1], w[2], w[3]); }).join(''));
    a.text('jn1-a-f1-pt', f.pat); tone(a, 'jn1-a-f1-pt', f.t);
    paint(a, FM_ALL, FM_BASE);
    mood(a, 'jn1-a-f1-mio', k === 0 ? 'hap' : null);
    a.rm('jn1-a-f1-pp', 'jn1-a-lit');
    a.later(450, function () { a.add('jn1-a-f1-pp', 'jn1-a-lit'); });
  };
  var FM_CK = [
    ['✓', '最初から最後まで である（お知らせなら ます）'],
    ['✓', '〜て / 〜ないで ではなく、連用形と ず で文をつなぐ'],
    ['✓', '漢語動詞: 収集する, 究明する, 終了する'],
    ['✗', '1 つのエッセイで だ / です を混ぜる'],
    ['✗', 'チャットで べく, をもって, いかん を使う']
  ];
  S.push({
    level: 'core', id: 'n1-formal', title: '改まった書き言葉の文法', pillar: '文法', file: 'n1-formal.md',
    tag: '話し言葉を、レポートや社説の<b>書き言葉</b>に変えます：である、読点代わりの連用形、べく、をもって、に即して、いかん。',
    code: fmCode.join('\n'),
    html: strip('jn1-a-f1-st') +
      I('jn1-a-f1-bu', 20, 90, '', { w: 310, cls: 'jn1-a-bub jn1-a-bl blue hidden' }) +
      fig('jn1-a-f1-mio', 60, 270, 'Mio', '話し言葉で', 'blue') +
      I('jn1-a-f1-pp', 350, 90, '', { w: 430, cls: 'jn1-a-paper purple hidden' }) +
      I('jn1-a-f1-pt', 350, 360, '', { w: 430, cls: 'jn1-a-tag gray hidden' }) +
      I('jn1-a-f1-rw', 20, 84, '<div class="hd">お知らせ全文 · 話し言葉 → 書き言葉</div>' +
        '<div class="jn1-a-sp">' + FM_RW.sp + '</div>' +
        '<div class="jn1-a-wr"><span class="jn1-a-jp">' + FM_RW.wr + '</span><span class="jn1-a-ro">' + FM_RW.ro + '</span><span class="jn1-a-en">' + FM_RW.en + '</span></div>' +
        '<div class="jn1-a-keys">' + FM_RW.keys.map(function (k) { return '<span class="chip purple"><b>' + k[0] + '</b> ' + k[1] + ' · ' + k[2] + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card purple hidden' }) +
      I('jn1-a-f1-ck', 120, 96, '<div class="hd">提出前のチェック</div>' + FM_CK.map(function (c) {
        return '<div class="jn1-a-li ' + (c[0] === '✓' ? 'jn1-a-yes' : 'jn1-a-no') + '">' + c[0] + ' ' + c[1] + '</div>';
      }).join(''), { w: 560, cls: 'card gray hidden' }) +
      moral('jn1-a-f1-moral', '文章ごとに文体を 1 つ決めれば、文末も接続表現もすべてそれに従う'),
    steps: [
      { line: fmAt('# 書き言葉', '用途：レポート', '不向き：チャット'), say: 'Mio はこう言い、レポートでは<b>別の</b>言い方をします。N1 の読解はこの書き言葉であふれています。', run: function (a) { fmShow(a, 0); }, wait: 3800 },
      { line: fmAt('だ・です → である', '〜のだ → 〜のである', '〜だろう → 〜であろう'), say: 'エッセイやレポートの文末は<b>である</b>です。だ・です は である に、だろう は <b>であろう</b> になります。', run: function (a) { fmShow(a, 1); }, wait: 4000 },
      { line: fmAt('〜て、→ 連用形', '〜ないで → 〜ず', '和語動詞 → 漢語'), say: '書き言葉では、節を<b>連用形</b>（収集し、）や <b>ず</b> でつなぎ、収集する のような漢語動詞を好んで使います。', run: function (a) { fmShow(a, 2); }, wait: 4400 },
      { line: fmAt('# 3. 〜べく', '辞書形 + べく', '依頼の前には使わない'), say: '<b>べく</b> は「〜するために」という意味で、決意のニュアンスがあります。後ろに依頼や命令は来ません。', run: function (a) { fmShow(a, 3); }, wait: 4400 },
      { line: fmAt('# 4. 〜をもって', '本日をもって', '書面をもって'), say: '<b>をもって</b> は時点、多くは終わりの時点（本日をもって, as of today）か、手段（書面をもって, in writing）を表します。', run: function (a) { fmShow(a, 4); }, wait: 4200 },
      { line: fmAt('# 5. 〜に即して', '実態に即して', 'に沿って を使う'), say: '<b>に即して</b> は「事実や規則にぴったり合わせて」という意味です。計画や希望には に沿って を使います。', run: function (a) { fmShow(a, 5); }, wait: 4200 },
      { line: fmAt('# 6. 〜いかん', '結果いかんでは', '理由のいかんを問わず'), say: '<b>いかん</b> は改まった「どうなるか」です：いかんでは（〜次第では）、のいかんを問わず（〜にかかわらず）。', run: function (a) { fmShow(a, 6); }, wait: 4600 },
      { line: fmAt('〜て、→ 連用形', '# 3. 〜べく', '# 4. 〜をもって', '# 5. 〜に即して', '# 6. 〜いかん'), say: 'まとめると、くだけた説明が<b>正式なお知らせ</b>になります。印の付いた部分は、どれもこのレッスンの文型です。', run: function (a) {
        paint(a, FM_ALL, 'jn1-a-f1-rw');
        a.text('jn1-a-f1-st', '');
      }, wait: 5200 },
      { line: fmAt('# Check（評価）', '顧客向けのお知らせ', '論文・レポート'), say: '最後の確認：1 つの文章に<b>文体は 1 つ</b>。お知らせは改まった語とともに ます を使ってもよく、エッセイは全体を である で通します。', run: function (a) {
        paint(a, FM_ALL, 'jn1-a-f1-ck jn1-a-f1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Emphasis & extremes ======================= */
  var emCode = [
    '# 強調 kyōchō · N1 の強調表現',
    'どれも決まった型（fixed frame）がある：まるごと覚える',
    '',
    '# 「X でさえ」（最低限の例）',
    '〜すら / ですら: 書き言葉の さえ',
    '  さえ〜ば（〜さえすれば）には すら の形がない',
    '〜だに: 想像するだに / 微動だにしない',
    '',
    '# 一つも〜ない',
    '一 + 助数詞 + たりとも + 否定',
    '誰一人として / 一日として + 否定',
    '',
    '# 極端な程度',
    'な形容詞 + 極まりない: 失礼極まりない',
    'N + の極み: 贅沢の極み（〜の頂点）',
    'N + の至り: 光栄の至り（決まった名詞）',
    '',
    '# 強い気持ち',
    'V-て + やまない: 願ってやまない',
    'N + を禁じ得ない: 驚きを禁じ得ない',
    '',
    '# コツ',
    '名詞を合わせる: 光栄の至り ✓ 嬉しいの至り ✗'
  ];
  var emAt = finder(emCode, 'n1-emphasis');
  var EM_G = [
    ['X でさえ', '最低限の例', 'blue'],
    ['一つも〜ない', '一 + 助数詞 + 否定', 'green'],
    ['極端な程度', '性質の頂点', 'amber'],
    ['強い気持ち', '止まらない気持ち', 'purple']
  ];
  /* chips: [group index, label] in step order */
  var EM_C = [[0, 'すら'], [0, 'だに'], [1, 'たりとも'], [1, '一〜として'], [2, '極まりない'], [2, 'の極み'], [2, 'の至り'], [3, 'てやまない'], [3, 'を禁じ得ない']];
  /* each chip must have its note line so the map and the notes cannot drift */
  [['すら', '〜すら'], ['だに', '〜だに'], ['たりとも', 'たりとも'], ['一〜として', '誰一人として'], ['極まりない', '極まりない'], ['の極み', 'の極み'], ['の至り', 'の至り'], ['てやまない', 'やまない'], ['を禁じ得ない', '禁じ得ない']]
    .forEach(function (p, k) { if (EM_C[k][1] !== p[0]) throw new Error('n1-emphasis: chip order'); emAt(p[1]); });
  /* point cards; c = how many chips are on the map after this step, now = chips that glow */
  var EM_P = [
    { c: 0, now: [], st: ['強調', 'kyōchō'], hd: '驚いた · odoroita', m: 'ただの事実：“I was surprised.”', f: 'N1 の文型は重みを加える — どれも決まった型の中で',
      ex: [['被害の大きさに驚いた。', 'higai no ōkisa ni odoroita', '“I was surprised by the scale of the damage.” (plain)', 'jn1-a-plain'],
        ['被害の大きさに、驚きを禁じ得ない。', 'higai no ōkisa ni, odoroki o kinjienai', '“One cannot help being shocked by the scale of the damage.”']],
      n: '4 つの役割：X でさえ · 一つも〜ない · 極端な程度 · 強い気持ち' },
    { c: 1, now: [0], st: ['〜すら', 'sura'], hd: '〜すら / ですら · sura', m: '〜さえ（最低限と思えるものすら）', f: 'N + すら · 人 + ですら',
      ex: [['忙しすぎて、昼食をとる時間すらなかった。', 'isogashi-sugite, chūshoku o toru jikan sura nakatta', '“I was so busy I didn’t even have time for lunch.”'],
        ['専門家ですら判断に迷う問題だ。', 'senmonka de sura handan ni mayou mondai da', '“It is a problem that even experts struggle to judge.”']],
      n: 'さえ に近いが、より書き言葉的。さえ〜ば（〜さえすれば）の型には すら の形がない。' },
    { c: 2, now: [1], st: ['〜だに', 'dani'], hd: '〜だに · dani', m: '〜するだけでも（考える・聞く）· 〜さえしない（動く）', f: '想像する・考える・聞く + だに · 微動だにしない',
      ex: [['事故の様子は、想像するだに恐ろしい。', 'jiko no yōsu wa, sōzō suru dani osoroshii', '“Even just imagining the accident is frightening.”'],
        ['名前を呼ばれても、彼は微動だにしなかった。', 'namae o yobarete mo, kare wa bidō dani shinakatta', '“Even when his name was called, he did not move a muscle.”']],
      n: '使える動詞は少数に決まっている。新しく作らない：食べるだに ✗' },
    { c: 4, now: [2, 3], st: ['一日たりとも', 'ichinichi taritomo'], hd: '〜たりとも · 一〜として', m: '一つも〜ない（回・円・人 …）', f: '一 + 助数詞 + たりとも / として + 否定',
      ex: [['本番まで、一日たりとも練習を休まなかった。', 'honban made, ichinichi taritomo renshū o yasumanakatta', '“Not a single day of practice was skipped before the performance.”'],
        ['会議では、誰一人として反対しなかった。', 'kaigi de wa, dare hitori to shite hantai shinakatta', '“Not one person objected at the meeting.”']],
      n: 'たりとも ＝「ごくわずかでも許されない」。文末に否定が必要。' },
    { c: 6, now: [4, 5], st: ['〜極まりない · 〜の極み', 'kiwamarinai · no kiwami'], hd: '〜極まりない · 〜の極み', m: 'この上なく X · X の頂点', f: 'な形容詞の語幹 + 極まりない · N + の極み',
      ex: [['連絡もなく約束を破るとは、失礼極まりない。', 'renraku mo naku yakusoku o yaburu to wa, shitsurei kiwamarinai', '“Breaking a promise without a word is utterly rude.”'],
        ['山頂の温泉で星を眺めるとは、贅沢の極みだ。', 'sanchō no onsen de hoshi o nagameru to wa, zeitaku no kiwami da', '“Gazing at stars from a mountaintop hot spring is the height of luxury.”']],
      n: '極まりない は主に悪いことを評価する（失礼, 危険, 不愉快）。の極み は良い意味にも悪い意味にも使う。' },
    { c: 7, now: [6], st: ['光栄の至り', 'kōei no itari'], hd: '〜の至り · no itari', m: 'この上ない（決まった言い回しで）', f: '光栄・恐縮・赤面・若気 + の至り',
      ex: [['このような賞をいただき、光栄の至りです。', 'kono yō na shō o itadaki, kōei no itari desu', '“Receiving such an award is the greatest honour.”'],
        ['今思えば、あの無謀な計画は若気の至りだった。', 'ima omoeba, ano mubō na keikaku wa wakage no itari datta', '“Looking back, that reckless plan was youthful folly.”']],
      n: '決まった名詞だけ。規則ではなく、フレーズごと覚える。' },
    { c: 8, now: [7], st: ['〜てやまない', 'te yamanai'], hd: '〜てやまない · te yamanai', m: '止むことのない気持ち', f: '願う・祈る・期待する・愛する + てやまない',
      ex: [['皆様のご健康を心より願ってやみません。', 'minasama no go-kenkō o kokoro yori negatte yamimasen', '“I sincerely and always wish you all good health.”'],
        ['彼女が愛してやまない故郷の海', 'kanojo ga aishite yamanai kokyō no umi', '“the sea of the hometown she loves so deeply”']],
      n: 'スピーチ・手紙・序文で使う。一回きりの行動ではなく、話し手の変わらない願いや愛情。' },
    { c: 9, now: [8], st: ['〜を禁じ得ない', 'o kinjienai'], hd: '〜を禁じ得ない · o kinjienai', m: 'X の気持ちを抑えられない', f: '驚き・同情・怒り・涙・失望 + を禁じ得ない',
      ex: [['被害の大きさに、驚きを禁じ得ない。', 'higai no ōkisa ni, odoroki o kinjienai', '“One cannot help being shocked by the scale of the damage.”'],
        ['彼の置かれた境遇には、同情を禁じ得ない。', 'kare no okareta kyōgū ni wa, dōjō o kinjienai', '“I cannot help feeling sympathy for his situation.”']],
      n: '感情を表す名詞 + を禁じ得ない。硬い書き言葉で、話すときは 〜ずにはいられない を使う。' }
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
    level: 'core', id: 'n1-emphasis', title: '強調と極端な表現', pillar: '文法', file: 'n1-emphasis.md',
    tag: '重みを加える N1 の 9 つの文型 — すら, だに, たりとも, 極まりない, の至り, てやまない, を禁じ得ない — それぞれの決まった型とともに。',
    code: emCode.join('\n'),
    html: strip('jn1-a-e2-st') +
      I('jn1-a-e2-pt', 20, 86, '', { w: 480, cls: 'card jn1-a-pt purple hidden' }) +
      I('jn1-a-e2-map', 516, 86, EM_G.map(function (g, j) {
        return '<div class="jn1-a-grp ' + g[2] + '" id="jn1-a-e2-g' + j + '"><div class="jn1-a-gh"><b>' + g[0] + '</b><small>' + g[1] + '</small></div><div class="jn1-a-gc">' +
          EM_C.map(function (c, n) { return c[0] === j ? '<span class="chip ' + g[2] + ' hidden" id="jn1-a-e2-c' + n + '">' + c[1] + '</span>' : ''; }).join('') + '</div></div>';
      }).join(''), { w: 264, cls: 'hidden' }) +
      I('jn1-a-e2-fit', 120, 92, '<div class="hd">型で決まる · 当てはまる？</div><div class="jn1-a-fitg">' + EM_FIT.map(function (f) {
        return '<div class="jn1-a-li ' + (f[1] ? 'jn1-a-yes' : 'jn1-a-no') + '">' + (f[1] ? '✓ ' : '✗ ') + '<span class="jn1-a-jp">' + f[0] + '</span></div>';
      }).join('') + '</div><div class="jn1-a-note">至り は決まった名詞 · たりとも は否定が必要 · 禁じ得ない は感情の名詞</div>', { w: 560, cls: 'card gray hidden' }) +
      moral('jn1-a-e2-moral', '強調の文型は自由な規則ではなく、型ごとまるごと覚える'),
    steps: [
      { line: emAt('# 強調', 'fixed frame'), say: 'ただの 驚いた は事実を述べるだけです。N1 の文型は<b>重み</b>を加え、それぞれが決まった型の中で使われます。', run: function (a) { emShow(a, 0); }, wait: 4000 },
      { line: emAt('〜すら / ですら', 'さえ〜ば'), say: '<b>すら</b> は書き言葉の さえ で、「最低限のものさえなかった」という意味です。人には <b>ですら</b> を使います。', run: function (a) { emShow(a, 1); }, wait: 4200 },
      { line: emAt('〜だに'), say: '<b>だに</b> はごく限られた動詞と使います：想像するだに恐ろしい、そして決まり文句の 微動だにしない。', run: function (a) { emShow(a, 2); }, wait: 4200 },
      { line: emAt('たりとも', '誰一人として'), say: '「一つも〜ない」は <b>一 + 助数詞 + たりとも</b>、または 一〜として で表し、必ず否定で締めます。', run: function (a) { emShow(a, 3); }, wait: 4400 },
      { line: emAt('極まりない', 'の極み'), say: '<b>極まりない</b> は主に非難に使い（失礼極まりない）、<b>の極み</b> は良くも悪くも頂点を表します。', run: function (a) { emShow(a, 4); }, wait: 4400 },
      { line: emAt('の至り'), say: '<b>の至り</b> は決まり文句の中だけで使います：光栄の至り、恐縮の至り、若気の至り。', run: function (a) { emShow(a, 5); }, wait: 4000 },
      { line: emAt('やまない'), say: '<b>てやまない</b> は変わらない願いや愛情を表し、スピーチや手紙で聞かれます：願ってやみません。', run: function (a) { emShow(a, 6); }, wait: 4200 },
      { line: emAt('禁じ得ない'), say: '<b>を禁じ得ない</b>：抑えきれない感情を表す名詞と使います。話し言葉では 〜ずにはいられない で同じことを言えます。', run: function (a) { emShow(a, 7); }, wait: 4400 },
      { line: emAt('# コツ', '光栄の至り ✓'), say: 'よくある間違いは<b>型</b>を崩すことです：名詞を間違える、「一」が抜ける、名詞の位置に動詞を置く。', run: function (a) {
        a.text('jn1-a-e2-st', jp('型を守る', 'kata o mamoru', 'keep the frame'));
        paint(a, EM_ALL, 'jn1-a-e2-st jn1-a-e2-fit jn1-a-e2-moral');
        a.flash('jn1-a-e2-fit', 'shake');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Abstract vocabulary ======================= */
  var avCode = [
    '# 抽象語彙 chūshō goi · 社説の語彙',
    'する動詞としても使える漢語名詞',
    '',
    '# 変化',
    '促進 そくしん promote ⇔ 抑制 よくせい restrain',
    '緩和 かんわ ease ⇔ 強化 きょうか tighten',
    '拡大 かくだい widen ⇔ 縮小 しゅくしょう shrink',
    '是正 ぜせい put right (an unfair state)',
    '',
    '# 評価',
    '顕著な けんちょ marked · 著しい いちじるしい',
    '妥当な だとう valid, reasonable',
    '深刻な しんこく serious · 画期的な かっきてき',
    '',
    '# 関係',
    '均衡 きんこう balance · 矛盾 むじゅん',
    '相関 そうかん correlation · 依存 いぞん',
    '',
    '# 懸念と影響',
    '懸念 けねん concern · 弊害 へいがい harm',
    '恩恵 おんけい benefit · 波及 はきゅう ripple',
    '',
    '# 連語（動詞もセットで覚える）',
    '懸念を抱く · 弊害が生じる · 均衡を保つ',
    '是正を図る · 恩恵を受ける · 打撃を受ける',
    '',
    '# 接頭辞・接尾辞',
    '不透明 · 非効率 · 未解決 · 無関心',
    '形骸化 · 透明性 · 画一的',
    '',
    '# 類義語',
    '心配 日常的 · 懸念 改まった語、これから起こり得るリスク',
    '適切 その場に合う · 妥当 論理的に正しい'
  ];
  var avAt = finder(avCode, 'n1-abstract-vocab');
  /* clusters: [name, tone, words [kanji, kana, english]] */
  var AV_CL = [
    ['変化', 'blue', [['促進', 'そくしん', 'promote'], ['抑制', 'よくせい', 'restrain'], ['緩和', 'かんわ', 'ease'], ['強化', 'きょうか', 'tighten'], ['拡大', 'かくだい', 'widen'], ['是正', 'ぜせい', 'put right']]],
    ['評価', 'amber', [['顕著な', 'けんちょ', 'marked'], ['著しい', 'いちじるしい', 'striking'], ['妥当な', 'だとう', 'valid'], ['深刻な', 'しんこく', 'serious'], ['画期的な', 'かっきてき', 'pioneering'], ['有益な', 'ゆうえき', 'useful']]],
    ['関係', 'green', [['均衡', 'きんこう', 'balance'], ['矛盾', 'むじゅん', 'conflict'], ['相関', 'そうかん', 'correlate'], ['依存', 'いぞん', 'reliance'], ['両者', 'りょうしゃ', 'the two'], ['因果', 'いんが', 'cause-effect']]],
    ['懸念と影響', 'red', [['懸念', 'けねん', 'concern'], ['弊害', 'へいがい', 'harm'], ['恩恵', 'おんけい', 'benefit'], ['波及', 'はきゅう', 'ripple'], ['打撃', 'だげき', 'blow'], ['格差', 'かくさ', 'disparity']]]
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
    ['心配', 'しんぱい', '日常の心配、話題を問わない', '懸念', 'けねん', '改まった語。これから起こり得るリスク'],
    ['適切', 'てきせつ', 'その場の状況に合っている', '妥当', 'だとう', '論理的に正しく、根拠がある'],
    ['著しい', 'いちじるしい', '形容詞。大きな変化全般', '顕著', 'けんちょ', 'な形容詞。目に見える傾向や効果']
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
    level: 'core', id: 'n1-abstract-vocab', title: '抽象語彙', pillar: '語彙', file: 'n1-abstract-vocab.md',
    tag: '社説によく出る漢語 — 促進, 抑制, 懸念, 弊害, 均衡 — を、グループごとに、一緒に使う動詞とともに覚えます。',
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
      I('jn1-a-v3-col', 20, 84, '<div class="hd">名詞 + 助詞 + よく一緒に使う動詞</div>' + AV_COL.map(function (c) {
        return '<div class="jn1-a-col"><span class="chip red">' + c[0] + '</span><span class="jn1-a-op">' + c[1] + '</span><span class="chip blue">' + c[2] + '</span><i>' + c[3] + '</i></div>';
      }).join(''), { w: 560, cls: 'card gray hidden' }) +
      I('jn1-a-v3-af', 20, 84, '<div class="hd">1 つの接頭辞・接尾辞 · 単語のファミリー全体</div><div class="jn1-a-afg">' + AV_AF.map(function (f) {
        return '<div class="jn1-a-af"><b>' + f[0] + '</b><small>' + f[1] + '</small><span class="jn1-a-jp">' + f[2] + '</span><i>' + f[3] + '</i></div>';
      }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-v3-nu', 20, 84, '<div class="hd">類義語 · 日常語 ↔ 社説の語</div>' + AV_NU.map(function (n) {
        return '<div class="jn1-a-nu"><div class="blue"><b>' + n[0] + '</b><small>' + n[1] + '</small><i>' + n[2] + '</i></div><span class="jn1-a-op">↔</span>' +
          '<div class="purple"><b>' + n[3] + '</b><small>' + n[4] + '</small><i>' + n[5] + '</i></div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-v3-dc', 20, 84, '<div class="hd">社説を読み解く</div><div class="jn1-a-wr"><span class="jn1-a-jp">' + AV_S.map(function (p) {
        return p.length === 3 ? '<mark>' + p[0] + '</mark>' : p[0];
      }).join('') + '</span><span class="jn1-a-ro">' + AV_RO + '</span><span class="jn1-a-en">' + AV_EN + '</span></div><div class="jn1-a-keys">' +
        AV_KEYS.map(function (p) { var w = AV_CL[p[1]][2][p[2]]; return '<span class="chip ' + AV_CL[p[1]][1] + '"><b>' + w[0] + '</b> ' + w[1] + ' · ' + w[2] + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card purple hidden' }) +
      moral('jn1-a-v3-moral', '社説の語彙はグループで、対義語と動詞とセットで覚える'),
    steps: [
      { line: avAt('# 抽象語彙', '漢語名詞'), say: '社説の一文。キーワードは ' + AV_KEYS.length + ' 個。どれも<b>漢語</b>名詞で、多くは する 動詞としても使えます。グループに分けてみましょう。', run: function (a) {
        a.text('jn1-a-v3-st', jp('抽象語彙', 'chūshō goi', 'abstract vocabulary'));
        avGrid(a, -1, []);
        paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# 変化', '促進 そくしん', '緩和 かんわ', '拡大 かくだい', '是正'), say: '<b>変化</b>の語は対になっています：促進 ⇔ 抑制、緩和 ⇔ 強化。是正 は不公正な状態を正すことです。', run: function (a) {
        a.text('jn1-a-v3-st', jp('変化', 'henka', 'change'));
        avGrid(a, 0, [0]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4400 },
      { line: avAt('# 評価', '顕著な', '妥当な', '深刻な'), say: '<b>評価</b>の語は結果を判断します：顕著な（marked）、妥当な（valid）、深刻な（serious）。', run: function (a) {
        a.text('jn1-a-v3-st', jp('評価', 'hyōka', 'evaluation'));
        avGrid(a, 1, [0, 1]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# 関係', '均衡 きんこう', '相関 そうかん'), say: '<b>関係</b>の語は 2 つの物事のつながり方を表します：均衡（balance）、矛盾、相関、依存。', run: function (a) {
        a.text('jn1-a-v3-st', jp('関係', 'kankei', 'relations'));
        avGrid(a, 2, [0, 1, 2]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# 懸念と影響', '懸念 けねん', '恩恵 おんけい'), say: '<b>懸念と影響</b>：懸念、弊害、恩恵。これで一文のキーワードがすべて読み解けました。', run: function (a) {
        a.text('jn1-a-v3-st', jp('影響', 'eikyō', 'concerns & effects'));
        avGrid(a, 3, [0, 1, 2, 3]); paint(a, AV_ALL, AV_GRID);
      }, wait: 4200 },
      { line: avAt('# 連語', '懸念を抱く', '是正を図る'), say: '名詞と一緒に<b>動詞</b>も覚えましょう：懸念を抱く、弊害が生じる、均衡を保つ。試験ではこの組み合わせが問われます。', run: function (a) {
        a.text('jn1-a-v3-st', jp('連語', 'rengo', 'collocations'));
        paint(a, AV_ALL, 'jn1-a-v3-st jn1-a-v3-col');
      }, wait: 4400 },
      { line: avAt('# 接頭辞', '不透明', '形骸化'), say: '接頭辞・接尾辞は単語のファミリーを作ります：<b>不・非・未・無</b> は否定、<b>化・性・的</b> は語を過程や性質に変えます。', run: function (a) {
        a.text('jn1-a-v3-st', jp('接頭辞・接尾辞', 'settōji · setsubiji', 'prefixes & suffixes'));
        paint(a, AV_ALL, 'jn1-a-v3-st jn1-a-v3-af');
      }, wait: 4400 },
      { line: avAt('# 類義語', '心配 日常的', '適切 その場に合う'), say: '類義語は<b>文体</b>と焦点が違います：懸念 はこれから起こり得るリスクへの改まった心配、妥当 は論理的に正しいという意味です。', run: function (a) {
        a.text('jn1-a-v3-st', jp('類義語', 'ruigigo', 'near-synonyms'));
        paint(a, AV_ALL, 'jn1-a-v3-st jn1-a-v3-nu');
      }, wait: 4600 },
      { line: avAt('# 変化', '# 関係', '# 懸念と影響'), say: '社説に戻りましょう。グループで整理すると、一文全体がすっきり読めます — <b>' + AV_KEYS.length + '</b> 語、4 つのグループです。', run: function (a) {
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
        ['非公式の練習', 'このトラックはオリジナルの練習教材であり、JLPT とは無関係で、JLPT の問題から取ったものでもありません'],
        ['である調', 'エッセイ・論文・社説で使う普通体の書き言葉。です・ます調 はお知らせや手紙で使う丁寧な文体'],
        ['連用中止形', '話し言葉なら 〜て を使うところで使う連用形（形容詞は 〜く、否定は 〜ず）'],
        ['〜べく', '古典の べし から。「〜するために」で、決意を伴うことが多い。する → すべく。主節は依頼や命令にならない'],
        ['〜をもって', '〜の時点で（多くは終わり：本日をもって）または 〜によって（書面をもって）。〜をもってすれば ＝「X があれば、〜でさえ」'],
        ['〜に即して', '事実・実態・規則に合わせること。に沿って は計画・方針・相手の希望に従う'],
        ['〜いかん', 'N(の)いかんで/では ＝ 〜次第で。N のいかんを問わず / にかかわらず / によらず ＝ 〜に関係なく']
      ],
      pitfalls: [
        '1 つのエッセイの中で です・ます と である を混ぜる。',
        'べく で文を終える：主節が必要（〜べく、…した）。',
        'をもって を「〜によって」だけで読む：日付と使うと「〜の時点で」の意味になり、多くは終わり（本日をもって終了）、ときに規則の施行時点（4月1日をもって施行）を表す。',
        '〜て をすべて連用形にする：2 つ 3 つ続くと硬く読みにくいので、〜た後、〜ことで などで変化をつける。',
        'チャットでこれらの文型を使う：プレスリリースのように聞こえる。'
      ],
      uses: [
        'N1 読解の社説や公的なお知らせを読む。',
        '職場や大学でレポートや論文を書く。',
        '会議メモを議事録にまとめる。'
      ],
      interview: [
        { q: 'である調 に書き換えてください：「準備が足りなかったんだと思います。」', a: '「準備が不十分であったと考えられる。」 (junbi ga fujūbun de atta to kangaerareru)' },
        { q: '「合格すべく、頑張ってください。」 はなぜ間違いですか？', a: 'べく は主語自身の目的を表すため、依頼や命令にはつなげられません。「合格できるよう、頑張ってください。」 を使います。' }
      ]
    },
    'n1-emphasis': {
      facts: [
        ['すら', '〜さえ（最低限）。さえ の書き言葉版だが、さえ〜ば（〜さえすれば）の用法はない'],
        ['だに', '〜するだけでも。主に 想像するだに, 考えるだに, 聞くだに + 感情、および決まり文句の 微動だにしない'],
        ['たりとも', '一 + 助数詞 + たりとも + 否定：「一つも〜ない」'],
        ['極まりない / 極まる', 'な形容詞の語幹 + 極まりない。多くは否定的な評価（無礼, 危険, 不愉快）'],
        ['の至り', '決まった組み合わせ：光栄の至り, 恐縮の至り, 赤面の至り, 若気の至り'],
        ['てやまない', '話し手の変わらない願いや気持ち：願って/祈って/期待して/愛してやまない'],
        ['を禁じ得ない', '抑えきれない感情：驚き, 同情, 怒り, 涙, 失望を禁じ得ない']
      ],
      pitfalls: [
        'の至り に自由な名詞を使う（嬉しさの至り ✗）。',
        'たりとも の後の否定を忘れる。',
        '自分が計画した行動に を禁じ得ない を使う：自然にわき上がる感情に使う表現。',
        '話し言葉で使いすぎる：大げさ、または硬く聞こえる。'
      ],
      uses: [
        'スピーチや受賞のあいさつ：光栄の至りです, 願ってやみません。',
        '怒りや同情を表す社説：怒りを禁じ得ない。',
        '筆者の気持ちの強さを問う読解問題。'
      ],
      interview: [
        { q: '「1 分たりとも無駄にできない」を N1 らしい表現で言ってください。', a: '「一分たりとも無駄にはできない。」 (ippun taritomo muda ni wa dekinai)' },
        { q: '失礼極まりない と 贅沢の極み の違いは何ですか？', a: '極まりない は な形容詞の語幹に付き、多くは非難を表します。の極み は名詞に付いて頂点を表し、良い意味にもなります。' }
      ]
    },
    'n1-abstract-vocab': {
      facts: [
        ['漢語', '漢字由来の語。抽象名詞の多くは 2 字の漢語で、する も付く'],
        ['対義語のペア', '促進 ⇔ 抑制, 緩和 ⇔ 強化, 拡大 ⇔ 縮小, 増加 ⇔ 減少'],
        ['連語（コロケーション）', '懸念を抱く, 弊害が生じる, 均衡を保つ, 是正を図る, 恩恵を受ける'],
        ['接辞', '不・非・未・無 は否定。〜化（〜になる）、〜性（性質）、〜的（〜のような）'],
        ['依存', 'いぞん と いそん の両方が聞かれるが、今は いぞん が一般的']
      ],
      pitfalls: [
        '動詞なしで単語だけを覚える：懸念をする ✗ → 懸念を抱く / 懸念される。',
        '未（まだ〜ない）と 不（〜ない）を混同する：未解決 ＝ まだ解決していない。不解決 という語はない。',
        '日常の小さな心配に 懸念 を使う：心配 のほうが合う。',
        '著しい を ちょしい と読む：正しくは いちじるしい。'
      ],
      uses: [
        '読解問題の社説、白書、論説文。',
        'ビジネス文書：課題の是正を図る, リスクへの懸念。',
        '用法の語彙問題 — その語を正しく使っている文を選ぶ。'
      ],
      interview: [
        { q: '緩和 と 促進 の対義語を答えてください。', a: '強化（きょうか, tighten）と 抑制（よくせい, restrain）。' },
        { q: '形骸化 とはどういう意味ですか？ 例文を作ってください。', a: '形だけになり、中身がなくなること。「毎週の会議が形骸化している。」 (The weekly meeting has become a mere formality.)' }
      ]
    }
  });
})();
