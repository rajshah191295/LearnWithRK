/* Business Japanese & Keigo track — Real world lessons (level 'pro'): three cases that put the track together —
 * a client visit, handling a complaint, asking to move a deadline.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback. Times, dates and numbers are computed
 * from the fixed data next to each lesson, with checks that throw if they drift (weekdays are checked too).
 * Japanese is shown with a romaji reading and an English meaning. All sentences are original; all people
 * and companies (Aoba System, Hikari Shōji) are fictional.
 * CSS: figures, bubbles and phrases come from advanced.css; realworld.css adds the rest (prefix bjp-b-). */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'bjp-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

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

  var X = function (a) {
    return {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), c); else a.rm(px(k), c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      move: function (k, x, y) { a.move(px(k), x, y); },
      flash: function (k) { a.flash(px(k)); },
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, to, l) { a.send(P + f, P + to, l); },
      mood: function (k, m) { a.rm(px(k), P + 'hap ' + P + 'sad'); if (m) a.add(px(k), P + m); },
      bow: function (k, yes) { if (yes) a.add(px(k), P + 'bow'); else a.rm(px(k), P + 'bow'); },
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
  };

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
  var bub = function (k, x, y, w, tail, cls) { return it(k, x, y, '', { w: w, cls: 'bjp-b-bub bjp-b-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var jp = function (j, r, e) {
    return '<span class="bjp-b-jp">' + j + '</span>' + (r ? '<span class="bjp-b-ro">' + r + '</span>' : '') + (e ? '<span class="bjp-b-en">' + e + '</span>' : '');
  };
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var hm = function (m) { return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };
  var WD = ['日', '月', '火', '水', '木', '金', '土'], WDE = ['日', '月', '火', '水', '木', '金', '土'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var jd = function (d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日(' + WD[d.getDay()] + ')'; };
  var ed = function (d) { return WDE[d.getDay()] + ' ' + MON[d.getMonth()] + ' ' + d.getDate(); };
  /* a timeline / tracker row of stations: [jp, en, small] */
  var track = function (k, x, y, w, rows) {
    return it(k, x, y, rows.map(function (r, j) {
      return '<span id="' + P + k + j + '"><i></i><b>' + r[0] + '</b><em>' + r[1] + '</em>' + (r[2] ? '<small>' + r[2] + '</small>' : '') + '</span>';
    }).join(''), { w: w, cls: 'bjp-b-track hidden' });
  };
  var trackSet = function (x, k, n, rows) {
    range(rows.length).forEach(function (j) { x.on(k + j, P + 'on', j < n); x.on(k + j, P + 'now', j === n - 1); });
  };

  var S = [];

  /* ======================= 1. Case: a client visit ======================= */
  var CV_DAY = new Date(2027, 1, 3), CV_DUE = new Date(2027, 1, 10);
  if (CV_DAY.getDay() !== 3 || CV_DUE.getDay() !== 3 || (CV_DUE - CV_DAY) / 864e5 !== 7) throw new Error('bj-client-visit: date data');
  var CV_DUE_JP = jd(CV_DUE), CV_DUE_EN = ed(CV_DUE);
  if (CV_DUE_JP !== '2月10日(水)') throw new Error('bj-client-visit: date format');
  var CV_START = '14:00', CV_BOOKED = 60;
  var CV_TL = [
    ['受付', 'reception', '13:52'], ['挨拶', 'greeting', '13:55'], ['雑談', 'small talk', '13:58'], ['本題', 'business', '14:00'],
    ['質疑', 'questions', '14:30'], ['締め', 'closing', '14:45'], ['退出', 'leaving', '14:50'], ['お礼', 'thank-you mail', '16:30']
  ];
  (function () {
    var t = CV_TL.map(function (r) { return mins(r[2]); });
    for (var k = 1; k < t.length; k++) if (t[k] <= t[k - 1]) throw new Error('bj-client-visit: times out of order');
    var early = mins(CV_START) - t[0];
    if (early < 5 || early > 10) throw new Error('bj-client-visit: arrival');
    if (t[6] > mins(CV_START) + CV_BOOKED || t[7] >= mins('17:00')) throw new Error('bj-client-visit: timing');
  })();
  var CV_EARLY = mins(CV_START) - mins(CV_TL[0][2]);
  var cvCode = [
    '# 事例：Hikari Shōji への初訪問',
    'Priya (Aoba System) が Mori-sama と面会 · ' + CV_START,
    '',
    '# 1 受付 · 5〜10 分前',
    'アオバシステムのプリヤと申します',
    '14時に森様とお約束をいただいております',
    '# 2 あいさつ',
    'お忙しいところお時間をいただき…',
    '# 3 雑談 · 短く軽く',
    'お足元の悪い中… → 短く感じのよい返事',
    '# 4 本題に入る',
    '早速ですが、ご提案についてご説明いたします',
    '# 5 確認：理解できているか',
    'ご不明な点はございませんか',
    '# 6 締め：次のステップ + 日付',
    CV_DUE_JP + 'までにお見積もりをお送りいたします',
    '# 7 退出',
    '失礼いたします · ドアが閉まるまでお辞儀',
    '# 8 お礼メールは当日中に',
    '本日はお時間をいただき誠にありがとうございました'
  ];
  var cvAt = finder(cvCode, 'bj-client-visit');
  var CV_MAIL = [
    ['件名:本日のお打ち合わせのお礼', 'subject: thank you for today’s meeting'],
    ['いつもお世話になっております。アオバシステムのプリヤです。<br>本日はお忙しいところ、お時間をいただき誠にありがとうございました。', '決まった書き出し + 名乗り + 時間をもらったお礼'],
    ['ご質問の導入期間は、通常2か月ほどです。', '相手の質問への回答を書面で'],
    ['お見積もりは' + CV_DUE_JP + 'までにお送りいたします。', '約束を曜日付きで繰り返す'],
    ['引き続きよろしくお願いいたします。', 'closing']
  ];
  var CV_ALL = ['c1-tl', 'c1-pri', 'c1-rec', 'c1-mori', 'c1-bp', 'c1-bo', 'c1-tip', 'c1-mail', 'c1-side', 'c1-moral'];
  var cvScene = function (x, n, other, bp, bo, tip, opt) {
    opt = opt || {};
    trackSet(x, 'c1-tl', n, CV_TL);
    x.mood('c1-pri', opt.pm === undefined ? 'hap' : opt.pm); x.mood('c1-' + other, opt.om === undefined ? 'hap' : opt.om);
    x.bow('c1-pri', !!opt.bow); x.bow('c1-' + other, !!opt.bow);
    if (bp) x.t('c1-bp', bp);
    if (bo) x.t('c1-bo', bo);
    x.t('c1-tip', tip);
    x.paint(CV_ALL, 'c1-tl c1-pri c1-' + other + ' c1-tip' + (bp ? ' c1-bp' : '') + (bo ? ' c1-bo' : ''));
  };
  S.push({
    level: 'pro', id: 'bj-client-visit', title: '事例：取引先訪問', pillar: 'ケース', file: 'client-visit.md',
    tag: '受付からお礼メールまで、一度の訪問を通して：場面ごとの<b>決まり文句</b>と、明確な次のステップ。',
    code: cvCode.join('\n'),
    html: track('c1-tl', 24, 10, 672, CV_TL) +
      fig('c1-pri', 96, 276, 'Priya', 'Aoba System', 'blue') +
      fig('c1-rec', 640, 276, '受付', 'Hikari Shōji', 'gray') +
      fig('c1-mori', 640, 276, 'Mori', 'Hikari Shōji · buchō', 'purple bjp-b-mgr') +
      bub('c1-bp', 24, 104, 368, 'bl', 'blue') +
      bub('c1-bo', 408, 104, 368, 'br', 'purple') +
      it('c1-tip', 218, 300, '', { w: 364, cls: 'bjp-b-tip hidden' }) +
      it('c1-mail', 24, 76, '<div class="bjp-b-mailh">To: 株式会社ヒカリ商事 営業部 森様 &lt;mori@hikari-shoji.example&gt;</div>' + CV_MAIL.map(function (r) {
        return '<div class="bjp-b-mrow"><span class="bjp-b-mj">' + r[0] + '</span><span class="bjp-b-me">' + r[1] + '</span></div>';
      }).join(''), { w: 520, cls: 'bjp-b-doc hidden' }) +
      it('c1-side', 562, 76, '<div class="hd">なぜ当日中か</div>' +
        '<div class="bjp-b-li">送信 ' + CV_TL[7][2] + ' — 取引先の終業前です。</div>' +
        '<div class="bjp-b-li">約束（' + CV_DUE_EN + '）を書面で繰り返しています。</div>' +
        '<div class="bjp-b-li">相手の質問にもう一度答えているので、先方の社内で共有しやすくなります。</div>', { w: 214, cls: 'card green hidden' }) +
      moral('c1-moral', '場面ごとの決まり文句、日付付きの明確な次のステップ。そして当日中のお礼'),
    steps: [
      { line: cvAt('# 事例', 'Priya (Aoba'), say: '事例：Priya は新しい取引先、Hikari Shōji の<b>森様</b>を、初回の提案の打ち合わせのために訪ねます。開始は ' + CV_START + '。', run: function (a) {
        cvScene(X(a), 0, 'mori', '', '', '<b>目的</b> · 初回の提案の打ち合わせ、 ' + CV_START + '–' + hm(mins(CV_START) + CV_BOOKED) + ' (' + CV_BOOKED + ' 分の予約)', { pm: null, om: null });
      }, wait: 3600 },
      { line: cvAt('# 1 受付', 'アオバシステムのプリヤ', '14時に森様'), say: '受付には ' + CV_EARLY + ' 分前に。会社名、名前、誰と何時に約束しているかを伝えます。', run: function (a) {
        cvScene(X(a), 1, 'rec',
          jp('アオバシステムのプリヤと申します。14時に森様とお約束をいただいております。', 'Aoba Shisutemu no Puriya to mōshimasu. jūyo-ji ni Mori-sama to o-yakusoku o itadaite orimasu', '“I’m Priya from Aoba System. I have a 14:00 appointment with Mori-sama.”'),
          jp('プリヤ様ですね。少々お待ちくださいませ。', 'Puriya-sama desu ne. shōshō o-machi kudasaimase', '“Priya-sama. One moment, please.”'),
          '<b>' + CV_TL[0][2] + '</b> · ' + CV_EARLY + ' 分前。コートは建物に入る前に脱ぎます。', { om: null });
      }, wait: 4200 },
      { line: cvAt('# 2 あいさつ', 'お忙しいところお時間'), say: '森様は来てくれたことに、Priya は<b>時間</b>をもらったことにお礼を言います。続いて名刺交換です。', run: function (a) {
        cvScene(X(a), 2, 'mori',
          jp('こちらこそ、お忙しいところお時間をいただき、ありがとうございます。', 'kochira koso, o-isogashii tokoro o-jikan o itadaki, arigatō gozaimasu', '“Thank you for making time for us in your busy day.”'),
          jp('本日はお越しいただき、ありがとうございます。', 'honjitsu wa o-koshi itadaki, arigatō gozaimasu', '“Thank you for coming today.”'),
          '次は名刺交換：日本文化 · <i>名刺と会議</i> を参照。', { bow: true });
      }, wait: 4000 },
      { line: cvAt('# 3 雑談', 'お足元の悪い中'), say: '少しの<b>雑談</b>：雨なので、迎える側が決まり文句を使います。返事は短く軽く。', run: function (a) {
        cvScene(X(a), 3, 'mori',
          jp('いえ、駅から近くて助かりました。', 'ie, eki kara chikakute tasukarimashita', '“Not at all — it’s close to the station, which helped.”'),
          jp('お足元の悪い中、ありがとうございます。', 'o-ashimoto no warui naka, arigatō gozaimasu', '“Thank you for coming in this weather.”'),
          '天気、道のり、オフィスのことなど、1〜2 行で。難しい話題は避けます。');
      }, wait: 3800 },
      { line: cvAt('# 4 本題に入る', '早速ですが'), say: '<b>早速ですが</b>（「さっそく本題に入りますが」）で、雑談から提案へ丁寧に切り替えます。', run: function (a) {
        cvScene(X(a), 4, 'mori',
          jp('それでは早速ですが、本日のご提案についてご説明いたします。', 'soredewa sassoku desu ga, honjitsu no go-teian ni tsuite go-setsumei itashimasu', '“Well then, let me go straight to today’s proposal.”'),
          '', 'まず目的と議題を。予約された ' + CV_BOOKED + ' 分を守ります。', { om: null });
      }, wait: 3800 },
      { line: cvAt('# 5 確認', 'ご不明な点'), say: '理解できているかを確認し、質問を促します。答えがわからないときは、確認すると約束します。', run: function (a) {
        cvScene(X(a), 5, 'mori',
          jp('ここまでで、ご不明な点はございませんか。', 'koko made de, go-fumei na ten wa gozaimasen ka', '“Is anything unclear so far?”'),
          jp('導入までの期間を教えていただけますか。', 'dōnyū made no kikan o oshiete itadakemasu ka', '“How long would it take to introduce?”'),
          '自信がない？ 確認して、ご連絡いたします (kakunin shite, go-renraku itashimasu)、「確認してご連絡します」という意味です。', { om: null });
      }, wait: 4200 },
      { line: cvAt('# 6 締め', 'までにお見積もり'), say: '<b>次のステップ</b>、担当者、曜日付きの日付で締めくくります。見積もりの送付期限は ' + CV_DUE_EN + '。', run: function (a) {
        cvScene(X(a), 6, 'mori',
          jp('お見積もりは、' + CV_DUE_JP + 'までにお送りいたします。', 'o-mitsumori wa, ni-gatsu tōka (sui) made ni o-okuri itashimasu', '“We will send the quote by ' + CV_DUE_EN + '.”'),
          jp('はい、お待ちしております。', 'hai, o-machi shite orimasu', '“Great — we look forward to it.”'),
          '1 週間後の同じ曜日：どちらにとっても覚えやすい日付です。');
      }, wait: 4000 },
      { line: cvAt('# 7 退出', '失礼いたします'), say: '退出：もう一度お礼を言い、<b>失礼いたします</b>。エレベーターまで見送られたら、ドアが閉まるまでお辞儀をします。', run: function (a) {
        cvScene(X(a), 7, 'mori',
          jp('本日はありがとうございました。失礼いたします。', 'honjitsu wa arigatō gozaimashita. shitsurei itashimasu', '“Thank you for today. Goodbye.”'),
          jp('お気をつけてお帰りください。', 'o-ki o tsukete o-kaeri kudasai', '“Have a safe trip back.”'),
          '<b>' + CV_TL[6][2] + '</b> · ' + (mins(CV_TL[6][2]) - mins(CV_START)) + ' 分経過。予約の 1 時間以内です。', { bow: true });
      }, wait: 4000 },
      { line: cvAt('# 8 お礼', '本日はお時間をいただき'), say: '当日中に：次のステップを書面で繰り返す、短い<b>お礼メール</b>を送ります。', run: function (a) {
        var x = X(a);
        trackSet(x, 'c1-tl', CV_TL.length, CV_TL);
        x.paint(CV_ALL, 'c1-tl c1-mail c1-side c1-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Case: handling a complaint ======================= */
  var CP = { ordered: 200, arrived: 150, call: '10:20', promise: '15:00', back: '14:30' };
  CP.short = CP.ordered - CP.arrived;
  CP.early = mins(CP.promise) - mins(CP.back);
  if (CP.short !== 50 || CP.early !== 30 || mins(CP.back) <= mins(CP.call)) throw new Error('bj-complaint: data');
  var cpCode = [
    '# 事例：納品数量の不足',
    'Kobayashi-sama（取引先）から電話。怒っている',
    CP.ordered + ' ordered · ' + CP.arrived + ' arrived',
    '',
    '# 1 最後まで聞く',
    'はい… / さようでございますか',
    '- 話をさえぎらない。メモを取る',
    '# 2 おわび：迷惑をかけたことを謝る',
    'ご迷惑をおかけし、大変申し訳ございません',
    '# 3 事実確認（復唱 fukushō）',
    CP.ordered + '個のうち' + CP.arrived + '個、ということでよろしいでしょうか',
    '# 4 言い訳しない、推測しない',
    '✗ 運送会社のミスかもしれません',
    '✓ すぐにこちらで確認いたします',
    '# 5 時間を約束する',
    '本日' + CP.promise.split(':')[0] + '時までに折り返しご連絡いたします',
    '# 6 折り返しは早めに、対応とともに',
    '残りの' + CP.short + '個は明日の午前中にお届けいたします',
    '# 7 書面にする',
    '経緯と再発防止策を書面でご報告いたします'
  ];
  var cpAt = finder(cpCode, 'bj-complaint');
  var CP_TR = [['聞く', 'listen'], ['謝る', 'apologise'], ['確認', 'confirm'], ['言い訳なし', 'no excuses'], ['期限', 'a time'], ['折り返し', 'call back'], ['書面', '書面で明記']];
  var CP_LOG = [['注文', CP.ordered + '個'], ['到着', CP.arrived + '個'], ['不足', CP.short + '個'], ['約束', '期限 ' + CP.promise], ['折り返し', CP.back + ' · ' + CP.early + ' 分早く']];
  var CP_ALL = ['c2-tr', 'c2-pri', 'c2-kob', 'c2-bp', 'c2-bk', 'c2-log', 'c2-rep', 'c2-side', 'c2-moral'];
  var cpLog = function (x, n, now) {
    range(CP_LOG.length).forEach(function (k) { x.t('c2-l' + k, k < n ? CP_LOG[k][1] : '…'); x.on('c2-l' + k, P + 'red', k === 2 && k < n); });
    x.t('c2-now', '☎ ' + now);
  };
  var cpScene = function (x, n, logN, now, bp, bk, km) {
    trackSet(x, 'c2-tr', n, CP_TR);
    cpLog(x, logN, now);
    x.move('c2-log', 262, 234);
    x.mood('c2-kob', km); x.mood('c2-pri', null);
    x.bow('c2-pri', n === 2);
    if (bp) x.t('c2-bp', bp);
    if (bk) x.t('c2-bk', bk);
    x.paint(CP_ALL, 'c2-tr c2-pri c2-kob c2-log' + (bp ? ' c2-bp' : '') + (bk ? ' c2-bk' : ''));
  };
  S.push({
    level: 'pro', id: 'bj-complaint', title: '事例：クレーム対応', pillar: 'ケース', file: 'complaint.md',
    tag: '電話で怒っている取引先：<b>聞く、謝る、確認する</b>、時間を約束する。そして対応を持って早めに折り返す。',
    code: cpCode.join('\n'),
    html: track('c2-tr', 24, 10, 672, CP_TR) +
      fig('c2-pri', 90, 280, 'Priya', 'Aoba System', 'blue') +
      fig('c2-kob', 650, 280, 'Kobayashi', '取引先 · Hikari Shōji', 'purple bjp-b-mgr') +
      bub('c2-bp', 24, 84, 372, 'bl', 'blue') +
      bub('c2-bk', 410, 84, 366, 'br', 'purple') +
      it('c2-log', 262, 234, '<div class="hd">通話メモ <span id="' + P + 'c2-now" class="bjp-b-clock"></span></div>' + CP_LOG.map(function (l, k) {
        return '<div class="field"><i>' + l[0] + '</i><b id="' + P + 'c2-l' + k + '">…</b></div>';
      }).join(''), { w: 276, cls: 'card amber bjp-b-log hidden' }) +
      it('c2-rep', 24, 84, '<div class="bjp-b-doch">件名:【お詫び】納品数量不足について<small>subject: [Apology] about the short delivery</small></div>' +
        [['経緯', 'what happened', CP.ordered + '個のご注文に対し、' + CP.arrived + '個のみ納品'],
          ['原因', 'cause', '出荷時の数量確認漏れ'],
          ['対応', 'fix', '残り' + CP.short + '個を翌日午前に納品'],
          ['再発防止策', 'prevention', '出荷前のダブルチェックを導入']].map(function (r) {
          return '<div class="bjp-b-rr"><b>' + r[0] + '<small>' + r[1] + '</small></b><span>' + r[2] + '</span></div>';
        }).join(''), { w: 480, cls: 'bjp-b-doc hidden' }) +
      it('c2-side', 526, 84, '<div class="hd">なぜ書面にするか</div>' +
        '<div class="bjp-b-li">小林様が先方の社内で共有できます。</div>' +
        '<div class="bjp-b-li">真剣に受け止めたことが伝わります。</div>' +
        '<div class="bjp-b-li">この 4 つの見出しは、障害報告書のよくある型です。</div>', { w: 250, cls: 'card green hidden' }) +
      moral('c2-moral', '聞く、謝る、確認する、時間を約束する。そして自分の期限より早く対応する'),
    steps: [
      { line: cpAt('# 事例', 'Kobayashi-sama', ' ordered'), say: '事例：Kobayashi 様から電話がありました。時刻は ' + CP.call + '。届いたのは <b>' + CP.arrived + '</b> / ' + CP.ordered + ' 個のみです。', run: function (a) {
        cpScene(X(a), 0, 0, CP.call, '', jp('今朝届いた商品ですが、注文した数と違うんです。', 'kesa todoita shōhin desu ga, chūmon shita kazu to chigau n desu', '“The goods that came this morning — it’s not the number we ordered.”'), 'sad');
      }, wait: 3800 },
      { line: cpAt('# 1 最後まで聞く', 'はい… /', '- 話をさえぎらない'), say: '<b>最後まで聞きます。</b>短いあいづち（aizuchi）で聞いていることを示し、メモを取り、話をさえぎりません。', run: function (a) {
        cpScene(X(a), 1, 0, CP.call,
          jp('はい……。さようでございますか。', 'hai… sayō de gozaimasu ka', '“Yes… I see.”'),
          jp('来週のイベントで使う予定なので、困っているんです。', 'raishū no ibento de tsukau yotei na node, komatte iru n desu', '“We need them for an event next week, so this is a real problem.”'), 'sad');
      }, wait: 4200 },
      { line: cpAt('# 2 おわび', 'ご迷惑をおかけし'), say: '相手にかけた<b>迷惑について謝ります</b>。原因がわかる前でも謝れます。', run: function (a) {
        cpScene(X(a), 2, 0, CP.call,
          jp('ご迷惑をおかけし、大変申し訳ございません。', 'go-meiwaku o okake shi, taihen mōshiwake gozaimasen', '“I am very sorry for the trouble this has caused.”'), '', 'sad');
      }, wait: 3600 },
      { line: cpAt('# 3 事実確認', 'ということでよろしい'), say: '事実を繰り返して<b>確認します</b>（復唱 fukushō）。メモが埋まっていきます。', run: function (a) {
        cpScene(X(a), 3, 3, CP.call,
          jp('確認させてください。ご注文' + CP.ordered + '個のうち、届いたのは' + CP.arrived + '個ということで、よろしいでしょうか。', 'kakunin sasete kudasai. go-chūmon nihyakko no uchi, todoita no wa hyakugojukko to iu koto de, yoroshii deshō ka', '“Let me check: of the ' + CP.ordered + ' you ordered, ' + CP.arrived + ' arrived — is that right?”'),
          jp('はい、そうです。', 'hai, sō desu', '“Yes, that’s right.”'), null);
      }, wait: 4400 },
      { line: cpAt('# 4 言い訳しない', '✗ 運送会社', '✓ すぐに'), say: '<b>言い訳も推測もしません。</b>わからないうちに運送会社のせいにすると、責任逃れに聞こえます。', run: function (a) {
        cpScene(X(a), 4, 3, CP.call,
          '<div class="bjp-b-li bjp-b-no">✗ 運送会社のミスかもしれません。<small>“It might be the carrier’s mistake.”</small></div>' +
          '<div class="bjp-b-li bjp-b-yes">' + jp('✓ すぐにこちらで確認いたします。', 'sugu ni kochira de kakunin itashimasu', '“I will check this on our side right away.”') + '</div>', '', null);
      }, wait: 4000 },
      { line: cpAt('# 5 時間を約束', '折り返しご連絡'), say: '「すぐに」ではなく<b>時間を約束します</b>：折り返しは本日 ' + CP.promise + ' までに。', run: function (a) {
        cpScene(X(a), 5, 4, CP.call,
          jp('確認のうえ、本日' + CP.promise.split(':')[0] + '時までに折り返しご連絡いたします。', 'kakunin no ue, honjitsu jūgo-ji made ni orikaeshi go-renraku itashimasu', '“I will check and call you back by ' + CP.promise + ' today.”'),
          jp('わかりました。お願いします。', 'wakarimashita. onegai shimasu', '“All right. Please do.”'), null);
      }, wait: 4000 },
      { line: cpAt('# 6 折り返し', '残りの'), say: 'Priya が折り返し電話したのは ' + CP.back + ' — <b>' + CP.early + ' 分早く</b>。原因と対応を伝えます。', run: function (a) {
        cpScene(X(a), 6, 5, CP.back,
          jp('出荷時の数量確認に漏れがございました。残りの' + CP.short + '個は、明日の午前中にお届けいたします。', 'shukka-ji no sūryō kakunin ni more ga gozaimashita. nokori no gojukko wa, ashita no gozen-chū ni o-todoke itashimasu', '“Our quantity check at shipping missed it. We will deliver the other ' + CP.short + ' tomorrow morning.”'),
          jp('早めにご連絡いただき、助かりました。', 'hayame ni go-renraku itadaki, tasukarimashita', '“Thank you for getting back so quickly.”'), 'hap');
      }, wait: 4600 },
      { line: cpAt('# 7 書面にする', '経緯と再発防止策'), say: 'そのあと<b>書面にします</b>：経緯、原因、対応、再発防止策。', run: function (a) {
        var x = X(a);
        trackSet(x, 'c2-tr', 7, CP_TR);
        x.paint(CP_ALL, 'c2-tr c2-rep c2-side');
      }, wait: 4400 },
      { line: cpAt('# 2 おわび', '# 3 事実確認', '# 5 時間を約束'), say: '7 つの行動で、怒りの電話が信頼に変わりました：約束より <b>' + CP.early + ' 分早く</b>対応できました。', run: function (a) {
        var x = X(a);
        trackSet(x, 'c2-tr', 7, CP_TR);
        x.on('c2-tr6', P + 'now', false);
        cpLog(x, CP_LOG.length, CP.back);
        x.move('c2-log', 262, 120);
        x.mood('c2-kob', 'hap'); x.mood('c2-pri', 'hap'); x.bow('c2-pri', false);
        x.paint(CP_ALL, 'c2-tr c2-pri c2-kob c2-log c2-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Case: asking to move a deadline ======================= */
  var DL = { today: new Date(2027, 2, 3), due: new Date(2027, 2, 12), next: new Date(2027, 2, 19), before: 9, added: 8, people: 2, days: 5, core: 10 };
  DL.need = DL.before + DL.added;
  DL.have = DL.people * DL.days;
  DL.short = DL.need - DL.have;
  DL.rest = DL.need - DL.core;
  if (DL.today.getDay() !== 3 || DL.due.getDay() !== 5 || DL.next.getDay() !== 5 || (DL.next - DL.due) / 864e5 !== 7) throw new Error('bj-deadline: date data');
  if (DL.need !== 17 || DL.have !== 10 || DL.short !== 7 || DL.short > DL.have || DL.core > DL.have || DL.rest > DL.have || DL.before > DL.have) throw new Error('bj-deadline: work data');
  /* calendar: three working weeks starting Mon 3/1 */
  var DL_DAYS = [];
  (function () {
    var d = new Date(2027, 2, 1);
    while (DL_DAYS.length < 15) { if (d.getDay() > 0 && d.getDay() < 6) DL_DAYS.push(new Date(d)); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); }
  })();
  var dlIdx = function (d) { for (var k = 0; k < DL_DAYS.length; k++) if (DL_DAYS[k].getTime() === d.getTime()) return k; return -1; };
  var DL_T = dlIdx(DL.today), DL_D = dlIdx(DL.due), DL_N = dlIdx(DL.next);
  if (DL_T !== 2 || DL_D !== 9 || DL_N !== 14) throw new Error('bj-deadline: calendar');
  var DL_LEFT = DL_D - DL_T;   /* working days left after today, up to the due date */
  if (DL_LEFT !== 7) throw new Error('bj-deadline: days left');
  var DUE_JP = jd(DL.due), NEXT_JP = jd(DL.next);
  if (DUE_JP !== '3月12日(金)' || NEXT_JP !== '3月19日(金)') throw new Error('bj-deadline: date format');
  var dlCode = [
    '# 事例：納期に間に合わない',
    'Due ' + DUE_JP + ' · a spec change added ' + DL.added + ' person-days',
    'Need ' + DL.need + ' person-days · have ' + DL.have + ' before the 12th',
    '',
    '# 1 まず自分の上司に（相談）',
    '中村さん、ご相談があります',
    '# 2 連絡は早めに取引先へ',
    '今お時間よろしいでしょうか',
    '# 3 クッション言葉、それから本題',
    '大変申し上げにくいのですが…',
    '# 4 理由は事実で、責めない',
    '作業が' + DL.added + '人日ほど増えております',
    '# 5 新しい日付を提案',
    NEXT_JP + 'に変更していただくことは可能でしょうか',
    '# 6 代案を示す',
    '主要な画面を先にお届けする形でも対応可能です',
    '# 7 お礼、おわび、書面で確認',
    '件名:【ご相談】納期変更のお願い'
  ];
  var dlAt = finder(dlCode, 'bj-deadline');
  var DL_ALL = ['d3-cal', 'd3-wk', 'd3-pri', 'd3-naka', 'd3-mori', 'd3-bp', 'd3-bo', 'd3-mail', 'd3-side', 'd3-moral'];
  /* calendar state: marks = { today, due, next, split } */
  var dlCal = function (x, m) {
    DL_DAYS.forEach(function (d, k) {
      x.on('d3-d' + k, P + 'today', !!m.today && k === DL_T);
      x.on('d3-d' + k, P + 'due', !!m.due && k === DL_D);
      x.on('d3-d' + k, P + 'next', !!m.next && k === DL_N);
      x.on('d3-d' + k, P + 'core', !!m.split && k > DL_T && k <= DL_D);
      x.on('d3-d' + k, P + 'rest', !!m.split && k > DL_D);
      x.on('d3-d' + k, P + 'struck', !!m.next && !m.split && k === DL_D);
    });
  };
  var dlWork = function (x, hi) {
    x.on('d3-wadd', P + 'hi', hi === 'add');
    x.on('d3-wshort', P + 'hi', hi === 'short');
  };
  var dlScene = function (x, other, cal, bp, bo, pm, om, hi) {
    dlCal(x, cal);
    dlWork(x, hi);
    x.mood('d3-pri', pm); x.mood('d3-' + other, om);
    if (bp) x.t('d3-bp', bp);
    if (bo) x.t('d3-bo', bo);
    x.paint(DL_ALL, 'd3-cal d3-wk d3-pri d3-' + other + (bp ? ' d3-bp' : '') + (bo ? ' d3-bo' : ''));
  };
  var DL_MAIL = [
    ['件名:【ご相談】納期変更のお願い', 'subject: [Request] changing the delivery date'],
    ['いつもお世話になっております。アオバシステムのプリヤです。<br>先ほどはお電話でのご対応、ありがとうございました。', '決まった書き出し + 名乗り + 電話のお礼'],
    ['仕様変更により作業が' + DL.added + '人日増えたため、' + DUE_JP + 'の納品が難しい状況です。', '理由を事実として'],
    ['案A:全体を' + NEXT_JP + 'に納品<br>案B:主要画面を' + DUE_JP + '、残りを' + NEXT_JP + 'に納品', '2 つの案、日付は曜日付きで'],
    ['お忙しいところ恐縮ですが、ご検討のほどよろしくお願いいたします。', 'クッション言葉 + 結び']
  ];
  S.push({
    level: 'pro', id: 'bj-deadline', title: '事例：納期変更のお願い', pillar: 'ケース', file: 'deadline.md',
    tag: 'まず上司に伝え、<b>早めに</b>取引先へ電話し、理由は事実で伝え、新しい日付<b>と</b>代案を示します。',
    code: dlCode.join('\n'),
    html: it('d3-cal', 24, 10, DL_DAYS.map(function (d, k) {
        return '<span id="' + P + 'd3-d' + k + '"><em>' + WDE[d.getDay()] + '</em><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b><small></small></span>';
      }).join(''), { w: 672, cls: 'bjp-b-cal hidden' }) +
      it('d3-wk', 24, 92, '<span class="bjp-b-wl">人日（nin-nichi）</span>' +
        '<span class="bjp-b-wb">予定 <b>' + DL.before + '</b></span>' +
        '<span class="bjp-b-wb" id="' + P + 'd3-wadd">+ 仕様変更 <b>' + DL.added + '</b></span>' +
        '<span class="bjp-b-wb">= 必要 <b>' + DL.need + '</b></span>' +
        '<span class="bjp-b-wb">12 日までの人手： ' + DL.people + ' 人 × ' + DL.days + ' 日 = <b>' + DL.have + '</b></span>' +
        '<span class="bjp-b-wb bjp-b-wr" id="' + P + 'd3-wshort">不足 <b>' + DL.short + '</b> → +1 週間</span>', { w: 752, cls: 'bjp-b-work hidden' }) +
      fig('d3-pri', 96, 290, 'Priya', 'Aoba System', 'blue') +
      fig('d3-naka', 640, 290, 'Nakamura', '上司 · kachō', 'amber bjp-b-mgr') +
      fig('d3-mori', 640, 290, 'Mori', '取引先 · Hikari Shōji', 'purple bjp-b-mgr') +
      bub('d3-bp', 24, 142, 372, 'bl', 'blue') +
      bub('d3-bo', 410, 142, 366, 'br', 'purple') +
      it('d3-mail', 24, 76, CL_MAILH() + DL_MAIL.map(function (r) {
        return '<div class="bjp-b-mrow"><span class="bjp-b-mj">' + r[0] + '</span><span class="bjp-b-me">' + r[1] + '</span></div>';
      }).join(''), { w: 540, cls: 'bjp-b-doc hidden' }) +
      it('d3-side', 580, 76, '<div class="hd">電話してから書面で</div>' +
        '<div class="bjp-b-li">電話で知らせを和らげ、メールで記録に残します。</div>' +
        '<div class="bjp-b-li">どちらの案にも曜日付きの日付があります。</div>' +
        '<div class="bjp-b-li">送信 ' + DL_LEFT + ' 営業日前。前日ではありません。</div>', { w: 196, cls: 'card green hidden' }) +
      moral('d3-moral', '早めに、事実で、新しい日付と代案を添えて。そして書面で確認する'),
    steps: [
      { line: dlAt('# 事例', 'Due ', 'Need '), say: '事例：仕様変更で <b>' + DL.added + '</b> 人日が増えました。必要なのは ' + DL.need + ' 人日ですが、使えるのは ' + DL.have + ' 人日だけです。期限は ' + ed(DL.due) + '。', run: function (a) {
        dlScene(X(a), 'naka', { today: 1, due: 1 }, '', '', 'sad', null, 'short');
        X(a).paint(DL_ALL, 'd3-cal d3-wk d3-pri');
      }, wait: 4200 },
      { line: dlAt('# 1 まず自分の上司に', '中村さん'), say: '<b>報連相</b>：まず自分の上司に伝えて（相談）、取引先には一本化したメッセージが届くようにします。', run: function (a) {
        dlScene(X(a), 'naka', { today: 1, due: 1 },
          jp('中村さん、ご相談があります。仕様変更の影響で、12日の納品が難しそうです。', 'Nakamura-san, go-sōdan ga arimasu. shiyō henkō no eikyō de, jūni-nichi no nōhin ga muzukashisō desu', '“Nakamura-san, can I ask your advice? Because of the spec change, delivery on the 12th looks difficult.”'),
          jp('わかった。早めにお客様に相談しよう。代わりの案も考えておいて。', 'wakatta. hayame ni o-kyakusama ni sōdan shiyō. kawari no an mo kangaete oite', '“OK. Let’s talk to the client early. Have an alternative ready too.”'), 'sad', null, 'short');
      }, wait: 4600 },
      { line: dlAt('# 2 連絡', '今お時間'), say: '取引先には<b>早めに</b>電話します。今日、残り ' + DL_LEFT + ' 営業日の時点で。今話してよいかも確認します。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1 },
          jp('納期の件でご相談がございまして、今お時間よろしいでしょうか。', 'nōki no ken de go-sōdan ga gozaimashite, ima o-jikan yoroshii deshō ka', '“I’d like to consult you about the deadline — do you have a moment now?”'),
          jp('はい、大丈夫ですよ。', 'hai, daijōbu desu yo', '“Yes, go ahead.”'), null, null, '');
      }, wait: 4000 },
      { line: dlAt('# 3 クッション言葉', '大変申し上げにくい'), say: 'クッション言葉、それから本題：<b>大変申し上げにくいのですが</b>（「とても言いにくいのですが…」）。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1 },
          jp('大変申し上げにくいのですが、' + DUE_JP + 'の納品が難しい状況です。', 'taihen mōshiage nikui no desu ga, sangatsu jūni-nichi (kin) no nōhin ga muzukashii jōkyō desu', '“I’m very sorry to say this, but delivery on ' + ed(DL.due) + ' will be difficult.”'),
          '', null, 'sad', '');
      }, wait: 4000 },
      { line: dlAt('# 4 理由', '人日ほど増えて'), say: '理由は<b>事実</b>で：何がどれだけ変わったか。「<i>そちらの</i>変更のせいで」とは言いません。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1 },
          jp('先日の仕様変更により、作業が' + DL.added + '人日ほど増えております。', 'senjitsu no shiyō henkō ni yori, sagyō ga hachi-nin-nichi hodo fuete orimasu', '“With the recent spec change, the work has grown by about ' + DL.added + ' person-days.”'),
          '', null, null, 'add');
      }, wait: 4000 },
      { line: dlAt('# 5 新しい日付', '変更していただくことは'), say: '<b>新しい日付</b>を質問の形で示します：1 週間延ばして ' + ed(DL.next) + '。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1 },
          jp('つきましては、納期を' + NEXT_JP + 'に変更していただくことは可能でしょうか。', 'tsukimashite wa, nōki o sangatsu jūku-nichi (kin) ni henkō shite itadaku koto wa kanō deshō ka', '“Would it be possible to move the deadline to ' + ed(DL.next) + '?”'),
          '', null, null, 'short');
      }, wait: 4200 },
      { line: dlAt('# 6 代案', '主要な画面'), say: 'そして<b>代案</b>も：主要な画面（' + DL.core + ' 人日）は予定どおり 12 日に、残り（' + DL.rest + '）は 19 日に。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1, split: 1 },
          jp('もしくは、主要な画面を12日に先にお届けし、残りを19日に納品する形でも対応可能です。', 'moshiku wa, shuyō na gamen o jūni-nichi ni saki ni o-todoke shi, nokori o jūku-nichi ni nōhin suru katachi demo taiō kanō desu', '“Or we can deliver the main screens first on the 12th and the rest on the 19th.”'),
          '', null, null, '');
      }, wait: 4400 },
      { line: dlAt('# 7 お礼'), say: '決めるのは相手です。お礼を言い、迷惑をかけることをわびます。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1, split: 1 },
          jp('ありがとうございます。ご迷惑をおかけし、申し訳ございません。', 'arigatō gozaimasu. go-meiwaku o okake shi, mōshiwake gozaimasen', '“Thank you. I’m sorry for the inconvenience.”'),
          jp('社内で確認して、明日お返事します。', 'shanai de kakunin shite, ashita o-henji shimasu', '“We’ll check internally and reply tomorrow.”'), null, null, '');
      }, wait: 4200 },
      { line: dlAt('# 7 お礼', '件名:【ご相談】'), say: '電話の直後に<b>書面で確認します</b>：理由、両方の案とその日付。', run: function (a) {
        var x = X(a);
        dlCal(x, { today: 1, due: 1, next: 1, split: 1 });
        x.paint(DL_ALL, 'd3-cal d3-mail d3-side');
      }, wait: 4600 },
      { line: dlAt('# 5 新しい日付', '# 6 代案'), say: '翌日、森様は<b>案 B</b> を選びました。早めに、代案とともに相談したことで、信頼が保たれました。', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1, split: 1 },
          jp('承知しました。ご調整いただき、ありがとうございます。', 'shōchi shimashita. go-chōsei itadaki, arigatō gozaimasu', '“Understood. Thank you for adjusting.”'),
          jp('案Bでお願いします。', 'an bī de onegai shimasu', '“Let’s go with option B.”'), 'hap', 'hap', '');
        X(a).paint(DL_ALL, 'd3-cal d3-wk d3-pri d3-mori d3-bp d3-bo d3-moral');
      }, wait: 4400 }
    ]
  });
  function CL_MAILH() { return '<div class="bjp-b-mailh">To: 株式会社ヒカリ商事 森様 &lt;mori@hikari-shoji.example&gt;</div>'; }

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'bj-client-visit': {
      facts: [
        ['受付 uketsuke', '会社名 + 名前 + 誰と会うか + 時刻。最近は人の代わりに受付用のタブレットや電話を置くオフィスも多い'],
        ['お足元の悪い中', 'o-ashimoto no warui naka · 悪天候の中を来てくれたことへのお礼の決まり文句'],
        ['早速ですが', 'sassoku desu ga ·「さっそく本題に入りますが」。ビジネスの話へ丁寧に切り替える'],
        ['確認してご連絡いたします', 'kakunin shite go-renraku itashimasu · わからないときの無難な答え'],
        ['お礼メール', '初訪問の後は、当日中にお礼メールを送ることが多い']
      ],
      pitfalls: [
        '受付に 20 分以上前に着く：迎える側の負担になることがある。近くで待つ。',
        'あいさつと名刺交換が終わる前に提案を始める。',
        '具体的な次のステップと日付ではなく、「また連絡します」で終わる。',
        '自信のない答えを約束する：確認すると伝える。'
      ],
      uses: [
        '初めての営業訪問やキックオフの訪問。',
        'オンライン版：1 分前に参加し、あいさつ、順番に紹介、議題を画面共有し、終わったらお礼メールを送る。',
        'パートナー企業を訪問する：同じ流れで、まず自分の上司を紹介する。'
      ],
      interview: [
        { q: '受付では何と言いますか？', a: '「〇〇の〇〇と申します。〇時に〇〇部の〇〇様とお約束をいただいております。」：会社名、名前、約束の時刻と相手。' },
        { q: '初めての取引先との打ち合わせは、どう締めくくるべきですか？', a: 'お礼、担当者と（曜日付きの）日付を決めた具体的な次のステップ、そしてそれを繰り返す当日中のお礼メールで締めくくります。' }
      ]
    },

    'bj-complaint': {
      facts: [
        ['さようでございますか', 'sayō de gozaimasu ka · 丁寧な「そうですか」。非を認めずに、聞いていることを示す'],
        ['ご迷惑をおかけし…', '原因がわかる前でも、取引先に及んだ影響について謝る'],
        ['折り返し orikaeshi', '折り返し電話すること。「あとで」ではなく時間（〇時までに）を伝える'],
        ['経緯・原因・対応・再発防止策', '文書でのおわびや障害報告書のよくある構成'],
        ['上の者 ue no mono', '取引先に対して自分の上司を指す言い方。例：上の者と相談いたします']
      ],
      pitfalls: [
        '取引先が話し終える前に、さえぎって自社を弁護する。',
        '電話で原因を推測する（「たぶん運送会社が…」）。',
        '事実を確認する前に、責任について おっしゃる通りです（「おっしゃるとおりです」）と言う。',
        '守れない時間を約束する：前倒しできる時間を選ぶ。'
      ],
      uses: [
        '誤配送や納品の遅れ、請求ミス、取引先から報告されたバグ。',
        'エスカレーション：自分の権限を超える問題なら、上司と相談することと、いつ折り返すかを取引先に伝える。',
        '社内：取引先が上司に電話する前に、すぐに上司に報告する（報連相）。'
      ],
      interview: [
        { q: '取引先がミスについて怒って電話してきました。最初の 3 つの行動は何ですか？', a: '短いあいづちを打ちながら最後まで聞き、迷惑をかけたことを謝り（ご迷惑をおかけし申し訳ございません）、事実を繰り返して確認します。' },
        { q: 'なぜ折り返しの時間を具体的に伝えるのですか？', a: '「すぐに」では取引先は不安なまま待つことになります。15:00 のような時間は、守れる（または前倒しできる）小さな約束で、信頼を取り戻します。' }
      ]
    },

    'bj-deadline': {
      facts: [
        ['納期 nōki', '納品の期日 / 締め切り。納品 nōhin は納めることそのもの'],
        ['人日 nin-nichi', '人日。日本の IT 見積もりでよく使われる工数の単位'],
        ['大変申し上げにくいのですが', '言いにくい知らせの前に置く強いクッション言葉'],
        ['〜していただくことは可能でしょうか', 'できるかどうかをやわらかく尋ねる言い方'],
        ['【ご相談】', '件名の【】で目的を示す：ご相談、ご確認、至急']
      ],
      pitfalls: [
        '自分の上司が知る前に取引先に伝える：2 つの違う話を聞かされることになりかねない。',
        '締め切りの前日まで待つ。',
        '事実を述べずに、取引先の変更のせいにする（「仕様を変えられたので…」）。',
        '問題だけを持ち込む。新しい日付と、少なくとも 1 つの代案を持っていく。'
      ],
      uses: [
        '納品、レビュー日、リリースの日程を動かす。',
        '同じ構成で、仕入れ先に自分側の期限延長を頼む。',
        '変更依頼：新しい日付と、追加の工数（人日）、必要なら費用をセットで示す。'
      ],
      interview: [
        { q: '締め切りに間に合いそうにありません。最初に誰に、いつ伝えますか？', a: 'わかった時点ですぐに、まず自分の上司に（相談）。そのあと早めに取引先へ。理由は事実で伝え、新しい日付と代案を示します。' },
        { q: '取引先に新しい日付を丁寧に頼むには、どう言いますか？', a: '「大変申し上げにくいのですが… つきましては、納期を〇月〇日(〇)に変更していただくことは可能でしょうか。」：そのあと代案を示し、メールで確認します。' }
      ]
    }
  });
})();
