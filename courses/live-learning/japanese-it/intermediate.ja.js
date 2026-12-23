/* Japanese for IT Work track — Intermediate (level 'mid'): code review in Japanese, writing bug reports
 * (不具合報告), regular IT meetings (定例).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state, so a deep link or fast-forward lands on the same picture as playback.
 * Japanese is always shown with a reading (Hepburn romaji with macrons) and an English meaning.
 * All reviews, reports and dialogue are original; people, companies and projects are fictional
 * (vendor: Ruri Dev ルリ開発, client: Kotori Transport コトリ運輸, a delivery booking system).
 * Meeting manners in general (opening, agreeing, disagreeing) are in Business Japanese › Phrases for Meetings;
 * this lesson covers the IT 定例 itself: issue list, action items, taking items back.
 * CSS: intermediate.css (+ shared helpers in core.css). Every class and id is prefixed jit-a-. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('japanese-it ' + name + ': note line not found: ' + arguments[k]);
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
  var jp = function (j, r, e) {
    return '<span class="jit-a-jp">' + j + '</span>' + (r ? '<span class="jit-a-ro">' + r + '</span>' : '') + (e ? '<span class="jit-a-en">' + e + '</span>' : '');
  };
  var li = function (j, r, e) { return '<div class="jit-a-li">' + jp(j, r, e) + '</div>'; };
  var strip = function (id) { return I(id, 110, 14, '', { w: 580, cls: 'jit-a-strip purple hidden' }); };
  var FIG = '<svg class="jit-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jit-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jit-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jit-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jit-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="jit-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jit-a-mo jit-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jit-a-mo jit-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jit-a-mo jit-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'jit-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'jit-a-hap jit-a-sad'); if (m) a.add(id, 'jit-a-' + m); };

  var S = [];

  /* ======================= 4. Code review in Japanese ======================= */
  var crCode = [
    '# コードレビュー · コードを確認し合うこと',
    'プルリク pururiku · プルリクエスト（PR）',
    '指摘 shiteki · レビューのコメント、見つかった問題点',
    '',
    '# 重さをラベルで示す（ルールはチームによる）',
    '[MUST] 必須 · マージ前に修正',
    '[Q] 質問 shitsumon · 質問のみ',
    '[IMO] 提案 teian · 提案',
    '[NITS] 細かい点 · ごく小さく、任意',
    '',
    '# コメントの書き方',
    '〜が漏れています · 〜が抜けている',
    '〜の意図を教えてください · なぜ〜？',
    '〜した方が読みやすいと思います',
    '〜にしませんか · 〜しましょうか？',
    '- 理由を書く：仕様やバグを示す',
    '',
    '# レビュー用語',
    '可読性 kadokusei · 読みやすさ',
    '命名 meimei · 名前の付け方',
    '冗長 jōchō · むだが多い',
    '共通化 kyōtsūka · 共通部品にまとめる',
    '境界値 kyōkaichi · 境界の値',
    '例外処理 reigai shori · 例外の扱い',
    '定数 teisū · 変わらない値',
    '',
    '# 返事',
    'ご指摘ありがとうございます',
    '修正しました · 修正した',
    'コメントを追記しました · コメントを書き足した',
    '別チケットで対応させてください',
    '',
    '# 承認する',
    '修正を確認しました。LGTMです',
    '- 人ではなくコードをレビューする'
  ];
  var crAt = finder(crCode, 'code-review-ja');
  var CR_L = [
    'def cancel(booking, now):',
    '    tmp = booking.start - now',
    '    if tmp.days < 0:',
    '        raise BookingError("E102")',
    '    for i in range(3):',
    '        if api.cancel(booking.id):',
    '            break',
    '    booking.status = "cancelled"',
    '    notify(booking.user, "cancel")',
    '    return booking'
  ];
  if (CR_L.some(function (l) { return l.length > 44; })) throw new Error('code-review-ja: code line too long');
  /* labels: [key, Japanese, reading, English, tone] */
  var CR_K = [['MUST', '必須', 'hissu', 'マージ前に必ず修正', 'red'], ['Q', '質問', 'shitsumon', '質問のみ（依頼ではない）', 'blue'],
    ['IMO', '提案', 'teian', '提案（判断は作成者）', 'purple'], ['NITS', '細かい点', 'komakai ten', 'ごく小さく、任意', 'gray']];
  /* comments: [label index, code lines, Japanese, reading, English, softener note, reply jp, reply reading, reply English, outcome 0 fixed / 1 later] */
  var CR_C = [
    [0, [1, 2], '前日18時以降はキャンセル不可という仕様です。期限のチェックが漏れています。', 'zenjitsu jūhachi-ji ikō wa kyanseru fuka to iu shiyō desu. kigen no chekku ga morete imasu',
      '“The spec says no cancelling from 18:00 the day before. The deadline check is missing.”', '理由を示す：仕様を根拠にする',
      'ご指摘ありがとうございます。期限チェックを追加しました。', 'go-shiteki arigatō gozaimasu. kigen chekku o tsuika shimashita', '“Thanks for spotting it. I added the deadline check.”', 0],
    [1, [4], 'リトライを3回にしている意図を教えてください。', 'ritorai o san-kai ni shite iru ito o oshiete kudasai',
      '“Could you tell me why the retry count is 3?”', '意図を聞く — まだ判断しない',
      '外部APIの仕様で最大3回とされています。コメントを追記しました。', 'gaibu API no shiyō de saidai san-kai to sarete imasu. komento o tsuiki shimashita', '“The external API allows at most 3. I added a code comment.”', 0],
    [2, [7, 8], '"cancelled" などの文字列は、定数にした方が読みやすいと思います。', '“cancelled” nado no mojiretsu wa, teisū ni shita hō ga yomiyasui to omoimasu',
      '“I think strings like “cancelled” would read better as constants.”', 'やわらかく：〜した方が … と思います',
      '今回は対象外とし、別チケットで対応させてください。', 'konkai wa taishōgai to shi, betsu chiketto de taiō sasete kudasai', '“Can I leave it out of this PR and handle it in a separate ticket?”', 1],
    [3, [1], 'tmp ではなく、remaining のような意味のある名前にしませんか。', 'tmp de wa naku, remaining no yō na imi no aru namae ni shimasen ka',
      '“Instead of tmp, shall we use a meaningful name like remaining?”', '誘いかけ：〜しませんか',
      '修正しました。', 'shūsei shimashita', '“Fixed.”', 0]
  ];
  var CR_FIX = CR_C.filter(function (c) { return c[9] === 0; }).length, CR_LATER = CR_C.length - CR_FIX;
  if (CR_C.length !== 4 || CR_FIX !== 3 || CR_LATER !== 1) throw new Error('code-review-ja: comment data');
  var CR_V = [['指摘', 'shiteki', 'review comment'], ['可読性', 'kadokusei', 'readability'], ['命名', 'meimei', 'naming'], ['冗長', 'jōchō', 'redundant'], ['共通化', 'kyōtsūka', 'make shared'],
    ['境界値', 'kyōkaichi', 'boundary value'], ['例外処理', 'reigai shori', 'exception handling'], ['定数', 'teisū', 'a constant'], ['漏れ', 'more', 'something missed'], ['意図', 'ito', 'intent, why']];
  if (CR_V.length !== 10) throw new Error('code-review-ja: vocab data');
  CR_V.slice(1, 8).forEach(function (v) { crAt(v[0] + ' ' + v[1]); });
  var CR_ALL = ['jit-a-c4-st', 'jit-a-c4-df', 'jit-a-c4-sd', 'jit-a-c4-vc', 'jit-a-c4-rps', 'jit-a-c4-moral'];
  var crLines = function (a, lines, t) {
    CR_L.forEach(function (l, k) {
      a.rm('jit-a-c4-l' + k, 'jit-a-on ' + TONES);
      if (lines.indexOf(k) !== -1) a.add('jit-a-c4-l' + k, 'jit-a-on ' + t);
    });
  };
  var crBadge = function (k) { var c = CR_K[k]; return '<span class="jit-a-lbl ' + c[4] + '">' + c[0] + '</span>'; };
  var crComment = function (c) {
    return '<div class="jit-a-cm ' + CR_K[c[0]][4] + '"><div class="jit-a-cmh"><i>遠</i><b>Endō</b>' + crBadge(c[0]) + '<small>L' + (c[1][0] + 1) + '</small></div>' +
      jp(c[2], c[3], c[4]) + '<div class="jit-a-soft">✓ ' + c[5] + '</div></div>';
  };
  var crSide = function (a, html, t) { a.text('jit-a-c4-sd', html); tone(a, 'jit-a-c4-sd', t || 'gray'); };
  var crStep = function (ks, line, say, strip) {
    return { line: line, say: say, run: function (a) {
      a.text('jit-a-c4-st', strip);
      var lines = [];
      ks.forEach(function (k) { lines = lines.concat(CR_C[k][1]); });
      crLines(a, lines, CR_K[CR_C[ks[0]][0]][4]);
      crSide(a, ks.map(function (k) { return crComment(CR_C[k]); }).join(''), 'gray');
      a.rm('jit-a-c4-df', 'jit-a-ok');
      paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-df jit-a-c4-sd');
    }, wait: 4600 };
  };

  S.push({
    level: 'mid', id: 'code-review-ja', title: '日本語でのコードレビュー', pillar: 'コードレビュー', file: 'code-review-ja.md',
    tag: '<b>指摘</b>（レビューコメント）を日本語で書き、答えます：重さをラベルで示し、理由を添え、身構えずに返信します。',
    code: crCode.join('\n'),
    html: strip('jit-a-c4-st') +
      I('jit-a-c4-df', 20, 62, '<div class="jit-a-prh"><b>#142 予約キャンセル機能の追加</b><small>yoyaku kyanseru kinō no tsuika · add booking cancellation · Kiran</small></div>' +
        '<div class="jit-a-code">' + CR_L.map(function (l, k) { return '<div id="jit-a-c4-l' + k + '"><i>' + (k + 1) + '</i>' + l.replace(/</g, '&lt;') + '</div>'; }).join('') + '</div>' +
        '<div class="jit-a-prf" id="jit-a-c4-ap">✓ 承認 · LGTM</div>', { w: 400, cls: 'card gray hidden' }) +
      I('jit-a-c4-sd', 436, 62, '', { w: 344, cls: 'card gray jit-a-side hidden' }) +
      I('jit-a-c4-vc', 20, 62, '<div class="hd">レビュー用語 · レビューでよく使う言葉</div><div class="jit-a-vg">' + CR_V.map(function (v) {
        return '<div><span class="jit-a-jp">' + v[0] + '</span><span class="jit-a-ro">' + v[1] + '</span><span class="jit-a-en">' + v[2] + '</span></div>';
      }).join('') + '</div>' + li('境界値のテストが漏れていると思います。', 'kyōkaichi no tesuto ga morete iru to omoimasu', '“I think the boundary-value tests are missing.”'), { w: 760, cls: 'card purple hidden' }) +
      I('jit-a-c4-rps', 20, 62, '<div class="hd">Kiran の返信 · すべての 指摘 に 1 つずつ</div>' + CR_C.map(function (c, k) {
        return '<div class="jit-a-rp" id="jit-a-c4-rp' + k + '">' + crBadge(c[0]) + '<div>' + jp(c[6], c[7], c[8]) + '</div><small>' + (c[9] ? '→ 別チケット' : '→ 修正済み') + '</small></div>';
      }).join(''), { w: 760, cls: 'card blue hidden' }) +
      moral('jit-a-c4-moral', '重さをラベルで示す · 理由を添える · 人ではなくコードをレビューする'),
    steps: [
      { line: crAt('# コードレビュー', 'プルリク'), say: 'Kiran は <b>プルリク #142</b>（pururiku、プルリクエスト）を作成し、Endō さんにレビューを依頼します：「レビューをお願いします」。', run: function (a) {
        a.text('jit-a-c4-st', jp('コードレビュー', 'kōdo rebyū', 'code review'));
        crLines(a, [], 'gray');
        crSide(a, '<div class="hd">依頼の仕方</div>' + li('#142のレビューをお願いします。キャンセル期限の部分を特に見ていただけると助かります。', '#142 no rebyū o onegai shimasu. kyanseru kigen no bubun o toku ni mite itadakeru to tasukarimasu', '“Please review #142. It would help if you looked closely at the cancel-deadline part.”') +
          '<div class="jit-a-note">リスクの高い部分をレビュアーに伝えましょう。やり取りが 1 往復減ります。</div>', 'blue');
        a.rm('jit-a-c4-df', 'jit-a-ok');
        paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-df jit-a-c4-sd');
      }, wait: 4000 },
      { line: crAt('# 重さをラベルで示す', '[MUST]', '[Q]', '[IMO]', '[NITS]'), say: '多くのチームでは、<b>指摘</b>の先頭にラベルを付けて、作成者が重さをわかるようにします。名前はさまざまなので、チームのルールを確認しましょう。', run: function (a) {
        a.text('jit-a-c4-st', jp('指摘のラベル', 'shiteki no raberu', 'レビューコメントのラベル'));
        crLines(a, [], 'gray');
        crSide(a, '<div class="hd">どのくらい重い？</div>' + CR_K.map(function (k) {
          return '<div class="jit-a-lgd">' + '<span class="jit-a-lbl ' + k[4] + '">' + k[0] + '</span>' + jp(k[1], k[2], k[3]) + '</div>';
        }).join(''), 'gray');
        a.rm('jit-a-c4-df', 'jit-a-ok');
        paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-df jit-a-c4-sd');
      }, wait: 4200 },
      crStep([0], crAt('[MUST]', '〜が漏れています', '- 理由を書く'), '<b>MUST</b>：本当のバグです。Endō さんは<b>理由</b>（仕様）を示し、何が足りないかを <b>漏れています</b>（morete imasu）で伝えます。', jp('[MUST] 期限チェックの漏れ', 'kigen chekku no more', 'a missing deadline check')),
      crStep([1], crAt('[Q]', '〜の意図を教えてください'), '<b>Q</b>：すべてのコメントが依頼とは限りません。<b>意図</b>（ito）を聞けば、誰かが判断する前に作成者が説明できます。', jp('[Q] 意図を聞く', 'ito o kiku', '意図を聞く')),
      crStep([2, 3], crAt('[IMO]', '[NITS]', '〜した方が読みやすい', '〜にしませんか'), '<b>IMO</b> と <b>NITS</b> はやわらかく書きます：〜した方が…と思います（I think … would be better）、〜にしませんか（shall we …?）。', jp('[IMO]・[NITS] やわらかく', 'yawarakaku', 'やわらかく伝える')),
      { line: crAt('# レビュー用語', '可読性', '命名', '冗長', '共通化', '境界値', '例外処理', '定数'), say: '短い<b>レビュー用語</b>の一覧で、ほとんどのコメントが書けます：可読性、命名、冗長、共通化、境界値…', run: function (a) {
        a.text('jit-a-c4-st', jp('レビュー用語', 'rebyū yōgo', 'review vocabulary'));
        paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-vc');
      }, wait: 4400 },
      { line: crAt('# 返事', 'ご指摘ありがとうございます', '修正しました', 'コメントを追記しました', '別チケットで対応'), say: 'Kiran は<b>すべての</b> 指摘 に返信します：お礼、修正、説明、または<b>別チケット</b>で対応することへの同意。言い訳もせず、無視もしません。', run: function (a) {
        a.text('jit-a-c4-st', jp('指摘への返信', 'shiteki e no henshin', '指摘への返信'));
        paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-rps');
        CR_C.forEach(function (c, k) { a.later(300 + k * 500, function () { a.flash('jit-a-c4-rp' + k); }); });
      }, wait: 4800 },
      { line: crAt('# 承認する', '修正を確認しました'), say: 'Endō さんは修正を確認して承認します：<b>修正を確認しました。LGTMです</b>。 ' + CR_C.length + ' 指摘: ' + CR_FIX + ' 件はこの PR で修正、 ' + CR_LATER + ' 件は別チケットへ。', run: function (a) {
        a.text('jit-a-c4-st', jp('LGTMです！', 'eru-jī-tī-emu desu', '“Looks good to me!”'));
        crLines(a, [], 'gray');
        crSide(a, '<div class="hd">指摘 ' + CR_C.length + '件 · ' + CR_C.length + ' comments</div>' +
          '<div class="jit-a-tally"><div class="green"><b>' + CR_FIX + '件</b><span>修正済み</span><small>この PR で修正</small></div><div class="amber"><b>' + CR_LATER + '件</b><span>別チケット</span><small>別のチケットで対応</small></div></div>' +
          '<div class="jit-a-note">件 (ken) は項目を数える言葉：指摘3件、不具合2件。</div>', 'green');
        a.add('jit-a-c4-df', 'jit-a-ok');
        paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-df jit-a-c4-sd');
      }, wait: 4400 },
      { line: crAt('- 人ではなくコードをレビューする', '- 理由を書く'), say: '<b>コード</b>について書き（このコードは…）、人については書きません（あなたは…）。ラベルを付けて理由を添えれば、レビューは穏やかに進みます。', run: function (a) {
        a.text('jit-a-c4-st', jp('人ではなくコードを見る', 'hito de wa naku kōdo o miru', 'look at the code, not the person'));
        crLines(a, [], 'gray');
        crSide(a, '<div class="hd">同じ指摘を 2 通りで</div><div class="jit-a-li jit-a-bad">✗ ' + jp('なんでテストを書かないんですか。', 'nande tesuto o kakanai n desu ka', '“Why don’t you write tests?” (blames the person)') + '</div>' +
          '<div class="jit-a-li jit-a-good">✓ ' + jp('[MUST] 境界値のテストを追加していただけますか。', 'kyōkaichi no tesuto o tsuika shite itadakemasu ka', '“Could you add boundary-value tests?”') + '</div>', 'gray');
        a.add('jit-a-c4-df', 'jit-a-ok');
        paint(a, CR_ALL, 'jit-a-c4-st jit-a-c4-df jit-a-c4-sd jit-a-c4-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Writing bug reports (不具合報告) ======================= */
  var bgCode = [
    '# 不具合報告 fuguai hōkoku · バグの報告',
    '- 1 チケットに 1 不具合',
    '- 気持ちではなく事実を',
    '',
    '# 項目',
    '件名 kenmei · タイトル：【画面名】+ 何が起きるか',
    '発生環境 hassei kankyō · 起きた環境',
    '再現手順 saigen tejun · 再現のための手順',
    '期待結果 kitai kekka · 本来あるべき結果',
    '実際の結果 jissai no kekka · 実際に起きた結果',
    '発生頻度 hassei hindo · 起きる頻度',
    '重要度 jūyōdo · 深刻さ',
    'エビデンス · スクリーンショット、ログ',
    '',
    '# 手順の書き方',
    '- 番号付きで、1 行に 1 操作',
    '- 辞書形で書く：開く・選ぶ・押す',
    '',
    '# 頻度の言葉',
    '毎回 maikai · いつも',
    '時々 tokidoki · ときどき',
    '5回中2回 · 5 回のうち 2 回',
    '',
    '# チケットの一生',
    '起票 kihyō · 登録された',
    '対応中 → 修正済み → 確認中 → 完了',
    '差し戻し sashimodoshi · 戻された',
    '',
    '# よく見る返信',
    '再現しませんでした · 再現できなかった',
    '仕様どおりの動作です · 仕様どおりに動いている'
  ];
  var bgAt = finder(bgCode, 'bug-reports');
  /* the form: [label, reading, English, value html, note line text] */
  var BG_F = [
    ['件名', 'kenmei', 'title', '【予約入力画面】月末日を選ぶと、システムエラーになる', '件名 kenmei'],
    ['発生環境', 'hassei kankyō', 'environment', '検証環境 · Chrome · v1.4.0', '発生環境'],
    ['再現手順', 'saigen tejun', 'steps', '1. 予約入力画面を開く<br>2. お届け希望日に「11/30」を選ぶ<br>3. 「確認」ボタンを押す', '再現手順'],
    ['期待結果', 'kitai kekka', 'expected', '確認画面が表示される', '期待結果'],
    ['実際の結果', 'jissai no kekka', 'actual', '「システムエラー」と表示され、先に進めない', '実際の結果'],
    ['発生頻度', 'hassei hindo', 'frequency', '5回中5回（毎回）', '発生頻度'],
    ['重要度', 'jūyōdo', 'severity', '<b class="jit-a-sev">高</b>', '重要度'],
    ['エビデンス', 'ebidensu', 'evidence', '📎 screenshot_1130.png · app.log', 'エビデンス']
  ];
  BG_F.forEach(function (f) { bgAt(f[4]); });
  /* reading + English of each value, shown while its row is highlighted */
  var BG_FR = [
    ['getsumatsubi o erabu to, shisutemu erā ni naru', 'choosing a month-end date causes a system error'],
    ['kenshō kankyō', 'staging · Chrome · version 1.4.0'],
    ['yoyaku nyūryoku gamen o hiraku · otodoke kibōbi ni 11/30 o erabu · kakunin botan o osu', 'open the booking screen · choose 11/30 · press Confirm'],
    ['kakunin gamen ga hyōji sareru', 'the confirm screen appears'],
    ['“shisutemu erā” to hyōji sare, saki ni susumenai', '“System error” appears and you cannot go on'],
    ['go-kai-chū go-kai (maikai)', '5 times out of 5 (every time)'],
    ['kō', 'high'],
    ['', 'a screenshot and the log file']
  ];
  if (BG_FR.length !== BG_F.length) throw new Error('bug-reports: readings');
  /* frequency: 5 tries, 5 failures */
  var BG_TRY = 5, BG_FAIL = 5;
  var bgFreq = function (fail, tries) { return fail === tries ? '毎回' : fail === 0 ? 'なし' : '時々'; };
  if (bgFreq(BG_FAIL, BG_TRY) !== '毎回' || bgFreq(2, 5) !== '時々') throw new Error('bug-reports: frequency');
  /* severity: an example team rule. rows = impact 大/中/小, cols = frequency 毎回/時々/まれ */
  var BG_IMP = ['大', '中', '小'], BG_FRQ = ['毎回', '時々', 'まれ'];
  var BG_SEV = [['高', '高', '中'], ['高', '中', '低'], ['中', '低', '低']];
  var BG_CELL = [0, 0];   /* impact 大 (no month-end booking), frequency 毎回 */
  if (BG_SEV[BG_CELL[0]][BG_CELL[1]] !== '高' || BG_FRQ[BG_CELL[1]] !== bgFreq(BG_FAIL, BG_TRY)) throw new Error('bug-reports: severity');
  /* lifecycle: [Japanese, reading, English] */
  var BG_LC = [['起票', 'kihyō', 'filed'], ['対応中', 'taiōchū', 'being fixed'], ['修正済み', 'shūsei-zumi', 'fixed'], ['確認中', 'kakunin-chū', 'retesting'], ['完了', 'kanryō', 'closed']];
  var BG_ALL = ['jit-a-b5-st', 'jit-a-b5-bad', 'jit-a-b5-fm', 'jit-a-b5-sd', 'jit-a-b5-lc', 'jit-a-b5-moral'];
  /* show form rows 0..shown-1; highlight `on` */
  var bgForm = function (a, shown, on) {
    BG_F.forEach(function (f, k) {
      a.rm('jit-a-b5-f' + k, 'jit-a-on jit-a-off jit-a-gone');
      if (k >= shown) a.add('jit-a-b5-f' + k, 'jit-a-gone');
      else if (on.length) a.add('jit-a-b5-f' + k, on.indexOf(k) !== -1 ? 'jit-a-on' : 'jit-a-off');
    });
  };
  var bgSide = function (a, html, t) { a.text('jit-a-b5-sd', html); tone(a, 'jit-a-b5-sd', t || 'blue'); };
  var bgField = function (k, side, t, say, extra, lines) {
    return { line: lines || bgAt(BG_F[k][4]), say: say, run: function (a) {
      var f = BG_F[k];
      a.text('jit-a-b5-st', jp(f[0], f[1], f[2]));
      bgForm(a, k + 1, [k]);
      bgSide(a, side, t);
      paint(a, BG_ALL, 'jit-a-b5-st jit-a-b5-fm jit-a-b5-sd');
      if (extra) extra(a);
    }, wait: 4400 };
  };

  S.push({
    level: 'mid', id: 'bug-reports', title: '不具合報告の書き方', pillar: '欠陥', file: 'bug-reports.md',
    tag: '「動きません」を、誰でも再現できる<b>不具合報告</b>に変えます：件名、発生環境、再現手順、期待結果と実際の結果、重要度、エビデンス。',
    code: bgCode.join('\n'),
    html: strip('jit-a-b5-st') +
      I('jit-a-b5-bad', 20, 62, '<div class="jit-a-chh"><i>佐</i><b>佐々木 Sasaki</b><small>tester · #kotori-booking</small></div>' +
        '<div class="jit-a-msg">予約ができません。至急直してください！</div><span class="jit-a-ro jit-a-blk">yoyaku ga dekimasen. shikyū naoshite kudasai!</span>' +
        '<span class="jit-a-en">“Booking doesn’t work. Fix it urgently!”</span>', { w: 480, cls: 'card red hidden' }) +
      I('jit-a-b5-fm', 20, 62, '<div class="jit-a-tkh"><b>BUG-0412</b><span>不具合報告 · 配送予約システム</span></div>' + BG_F.map(function (f, k) {
        return '<div class="jit-a-fr" id="jit-a-b5-f' + k + '"><em>' + f[0] + '<small>' + f[2] + '</small></em><div>' + f[3] +
          '<span class="jit-a-fx2">' + (BG_FR[k][0] ? '<span class="jit-a-ro">' + BG_FR[k][0] + '</span>' : '') + '<span class="jit-a-en">' + BG_FR[k][1] + '</span></span></div></div>';
      }).join(''), { w: 480, cls: 'card gray hidden' }) +
      I('jit-a-b5-sd', 516, 62, '', { w: 264, cls: 'card blue jit-a-side hidden' }) +
      I('jit-a-b5-lc', 20, 62, '<div class="hd">チケットの一生 · チケットの流れ</div><div class="jit-a-lc">' + BG_LC.map(function (s, k) {
        return (k ? '<span class="jit-a-op">→</span>' : '') + '<div id="jit-a-b5-c' + k + '"><b>' + s[0] + '</b><span class="jit-a-ro">' + s[1] + '</span><small>' + s[2] + '</small></div>';
      }).join('') + '</div><div class="jit-a-back">↩ 差し戻し <span class="jit-a-ro">sashimodoshi</span> — 再確認で失敗すると、チケットは 対応中 に戻ります</div>' +
        '<div class="jit-a-rps">' + li('v1.4.1で修正済みです。再確認をお願いします。', 'v1.4.1 de shūsei-zumi desu. sai-kakunin o onegai shimasu', '“Fixed in v1.4.1. Please retest.”') +
        li('こちらの環境では再現しませんでした。', 'kochira no kankyō de wa saigen shimasen deshita', '“We could not reproduce it in our environment.”') +
        li('仕様どおりの動作です。', 'shiyō dōri no dōsa desu', '“This works as specified.” (then link the spec)') + '</div>', { w: 760, cls: 'card blue hidden' }) +
      moral('jit-a-b5-moral', '1 チケットに 1 不具合 · 誰でもたどれる手順 · 気持ちではなく事実を'),
    steps: [
      { line: bgAt('# 不具合報告', '- 気持ちではなく事実を'), say: 'Sasaki さんがバグを見つけ、チャットに「予約ができません。至急直してください！」と書き込みます。これでは開発者は動けません：<b>どの</b>画面で、<b>何を</b>入力し、<b>どのくらい</b>深刻なのでしょうか？', run: function (a) {
        a.text('jit-a-b5-st', jp('不具合報告', 'fuguai hōkoku', 'a bug report'));
        bgSide(a, '<div class="hd">何が足りない？</div><div class="jit-a-miss">' + ['どの画面？ どの画面で起きたか', '何をした？ どんな手順か', 'どうなるはず？ 期待される結果', '何回？ どのくらいの頻度か', '証拠は？ 証拠はあるか'].map(function (m) { return '<div>✗ ' + m + '</div>'; }).join('') + '</div>', 'red');
        paint(a, BG_ALL, 'jit-a-b5-st jit-a-b5-bad jit-a-b5-sd');
      }, wait: 4200 },
      bgField(0, '<div class="hd">件名だけで伝わるタイトル</div>' + li('【画面名】', 'gamen-mei', '【 】で囲んだ画面名') + li('〜を選ぶと、〜になる', '… o erabu to, … ni naru', '“when you choose …, … happens”') +
        '<div class="jit-a-note">開発者が件名だけでバグを把握できるのが理想です。</div>', 'blue', '<b>件名</b>では、【 】に画面名を書き、きっかけを <b>〜と、〜になる</b>（X をすると Y が起きる）で表します。'),
      bgField(1, '<div class="hd">どこで起きた？</div>' + li('検証環境', 'kenshō kankyō', 'staging') + li('ブラウザ・バージョン', 'burauza · bājon', 'ブラウザとアプリのバージョン') +
        '<div class="jit-a-note">同じバグが 本番 や別のバージョンにはないこともあります。</div>', 'green', '<b>発生環境</b>：環境、ブラウザ、バージョン。これがないと、開発者は違う場所を調べてしまうかもしれません。'),
      bgField(2, '<div class="hd">誰でもたどれる手順</div>' + li('開く・選ぶ・押す', 'hiraku · erabu · osu', 'open · choose · press') +
        '<div class="jit-a-note">番号付きで、1 行に 1 操作、辞書形（〜る / 〜う）で書くのが手順の一般的なスタイルです。</div>', 'purple', '<b>再現手順</b>（saigen tejun）：番号付きで 1 行に 1 操作、普通の辞書形で書きます。日本語の手順書でよく使うスタイルです。', null, bgAt('再現手順', '# 手順の書き方', '- 番号付きで', '- 辞書形で書く')),
      bgField(4, '<div class="hd">期待結果と実際の結果</div><div class="jit-a-va"><div class="green"><b>期待結果</b><span>確認画面が表示される</span><small>the confirm screen appears</small></div>' +
        '<div class="red"><b>実際の結果</b><span>「システムエラー」と表示される</span><small>“System error” appears</small></div></div>', 'amber', '報告の中心：<b>期待結果</b>（本来起きるべきこと）と<b>実際の結果</b>（実際に起きること）を並べます。',
        function (a) { bgForm(a, 5, [3, 4]); }, bgAt('期待結果', '実際の結果')),
      bgField(6, '<div class="hd">どのくらい深刻？（チームのルールの例）</div><div class="jit-a-mx"><i></i>' + BG_FRQ.map(function (f) { return '<i>' + f + '</i>'; }).join('') +
        BG_IMP.map(function (imp, r) { return '<i>影響' + imp + '</i>' + BG_SEV[r].map(function (s, c) { return '<b class="' + (s === '高' ? 'jit-a-hi' : s === '中' ? 'jit-a-mid' : 'jit-a-lo') + (r === BG_CELL[0] && c === BG_CELL[1] ? ' jit-a-here' : '') + '">' + s + '</b>'; }).join(''); }).join('') +
        '</div><div class="jit-a-note">' + BG_FAIL + '回中' + BG_FAIL + '回 = ' + bgFreq(BG_FAIL, BG_TRY) + '。月末の予約ができない → 影響大 → 重要度 <b>' + BG_SEV[BG_CELL[0]][BG_CELL[1]] + '</b>.</div>', 'red',
        '試行回数を数えます：<b>' + BG_FAIL + '回中' + BG_FAIL + '回</b> = 毎回（every time）。影響が大きい × 毎回 → 重要度 <b>高</b>。表はプロジェクトごとに決めます。',
        function (a) { bgForm(a, 7, [5, 6]); }, bgAt('発生頻度', '重要度', '# 頻度の言葉', '毎回', '5回中2回')),
      bgField(7, '<div class="hd">証拠を添付する</div><div class="jit-a-shot"><div class="jit-a-shotb">⚠ システムエラー</div><small>screenshot_1130.png</small></div>' +
        '<pre class="jit-a-log">ERROR InvalidDate: 2026-11-31\n  at nextDay(otodoke)</pre>' + li('エラーログを添付します。', 'erā rogu o tenpu shimasu', '“I am attaching the error log.”'), 'gray',
        '<b>エビデンス</b>：スクリーンショットとログの行です。ここではログがすでに原因を示しています：アプリが <b>11/31</b> という日付を作っていました。'),
      { line: bgAt('# チケットの一生', '起票', '対応中 → 修正済み', '差し戻し', '再現しませんでした', '仕様どおり'), say: 'チケットは <b>起票 → 対応中 → 修正済み → 確認中 → 完了</b> と進みます。再確認で失敗すると<b>差し戻し</b>（戻される）になります。', run: function (a) {
        a.text('jit-a-b5-st', jp('起票から完了まで', 'kihyō kara kanryō made', 'from filed to closed'));
        paint(a, BG_ALL, 'jit-a-b5-st jit-a-b5-lc');
        BG_LC.forEach(function (s, k) { a.later(200 + k * 350, function () { a.flash('jit-a-b5-c' + k); }); });
      }, wait: 4800 },
      { line: bgAt('- 1 チケットに 1 不具合', '- 気持ちではなく事実を'), say: '完成した報告：<b>1 つの不具合</b>、誰でもたどれる手順、そして 至急！ の代わりに事実。緊急度は重要度の欄で伝えます。', run: function (a) {
        a.text('jit-a-b5-st', jp('BUG-0412 · 起票', 'kihyō', '登録の準備完了'));
        bgForm(a, BG_F.length, []);
        bgSide(a, '<div class="hd">改善前 → 改善後</div><div class="jit-a-li jit-a-bad">✗ ' + jp('予約ができません。至急直してください！') + '</div>' +
          '<div class="jit-a-li jit-a-good">✓ ' + jp('8 項目 · 3 手順 · 5回中5回 · 重要度 高 · ログ') + '</div>', 'green');
        paint(a, BG_ALL, 'jit-a-b5-st jit-a-b5-fm jit-a-b5-sd jit-a-b5-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 6. Regular IT meetings (定例) ======================= */
  var mtCode = [
    '# 定例 teirei · 定期的な会議',
    '朝会 asakai · 毎日の朝会（15分）',
    '週次定例 shūji teirei · 毎週、顧客と',
    '月次報告会 getsuji hōkokukai · 毎月',
    '',
    '# 60 分の 週次定例',
    '1. 前回の宿題 · 前回のアクション',
    '2. 進捗報告 · 進捗',
    '3. 課題・QA · 課題と質問',
    '4. 仕様確認 · 仕様の確認',
    '5. 宿題の確認 · 今日のアクション',
    '',
    '# 言葉',
    '宿題 shukudai · アクションアイテム',
    '課題管理表 kadai kanrihyō · 課題の一覧',
    'クローズ kurōzu · 項目を閉じる',
    '持ち帰り mochikaeri · 持ち帰って決める',
    '認識合わせ ninshiki awase · 理解をそろえる',
    '議事録 gijiroku · 会議の記録',
    '',
    '# フレーズ',
    '前回の宿題を確認させてください',
    '〜はクローズでよろしいでしょうか',
    '一度持ち帰らせてください',
    '〜という理解で合っていますか',
    '議事録は本日中に共有します',
    '',
    '# すべての項目に必要なもの',
    '担当 tantō · 担当者',
    '期限 kigen · 締め切り',
    '状態 jōtai · ステータス'
  ];
  var mtAt = finder(mtCode, 'it-meetings');
  /* agenda: [Japanese, minutes, tone, note-line key] */
  var MT_AG = [['前回の宿題', 5, 'gray', '1. 前回の宿題'], ['進捗報告', 15, 'blue', '2. 進捗報告'], ['課題・QA', 20, 'purple', '3. 課題・QA'], ['仕様確認', 10, 'amber', '4. 仕様確認'], ['宿題の確認', 10, 'green', '5. 宿題の確認']];
  var MT_START = 14 * 60;
  var MT_TOTAL = MT_AG.reduce(function (s, g) { return s + g[1]; }, 0);
  var mtClock = function (k) { var m = MT_START; for (var j = 0; j < k; j++) m += MT_AG[j][1]; return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };
  if (MT_TOTAL !== 60 || mtClock(MT_AG.length) !== '15:00' || mtClock(2) !== '14:20') throw new Error('it-meetings: agenda data');
  var MT_PX = 760 / MT_TOTAL;
  /* issue list rows: [No, Japanese, English, owner, due, state key] ; states below */
  var MT_ST = { open: ['対応中', 'blue'], ans: ['回答済み', 'green'], close: ['クローズ', 'gray'], wait: ['未回答', 'amber'], back: ['持ち帰り', 'purple'], neu: ['新規', 'red'] };
  var MT_R = [
    [12, 'キャンセル期限の仕様', 'cancel-deadline spec', '久保', '11/28', 'ans', 'kyanseru kigen no shiyō'],
    [13, 'CSV出力の文字コード', 'CSV character encoding', 'キラン', '12/2', 'open', 'CSV shutsuryoku no moji kōdo'],
    [14, '検証環境のメモリ不足', 'staging out of memory', '田中', '12/4', 'open', 'kenshō kankyō no memori busoku'],
    [15, '祝日データの更新方法', 'how holiday data is updated', '久保', '12/5', 'wait', 'shukujitsu dēta no kōshin hōhō'],
    [16, '予約上限数の変更（100→150件）', 'booking limit change (100 → 150)', '田中', '12/4', 'neu', 'yoyaku jōgensū no henkō']
  ];
  /* states after each meeting event */
  var mtStates = function (stage) {
    var s = MT_R.map(function (r) { return r[5]; });
    if (stage >= 1) s[0] = 'close';
    if (stage >= 2) s[3] = 'back';
    return s;
  };
  var MT_OPEN_BEFORE = 4;
  var MT_OPEN_AFTER = mtStates(2).filter(function (s) { return s !== 'close'; }).length;   /* incl. the new row */
  if (MT_OPEN_AFTER !== 4 || mtStates(0).slice(0, 4).filter(function (s) { return s !== 'close'; }).length !== MT_OPEN_BEFORE) throw new Error('it-meetings: issue counts');
  /* meeting kinds: [Japanese, reading, English, length, contents] */
  var MT_K = [['朝会', 'asakai', '毎日の朝会 · チーム内のみ', '15分', ['昨日やったこと · done yesterday', '今日やること · today', '困っていること · blockers']],
    ['週次定例', 'shūji teirei', '毎週 · 顧客と', '60分', ['進捗 · progress', '課題・QA · issues', '仕様確認 · spec checks']],
    ['月次報告会', 'getsuji hōkokukai', '毎月 · 管理職向け', '60分', ['全体状況 · overall', '予算 · budget', 'リスク · risks']]];
  var MT_ALL = ['jit-a-m6-st', 'jit-a-m6-kd', 'jit-a-m6-ag', 'jit-a-m6-tb', 'jit-a-m6-hw', 'jit-a-m6-say', 'jit-a-m6-rep', 'jit-a-m6-kub', 'jit-a-m6-tan', 'jit-a-m6-kir', 'jit-a-m6-moral'];
  var MT_ROOM = 'jit-a-m6-st jit-a-m6-ag jit-a-m6-kub jit-a-m6-tan jit-a-m6-kir';
  var mtAgenda = function (a, k) {
    MT_AG.forEach(function (g, j) { a.rm('jit-a-m6-g' + j, 'jit-a-on jit-a-now'); if (j <= k) a.add('jit-a-m6-g' + j, 'jit-a-on'); if (j === k) a.add('jit-a-m6-g' + j, 'jit-a-now'); });
  };
  var mtTable = function (a, stage, rows, hi) {
    var st = mtStates(stage);
    MT_R.forEach(function (r, k) {
      var s = MT_ST[st[k]];
      a.text('jit-a-m6-s' + k, '<span class="jit-a-pill ' + s[1] + '">' + s[0] + '</span>');
      a.rm('jit-a-m6-r' + k, 'jit-a-on jit-a-gone jit-a-done');
      if (k >= rows) a.add('jit-a-m6-r' + k, 'jit-a-gone');
      if (st[k] === 'close') a.add('jit-a-m6-r' + k, 'jit-a-done');
      if (hi.indexOf(k) !== -1) a.add('jit-a-m6-r' + k, 'jit-a-on');
    });
  };
  /* speech: list of [who key, Japanese, reading, English] */
  var MT_WHO = { kub: ['久保 Kubo', 'purple'], tan: ['田中 Tanaka', 'blue'], kir: ['キラン Kiran', 'green'] };
  /* first line -> the main bubble (bottom left); a reply -> the small bubble under the figures */
  var mtSay = function (a, lines) {
    var one = function (l) { return '<div class="jit-a-sp ' + MT_WHO[l[0]][1] + '"><b>' + MT_WHO[l[0]][0] + '</b><div>' + jp(l[1], l[2], l[3]) + '</div></div>'; };
    a.text('jit-a-m6-say', one(lines[0]));
    a.text('jit-a-m6-rep', lines[1] ? one(lines[1]) : '');
    a.rm('jit-a-m6-kub jit-a-m6-tan jit-a-m6-kir', 'jit-a-talk');
    lines.forEach(function (l) { a.add('jit-a-m6-' + l[0], 'jit-a-talk'); });
  };
  var mtStep = function (o) {
    return { line: o.line, say: o.say, run: function (a) {
      a.text('jit-a-m6-st', o.strip);
      mtAgenda(a, o.ag);
      mtTable(a, o.stage, o.rows, o.hi || []);
      mtSay(a, o.talk);
      mood(a, 'jit-a-m6-kub jit-a-m6-tan jit-a-m6-kir', null);
      if (o.mood) mood(a, o.mood[0], o.mood[1]);
      paint(a, MT_ALL, MT_ROOM + ' jit-a-m6-say' + (o.talk.length > 1 ? ' jit-a-m6-rep' : '') + (o.rows > 0 ? ' jit-a-m6-tb' : ''));
      if (o.flash) a.flash(o.flash);
    }, wait: o.wait || 4600 };
  };

  S.push({
    level: 'mid', id: 'it-meetings', title: 'IT の定例会議', pillar: '会議', file: 'it-meetings.md',
    tag: '顧客との週次の<b>定例</b>の流れを追います：アジェンダ、<b>課題管理表</b>、宿題（アクションアイテム）、持ち帰り、認識合わせ。',
    code: mtCode.join('\n'),
    html: strip('jit-a-m6-st') +
      I('jit-a-m6-kd', 20, 66, '<div class="jit-a-kinds">' + MT_K.map(function (m) {
        return '<div><div class="jit-a-kh">' + jp(m[0], m[1]) + '<em>' + m[3] + '</em></div><span class="jit-a-en">' + m[2] + '</span><ul>' + m[4].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>' + li('朝会：昨日は不具合の切り分けをしました。今日は修正します。困っていることは特にありません。',
        'asakai: kinō wa fuguai no kiriwake o shimashita. kyō wa shūsei shimasu. komatte iru koto wa toku ni arimasen',
        '“Stand-up: yesterday I isolated the cause of a defect. Today I will fix it. No blockers.”'), { w: 760, cls: 'hidden' }) +
      I('jit-a-m6-ag', 20, 62, '<div class="jit-a-agb">' + MT_AG.map(function (g, k) {
        return '<i id="jit-a-m6-g' + k + '" class="' + g[2] + '" style="width:' + (g[1] * MT_PX).toFixed(1) + 'px"><b>' + mtClock(k) + (g[1] >= 10 ? ' · ' + g[1] + '分' : '') + '</b>' + g[0] + '</i>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-m6-tb', 20, 108, '<div class="jit-a-tbl jit-a-m6-tbl"><div class="jit-a-th">No</div><div class="jit-a-th">内容</div><div class="jit-a-th">担当</div><div class="jit-a-th">期限</div><div class="jit-a-th">状態</div></div>' +
        MT_R.map(function (r, k) {
          return '<div class="jit-a-tbl jit-a-m6-tbl jit-a-m6-row" id="jit-a-m6-r' + k + '"><div class="jit-a-no">' + r[0] + '</div><div><b>' + r[1] + '</b><small class="jit-a-rro">' + r[6] + '</small><small>' + r[2] + '</small></div><div>' + r[3] + '</div><div>' + r[4] + '</div><div id="jit-a-m6-s' + k + '"></div></div>';
        }).join(''), { w: 500, cls: 'card gray hidden' }) +
      I('jit-a-m6-hw', 20, 108, '', { w: 500, cls: 'card green hidden' }) +
      I('jit-a-m6-say', 20, 330, '', { w: 500, cls: 'jit-a-say hidden' }) +
      I('jit-a-m6-rep', 538, 226, '', { w: 242, cls: 'jit-a-say hidden' }) +
      fig('jit-a-m6-kub', 552, 110, '久保 Kubo', '顧客', 'purple jit-a-mgr') +
      fig('jit-a-m6-tan', 632, 110, '田中 Tanaka', 'PM', 'blue jit-a-mgr') +
      fig('jit-a-m6-kir', 712, 110, 'キラン Kiran', '開発', 'green') +
      moral('jit-a-m6-moral', '定例は課題管理表で回る：すべての項目に担当、期限、状態がある'),
    steps: [
      { line: mtAt('# 定例', '朝会', '週次定例', '月次報告会'), say: 'IT プロジェクトは<b>定例</b>（teirei、定期的な会議）で回ります：チームの毎日の<b>朝会</b>、顧客との毎週の<b>週次定例</b>、そして月次の報告会です。', run: function (a) {
        a.text('jit-a-m6-st', jp('定例', 'teirei', 'regular meetings'));
        paint(a, MT_ALL, 'jit-a-m6-st jit-a-m6-kd');
      }, wait: 4200 },
      mtStep({ line: mtAt('# 60 分の', '1. 前回の宿題', '2. 進捗報告', '3. 課題・QA', '4. 仕様確認', '5. 宿題の確認'), ag: -1, stage: 0, rows: 0,
        say: '木曜日 14:00、コトリ運輸との週次の 定例 です：<b>' + MT_TOTAL + ' 分</b>、5 つの決まったパート。司会は Tanaka さんです。',
        strip: jp('週次定例 · 14:00–' + mtClock(MT_AG.length), 'shūji teirei', 'the weekly meeting'),
        talk: [['tan', 'では、週次定例を始めます。アジェンダは画面のとおりです。', 'dewa, shūji teirei o hajimemasu. ajenda wa gamen no tōri desu', '“Let’s start the weekly meeting. The agenda is on the screen.”']] }),
      mtStep({ line: mtAt('1. 前回の宿題', '宿題 shukudai', '前回の宿題を確認させてください'), ag: 0, stage: 0, rows: 0,
        say: 'まず<b>前回の宿題</b>、つまり先週のアクションアイテムです。宿題（shukudai、「homework」）は、アクションアイテムを表す日常的な言葉です。',
        strip: jp('宿題', 'shukudai', 'an action item (“homework”)'),
        talk: [['tan', 'まず、前回の宿題を確認させてください。', 'mazu, zenkai no shukudai o kakunin sasete kudasai', '“First, let me check last time’s action items.”']] }),
      mtStep({ line: mtAt('2. 進捗報告'), ag: 1, stage: 0, rows: 0, mood: ['jit-a-m6-kub', 'hap'],
        say: 'Kiran は<b>進捗報告</b>を簡潔に伝えます：週次報告の全体状況の 1 行です（基礎 › 進捗報告）。',
        strip: jp('進捗報告', 'shinchoku hōkoku', 'the progress slot'),
        talk: [['kir', '進捗は資料のとおりです。約2人日の遅れがありますが、リリースは予定通りの見込みです。', 'shinchoku wa shiryō no tōri desu. yaku ni-ninnichi no okure ga arimasu ga, rirīsu wa yotei dōri no mikomi desu', '“Progress is as in the handout. We are about 2 person-days behind, but the release is still expected on time.”']] }),
      mtStep({ line: mtAt('3. 課題・QA', '課題管理表', 'クローズ', '〜はクローズでよろしいでしょうか'), ag: 2, stage: 1, rows: 4, hi: [0], flash: 'jit-a-m6-r0',
        say: '<b>課題管理表</b>を画面で共有します。No.12 は回答をもらったので、Tanaka さんが<b>クローズ</b>を提案し、Kubo 様が同意します。',
        strip: jp('課題管理表', 'kadai kanrihyō', 'the issue list'),
        talk: [['tan', '課題No.12は回答をいただいたので、クローズでよろしいでしょうか。', 'kadai nanbā jūni wa kaitō o itadaita node, kurōzu de yoroshii deshō ka', '“We got an answer on No. 12 — may we close it?”'],
          ['kub', 'はい、クローズで大丈夫です。', 'hai, kurōzu de daijōbu desu', '“Yes, closing it is fine.”']] }),
      mtStep({ line: mtAt('持ち帰り', '一度持ち帰らせてください'), ag: 2, stage: 2, rows: 4, hi: [3], flash: 'jit-a-m6-r3',
        say: 'No.15 はコトリ運輸の社内で判断が必要なので、Kubo 様が<b>持ち帰り</b>ます（mochikaeri）。担当と期限を付けて、未完了のまま残します。',
        strip: jp('持ち帰り', 'mochikaeri', 'take it back to decide'),
        talk: [['kub', 'No.15は社内の確認が必要なので、一度持ち帰らせてください。', 'nanbā jūgo wa shanai no kakunin ga hitsuyō na node, ichido mochikaerasete kudasai', '“No. 15 needs checking inside our company — let me take it back for now.”']] }),
      mtStep({ line: mtAt('4. 仕様確認', '認識合わせ', '〜という理解で合っていますか'), ag: 3, stage: 2, rows: 5, hi: [4], flash: 'jit-a-m6-r4', mood: ['jit-a-m6-kir', 'sad'], wait: 5000,
        say: '<b>認識合わせ</b>（理解をそろえること）：Kiran が数字を声に出して確認すると、顧客が変更を望んでいることがわかります。新しい課題 No.16 です。',
        strip: jp('認識合わせ', 'ninshiki awase', 'aligning understanding'),
        talk: [['kir', '認識を合わせたいのですが、予約の上限は1日100件という理解で合っていますか。', 'ninshiki o awasetai no desu ga, yoyaku no jōgen wa ichinichi hyakken to iu rikai de atte imasu ka', '“To align: is the booking limit 100 a day?”'],
          ['kub', '実は、150件に変更したいと考えています。', 'jitsu wa, hyaku-gojukken ni henkō shitai to kangaete imasu', '“Actually, we’d like to change it to 150.”']] }),
      { line: mtAt('5. 宿題の確認', '# すべての項目に必要なもの', '担当', '期限', '状態'), say: '最後に Tanaka さんが<b>本日の 宿題</b>を読み上げます：未完了の項目すべてに 担当 と 期限 を付けます。未完了は <b>' + MT_OPEN_AFTER + '</b> 件のまま：1 件クローズ、1 件新規。', run: function (a) {
        a.text('jit-a-m6-st', jp('本日の宿題', 'honjitsu no shukudai', 'today’s action items'));
        mtAgenda(a, 4);
        var st = mtStates(2);
        a.text('jit-a-m6-hw', '<div class="hd">本日の宿題 · ' + MT_OPEN_AFTER + '件</div>' + MT_R.filter(function (r, k) { return st[k] !== 'close'; }).map(function (r) {
          return '<div class="jit-a-hwr"><b>No.' + r[0] + '</b><span>' + r[1] + '<small class="jit-a-ro">' + r[6] + '</small><small>' + r[2] + '</small></span><em>' + r[3] + '</em><i>' + r[4] + 'まで</i></div>';
        }).join(''));
        /* this time Tanaka's line sits under the figures, so the action-item list can use the full height */
        mtSay(a, [['tan', '', '', ''], ['tan', '最後に、本日の宿題を確認します。', 'saigo ni, honjitsu no shukudai o kakunin shimasu', '“Finally, let’s confirm today’s action items.”']]);
        mood(a, 'jit-a-m6-kub jit-a-m6-tan jit-a-m6-kir', null);
        paint(a, MT_ALL, MT_ROOM + ' jit-a-m6-hw jit-a-m6-rep');
      }, wait: 4600 },
      { line: mtAt('議事録 gijiroku', '議事録は本日中に共有します'), say: 'Tanaka さんは<b>議事録</b>を今日中に共有すると約束し、忘れないうちに課題管理表を更新します。次回の 定例 はこれらの 宿題 から始まります。', run: function (a) {
        a.text('jit-a-m6-st', jp('議事録は本日中に共有します', 'gijiroku wa honjitsu-chū ni kyōyū shimasu', '“I will share the minutes today.”'));
        mtAgenda(a, 4);
        mtTable(a, 2, 5, []);
        mtSay(a, [['tan', '議事録は本日中に共有します。ありがとうございました。', 'gijiroku wa honjitsu-chū ni kyōyū shimasu. arigatō gozaimashita', '“I will share the minutes today. Thank you.”']]);
        mood(a, 'jit-a-m6-kub jit-a-m6-tan jit-a-m6-kir', 'hap');
        paint(a, MT_ALL, MT_ROOM + ' jit-a-m6-tb jit-a-m6-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'code-review-ja': {
      facts: [
        ['指摘 shiteki', 'レビューで挙げられた点。指摘事項 = 見つかった問題点の一覧、指摘する = 問題点を伝える'],
        ['ラベル', '多くのチームはコメントの先頭にラベルを付ける（MUST / IMO / NITS / Q、または 必須 / 提案 / 質問）。具体的な種類はチームのルールで決まる'],
        ['LGTM', '「looks good to me（問題なし）」：日本のチームでもそのまま広く使われ、です を付けることが多い'],
        ['漏れ more', '見落とされたり抜けたりしていること：チェック漏れ（確認の抜け）、テスト漏れ（テストの抜け）'],
        ['別チケット', '別のチケット：今の PR を大きくせずに指摘に同意する、丁寧なやり方']
      ],
      pitfalls: [
        '理由のないコメント：「ここ直してください」— 理由（仕様、バグ、可読性）を書きましょう。',
        'コードではなく人について書くこと（あなたは…）。',
        '指摘 に返信しないこと。「修正しました」だけでもよいので、すべてに返信しましょう。',
        'すべてのコメントを MUST にすること。作成者は何がマージを止めているのかわからなくなります。'
      ],
      uses: [
        'レビューの依頼：「#142のレビューをお願いします」。',
        '判断する前に意図を聞く：「〜の意図を教えてください」。',
        '丁寧に後回しにする：「今回は対象外とし、別チケットで対応させてください」。'
      ],
      interview: [
        { q: '命令のように聞こえずに変更を提案するには？', a: 'やわらかい形を使います：「〜した方が読みやすいと思います」や「〜にしませんか」。さらに IMO / 提案 のラベルを付ければ、任意であることが作成者に伝わります。' },
        { q: 'レビュアーに、なぜ 3 回リトライするのかと聞かれました。どう返信しますか？', a: '理由を説明し、コードにも残します：「外部APIの仕様で最大3回とされています。コメントを追記しました。」' }
      ]
    },
    'bug-reports': {
      facts: [
        ['不具合報告', '不具合の報告。チケット管理システムや 不具合管理表（不具合一覧の表計算シート）で管理するチームが多い'],
        ['再現手順', '再現のための手順。番号付きのリストで、辞書形（〜する）で書く'],
        ['期待結果 / 実際の結果', '期待される結果と実際の結果 — すべての報告の中心'],
        ['重要度', '深刻さ。レベル（高 / 中 / 低、または A / B / C）とそのルールはプロジェクトごとに決める'],
        ['差し戻し', '再確認で失敗したり情報が足りなかったりしたときに、チケットを戻すこと']
      ],
      pitfalls: [
        '1 つのチケットに複数のバグ：修正やクローズの時期がばらばらになります。',
        '事実の代わりに気持ち：至急！ や とても困っています — 緊急度は 重要度 で示しましょう。',
        '環境やバージョンがない：開発者が違う場所でテストして「再現しませんでした」と返信します。',
        'ログインやロールの選択など、「当たり前」の操作を飛ばした手順。'
      ],
      uses: [
        '結合テスト や 受入テスト の中で不具合を起票する。',
        '報告への回答：「v1.4.1で修正済みです。再確認をお願いします。」',
        '仕様を根拠に丁寧に反論する：「仕様どおりの動作です（仕様書 4.2 参照）。」'
      ],
      interview: [
        { q: '期待結果 と 実際の結果 の違いは何ですか？', a: '期待結果（kitai kekka）は仕様上起きるべきこと、実際の結果（jissai no kekka）は実際に起きたことです。その差が不具合です。' },
        { q: '開発者から「再現しませんでした」と返信が来ました。どうしますか？', a: '確認して情報を追加します：正確な環境とバージョン、使ったデータ、すべての手順。ログや画面録画を添付し、もう一度試してもらいます。' }
      ]
    },
    'it-meetings': {
      facts: [
        ['定例 teirei', '定期的な会議。顧客との 週次定例（毎週）は、多くの SI プロジェクトの柱'],
        ['課題管理表', '課題の一覧で、共有の表計算シートが多い：No、内容、担当、期限、状態。質問は別の QA表 で管理するチームもある'],
        ['宿題 shukudai', '会議から持ち帰るアクションアイテム。直訳は「homework」'],
        ['持ち帰り mochikaeri', '自社に持ち帰って判断すること。よくあることで想定内だが、期限を付けるべき'],
        ['認識合わせ', '理解をそろえること。認識齟齬（ninshiki sogo）は、後で見つかる理解のずれ']
      ],
      pitfalls: [
        '担当 や 期限 のない項目のまま会議を終えること。翌週のアジェンダにまた載ります。',
        '持ち帰り を「断り」と受け取ること。たいていは、先に社内の合意が必要だという意味です。',
        '数字を声に出して確認しないこと。認識合わせ の質問で変更を早く見つけられます（100 → 150）。',
        '記憶が食い違ってきた数日後に 議事録 を送ること。'
      ],
      uses: [
        '先週の 宿題 から始めて、何も忘れないようにする。',
        '項目のクローズ：「No.12はクローズでよろしいでしょうか。」',
        '顧客の新しい要望を番号付きの課題にする — 後で変更依頼になることもある（実践 › 事例：変更依頼への対応）。'
      ],
      interview: [
        { q: '顧客が「一度持ち帰らせてください」と言いました。どうすべきですか？', a: '受け入れて、課題管理表 に顧客を 担当 として記録し、期限 を合意します。例：「では、12/5までにご回答いただけますでしょうか。」' },
        { q: '会議でなぜ「〜という理解で合っていますか」と聞くのですか？', a: 'それが 認識合わせ です。自分の理解を声に出すことで、不具合や変更依頼になる前に、相手がその場で訂正できます。' }
      ]
    }
  });
})();
