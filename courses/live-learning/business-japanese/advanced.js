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
    '# Apology ladder · light → heavy',
    'すみません sumimasen · small slip',
    '失礼しました shitsurei shimashita · manners slip',
    '申し訳ありません mōshiwake arimasen · to your team',
    '申し訳ございません … gozaimasen · to a client',
    '大変申し訳ございません taihen … · serious',
    '深くお詫び申し上げます · formal, written',
    '',
    '# Five parts of a work apology',
    '1 Apologise first (謝罪 shazai)',
    '2 Facts: what went wrong, no excuses',
    '3 Cause: 私の確認不足です',
    '4 Fix: 本日中に訂正した請求書をお送りいたします',
    '5 Prevent: 今後は必ず二人で確認いたします',
    '',
    '# Taking responsibility',
    '✗ システムが自動で作成したもので…',
    '✓ 最終確認を怠ったのは私の責任です',
    '- Own it first; explain the cause after',
    '- To a client, your team’s mistake is yours'
  ];
  var apAt = finder(apCode, 'apologies');
  var AP_LAD = [
    ['すみません', 'sumimasen', 'everyday slip', 'gray'],
    ['失礼しました', 'shitsurei shimashita', 'manners slip', 'blue'],
    ['申し訳ありません', 'mōshiwake arimasen', 'to your team', 'green'],
    ['申し訳ございません', 'mōshiwake gozaimasen', 'to a client', 'amber'],
    ['大変申し訳ございません', 'taihen mōshiwake gozaimasen', 'serious', 'red'],
    ['深くお詫び申し上げます', 'fukaku owabi mōshiagemasu', 'written', 'purple']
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
    x.t('a1-dif', fixed ? 'billed ' + yen(AP_INV.diff) + ' too much → corrected' : 'but the client ordered ' + AP_INV.right + ' licences');
    x.tone('a1-dif', fixed ? 'green' : 'red');
  };
  /* ladder view: figures low; scenario view: figures higher, tracker below */
  var apLadView = function (x, rungs, other, sit, say, mood) {
    x.t('a1-strip', jp('お詫び', 'owabi', 'an apology — match the words to the weight of the problem'));
    apLad(x, rungs);
    x.move('a1-pri', 420, 290); x.move('a1-' + (other || 'ken'), 690, 290); x.move('a1-bub', 380, 140);
    x.mood('a1-pri', 'sad'); x.bow('a1-pri', !!say);
    if (other) x.mood('a1-' + other, mood || null);
    x.t('a1-sit', sit);
    if (say) x.t('a1-bub', say);
    x.paint(AP_ALL, 'a1-strip a1-lad a1-sit a1-pri' + (other ? ' a1-' + other : '') + (say ? ' a1-bub' : ''));
  };
  var apCase = function (x, n, fixed, say, mood, extra) {
    x.t('a1-strip', jp('謝罪の5ステップ', 'shazai no go-suteppu', 'five parts of a work apology'));
    x.move('a1-pri', 420, 236); x.move('a1-kob', 690, 236); x.move('a1-bub', 380, 70);
    x.mood('a1-pri', null); x.bow('a1-pri', n === 1);
    x.mood('a1-kob', mood);
    apInv(x, fixed); apTrk(x, n);
    x.t('a1-bub', say);
    x.paint(AP_ALL, 'a1-strip a1-inv a1-trk a1-bub a1-pri a1-kob' + (extra || ''));
  };
  S.push({
    level: 'adv', id: 'apologies', title: 'Apologies & Taking Responsibility', pillar: 'Apologies', file: 'apologies.md',
    tag: 'Pick the <b>right weight</b> of apology, then apologise in five parts: sorry, facts, cause, fix, prevention.',
    code: apCode.join('\n'),
    html: strip('a1-strip', 110, 10, 580) +
      it('a1-lad', 24, 76, AP_LAD.map(function (r, k) { return k; }).reverse().map(function (k) {
        var r = AP_LAD[k];
        return '<div id="' + P + 'a1-r' + k + '" class="bjp-b-rung ' + r[3] + '"><span class="bjp-b-wt"><i style="width:' + (k + 1) * 8 + 'px"></i></span>' +
          '<span class="bjp-b-rt"><span class="bjp-b-r1"><b>' + r[0] + '</b><small>' + r[2] + '</small></span><span class="bjp-b-ro">' + r[1] + '</span></span></div>';
      }).join('') + '<div class="bjp-b-cap">↑ heavier · weight bar = how serious</div>', { w: 336, cls: 'bjp-b-lad hidden' }) +
      it('a1-sit', 380, 76, '', { w: 396, cls: 'bjp-b-sit hidden' }) +
      bub('a1-bub', 380, 140, 396, 'bl', 'blue') +
      fig('a1-pri', 420, 290, 'Priya', 'Aoba System', 'blue') +
      fig('a1-ken', 690, 290, 'Ken', 'colleague', 'green') +
      fig('a1-naka', 690, 290, 'Nakamura', 'your boss · kachō', 'amber bjp-b-mgr') +
      fig('a1-kob', 690, 290, 'Kobayashi', 'client · Hikari Shōji', 'purple bjp-b-mgr') +
      it('a1-inv', 24, 76, '<div class="hd">請求書 seikyūsho · invoice</div>' +
        '<div class="bjp-b-ivr"><span>品目 item</span><b>会計ソフト ライセンス</b></div>' +
        '<div class="bjp-b-ivr"><span>単価 unit price</span><b>' + yen(AP_INV.unit) + '</b></div>' +
        '<div class="bjp-b-ivr"><span>数量 quantity</span><b id="' + P + 'a1-q"></b></div>' +
        '<div class="bjp-b-ivr"><span>合計 total</span><b id="' + P + 'a1-tot"></b></div>' +
        '<div id="' + P + 'a1-dif" class="bjp-b-tag red"></div>', { w: 330, cls: 'bjp-b-doc hidden' }) +
      it('a1-trk', 24, 344, AP_PARTS.map(function (p, k) {
        return '<span id="' + P + 'a1-t' + k + '"><b>' + (k + 1) + '</b> ' + p[0] + ' <small>' + p[2] + '</small></span>';
      }).join(''), { w: 752, cls: 'bjp-b-tally hidden' }) +
      moral('a1-moral', 'Apologise first, state the facts, own the cause — then fix it and stop it happening again'),
    steps: [
      { line: apAt('# Apology ladder'), say: 'Japanese has a <b>ladder</b> of apologies. Before you speak, ask: how big is it, and who will hear it?', run: function (a) {
        var x = X(a);
        apLadView(x, [], null, '<b>Ask first</b> · How serious is it? Inside the team or a client? Spoken or written?', '', null);
        x.mood('a1-pri', null);
      }, wait: 3600 },
      { line: apAt('すみません sumimasen', '失礼しました'), say: 'Small slips get light words: <b>sumimasen</b>, or <b>shitsurei shimashita</b> for a manners slip.', run: function (a) {
        apLadView(X(a), [0, 1], 'ken', '<b>Situation</b> · Priya’s phone rings during a team meeting.',
          jp('会議中に失礼しました。', 'kaigi-chū ni shitsurei shimashita', '“Sorry for the interruption during the meeting.”') +
          '<small>Bumped someone’s chair? Just あ、すみません (a, sumimasen).</small>', null);
      }, wait: 3800 },
      { line: apAt('申し訳ありません', '申し訳ございません …'), say: 'A real work mistake needs <b>mōshiwake arimasen</b>; to a client, step up to <b>gozaimasen</b>.', run: function (a) {
        apLadView(X(a), [2, 3], 'naka', '<b>Situation</b> · Priya’s weekly report to Nakamura is a day late.',
          jp('報告が遅くなり、申し訳ありません。', 'hōkoku ga osoku nari, mōshiwake arimasen', '“I’m sorry my report is late.”') +
          '<small>To a client the same apology becomes 申し訳ございません (gozaimasen).</small>', null);
      }, wait: 3800 },
      { line: apAt('大変申し訳ございません', '深くお詫び'), say: 'For a serious problem with a client: <b>taihen</b> mōshiwake gozaimasen. In a formal letter: <b>fukaku owabi mōshiagemasu</b>.', run: function (a) {
        apLadView(X(a), [4, 5], 'kob', '<b>Situation</b> · A shipment for Hikari Shōji went to the wrong address.',
          jp('この度は、大変申し訳ございませんでした。', 'kono tabi wa, taihen mōshiwake gozaimasen deshita', '“We are truly sorry for this.”') +
          '<small>In a written apology: 深くお詫び申し上げます (fukaku owabi mōshiagemasu).</small>', 'sad');
      }, wait: 4000 },
      { line: apAt('1 Apologise first'), say: 'A case: an invoice billed <b>12</b> licences, but Kobayashi-sama ordered <b>10</b>. Part 1: apologise <b>first</b>.', run: function (a) {
        apCase(X(a), 1, false, jp('この度はご迷惑をおかけし、大変申し訳ございません。', 'kono tabi wa go-meiwaku o okake shi, taihen mōshiwake gozaimasen', '“I am very sorry for the trouble we have caused.”'), 'sad');
      }, wait: 3800 },
      { line: apAt('2 Facts'), say: 'Part 2: the <b>facts</b>, plainly — what was wrong and what is right. No excuses yet.', run: function (a) {
        apCase(X(a), 2, true, jp('お送りした請求書で、数量を' + AP_INV.sent + 'と記載しておりましたが、正しくは' + AP_INV.right + 'でございます。',
          'ookuri shita seikyūsho de, sūryō o jūni to kisai shite orimashita ga, tadashiku wa jū de gozaimasu',
          '“The invoice we sent said ' + AP_INV.sent + '; the correct quantity is ' + AP_INV.right + '.”'), 'sad');
      }, wait: 4200 },
      { line: apAt('3 Cause'), say: 'Part 3: the <b>cause</b>, owned by you: “it was my oversight” — not “the system”.', run: function (a) {
        apCase(X(a), 3, true, jp('送付前の確認が不十分でした。私の確認不足です。', 'sōfu mae no kakunin ga fujūbun deshita. watashi no kakunin-busoku desu', '“We did not check it well enough before sending. That was my oversight.”'), null);
      }, wait: 3800 },
      { line: apAt('4 Fix'), say: 'Part 4: the <b>fix</b>, with a time — today, not “soon”.', run: function (a) {
        apCase(X(a), 4, true, jp('本日中に、訂正した請求書をお送りいたします。', 'honjitsu-chū ni, teisei shita seikyūsho o ookuri itashimasu', '“I will send you a corrected invoice today.”'), null);
      }, wait: 3600 },
      { line: apAt('5 Prevent'), say: 'Part 5: <b>prevention</b> — what changes so it does not happen again. This is what rebuilds trust.', run: function (a) {
        apCase(X(a), 5, true, jp('今後は、送付前に必ず二人で確認いたします。', 'kongo wa, sōfu mae ni kanarazu futari de kakunin itashimasu', '“From now on, two people will always check before sending.”'), 'hap');
      }, wait: 3800 },
      { line: apAt('✗ システム', '✓ 最終確認', '- Own it first', '- To a client'), say: 'Taking responsibility: blaming a tool or a teammate sounds like an excuse. To a client, your team’s mistake is <b>yours</b>.', run: function (a) {
        var x = X(a);
        apCase(x, 5, true, '<div class="bjp-b-li bjp-b-no">✗ システムが自動で作成したもので… <small>“The system made it automatically…”</small></div>' +
          '<div class="bjp-b-li bjp-b-yes">' + jp('✓ 最終確認を怠ったのは私の責任です。', 'saishū kakunin o okotatta no wa watashi no sekinin desu', '“Not doing the final check was my responsibility.”') + '</div>', 'hap', ' a1-moral');
        x.on('a1-t4', P + 'now', false);
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Cushion words ======================= */
  var cwCode = [
    '# クッション言葉 kusshon kotoba · cushion words',
    'A soft phrase before the hard part',
    '',
    '# Before a request',
    '恐れ入りますが osoreirimasu ga · excuse me, but',
    'お手数ですが otesū desu ga · sorry for the trouble',
    'お忙しいところ恐縮ですが · I know you are busy',
    '',
    '# Before a question',
    '失礼ですが shitsurei desu ga · excuse me, but',
    '差し支えなければ sashitsukae nakereba · if OK',
    '',
    '# Before a “no” or bad news',
    'あいにく ainiku · unfortunately',
    'せっかくですが sekkaku desu ga · kind of you, but',
    '',
    '# Before disagreeing (rarely)',
    'お言葉ですが okotoba desu ga · with respect',
    '',
    '# Cushion + soft ending',
    '〜いただけますでしょうか · could you possibly',
    '- One cushion is enough; three sounds stiff'
  ];
  var cwAt = finder(cwCode, 'cushion-words');
  /* each example: cushion (or null) + the point + ending; cs = cushion points (0/2), es = ending softness (0–3) */
  var CW = [
    { sit: 'Priya needs a file from Mori-sama, a client.', who: ['Mori', 'client'], c: null,
      m: ['この資料を', 'kono shiryō o'], e: ['送ってください。', 'okutte kudasai', 1], en: '“Send this document, please.”', mood: 'sad' },
    { sit: 'At reception, asking a visitor to write their name.', who: ['visitor', 'at reception'], c: ['恐れ入りますが', 'osoreirimasu ga', 'excuse me, but'],
      m: ['こちらにお名前を', 'kochira ni o-namae o'], e: ['ご記入いただけますか。', 'go-kinyū itadakemasu ka', 2], en: '“Excuse me, could you write your name here?”', mood: 'hap' },
    { sit: 'Asking a client to check an attached file.', who: ['Mori', 'client'], c: ['お手数ですが', 'otesū desu ga', 'sorry for the trouble'],
      m: ['添付の資料を', 'tenpu no shiryō o'], e: ['ご確認いただけますでしょうか。', 'go-kakunin itadakemasu deshō ka', 3], en: '“Sorry for the trouble, but could you possibly check the attached file?”', mood: 'hap' },
    { sit: 'Asking a busy senior manager for a little time.', who: ['Nakamura', 'your boss'], c: ['お忙しいところ恐縮ですが', 'o-isogashii tokoro kyōshuku desu ga', 'I know you are busy, but'],
      m: ['15分ほど', 'jūgo-fun hodo'], e: ['お時間をいただけますか。', 'o-jikan o itadakemasu ka', 2], en: '“I know you are busy, but could I have about 15 minutes?”', mood: 'hap' },
    { sit: 'A caller has not given their name.', who: ['caller', 'on the phone'], c: ['失礼ですが', 'shitsurei desu ga', 'excuse me, but'],
      m: ['お名前を', 'o-namae o'], e: ['伺ってもよろしいでしょうか。', 'ukagatte mo yoroshii deshō ka', 3], en: '“Excuse me, may I ask your name?”', mood: 'hap',
      alt: jp('差し支えなければ、ご予算を教えていただけますか。', 'sashitsukae nakereba, go-yosan o oshiete itadakemasu ka', '“If you don’t mind, could you tell me your budget?”') },
    { sit: 'Declining the meeting date a client suggests.', who: ['Mori', 'client'], c: ['あいにく', 'ainiku', 'unfortunately'],
      m: ['その日は', 'sono hi wa'], e: ['先約がございまして…', 'sen’yaku ga gozaimashite…', 3], en: '“Unfortunately, I already have an appointment that day…”', mood: null,
      alt: jp('せっかくですが、今回は見送らせていただきます。', 'sekkaku desu ga, konkai wa miokurasete itadakimasu', '“It’s kind of you, but we will pass this time.”') },
    { sit: 'Disagreeing with a senior’s schedule — use rarely.', who: ['Nakamura', 'your boss'], c: ['お言葉ですが', 'okotoba desu ga', 'with respect'],
      m: ['その日程ですと、', 'sono nittei desu to,'], e: ['テストの時間が足りないかと存じます。', 'tesuto no jikan ga tarinai ka to zonjimasu', 2], en: '“With respect, with that schedule I think there is not enough time to test.”', mood: null }
  ];
  var CW_MAX = 5;
  var cwScore = function (ex) { return (ex.c ? 2 : 0) + ex.e[2]; };
  var CW_SC = CW.map(cwScore);
  if (CW_SC.join(',') !== '1,4,5,4,5,5,4' || Math.max.apply(null, CW_SC) > CW_MAX) throw new Error('cushion-words: score data');
  /* the same request, four ways */
  var CW_V = [
    [null, ['確認して。', 'kakunin shite', 0], 'casual — for friends'],
    [null, ['確認してください。', 'kakunin shite kudasai', 1], 'polite, but bare'],
    [null, ['ご確認いただけますか。', 'go-kakunin itadakemasu ka', 2], 'humble request'],
    ['お手数ですが', ['ご確認いただけますでしょうか。', 'go-kakunin itadakemasu deshō ka', 3], 'cushion + soft ending']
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
    x.t('a2-sit', '<b>Situation</b> · ' + ex.sit);
    x.t('a2-bcj', ex.c ? jp(ex.c[0], ex.c[1], '') : '<span class="bjp-b-none">(none)</span>');
    x.t('a2-bmj', jp(ex.m[0], ex.m[1], ''));
    x.t('a2-bej', jp(ex.e[0], ex.e[1], ''));
    x.on('a2-bc', P + 'empty', !ex.c);
    cwMeter(x, cwScore(ex), false);
    x.move('a2-mt', 24, 214);
    x.t('a2-res', jp((ex.c ? ex.c[0] + '、' : '') + ex.m[0] + ex.e[0], (ex.c ? ex.c[1] + ', ' : '') + ex.m[1] + ' ' + ex.e[1], ex.en) +
      (ex.alt ? '<div class="bjp-b-alt"><i>also</i>' + ex.alt + '</div>' : ''));
    x.t('a2-fig-n', ex.who[0]); x.t('a2-fig-r', ex.who[1]);
    x.mood('a2-fig', ex.mood);
    x.paint(CW_ALL, 'a2-strip a2-sit a2-bc a2-bm a2-be a2-p1 a2-p2 a2-mt a2-res a2-fig');
  };
  var cwStep = function (k, line, say) { return { line: line, say: say, run: function (a) { cwShow(X(a), k); }, wait: 4000 }; };
  var cwBlock = function (k, x, w, label, tone) {
    return it(k, x, 112, '<span class="bjp-b-bk">' + label + '</span><div id="' + P + k + 'j"></div>', { w: w, h: 86, cls: 'bjp-b-blk ' + tone + ' hidden' });
  };
  S.push({
    level: 'adv', id: 'cushion-words', title: 'Cushion Words', pillar: 'Politeness', file: 'cushion-words.md',
    tag: '<b>Kusshon kotoba</b> — a soft phrase before a request, a question or a “no” — plus a soft ending.',
    code: cwCode.join('\n'),
    html: strip('a2-strip', 110, 10, 580) +
      it('a2-sit', 24, 66, '', { w: 752, cls: 'bjp-b-sit hidden' }) +
      cwBlock('a2-bc', 24, 250, 'クッション · cushion', 'purple') +
      it('a2-p1', 278, 140, '+', { w: 20, cls: 'bjp-b-plus hidden' }) +
      cwBlock('a2-bm', 302, 214, '本題 · the point', 'blue') +
      it('a2-p2', 520, 140, '+', { w: 20, cls: 'bjp-b-plus hidden' }) +
      cwBlock('a2-be', 544, 232, '結び · soft ending', 'green') +
      it('a2-mt', 24, 214, '<span class="bjp-b-ml">how it feels</span><span class="bjp-b-ml">blunt</span><span class="bjp-b-cells">' +
        range(CW_MAX).map(function (k) { return '<i id="' + P + 'a2-c' + k + '"></i>'; }).join('') +
        '</span><span class="bjp-b-ml">soft</span><b id="' + P + 'a2-sc"></b><small>illustration: cushion +2, ending +0–3</small>', { w: 660, cls: 'bjp-b-meter hidden' }) +
      bub('a2-res', 24, 270, 640, 'br', 'blue') +
      fig('a2-fig', 706, 292, 'Mori', 'client', 'purple') +
      it('a2-ver', 24, 112, '<div class="hd">The same request, four ways</div>' + CW_V.map(function (v, k) {
        return '<div class="bjp-b-vr"><span class="bjp-b-vj">' + jp((v[0] ? v[0] + '、' : '') + v[1][0], (v[0] ? 'otesū desu ga, ' : '') + v[1][1], '') + '</span>' +
          '<span class="bjp-b-vm">' + range(CW_MAX).map(function (j) { return '<i class="' + (j < CW_VS[k] ? P + 'on' : '') + '"></i>'; }).join('') + '</span>' +
          '<small>' + v[2] + '</small></div>';
      }).join(''), { w: 660, cls: 'card green hidden' }) +
      it('a2-bad', 24, 112, '<div class="bjp-b-li bjp-b-no">✗ 恐れ入りますが、お手数ですが、お忙しいところ恐縮ですが、ご確認いただけますでしょうか。' +
        '<small>three cushions in a row: stiff, even sarcastic</small></div>' +
        '<div class="bjp-b-li bjp-b-yes">' + jp('✓ お忙しいところ恐縮ですが、ご確認いただけますでしょうか。', 'o-isogashii tokoro kyōshuku desu ga, go-kakunin itadakemasu deshō ka', 'one cushion + one soft ending') + '</div>', { w: 752, cls: 'bjp-b-plain hidden' }) +
      it('a2-stiff', 380, 306, 'more cushions ≠ more polite', { w: 216, cls: 'bjp-b-tag red hidden' }) +
      moral('a2-moral', 'One cushion + one soft ending: polite, clear, never stiff'),
    steps: [
      cwStep(0, cwAt('# クッション言葉', 'A soft phrase'), 'With no cushion, even <b>kudasai</b> can sound like an order to a client.'),
      cwStep(1, cwAt('恐れ入りますが'), '<b>Osoreirimasu ga</b> — “excuse me, but” — softens almost any request to a customer or guest.'),
      cwStep(2, cwAt('お手数ですが', '〜いただけますでしょうか'), '<b>Otesū desu ga</b> — “sorry for the trouble” — when you ask someone to do extra work.'),
      cwStep(3, cwAt('お忙しいところ'), '<b>O-isogashii tokoro kyōshuku desu ga</b> — “I know you are busy” — when you ask for someone’s time.'),
      cwStep(4, cwAt('# Before a question', '失礼ですが', '差し支えなければ'), 'Before a personal or sensitive <b>question</b>: <b>shitsurei desu ga</b> or <b>sashitsukae nakereba</b>.'),
      cwStep(5, cwAt('あいにく', 'せっかくですが'), 'Before a <b>“no”</b>: <b>ainiku</b> (unfortunately) or <b>sekkaku desu ga</b> (kind of you, but). Trailing off with “…mashite” softens it more.'),
      cwStep(6, cwAt('お言葉ですが'), '<b>Okotoba desu ga</b> — “with respect” — before disagreeing with a senior. Strong: use it rarely.'),
      { line: cwAt('# Cushion + soft ending', '〜いただけますでしょうか'), say: 'The same request four ways: the cushion and the soft ending <b>together</b> make it feel polite.', run: function (a) {
        var x = X(a);
        var v = CW_V[3];
        x.t('a2-strip', jp(v[0] + '、' + v[1][0], 'otesū desu ga, ' + v[1][1], 'cushion + soft ending: “Sorry for the trouble, but could you possibly check it?”'));
        x.t('a2-fig-n', 'Mori'); x.t('a2-fig-r', 'client'); x.mood('a2-fig', 'hap');
        x.paint(CW_ALL, 'a2-strip a2-ver a2-fig');
      }, wait: 4400 },
      { line: cwAt('- One cushion'), say: 'But do not stack them: <b>one</b> cushion is enough. Three in a row sounds stiff, even sarcastic.', run: function (a) {
        var x = X(a);
        x.t('a2-strip', jp('クッション言葉は一つで十分', 'kusshon kotoba wa hitotsu de jūbun', 'one cushion is enough'));
        cwMeter(x, CW_MAX, true);
        x.move('a2-mt', 24, 262);
        x.t('a2-fig-n', 'Mori'); x.t('a2-fig-r', 'client'); x.mood('a2-fig', null);
        x.paint(CW_ALL, 'a2-strip a2-bad a2-mt a2-stiff a2-fig a2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Common keigo mistakes ======================= */
  var kmCode = [
    '# Common keigo mistakes',
    '(levels: Japanese Culture · Keigo in Practice)',
    'Check: whose action? which side? only once?',
    '',
    '# 1 Double keigo 二重敬語',
    '✗ おっしゃられました → ✓ おっしゃいました',
    '✗ ご覧になられましたか → ✓ ご覧になりましたか',
    '',
    '# 2 Raising your own side to outsiders',
    '✗ 田中部長がおっしゃっていました',
    '✓ 部長の田中が申しておりました',
    '',
    '# 3 Humble verbs for their actions',
    '✗ 受付で伺ってください → ✓ お尋ねください',
    '✗ いただいてください → ✓ 召し上がってください',
    '',
    '# 4 Set phrases that sound off',
    '✗ ご苦労様です (to seniors) → ✓ お疲れ様です',
    '✗ 了解しました (to clients) → ✓ 承知しました',
    '',
    '# 5 Shop-counter keigo',
    '✗ 資料になります → ✓ 資料でございます',
    '✗ よろしかったでしょうか → ✓ よろしいでしょうか',
    '',
    '# 6 Too much させていただく',
    '✗ 説明させていただきます (on every line)',
    '✓ ご説明いたします',
    '- Keep it for real permission: 早退させていただけますか'
  ];
  var kmAt = finder(kmCode, 'keigo-mistakes');
  /* pairs: [wrong, reading, right, reading, meaning] */
  var KM = [
    { k: 'double', name: ['二重敬語', 'nijū keigo', 'double keigo'], pairs: [
      ['おっしゃられました', 'ossharare mashita', 'おっしゃいました', 'osshaimashita', '“(you / they) said”'],
      ['ご覧になられましたか', 'goran ni nararemashita ka', 'ご覧になりましたか', 'goran ni narimashita ka', '“did you see it?”']],
      why: 'おっしゃる and ご覧になる are already respectful. Adding 〜られる stacks a second honorific on the same verb.',
      rule: 'One honorific per verb is enough.', line: ['# 1 Double', '✗ おっしゃられました', '✗ ご覧になられました'],
      say: '<b>Double keigo</b>: two honorifics on one verb. It sounds over-polite and is a classic slip.' },
    { k: 'own', name: ['身内を高める', 'miuchi o takameru', 'raising your own side'], pairs: [
      ['田中部長がおっしゃっていました', 'Tanaka-buchō ga osshatte imashita', '部長の田中が申しておりました', 'buchō no Tanaka ga mōshite orimashita', '“our manager Tanaka said so” — to a client']],
      why: 'To a client, your boss is on <b>your</b> side (uchi). Raising them sounds as if you rank them above the client.',
      rule: 'To outsiders: title before the name, no -san, humble verbs.', line: ['# 2 Raising', '✗ 田中部長', '✓ 部長の田中'],
      say: 'Talking to a client about your <b>own</b> boss: lower, not raise — 部長の田中が<b>申して</b>おりました.' },
    { k: 'their', name: ['相手に謙譲語', 'aite ni kenjōgo', 'humble verbs for their actions'], pairs: [
      ['受付で伺ってください', 'uketsuke de ukagatte kudasai', '受付でお尋ねください', 'uketsuke de o-tazune kudasai', '“please ask at reception”'],
      ['どうぞいただいてください', 'dōzo itadaite kudasai', 'どうぞ召し上がってください', 'dōzo meshiagatte kudasai', '“please, help yourself”']],
      why: '伺う and いただく are humble: they lower the speaker. Used for a guest’s action, they lower the guest.',
      rule: 'Their action → respectful form: お尋ねください, 召し上がってください.', line: ['# 3 Humble verbs', '✗ 受付で', '✗ いただいて'],
      say: 'The opposite slip: a <b>humble</b> verb for the <b>guest’s</b> action. It accidentally lowers them.' },
    { k: 'gokuro', name: ['ご苦労様です', 'gokurōsama desu', 'not for seniors'], pairs: [
      ['ご苦労様です', 'gokurōsama desu', 'お疲れ様です', 'otsukaresama desu', '“thanks for your hard work” — to your manager']],
      why: 'Many people hear ご苦労様 as something said <b>downward</b>, from a senior to a junior.',
      rule: 'To seniors and colleagues: お疲れ様です.', line: ['✗ ご苦労様です'],
      say: '<b>Gokurōsama</b> to your manager? Many hear it as top-down. <b>Otsukaresama desu</b> is the safe choice.' },
    { k: 'ryokai', name: ['了解しました', 'ryōkai shimashita', 'too casual upward'], pairs: [
      ['了解しました', 'ryōkai shimashita', '承知しました', 'shōchi shimashita', '“understood” — to a client'],
      ['了解です', 'ryōkai desu', 'かしこまりました', 'kashikomarimashita', '“certainly” — to a customer']],
      why: '了解 is fine between peers, but many people feel it is too casual toward clients and seniors. Views differ.',
      rule: 'Upward and outward: 承知しました / かしこまりました.', line: ['✗ 了解しました'],
      say: '<b>Ryōkai shimashita</b> is fine with peers; to clients, <b>shōchi shimashita</b> is the safe form.' },
    { k: 'shop', name: ['バイト敬語', 'baito keigo', 'shop-counter keigo'], pairs: [
      ['こちらが資料になります', 'kochira ga shiryō ni narimasu', 'こちらが資料でございます', 'kochira ga shiryō de gozaimasu', '“here is the document”'],
      ['以上でよろしかったでしょうか', 'ijō de yoroshikatta deshō ka', '以上でよろしいでしょうか', 'ijō de yoroshii deshō ka', '“is that everything?”']],
      why: '〜になります means “becomes”; the past よろしかった asks about something already over. Common at counters, odd in business.',
      rule: 'Use でございます and the present よろしいでしょうか.', line: ['# 5 Shop', '✗ 資料になります', '✗ よろしかった'],
      say: '<b>Shop-counter keigo</b>: “ni narimasu” and “yoroshikatta” are everywhere, but many listeners find them odd in business.' },
    { k: 'sasete', name: ['させていただく', 'sasete itadaku', 'used on every line'], pairs: [
      ['説明させていただきます。配布させていただきます…', 'setsumei sasete itadakimasu…', 'ご説明いたします。お配りします。', 'go-setsumei itashimasu. o-kubari shimasu', '“I will explain / hand these out”'],
      ['明日は早退します', 'ashita wa sōtai shimasu', '明日は早退させていただけますか', 'ashita wa sōtai sasete itadakemasu ka', 'to your boss: “may I leave early tomorrow?”']],
      why: 'させていただく means “with your permission”. On every line it sounds heavy and wordy.',
      rule: 'Keep it for real permission or a favour; otherwise 〜いたします.', line: ['# 6 Too much', '✗ 説明させて', '✓ ご説明いたします', '- Keep it'],
      say: '<b>Sasete itadaku</b> on every line sounds heavy. Use it when you really ask permission; otherwise <b>itashimasu</b>.' }
  ];
  if (KM.length !== 7 || KM.some(function (m) { return !m.pairs.length || m.pairs.some(function (p) { return p.length !== 5; }); })) throw new Error('keigo-mistakes: data');
  var KM_TALLY = ['double', 'own side', 'their action', 'gokurō', 'ryōkai', 'ni narimasu', 'sasete'];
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
    level: 'adv', id: 'keigo-mistakes', title: 'Common Keigo Mistakes', pillar: 'Keigo', file: 'keigo-mistakes.md',
    tag: 'Beyond the basics: <b>double keigo</b>, raising your own side, humble verbs for guests, and phrases that sound off.',
    code: kmCode.join('\n'),
    html: strip('a3-strip', 110, 10, 580) +
      it('a3-chk', 24, 76, '<div class="hd">Three checks before you speak</div><div class="bjp-b-chk">' +
        '<div><b>①</b> Whose action is it?<small>theirs → raise (尊敬語) · mine → lower (謙譲語)</small></div>' +
        '<div><b>②</b> Which side is the person on?<small>my own boss, to a client → treat as “my side”</small></div>' +
        '<div><b>③</b> One honorific only?<small>no stacking: おっしゃる, not おっしゃられる</small></div></div>' +
        '<div class="bjp-b-note">This lesson goes deeper than Japanese Culture · <i>Politeness Levels &amp; Keigo in Practice</i>, which explains the levels.</div>',
        { w: 752, cls: 'card blue hidden' }) +
      it('a3-fix', 24, 76, '', { w: 752, cls: 'bjp-b-fix hidden' }) +
      it('a3-why', 24, 234, '<div class="hd">Why it is wrong</div><div class="bjp-b-p" id="' + P + 'a3-whyt"></div>', { w: 456, h: 104, cls: 'card amber hidden' }) +
      it('a3-rule', 496, 234, '<div class="hd">Rule of thumb</div><div class="bjp-b-p" id="' + P + 'a3-rulet"></div>', { w: 280, h: 104, cls: 'card green hidden' }) +
      it('a3-tal', 24, 350, KM_TALLY.map(function (t, j) { return '<span id="' + P + 'a3-y' + j + '">' + t + '</span>'; }).join(''), { w: 752, cls: 'bjp-b-tally hidden' }) +
      moral('a3-moral', 'Raise their actions, lower your own side — and say it once'),
    steps: [
      { line: kmAt('# Common keigo', '(levels:', 'Check:'), say: 'Most keigo mistakes fail one of <b>three checks</b>: whose action, which side, and only once.', run: function (a) {
        var x = X(a);
        x.t('a3-strip', jp('敬語の間違い', 'keigo no machigai', 'common keigo mistakes'));
        kmTally(x, -1);
        x.paint(KM_ALL, 'a3-strip a3-chk a3-tal');
      }, wait: 4200 }
    ].concat(KM.map(function (m, k) {
      return { line: kmAt.apply(null, m.line), say: m.say, run: function (a) { kmShow(X(a), k); }, wait: 4400 };
    })).concat([
      { line: kmAt('Check:'), say: 'When unsure, run the three checks — and remember that clear, simple <b>desu/masu</b> beats broken keigo.', run: function (a) {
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
        ['すみません sumimasen', 'light and everyday: sorry, excuse me, and even thank you for the trouble'],
        ['申し訳ございません', 'mōshiwake gozaimasen · the standard apology to clients; ございません is the more formal form of ありません'],
        ['お詫び申し上げます', 'owabi mōshiagemasu · very formal, mostly written or in public announcements'],
        ['ご迷惑をおかけし…', 'go-meiwaku o okake shi · “for the trouble we caused” — apologises for the effect on them'],
        ['再発防止 saihatsu bōshi', 'prevention of recurrence; clients often expect it in a written apology (お詫び状 or 報告書)']
      ],
      pitfalls: [
        'Explaining the cause before apologising — it sounds like an excuse.',
        'Blaming a system, a vendor or a junior colleague in front of the client.',
        'Promising a fix with no time (“soon”, “as soon as possible”).',
        'Over-apologising for small things with 大変申し訳ございません — save heavy words for heavy problems.'
      ],
      uses: [
        'A wrong figure in a quote or invoice: apologise, correct it the same day, and say how you will check next time.',
        'A late report to your manager: 申し訳ありません + the new time + what you will change.',
        'A written apology after a serious incident: お詫び, facts, cause, fix, prevention — in that order.'
      ],
      interview: [
        { q: 'What are the five parts of a work apology in Japanese business?', a: 'Apologise first (申し訳ございません), state the facts, give the cause and own it, say the fix with a time, and explain how you will prevent it.' },
        { q: 'Why is “システムのせいで…” a poor first line?', a: 'It puts the blame elsewhere before any apology. To a client, your team’s and your tools’ mistakes are yours: apologise, then explain.' }
      ]
    },

    'cushion-words': {
      facts: [
        ['クッション言葉', 'kusshon kotoba · a short soft phrase before a request, question, refusal or objection'],
        ['恐れ入りますが', 'osoreirimasu ga · very common with customers and guests'],
        ['お手数ですが', 'otesū desu ga · when the request makes extra work for them; also お手数をおかけしますが'],
        ['あいにく', 'ainiku · “unfortunately”; for things outside your control, like a full schedule'],
        ['Soft endings', '〜ていただけますか → 〜ていただけますでしょうか → 〜ていただけますと幸いです (written) get gradually softer']
      ],
      pitfalls: [
        'Stacking several cushions in one sentence — it sounds stiff or even sarcastic.',
        'A cushion followed by a blunt ending (お手数ですが、送ってください) — pair it with a soft ending.',
        'Using お言葉ですが often — it signals disagreement strongly.',
        'Using せっかくですが for something they did not offer — it refers to their kindness.'
      ],
      uses: [
        'Email: お手数ですが、添付の資料をご確認いただけますと幸いです.',
        'Phone: 失礼ですが、お名前を伺ってもよろしいでしょうか.',
        'Declining: あいにく、その日は先約がございまして… then offer another date.'
      ],
      interview: [
        { q: 'A client suggests Tuesday, but you are busy. How do you say no politely?', a: '“あいにく、火曜日は先約がございまして…” — then offer alternatives: “水曜日か木曜日はいかがでしょうか.”' },
        { q: 'Why not use three cushion words to be extra polite?', a: 'One is enough. Stacking them sounds unnatural and can feel stiff or sarcastic; one cushion plus a soft ending is the norm.' }
      ]
    },

    'keigo-mistakes': {
      facts: [
        ['二重敬語 nijū keigo', 'two honorifics on one verb (おっしゃられる); widely treated as a mistake'],
        ['Accepted exceptions', 'some double forms are now customary, e.g. お伺いする and お召し上がりになる are widely used'],
        ['Uchi / soto', 'to outsiders, your own company’s people take humble forms and no -san: 部長の田中が申しておりました'],
        ['尊敬語 vs 謙譲語', 'sonkeigo raises the other person’s actions; kenjōgo lowers your own'],
        ['Views change', 'guides on ご苦労様 and 了解 differ; the safe forms are お疲れ様です and 承知しました']
      ],
      pitfalls: [
        '参考になりました to a senior — many prefer 大変勉強になりました.',
        'Adding お/ご to your own things: ✗ 私のご意見 → ✓ 私の意見.',
        'Using 拝見する, 伺う or 申す for the other person’s action.',
        'Over-correcting into long, broken keigo — clear です/ます is better than a wrong honorific.'
      ],
      uses: [
        'Before a client meeting, check the three or four verbs you will use most (言う, 見る, 行く, 聞く) in both forms.',
        'Reread emails for “double” forms like おっしゃられる or ご覧になられる.',
        'When reporting your boss’s words to a client: 部長の田中が〜と申しておりました.'
      ],
      interview: [
        { q: 'What is wrong with “ご覧になられましたか”?', a: 'It is double keigo: ご覧になる is already respectful, and 〜られる adds a second honorific. Say ご覧になりましたか.' },
        { q: 'A client asks for your manager Sato. What do you say if Sato is in a meeting?', a: '“申し訳ございません、佐藤はただいま会議中でございます.” — no -san and no honorific verb for your own colleague.' }
      ]
    }
  });
})();
