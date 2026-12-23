/* Business Japanese & Keigo track — Advanced lessons (level 'adv'): apologies & taking responsibility,
 * cushion words, common keigo mistakes.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is shown with a romaji reading and an English meaning. All sentences are original; all people
 * and companies (Aoba System, Hikari Shōji) are fictional.
 * CSS: advanced.css (every class and id prefixed bjp-b-; shared figure/bubble styles also used by realworld.js). */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'bjp-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('business-japanese ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* the animation API with every id prefixed */
  var X = function (a) {
    return {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), c); else a.rm(px(k), c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      move: function (k, x, y) { a.move(px(k), x, y); },
      flash: function (k) { a.flash(px(k)); },
      later: function (ms, fn) { a.later(ms, fn); },
      mood: function (k, m) { a.rm(px(k), P + 'hap ' + P + 'sad'); if (m) a.add(px(k), P + m); },
      bow: function (k, yes) { if (yes) a.add(px(k), P + 'bow'); else a.rm(px(k), P + 'bow'); },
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="bjp-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="bjp-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="bjp-b-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="bjp-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="bjp-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="bjp-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="bjp-b-mo bjp-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="bjp-b-mo bjp-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="bjp-b-mo bjp-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (k, x, y, name, role, cls) {
    return it(k, x, y, FIG + '<b id="' + P + k + '-n">' + name + '</b><small id="' + P + k + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'bjp-b-fig ' + (cls || 'gray') + ' hidden' });
  };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (k, x, y, w, tail, cls) { return it(k, x, y, '', { w: w, cls: 'bjp-b-bub bjp-b-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* a phrase: Japanese, romaji reading, English meaning */
  var jp = function (j, r, e) {
    return '<span class="bjp-b-jp">' + j + '</span>' + (r ? '<span class="bjp-b-ro">' + r + '</span>' : '') + (e ? '<span class="bjp-b-en">' + e + '</span>' : '');
  };
  var strip = function (k, x, y, w) { return it(k, x, y, '', { w: w, cls: 'bjp-b-strip purple hidden' }); };

  var S = [];

  /* ======================= 1. Apologies & taking responsibility ======================= */
  var apCode = [
    '# おわびのはしご · 軽い → 重い',
    'すみません sumimasen · 小さなミス',
    '失礼しました shitsurei shimashita · マナー上のミス',
    '申し訳ありません mōshiwake arimasen · チームに',
    '申し訳ございません … gozaimasen · 取引先に',
    '大変申し訳ございません taihen … · 重大なとき',
    '深くお詫び申し上げます · 改まった書き言葉',
    '',
    '# 仕事のおわびの 5 つのパート',
    '1 まず謝る（謝罪 shazai）',
    '2 事実：何が間違っていたか。言い訳はしない',
    '3 原因：私の確認不足です',
    '4 対応：本日中に訂正した請求書をお送りいたします',
    '5 再発防止：今後は必ず二人で確認いたします',
    '',
    '# 責任を取る',
    '✗ システムが自動で作成したもので…',
    '✓ 最終確認を怠ったのは私の責任です',
    '- まず自分の責任と認める。原因の説明はその後',
    '- 取引先に対しては、チームのミスは自分のミス'
  ];
  var apAt = finder(apCode, 'apologies');
  var AP_LAD = [
    ['すみません', 'sumimasen', '日常の小さなミス', 'gray'],
    ['失礼しました', 'shitsurei shimashita', 'マナー上のミス', 'blue'],
    ['申し訳ありません', 'mōshiwake arimasen', 'チームに', 'green'],
    ['申し訳ございません', 'mōshiwake gozaimasen', '顧客に', 'amber'],
    ['大変申し訳ございません', 'taihen mōshiwake gozaimasen', '重大なとき', 'red'],
    ['深くお詫び申し上げます', 'fukaku owabi mōshiagemasu', '改まった書き言葉', 'purple']
  ];
  /* the invoice: 10 licences ordered, 12 billed */
  var AP_INV = { unit: 4800, sent: 12, right: 10 };
  AP_INV.tSent = AP_INV.unit * AP_INV.sent;
  AP_INV.tRight = AP_INV.unit * AP_INV.right;
  AP_INV.diff = AP_INV.tSent - AP_INV.tRight;
  if (AP_INV.tSent !== 57600 || AP_INV.tRight !== 48000 || AP_INV.diff !== 9600) throw new Error('apologies: invoice data');
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var AP_PARTS = [['謝罪', 'shazai', 'apologise'], ['事実', 'jijitsu', 'facts'], ['原因', 'gen’in', 'cause'], ['対応', 'taiō', 'fix'], ['再発防止', 'saihatsu bōshi', 'prevent']];
  if (AP_PARTS.length !== 5) throw new Error('apologies: parts');
  var AP_ALL = ['a1-strip', 'a1-lad', 'a1-sit', 'a1-bub', 'a1-pri', 'a1-ken', 'a1-naka', 'a1-kob', 'a1-inv', 'a1-trk', 'a1-moral'];
  var apLad = function (x, on) {
    range(AP_LAD.length).forEach(function (k) {
      var o = on.indexOf(k) >= 0;
      x.on('a1-r' + k, P + 'on', o);
      x.on('a1-r' + k, P + 'dim', on.length > 0 && !o);
    });
  };
  var apTrk = function (x, n) {
    range(AP_PARTS.length).forEach(function (k) {
      x.on('a1-t' + k, P + 'on', k < n);
      x.on('a1-t' + k, P + 'now', k === n - 1);
    });
  };
  var apInv = function (x, fixed) {
    x.t('a1-q', fixed ? '<s>' + AP_INV.sent + '</s> → ' + AP_INV.right : '<em>' + AP_INV.sent + '</em>');
    x.t('a1-tot', fixed ? '<s>' + yen(AP_INV.tSent) + '</s> → ' + yen(AP_INV.tRight) : '<em>' + yen(AP_INV.tSent) + '</em>');
    x.t('a1-dif', fixed ? '請求額が ' + yen(AP_INV.diff) + ' 多すぎ → 訂正済み' : 'ただし取引先の注文は ' + AP_INV.right + ' ライセンス');
    x.tone('a1-dif', fixed ? 'green' : 'red');
  };
  /* ladder view: figures low; scenario view: figures higher, tracker below */
  var apLadView = function (x, rungs, other, sit, say, mood) {
    x.t('a1-strip', jp('お詫び', 'owabi', 'おわび：問題の重さに合った言葉を選ぶ'));
    apLad(x, rungs);
    x.move('a1-pri', 420, 290); x.move('a1-' + (other || 'ken'), 690, 290); x.move('a1-bub', 380, 140);
    x.mood('a1-pri', 'sad'); x.bow('a1-pri', !!say);
    if (other) x.mood('a1-' + other, mood || null);
    x.t('a1-sit', sit);
    if (say) x.t('a1-bub', say);
    x.paint(AP_ALL, 'a1-strip a1-lad a1-sit a1-pri' + (other ? ' a1-' + other : '') + (say ? ' a1-bub' : ''));
  };
  var apCase = function (x, n, fixed, say, mood, extra) {
    x.t('a1-strip', jp('謝罪の5ステップ', 'shazai no go-suteppu', '仕事のおわびの 5 つのパート'));
    x.move('a1-pri', 420, 236); x.move('a1-kob', 690, 236); x.move('a1-bub', 380, 70);
    x.mood('a1-pri', null); x.bow('a1-pri', n === 1);
    x.mood('a1-kob', mood);
    apInv(x, fixed); apTrk(x, n);
    x.t('a1-bub', say);
    x.paint(AP_ALL, 'a1-strip a1-inv a1-trk a1-bub a1-pri a1-kob' + (extra || ''));
  };
  S.push({
    level: 'adv', id: 'apologies', title: 'おわびと責任の取り方', pillar: 'おわび', file: 'apologies.md',
    tag: '<b>ちょうどよい重さ</b>のおわびを選び、5 つのパートで謝ります：おわび、事実、原因、対応、再発防止。',
    code: apCode.join('\n'),
    html: strip('a1-strip', 110, 10, 580) +
      it('a1-lad', 24, 76, AP_LAD.map(function (r, k) { return k; }).reverse().map(function (k) {
        var r = AP_LAD[k];
        return '<div id="' + P + 'a1-r' + k + '" class="bjp-b-rung ' + r[3] + '"><span class="bjp-b-wt"><i style="width:' + (k + 1) * 8 + 'px"></i></span>' +
          '<span class="bjp-b-rt"><span class="bjp-b-r1"><b>' + r[0] + '</b><small>' + r[2] + '</small></span><span class="bjp-b-ro">' + r[1] + '</span></span></div>';
      }).join('') + '<div class="bjp-b-cap">↑ より重い · バーの長さ = 深刻さ</div>', { w: 336, cls: 'bjp-b-lad hidden' }) +
      it('a1-sit', 380, 76, '', { w: 396, cls: 'bjp-b-sit hidden' }) +
      bub('a1-bub', 380, 140, 396, 'bl', 'blue') +
      fig('a1-pri', 420, 290, 'Priya', 'Aoba System', 'blue') +
      fig('a1-ken', 690, 290, 'Ken', '同僚', 'green') +
      fig('a1-naka', 690, 290, 'Nakamura', '上司 · kachō', 'amber bjp-b-mgr') +
      fig('a1-kob', 690, 290, 'Kobayashi', '取引先 · Hikari Shōji', 'purple bjp-b-mgr') +
      it('a1-inv', 24, 76, '<div class="hd">請求書 seikyūsho</div>' +
        '<div class="bjp-b-ivr"><span>品目</span><b>会計ソフト ライセンス</b></div>' +
        '<div class="bjp-b-ivr"><span>単価</span><b>' + yen(AP_INV.unit) + '</b></div>' +
        '<div class="bjp-b-ivr"><span>数量</span><b id="' + P + 'a1-q"></b></div>' +
        '<div class="bjp-b-ivr"><span>合計</span><b id="' + P + 'a1-tot"></b></div>' +
        '<div id="' + P + 'a1-dif" class="bjp-b-tag red"></div>', { w: 330, cls: 'bjp-b-doc hidden' }) +
      it('a1-trk', 24, 344, AP_PARTS.map(function (p, k) {
        return '<span id="' + P + 'a1-t' + k + '"><b>' + (k + 1) + '</b> ' + p[0] + ' <small>' + p[2] + '</small></span>';
      }).join(''), { w: 752, cls: 'bjp-b-tally hidden' }) +
      moral('a1-moral', 'まず謝り、事実を伝え、原因を自分のものとして認める。そして直し、二度と起こらないようにする'),
    steps: [
      { line: apAt('# おわびのはしご'), say: '日本語のおわびには<b>はしご</b>があります。話す前に考えましょう：問題はどのくらい大きいか、誰が聞くのか。', run: function (a) {
        var x = X(a);
        apLadView(x, [], null, '<b>まず確認</b> · どのくらい深刻か？ チーム内か、取引先か？ 話し言葉か、書き言葉か？', '', null);
        x.mood('a1-pri', null);
      }, wait: 3600 },
      { line: apAt('すみません sumimasen', '失礼しました'), say: '小さなミスには軽い言葉を：<b>すみません</b>、マナー上のミスなら <b>失礼しました</b>。', run: function (a) {
        apLadView(X(a), [0, 1], 'ken', '<b>状況</b> · チームの会議中に Priya の電話が鳴りました。',
          jp('会議中に失礼しました。', 'kaigi-chū ni shitsurei shimashita', '“Sorry for the interruption during the meeting.”') +
          '<small>人のいすにぶつかった？ あ、すみません (a, sumimasen) で十分です。</small>', null);
      }, wait: 3800 },
      { line: apAt('申し訳ありません', '申し訳ございません …'), say: '本当の仕事上のミスには <b>申し訳ありません</b>。取引先には <b>ございません</b> に上げます。', run: function (a) {
        apLadView(X(a), [2, 3], 'naka', '<b>状況</b> · Priya が中村さんに出す週報が 1 日遅れました。',
          jp('報告が遅くなり、申し訳ありません。', 'hōkoku ga osoku nari, mōshiwake arimasen', '“I’m sorry my report is late.”') +
          '<small>取引先に対しては、同じおわびが 申し訳ございません (gozaimasen) になります。</small>', null);
      }, wait: 3800 },
      { line: apAt('大変申し訳ございません', '深くお詫び'), say: '取引先との重大な問題には：<b>大変</b>申し訳ございません。改まった文書では：<b>深くお詫び申し上げます</b>。', run: function (a) {
        apLadView(X(a), [4, 5], 'kob', '<b>状況</b> · Hikari Shōji あての荷物が、間違った住所に届きました。',
          jp('この度は、大変申し訳ございませんでした。', 'kono tabi wa, taihen mōshiwake gozaimasen deshita', '“We are truly sorry for this.”') +
          '<small>文書でのおわびでは：深くお詫び申し上げます (fukaku owabi mōshiagemasu)。</small>', 'sad');
      }, wait: 4000 },
      { line: apAt('1 まず謝る'), say: '事例：請求書に<b>12</b> ライセンス分を請求しましたが、小林様の注文は<b>10</b> でした。パート 1：<b>まず</b>謝ります。', run: function (a) {
        apCase(X(a), 1, false, jp('この度はご迷惑をおかけし、大変申し訳ございません。', 'kono tabi wa go-meiwaku o okake shi, taihen mōshiwake gozaimasen', '“I am very sorry for the trouble we have caused.”'), 'sad');
      }, wait: 3800 },
      { line: apAt('2 事実'), say: 'パート 2：<b>事実</b>を率直に。何が間違っていて、何が正しいのか。言い訳はまだしません。', run: function (a) {
        apCase(X(a), 2, true, jp('お送りした請求書で、数量を' + AP_INV.sent + 'と記載しておりましたが、正しくは' + AP_INV.right + 'でございます。',
          'ookuri shita seikyūsho de, sūryō o jūni to kisai shite orimashita ga, tadashiku wa jū de gozaimasu',
          '“The invoice we sent said ' + AP_INV.sent + '; the correct quantity is ' + AP_INV.right + '.”'), 'sad');
      }, wait: 4200 },
      { line: apAt('3 原因'), say: 'パート 3：<b>原因</b>を自分のものとして認めます：「私の確認不足です」。「システムのせい」ではありません。', run: function (a) {
        apCase(X(a), 3, true, jp('送付前の確認が不十分でした。私の確認不足です。', 'sōfu mae no kakunin ga fujūbun deshita. watashi no kakunin-busoku desu', '“We did not check it well enough before sending. That was my oversight.”'), null);
      }, wait: 3800 },
      { line: apAt('4 対応'), say: 'パート 4：<b>対応</b>を時間とともに。「すぐに」ではなく「本日中に」。', run: function (a) {
        apCase(X(a), 4, true, jp('本日中に、訂正した請求書をお送りいたします。', 'honjitsu-chū ni, teisei shita seikyūsho o ookuri itashimasu', '“I will send you a corrected invoice today.”'), null);
      }, wait: 3600 },
      { line: apAt('5 再発防止'), say: 'パート 5：<b>再発防止</b>。二度と起こらないように何を変えるか。これが信頼を取り戻します。', run: function (a) {
        apCase(X(a), 5, true, jp('今後は、送付前に必ず二人で確認いたします。', 'kongo wa, sōfu mae ni kanarazu futari de kakunin itashimasu', '“From now on, two people will always check before sending.”'), 'hap');
      }, wait: 3800 },
      { line: apAt('✗ システム', '✓ 最終確認', '- まず自分の責任と認める', '- 取引先に対しては'), say: '責任を取る：ツールや同僚のせいにすると言い訳に聞こえます。取引先に対しては、チームのミスは<b>自分の</b>ミスです。', run: function (a) {
        var x = X(a);
        apCase(x, 5, true, '<div class="bjp-b-li bjp-b-no">✗ システムが自動で作成したもので… <small>“The system made it automatically…”</small></div>' +
          '<div class="bjp-b-li bjp-b-yes">' + jp('✓ 最終確認を怠ったのは私の責任です。', 'saishū kakunin o okotatta no wa watashi no sekinin desu', '“Not doing the final check was my responsibility.”') + '</div>', 'hap', ' a1-moral');
        x.on('a1-t4', P + 'now', false);
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Cushion words ======================= */
  var cwCode = [
    '# クッション言葉 kusshon kotoba',
    '言いにくい本題の前に置く、やわらかい一言',
    '',
    '# 依頼の前に',
    '恐れ入りますが osoreirimasu ga · excuse me, but',
    'お手数ですが otesū desu ga · sorry for the trouble',
    'お忙しいところ恐縮ですが · I know you are busy',
    '',
    '# 質問の前に',
    '失礼ですが shitsurei desu ga · excuse me, but',
    '差し支えなければ sashitsukae nakereba · if OK',
    '',
    '# 断りや悪い知らせの前に',
    'あいにく ainiku · unfortunately',
    'せっかくですが sekkaku desu ga · kind of you, but',
    '',
    '# 反対意見の前に（めったに使わない）',
    'お言葉ですが okotoba desu ga · with respect',
    '',
    '# クッション言葉 + やわらかい結び',
    '〜いただけますでしょうか · could you possibly',
    '- クッション言葉は 1 つで十分。3 つ重ねると堅苦しい'
  ];
  var cwAt = finder(cwCode, 'cushion-words');
  /* each example: cushion (or null) + the point + ending; cs = cushion points (0/2), es = ending softness (0–3) */
  var CW = [
    { sit: 'Priya は取引先の Mori 様からファイルをもらう必要があります。', who: ['Mori', '取引先'], c: null,
      m: ['この資料を', 'kono shiryō o'], e: ['送ってください。', 'okutte kudasai', 1], en: '“Send this document, please.”', mood: 'sad' },
    { sit: '受付で、来客に名前を書いてもらう。', who: ['来客', '受付で'], c: ['恐れ入りますが', 'osoreirimasu ga', 'excuse me, but'],
      m: ['こちらにお名前を', 'kochira ni o-namae o'], e: ['ご記入いただけますか。', 'go-kinyū itadakemasu ka', 2], en: '“Excuse me, could you write your name here?”', mood: 'hap' },
    { sit: '取引先に添付ファイルの確認を頼む。', who: ['Mori', '取引先'], c: ['お手数ですが', 'otesū desu ga', 'sorry for the trouble'],
      m: ['添付の資料を', 'tenpu no shiryō o'], e: ['ご確認いただけますでしょうか。', 'go-kakunin itadakemasu deshō ka', 3], en: '“Sorry for the trouble, but could you possibly check the attached file?”', mood: 'hap' },
    { sit: '忙しい上級管理職に、少し時間をもらう。', who: ['Nakamura', '上司'], c: ['お忙しいところ恐縮ですが', 'o-isogashii tokoro kyōshuku desu ga', 'I know you are busy, but'],
      m: ['15分ほど', 'jūgo-fun hodo'], e: ['お時間をいただけますか。', 'o-jikan o itadakemasu ka', 2], en: '“I know you are busy, but could I have about 15 minutes?”', mood: 'hap' },
    { sit: '電話の相手が名乗っていない。', who: ['電話の相手', '電話で'], c: ['失礼ですが', 'shitsurei desu ga', 'excuse me, but'],
      m: ['お名前を', 'o-namae o'], e: ['伺ってもよろしいでしょうか。', 'ukagatte mo yoroshii deshō ka', 3], en: '“Excuse me, may I ask your name?”', mood: 'hap',
      alt: jp('差し支えなければ、ご予算を教えていただけますか。', 'sashitsukae nakereba, go-yosan o oshiete itadakemasu ka', '“If you don’t mind, could you tell me your budget?”') },
    { sit: '取引先が提案した会議の日程を断る。', who: ['Mori', '取引先'], c: ['あいにく', 'ainiku', 'unfortunately'],
      m: ['その日は', 'sono hi wa'], e: ['先約がございまして…', 'sen’yaku ga gozaimashite…', 3], en: '“Unfortunately, I already have an appointment that day…”', mood: null,
      alt: jp('せっかくですが、今回は見送らせていただきます。', 'sekkaku desu ga, konkai wa miokurasete itadakimasu', '“It’s kind of you, but we will pass this time.”') },
    { sit: '目上の人の日程に反対する：めったに使わない。', who: ['Nakamura', '上司'], c: ['お言葉ですが', 'okotoba desu ga', 'with respect'],
      m: ['その日程ですと、', 'sono nittei desu to,'], e: ['テストの時間が足りないかと存じます。', 'tesuto no jikan ga tarinai ka to zonjimasu', 2], en: '“With respect, with that schedule I think there is not enough time to test.”', mood: null }
  ];
  var CW_MAX = 5;
  var cwScore = function (ex) { return (ex.c ? 2 : 0) + ex.e[2]; };
  var CW_SC = CW.map(cwScore);
  if (CW_SC.join(',') !== '1,4,5,4,5,5,4' || Math.max.apply(null, CW_SC) > CW_MAX) throw new Error('cushion-words: score data');
  /* the same request, four ways */
  var CW_V = [
    [null, ['確認して。', 'kakunin shite', 0], 'くだけた形：友人向け'],
    [null, ['確認してください。', 'kakunin shite kudasai', 1], '丁寧だが素っ気ない'],
    [null, ['ご確認いただけますか。', 'go-kakunin itadakemasu ka', 2], '謙譲の依頼'],
    ['お手数ですが', ['ご確認いただけますでしょうか。', 'go-kakunin itadakemasu deshō ka', 3], 'クッション言葉 + やわらかい結び']
  ];
  var CW_VS = CW_V.map(function (v) { return (v[0] ? 2 : 0) + v[1][2]; });
  if (CW_VS.join(',') !== '0,1,2,5') throw new Error('cushion-words: versions data');
  var CW_ALL = ['a2-strip', 'a2-sit', 'a2-bc', 'a2-bm', 'a2-be', 'a2-p1', 'a2-p2', 'a2-mt', 'a2-res', 'a2-fig', 'a2-ver', 'a2-bad', 'a2-stiff', 'a2-moral'];
  var cwMeter = function (x, sc, red) {
    range(CW_MAX).forEach(function (k) { x.on('a2-c' + k, P + 'on', k < sc); x.on('a2-c' + k, P + 'over', !!red && k < sc); });
    x.t('a2-sc', sc + ' / ' + CW_MAX);
  };
  var cwShow = function (x, k) {
    var ex = CW[k];
    x.t('a2-strip', ex.c ? jp(ex.c[0], ex.c[1], ex.c[2]) : jp('クッション言葉', 'kusshon kotoba', 'cushion words — a soft phrase before the hard part'));
    x.t('a2-sit', '<b>状況</b> · ' + ex.sit);
    x.t('a2-bcj', ex.c ? jp(ex.c[0], ex.c[1], '') : '<span class="bjp-b-none">（なし）</span>');
    x.t('a2-bmj', jp(ex.m[0], ex.m[1], ''));
    x.t('a2-bej', jp(ex.e[0], ex.e[1], ''));
    x.on('a2-bc', P + 'empty', !ex.c);
    cwMeter(x, cwScore(ex), false);
    x.move('a2-mt', 24, 214);
    x.t('a2-res', jp((ex.c ? ex.c[0] + '、' : '') + ex.m[0] + ex.e[0], (ex.c ? ex.c[1] + ', ' : '') + ex.m[1] + ' ' + ex.e[1], ex.en) +
      (ex.alt ? '<div class="bjp-b-alt"><i>ほかに</i>' + ex.alt + '</div>' : ''));
    x.t('a2-fig-n', ex.who[0]); x.t('a2-fig-r', ex.who[1]);
    x.mood('a2-fig', ex.mood);
    x.paint(CW_ALL, 'a2-strip a2-sit a2-bc a2-bm a2-be a2-p1 a2-p2 a2-mt a2-res a2-fig');
  };
  var cwStep = function (k, line, say) { return { line: line, say: say, run: function (a) { cwShow(X(a), k); }, wait: 4000 }; };
  var cwBlock = function (k, x, w, label, tone) {
    return it(k, x, 112, '<span class="bjp-b-bk">' + label + '</span><div id="' + P + k + 'j"></div>', { w: w, h: 86, cls: 'bjp-b-blk ' + tone + ' hidden' });
  };
  S.push({
    level: 'adv', id: 'cushion-words', title: 'クッション言葉', pillar: '丁寧さ', file: 'cushion-words.md',
    tag: '<b>クッション言葉</b>：依頼、質問、断りの前に置くやわらかい一言と、やわらかい結び。',
    code: cwCode.join('\n'),
    html: strip('a2-strip', 110, 10, 580) +
      it('a2-sit', 24, 66, '', { w: 752, cls: 'bjp-b-sit hidden' }) +
      cwBlock('a2-bc', 24, 250, 'クッション', 'purple') +
      it('a2-p1', 278, 140, '+', { w: 20, cls: 'bjp-b-plus hidden' }) +
      cwBlock('a2-bm', 302, 214, '本題', 'blue') +
      it('a2-p2', 520, 140, '+', { w: 20, cls: 'bjp-b-plus hidden' }) +
      cwBlock('a2-be', 544, 232, '結び · やわらかい文末', 'green') +
      it('a2-mt', 24, 214, '<span class="bjp-b-ml">印象</span><span class="bjp-b-ml">ぶっきらぼう</span><span class="bjp-b-cells">' +
        range(CW_MAX).map(function (k) { return '<i id="' + P + 'a2-c' + k + '"></i>'; }).join('') +
        '</span><span class="bjp-b-ml">やわらかい</span><b id="' + P + 'a2-sc"></b><small>目安：クッション +2、結び +0〜3</small>', { w: 660, cls: 'bjp-b-meter hidden' }) +
      bub('a2-res', 24, 270, 640, 'br', 'blue') +
      fig('a2-fig', 706, 292, 'Mori', '取引先', 'purple') +
      it('a2-ver', 24, 112, '<div class="hd">同じ依頼を 4 通りで</div>' + CW_V.map(function (v, k) {
        return '<div class="bjp-b-vr"><span class="bjp-b-vj">' + jp((v[0] ? v[0] + '、' : '') + v[1][0], (v[0] ? 'otesū desu ga, ' : '') + v[1][1], '') + '</span>' +
          '<span class="bjp-b-vm">' + range(CW_MAX).map(function (j) { return '<i class="' + (j < CW_VS[k] ? P + 'on' : '') + '"></i>'; }).join('') + '</span>' +
          '<small>' + v[2] + '</small></div>';
      }).join(''), { w: 660, cls: 'card green hidden' }) +
      it('a2-bad', 24, 112, '<div class="bjp-b-li bjp-b-no">✗ 恐れ入りますが、お手数ですが、お忙しいところ恐縮ですが、ご確認いただけますでしょうか。' +
        '<small>クッション言葉を 3 つ重ねる：堅苦しく、皮肉にさえ聞こえる</small></div>' +
        '<div class="bjp-b-li bjp-b-yes">' + jp('✓ お忙しいところ恐縮ですが、ご確認いただけますでしょうか。', 'o-isogashii tokoro kyōshuku desu ga, go-kakunin itadakemasu deshō ka', 'クッション 1 つ + やわらかい結び 1 つ') + '</div>', { w: 752, cls: 'bjp-b-plain hidden' }) +
      it('a2-stiff', 380, 306, 'クッションが多い ≠ より丁寧', { w: 216, cls: 'bjp-b-tag red hidden' }) +
      moral('a2-moral', 'クッション 1 つ + やわらかい結び 1 つ：丁寧で明確、堅苦しくない'),
    steps: [
      cwStep(0, cwAt('# クッション言葉', 'やわらかい一言'), 'クッション言葉がないと、<b>ください</b> でも取引先には命令のように聞こえることがあります。'),
      cwStep(1, cwAt('恐れ入りますが'), '<b>恐れ入りますが</b>（「失礼ですが」の意）は、お客様や来客へのほとんどの依頼をやわらげます。'),
      cwStep(2, cwAt('お手数ですが', '〜いただけますでしょうか'), '<b>お手数ですが</b>（「手間をかけてすみません」の意）は、相手に余分な作業を頼むときに使います。'),
      cwStep(3, cwAt('お忙しいところ'), '<b>お忙しいところ恐縮ですが</b>（「お忙しいのは承知ですが」の意）は、相手の時間をもらうときに使います。'),
      cwStep(4, cwAt('# 質問の前に', '失礼ですが', '差し支えなければ'), '個人的な、または立ち入った<b>質問</b>の前には：<b>失礼ですが</b> か <b>差し支えなければ</b>。'),
      cwStep(5, cwAt('あいにく', 'せっかくですが'), '<b>断り</b>の前には：<b>あいにく</b>（残念ながら）か <b>せっかくですが</b>（ご厚意はありがたいのですが）。「…まして」と言いさすと、さらにやわらかくなります。'),
      cwStep(6, cwAt('お言葉ですが'), '<b>お言葉ですが</b>（「失礼ながら」の意）は、目上の人に反対する前に使います。強い表現なので、めったに使いません。'),
      { line: cwAt('# クッション言葉 + やわらかい結び', '〜いただけますでしょうか'), say: '同じ依頼を 4 通りで：クッション言葉とやわらかい結びが<b>そろって</b>、丁寧に感じられます。', run: function (a) {
        var x = X(a);
        var v = CW_V[3];
        x.t('a2-strip', jp(v[0] + '、' + v[1][0], 'otesū desu ga, ' + v[1][1], 'クッション + やわらかい結び：「お手数ですが、ご確認いただけますでしょうか。」'));
        x.t('a2-fig-n', 'Mori'); x.t('a2-fig-r', '取引先'); x.mood('a2-fig', 'hap');
        x.paint(CW_ALL, 'a2-strip a2-ver a2-fig');
      }, wait: 4400 },
      { line: cwAt('- クッション言葉は 1 つ'), say: 'ただし重ねてはいけません：クッション言葉は<b>1 つ</b>で十分です。3 つ続けると堅苦しく、皮肉にさえ聞こえます。', run: function (a) {
        var x = X(a);
        x.t('a2-strip', jp('クッション言葉は一つで十分', 'kusshon kotoba wa hitotsu de jūbun', 'one cushion is enough'));
        cwMeter(x, CW_MAX, true);
        x.move('a2-mt', 24, 262);
        x.t('a2-fig-n', 'Mori'); x.t('a2-fig-r', '取引先'); x.mood('a2-fig', null);
        x.paint(CW_ALL, 'a2-strip a2-bad a2-mt a2-stiff a2-fig a2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Common keigo mistakes ======================= */
  var kmCode = [
    '# よくある敬語の間違い',
    '（レベル：日本文化 · 丁寧さのレベルと実践的な敬語）',
    'Check: 誰の行為か？ どちら側の人か？ 1 回だけか？',
    '',
    '# 1 二重敬語',
    '✗ おっしゃられました → ✓ おっしゃいました',
    '✗ ご覧になられましたか → ✓ ご覧になりましたか',
    '',
    '# 2 身内を社外の人に対して高める',
    '✗ 田中部長がおっしゃっていました',
    '✓ 部長の田中が申しておりました',
    '',
    '# 3 相手の行為に謙譲語',
    '✗ 受付で伺ってください → ✓ お尋ねください',
    '✗ いただいてください → ✓ 召し上がってください',
    '',
    '# 4 違和感のある決まり文句',
    '✗ ご苦労様です（目上の人に）→ ✓ お疲れ様です',
    '✗ 了解しました（取引先に）→ ✓ 承知しました',
    '',
    '# 5 バイト敬語（店頭の敬語）',
    '✗ 資料になります → ✓ 資料でございます',
    '✗ よろしかったでしょうか → ✓ よろしいでしょうか',
    '',
    '# 6 させていただく の使いすぎ',
    '✗ 説明させていただきます（毎行で）',
    '✓ ご説明いたします',
    '- 本当に許可が必要なときだけ：早退させていただけますか'
  ];
  var kmAt = finder(kmCode, 'keigo-mistakes');
  /* pairs: [wrong, reading, right, reading, meaning] */
  var KM = [
    { k: '二重敬語', name: ['二重敬語', 'nijū keigo', 'double keigo'], pairs: [
      ['おっしゃられました', 'ossharare mashita', 'おっしゃいました', 'osshaimashita', '“(you / they) said”'],
      ['ご覧になられましたか', 'goran ni nararemashita ka', 'ご覧になりましたか', 'goran ni narimashita ka', '“did you see it?”']],
      why: 'おっしゃる と ご覧になる はすでに尊敬語です。〜られる を加えると、同じ動詞に敬語を二重に重ねることになります。',
      rule: '1 つの動詞に敬語は 1 つで十分。', line: ['# 1 二重敬語', '✗ おっしゃられました', '✗ ご覧になられました'],
      say: '<b>二重敬語</b>：1 つの動詞に敬語が 2 つ。丁寧すぎに聞こえる、典型的な間違いです。' },
    { k: 'own', name: ['身内を高める', 'miuchi o takameru', 'raising your own side'], pairs: [
      ['田中部長がおっしゃっていました', 'Tanaka-buchō ga osshatte imashita', '部長の田中が申しておりました', 'buchō no Tanaka ga mōshite orimashita', '“our manager Tanaka said so” — to a client']],
      why: '取引先に対して、上司は<b>自分</b>側（ウチ）です。高めると、上司を取引先より上に置いているように聞こえます。',
      rule: '社外の人に対して：役職を名前の前に、さんは付けず、謙譲語を使う。', line: ['# 2 身内', '✗ 田中部長', '✓ 部長の田中'],
      say: '取引先に<b>自分の</b>上司のことを話すとき：高めずに低めます。部長の田中が<b>申して</b>おりました。' },
    { k: 'their', name: ['相手に謙譲語', 'aite ni kenjōgo', 'humble verbs for their actions'], pairs: [
      ['受付で伺ってください', 'uketsuke de ukagatte kudasai', '受付でお尋ねください', 'uketsuke de o-tazune kudasai', '“please ask at reception”'],
      ['どうぞいただいてください', 'dōzo itadaite kudasai', 'どうぞ召し上がってください', 'dōzo meshiagatte kudasai', '“please, help yourself”']],
      why: '伺う と いただく は謙譲語で、話し手を低めます。来客の行為に使うと、来客を低めてしまいます。',
      rule: '相手の行為 → 尊敬語：お尋ねください、召し上がってください。', line: ['# 3 相手の行為', '✗ 受付で', '✗ いただいて'],
      say: '逆の間違い：<b>来客</b>の行為に<b>謙譲語</b>を使う。意図せず相手を低めてしまいます。' },
    { k: 'gokuro', name: ['ご苦労様です', 'gokurōsama desu', 'not for seniors'], pairs: [
      ['ご苦労様です', 'gokurōsama desu', 'お疲れ様です', 'otsukaresama desu', '“thanks for your hard work” — to your manager']],
      why: 'ご苦労様 は、目上から目下へ<b>下向き</b>に言う言葉だと受け取る人が多くいます。',
      rule: '目上の人や同僚には：お疲れ様です。', line: ['✗ ご苦労様です'],
      say: '上司に <b>ご苦労様</b>？ 上から目線に聞こえると感じる人が多くいます。<b>お疲れ様です</b> が無難です。' },
    { k: 'ryokai', name: ['了解しました', 'ryōkai shimashita', 'too casual upward'], pairs: [
      ['了解しました', 'ryōkai shimashita', '承知しました', 'shōchi shimashita', '“understood” — to a client'],
      ['了解です', 'ryōkai desu', 'かしこまりました', 'kashikomarimashita', '“certainly” — to a customer']],
      why: '了解 は同僚同士なら問題ありませんが、取引先や目上の人にはくだけすぎだと感じる人が多くいます。意見は分かれます。',
      rule: '目上や社外には：承知しました / かしこまりました。', line: ['✗ 了解しました'],
      say: '<b>了解しました</b> は同僚には問題ありません。取引先には <b>承知しました</b> が無難です。' },
    { k: 'shop', name: ['バイト敬語', 'baito keigo', 'shop-counter keigo'], pairs: [
      ['こちらが資料になります', 'kochira ga shiryō ni narimasu', 'こちらが資料でございます', 'kochira ga shiryō de gozaimasu', '“here is the document”'],
      ['以上でよろしかったでしょうか', 'ijō de yoroshikatta deshō ka', '以上でよろしいでしょうか', 'ijō de yoroshii deshō ka', '“is that everything?”']],
      why: '〜になります は「〜に変わる」という意味です。過去形の よろしかった は、すでに終わったことを尋ねています。店頭ではよく聞きますが、ビジネスでは不自然です。',
      rule: 'でございます と、現在形の よろしいでしょうか を使います。', line: ['# 5 バイト敬語', '✗ 資料になります', '✗ よろしかった'],
      say: '<b>バイト敬語</b>：「になります」や「よろしかった」はどこでも耳にしますが、ビジネスでは不自然に感じる人が多くいます。' },
    { k: 'sasete', name: ['させていただく', 'sasete itadaku', 'used on every line'], pairs: [
      ['説明させていただきます。配布させていただきます…', 'setsumei sasete itadakimasu…', 'ご説明いたします。お配りします。', 'go-setsumei itashimasu. o-kubari shimasu', '“I will explain / hand these out”'],
      ['明日は早退します', 'ashita wa sōtai shimasu', '明日は早退させていただけますか', 'ashita wa sōtai sasete itadakemasu ka', 'to your boss: “may I leave early tomorrow?”']],
      why: 'させていただく は「あなたの許可を得て」という意味です。毎行で使うと重く、くどく聞こえます。',
      rule: '本当に許可が必要なときやお願いをするときだけ使う。それ以外は 〜いたします。', line: ['# 6 させていただく', '✗ 説明させて', '✓ ご説明いたします', '- 本当に'],
      say: '<b>させていただく</b> を毎行で使うと重く聞こえます。本当に許可を求めるときに使い、それ以外は <b>いたします</b> にしましょう。' }
  ];
  if (KM.length !== 7 || KM.some(function (m) { return !m.pairs.length || m.pairs.some(function (p) { return p.length !== 5; }); })) throw new Error('keigo-mistakes: data');
  var KM_TALLY = ['二重敬語', '身内', '相手の行為', 'gokurō', 'ryōkai', 'ni narimasu', 'sasete'];
  if (KM_TALLY.length !== KM.length) throw new Error('keigo-mistakes: tally');
  var KM_ALL = ['a3-strip', 'a3-chk', 'a3-fix', 'a3-why', 'a3-rule', 'a3-tal', 'a3-moral'];
  var kmTally = function (x, k) {
    range(KM.length).forEach(function (j) { x.on('a3-y' + j, P + 'on', j <= k); x.on('a3-y' + j, P + 'now', j === k); });
  };
  var kmShow = function (x, k) {
    var m = KM[k];
    x.t('a3-strip', jp(m.name[0], m.name[1], m.name[2]));
    x.t('a3-fix', m.pairs.map(function (p) {
      return '<div class="bjp-b-pr"><div class="bjp-b-pw">✗ <b>' + p[0] + '</b><span class="bjp-b-ro">' + p[1] + '</span></div>' +
        '<div class="bjp-b-pa">→</div>' +
        '<div class="bjp-b-pg">✓ <b>' + p[2] + '</b><span class="bjp-b-ro">' + p[3] + '</span><span class="bjp-b-en">' + p[4] + '</span></div></div>';
    }).join(''));
    x.t('a3-whyt', m.why);
    x.t('a3-rulet', m.rule);
    kmTally(x, k);
    x.paint(KM_ALL, 'a3-strip a3-fix a3-why a3-rule a3-tal');
  };
  S.push({
    level: 'adv', id: 'keigo-mistakes', title: 'よくある敬語の間違い', pillar: '敬語', file: 'keigo-mistakes.md',
    tag: '基本の一歩先へ：<b>二重敬語</b>、身内を高める、来客に謙譲語、違和感のある言い回し。',
    code: kmCode.join('\n'),
    html: strip('a3-strip', 110, 10, 580) +
      it('a3-chk', 24, 76, '<div class="hd">話す前の 3 つのチェック</div><div class="bjp-b-chk">' +
        '<div><b>①</b> 誰の行為か？<small>相手 → 高める（尊敬語） · 自分 → 低める（謙譲語）</small></div>' +
        '<div><b>②</b> その人はどちら側か？<small>取引先に対する自分の上司 → 「自分側」として扱う</small></div>' +
        '<div><b>③</b> 敬語は 1 つだけか？<small>重ねない：おっしゃる であって、おっしゃられる ではない</small></div></div>' +
        '<div class="bjp-b-note">このレッスンは、レベルを説明する 日本文化 · <i>丁寧さのレベルと実践的な敬語</i> よりも深く掘り下げます。</div>',
        { w: 752, cls: 'card blue hidden' }) +
      it('a3-fix', 24, 76, '', { w: 752, cls: 'bjp-b-fix hidden' }) +
      it('a3-why', 24, 234, '<div class="hd">なぜ誤りか</div><div class="bjp-b-p" id="' + P + 'a3-whyt"></div>', { w: 456, h: 104, cls: 'card amber hidden' }) +
      it('a3-rule', 496, 234, '<div class="hd">目安</div><div class="bjp-b-p" id="' + P + 'a3-rulet"></div>', { w: 280, h: 104, cls: 'card green hidden' }) +
      it('a3-tal', 24, 350, KM_TALLY.map(function (t, j) { return '<span id="' + P + 'a3-y' + j + '">' + t + '</span>'; }).join(''), { w: 752, cls: 'bjp-b-tally hidden' }) +
      moral('a3-moral', '相手の行為は高め、自分側は低める。そして 1 回だけ言う'),
    steps: [
      { line: kmAt('# よくある敬語', '（レベル：', 'Check:'), say: '敬語の間違いのほとんどは、<b>3 つのチェック</b>のどれかに引っかかります：誰の行為か、どちら側か、1 回だけか。', run: function (a) {
        var x = X(a);
        x.t('a3-strip', jp('敬語の間違い', 'keigo no machigai', 'common keigo mistakes'));
        kmTally(x, -1);
        x.paint(KM_ALL, 'a3-strip a3-chk a3-tal');
      }, wait: 4200 }
    ].concat(KM.map(function (m, k) {
      return { line: kmAt.apply(null, m.line), say: m.say, run: function (a) { kmShow(X(a), k); }, wait: 4400 };
    })).concat([
      { line: kmAt('Check:'), say: '迷ったら 3 つのチェックをしましょう。そして、崩れた敬語より、はっきりしたシンプルな<b>です・ます</b>のほうがよいことを忘れずに。', run: function (a) {
        var x = X(a);
        x.t('a3-strip', jp('迷ったら、丁寧語で', 'mayottara, teineigo de', 'when unsure, plain polite desu/masu is safe'));
        kmTally(x, KM.length - 1);
        x.on('a3-y' + (KM.length - 1), P + 'now', false);
        x.paint(KM_ALL, 'a3-strip a3-chk a3-tal a3-moral');
      }, wait: 4200 }
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'apologies': {
      facts: [
        ['すみません sumimasen', '軽く日常的：ごめんなさい、失礼します、さらには手間をかけたことへのお礼にも使う'],
        ['申し訳ございません', 'mōshiwake gozaimasen · 取引先への標準的なおわび。ございません は ありません のより改まった形'],
        ['お詫び申し上げます', 'owabi mōshiagemasu · 非常に改まった表現。主に文書や公のお知らせで使う'],
        ['ご迷惑をおかけし…', 'go-meiwaku o okake shi ·「ご迷惑をおかけし」。相手に及んだ影響についてわびる'],
        ['再発防止 saihatsu bōshi', '同じことが再び起こらないようにすること。文書でのおわび（お詫び状 や 報告書）では、取引先がよく求める']
      ],
      pitfalls: [
        '謝る前に原因を説明する：言い訳に聞こえる。',
        '取引先の前で、システム、ベンダー、後輩のせいにする。',
        '時期のない対応を約束する（「すぐに」「できるだけ早く」）。',
        '小さなことに 大変申し訳ございません と謝りすぎる：重い言葉は重い問題のためにとっておく。'
      ],
      uses: [
        '見積書や請求書の金額の誤り：謝り、当日中に訂正し、次からどう確認するかを伝える。',
        '上司への報告が遅れた：申し訳ありません + 新しい期限 + 何を変えるか。',
        '重大な事故の後の文書でのおわび：お詫び、事実、原因、対応、再発防止の順で。'
      ],
      interview: [
        { q: '日本のビジネスにおける、仕事のおわびの 5 つのパートとは何ですか？', a: 'まず謝り（申し訳ございません）、事実を述べ、原因を伝えて自分の責任と認め、時間を添えて対応を伝え、どう再発を防ぐかを説明します。' },
        { q: 'なぜ「システムのせいで…」は最初の一言としてよくないのですか？', a: '謝る前に責任をほかに押しつけているからです。取引先に対しては、チームやツールのミスも自分のミスです。まず謝り、それから説明します。' }
      ]
    },

    'cushion-words': {
      facts: [
        ['クッション言葉', 'kusshon kotoba · 依頼、質問、断り、反対の前に置く短いやわらかい一言'],
        ['恐れ入りますが', 'osoreirimasu ga · お客様や来客に対してよく使う'],
        ['お手数ですが', 'otesū desu ga · 依頼が相手の余分な手間になるとき。お手数をおかけしますが とも言う'],
        ['あいにく', 'ainiku ·「残念ながら」。予定が埋まっているなど、自分ではどうにもできないことに使う'],
        ['やわらかい結び', '〜ていただけますか → 〜ていただけますでしょうか → 〜ていただけますと幸いです（書き言葉）の順にやわらかくなる']
      ],
      pitfalls: [
        '1 つの文にクッション言葉をいくつも重ねる：堅苦しく、皮肉にさえ聞こえる。',
        'クッション言葉のあとにぶっきらぼうな結び（お手数ですが、送ってください）：やわらかい結びと組み合わせる。',
        'お言葉ですが を頻繁に使う：強い反対の合図になる。',
        '相手が申し出ていないことに せっかくですが を使う：相手の厚意を指す言葉だから。'
      ],
      uses: [
        'メール：お手数ですが、添付の資料をご確認いただけますと幸いです。',
        '電話：失礼ですが、お名前を伺ってもよろしいでしょうか。',
        '断るとき：あいにく、その日は先約がございまして… そして別の日を提案する。'
      ],
      interview: [
        { q: '取引先から火曜日を提案されましたが、予定があります。どう丁寧に断りますか？', a: '「あいにく、火曜日は先約がございまして…」そして代案を出します：「水曜日か木曜日はいかがでしょうか。」' },
        { q: 'より丁寧にするために、クッション言葉を 3 つ使ってはいけないのはなぜですか？', a: '1 つで十分だからです。重ねると不自然で、堅苦しく、皮肉にさえ聞こえることがあります。クッション言葉 1 つ + やわらかい結びが基本です。' }
      ]
    },

    'keigo-mistakes': {
      facts: [
        ['二重敬語 nijū keigo', '1 つの動詞に敬語を 2 つ重ねること（おっしゃられる）。一般に誤りとされる'],
        ['認められている例外', '一部の二重の形はすでに慣用として定着している。例：お伺いする や お召し上がりになる は広く使われている'],
        ['ウチ / ソト', '社外の人に対しては、自社の人には謙譲語を使い、さんを付けない：部長の田中が申しておりました'],
        ['尊敬語 vs 謙譲語', '尊敬語は相手の行為を高め、謙譲語は自分の行為を低める'],
        ['見解は変わる', 'ご苦労様 や 了解 についての指針は分かれている。無難なのは お疲れ様です と 承知しました']
      ],
      pitfalls: [
        '目上の人に 参考になりました：大変勉強になりました を好む人が多い。',
        '自分のものに お/ご を付ける：✗ 私のご意見 → ✓ 私の意見。',
        '相手の行為に 拝見する、伺う、申す を使う。',
        '直そうとして長く崩れた敬語になる：誤った敬語より、はっきりした です/ます のほうがよい。'
      ],
      uses: [
        '取引先との会議の前に、よく使う 3〜4 つの動詞（言う、見る、行く、聞く）の両方の形を確認する。',
        'メールを読み返し、おっしゃられる や ご覧になられる のような「二重」の形がないか確認する。',
        '上司の言葉を取引先に伝えるとき：部長の田中が〜と申しておりました。'
      ],
      interview: [
        { q: '「ご覧になられましたか」の何が誤りですか？', a: '二重敬語です。ご覧になる はすでに尊敬語で、〜られる が 2 つ目の敬語を加えています。ご覧になりましたか と言います。' },
        { q: '取引先から上司の佐藤さんあてに連絡がありました。佐藤さんが会議中なら、何と言いますか？', a: '「申し訳ございません、佐藤はただいま会議中でございます。」：自分の同僚には、さんも尊敬語の動詞も使いません。' }
      ]
    }
  });
})();
