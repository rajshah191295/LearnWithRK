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
  var WD = ['日', '月', '火', '水', '木', '金', '土'], WDE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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
    '# Case: a first visit to Hikari Shōji',
    'Priya (Aoba System) meets Mori-sama, ' + CV_START,
    '',
    '# 1 Reception 受付 · 5–10 min early',
    'アオバシステムのプリヤと申します',
    '14時に森様とお約束をいただいております',
    '# 2 Greeting',
    'お忙しいところお時間をいただき…',
    '# 3 Small talk 雑談 · short and light',
    'お足元の悪い中… → a short, friendly reply',
    '# 4 Down to business',
    '早速ですが、ご提案についてご説明いたします',
    '# 5 Check understanding',
    'ご不明な点はございませんか',
    '# 6 Close with a next step + date',
    CV_DUE_JP + 'までにお見積もりをお送りいたします',
    '# 7 Leaving',
    '失礼いたします · bow until the doors close',
    '# 8 Thank-you email, the same day',
    '本日はお時間をいただき誠にありがとうございました'
  ];
  var cvAt = finder(cvCode, 'bj-client-visit');
  var CV_MAIL = [
    ['件名:本日のお打ち合わせのお礼', 'subject: thank you for today’s meeting'],
    ['いつもお世話になっております。アオバシステムのプリヤです。<br>本日はお忙しいところ、お時間をいただき誠にありがとうございました。', 'set opening + who you are + thanks for their time'],
    ['ご質問の導入期間は、通常2か月ほどです。', 'an answer to their question, in writing'],
    ['お見積もりは' + CV_DUE_JP + 'までにお送りいたします。', 'the promise, repeated with the weekday'],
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
    level: 'pro', id: 'bj-client-visit', title: 'Case: A Client Visit', pillar: 'Case', file: 'client-visit.md',
    tag: 'One visit from reception to the thank-you email: the <b>set phrases</b> for each moment, and a clear next step.',
    code: cvCode.join('\n'),
    html: track('c1-tl', 24, 10, 672, CV_TL) +
      fig('c1-pri', 96, 276, 'Priya', 'Aoba System', 'blue') +
      fig('c1-rec', 640, 276, 'Reception', 'Hikari Shōji', 'gray') +
      fig('c1-mori', 640, 276, 'Mori', 'Hikari Shōji · buchō', 'purple bjp-b-mgr') +
      bub('c1-bp', 24, 104, 368, 'bl', 'blue') +
      bub('c1-bo', 408, 104, 368, 'br', 'purple') +
      it('c1-tip', 218, 300, '', { w: 364, cls: 'bjp-b-tip hidden' }) +
      it('c1-mail', 24, 76, '<div class="bjp-b-mailh">To: 株式会社ヒカリ商事 営業部 森様 &lt;mori@hikari-shoji.example&gt;</div>' + CV_MAIL.map(function (r) {
        return '<div class="bjp-b-mrow"><span class="bjp-b-mj">' + r[0] + '</span><span class="bjp-b-me">' + r[1] + '</span></div>';
      }).join(''), { w: 520, cls: 'bjp-b-doc hidden' }) +
      it('c1-side', 562, 76, '<div class="hd">Why the same day</div>' +
        '<div class="bjp-b-li">Sent ' + CV_TL[7][2] + ' — before the client’s day ends.</div>' +
        '<div class="bjp-b-li">It repeats the promise (' + CV_DUE_EN + ') in writing.</div>' +
        '<div class="bjp-b-li">It answers their question once more, so it is easy to share inside their company.</div>', { w: 214, cls: 'card green hidden' }) +
      moral('c1-moral', 'Set phrases for each moment, a clear next step with a date — and a thank-you the same day'),
    steps: [
      { line: cvAt('# Case', 'Priya (Aoba'), say: 'The case: Priya visits a new client, <b>Mori-sama</b> at Hikari Shōji, for a first proposal meeting at ' + CV_START + '.', run: function (a) {
        cvScene(X(a), 0, 'mori', '', '', '<b>Goal</b> · a first proposal meeting, ' + CV_START + '–' + hm(mins(CV_START) + CV_BOOKED) + ' (' + CV_BOOKED + ' min booked)', { pm: null, om: null });
      }, wait: 3600 },
      { line: cvAt('# 1 Reception', 'アオバシステムのプリヤ', '14時に森様'), say: 'At reception, ' + CV_EARLY + ' minutes early: company, name, and who you are meeting at what time.', run: function (a) {
        cvScene(X(a), 1, 'rec',
          jp('アオバシステムのプリヤと申します。14時に森様とお約束をいただいております。', 'Aoba Shisutemu no Puriya to mōshimasu. jūyo-ji ni Mori-sama to o-yakusoku o itadaite orimasu', '“I’m Priya from Aoba System. I have a 14:00 appointment with Mori-sama.”'),
          jp('プリヤ様ですね。少々お待ちくださいませ。', 'Puriya-sama desu ne. shōshō o-machi kudasaimase', '“Priya-sama. One moment, please.”'),
          '<b>' + CV_TL[0][2] + '</b> · ' + CV_EARLY + ' min early. Coat off before you walk in.', { om: null });
      }, wait: 4200 },
      { line: cvAt('# 2 Greeting', 'お忙しいところお時間'), say: 'Mori-sama thanks Priya for coming; Priya thanks them for their <b>time</b>. Then the card exchange.', run: function (a) {
        cvScene(X(a), 2, 'mori',
          jp('こちらこそ、お忙しいところお時間をいただき、ありがとうございます。', 'kochira koso, o-isogashii tokoro o-jikan o itadaki, arigatō gozaimasu', '“Thank you for making time for us in your busy day.”'),
          jp('本日はお越しいただき、ありがとうございます。', 'honjitsu wa o-koshi itadaki, arigatō gozaimasu', '“Thank you for coming today.”'),
          'Cards next — see Japanese Culture · <i>Business Cards &amp; Meetings</i>.', { bow: true });
      }, wait: 4000 },
      { line: cvAt('# 3 Small talk', 'お足元の悪い中'), say: 'A little <b>small talk</b>: it is raining, so the host uses a set phrase. Keep the reply short and light.', run: function (a) {
        cvScene(X(a), 3, 'mori',
          jp('いえ、駅から近くて助かりました。', 'ie, eki kara chikakute tasukarimashita', '“Not at all — it’s close to the station, which helped.”'),
          jp('お足元の悪い中、ありがとうございます。', 'o-ashimoto no warui naka, arigatō gozaimasu', '“Thank you for coming in this weather.”'),
          'Weather, the trip, the office — one or two lines. No hard topics.');
      }, wait: 3800 },
      { line: cvAt('# 4 Down to business', '早速ですが'), say: '<b>Sassoku desu ga</b> — “let me get straight to it” — moves politely from small talk to the proposal.', run: function (a) {
        cvScene(X(a), 4, 'mori',
          jp('それでは早速ですが、本日のご提案についてご説明いたします。', 'soredewa sassoku desu ga, honjitsu no go-teian ni tsuite go-setsumei itashimasu', '“Well then, let me go straight to today’s proposal.”'),
          '', 'Purpose and agenda first; keep to the ' + CV_BOOKED + ' minutes booked.', { om: null });
      }, wait: 3800 },
      { line: cvAt('# 5 Check', 'ご不明な点'), say: 'Check understanding and invite questions. If you don’t know an answer, promise to check.', run: function (a) {
        cvScene(X(a), 5, 'mori',
          jp('ここまでで、ご不明な点はございませんか。', 'koko made de, go-fumei na ten wa gozaimasen ka', '“Is anything unclear so far?”'),
          jp('導入までの期間を教えていただけますか。', 'dōnyū made no kikan o oshiete itadakemasu ka', '“How long would it take to introduce?”'),
          'Not sure? 確認して、ご連絡いたします (kakunin shite, go-renraku itashimasu) — “I’ll check and get back to you.”', { om: null });
      }, wait: 4200 },
      { line: cvAt('# 6 Close', 'までにお見積もり'), say: 'Close with a <b>next step</b>, an owner and a date with the weekday: the quote by ' + CV_DUE_EN + '.', run: function (a) {
        cvScene(X(a), 6, 'mori',
          jp('お見積もりは、' + CV_DUE_JP + 'までにお送りいたします。', 'o-mitsumori wa, ni-gatsu tōka (sui) made ni o-okuri itashimasu', '“We will send the quote by ' + CV_DUE_EN + '.”'),
          jp('はい、お待ちしております。', 'hai, o-machi shite orimasu', '“Great — we look forward to it.”'),
          'One week later, same weekday: easy for both sides to remember.');
      }, wait: 4000 },
      { line: cvAt('# 7 Leaving', '失礼いたします'), say: 'Leaving: thank them again and say <b>shitsurei itashimasu</b>. If they walk you to the lift, bow until the doors close.', run: function (a) {
        cvScene(X(a), 7, 'mori',
          jp('本日はありがとうございました。失礼いたします。', 'honjitsu wa arigatō gozaimashita. shitsurei itashimasu', '“Thank you for today. Goodbye.”'),
          jp('お気をつけてお帰りください。', 'o-ki o tsukete o-kaeri kudasai', '“Have a safe trip back.”'),
          '<b>' + CV_TL[6][2] + '</b> · ' + (mins(CV_TL[6][2]) - mins(CV_START)) + ' min after the start, within the hour booked.', { bow: true });
      }, wait: 4000 },
      { line: cvAt('# 8 Thank-you', '本日はお時間をいただき'), say: 'The same day: a short <b>thank-you email</b> that repeats the next step in writing.', run: function (a) {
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
    '# Case: a short delivery',
    'Kobayashi-sama (client) calls, upset',
    CP.ordered + ' ordered · ' + CP.arrived + ' arrived',
    '',
    '# 1 Listen to the end',
    'はい… / さようでございますか',
    '- Don’t interrupt; take notes',
    '# 2 Apologise for the trouble',
    'ご迷惑をおかけし、大変申し訳ございません',
    '# 3 Confirm the facts (復唱 fukushō)',
    CP.ordered + '個のうち' + CP.arrived + '個、ということでよろしいでしょうか',
    '# 4 No excuses, no guesses',
    '✗ 運送会社のミスかもしれません',
    '✓ すぐにこちらで確認いたします',
    '# 5 Promise a time',
    '本日' + CP.promise.split(':')[0] + '時までに折り返しご連絡いたします',
    '# 6 Call back early, with the fix',
    '残りの' + CP.short + '個は明日の午前中にお届けいたします',
    '# 7 Put it in writing',
    '経緯と再発防止策を書面でご報告いたします'
  ];
  var cpAt = finder(cpCode, 'bj-complaint');
  var CP_TR = [['聞く', 'listen'], ['謝る', 'apologise'], ['確認', 'confirm'], ['言い訳なし', 'no excuses'], ['期限', 'a time'], ['折り返し', 'call back'], ['書面', 'in writing']];
  var CP_LOG = [['注文 ordered', CP.ordered + '個'], ['到着 arrived', CP.arrived + '個'], ['不足 short', CP.short + '個'], ['約束 promise', 'by ' + CP.promise], ['折り返し', CP.back + ' · ' + CP.early + ' min early']];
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
    level: 'pro', id: 'bj-complaint', title: 'Case: Handling a Complaint', pillar: 'Case', file: 'complaint.md',
    tag: 'An upset client on the phone: <b>listen, apologise, confirm</b>, promise a time — then call back early with the fix.',
    code: cpCode.join('\n'),
    html: track('c2-tr', 24, 10, 672, CP_TR) +
      fig('c2-pri', 90, 280, 'Priya', 'Aoba System', 'blue') +
      fig('c2-kob', 650, 280, 'Kobayashi', 'client · Hikari Shōji', 'purple bjp-b-mgr') +
      bub('c2-bp', 24, 84, 372, 'bl', 'blue') +
      bub('c2-bk', 410, 84, 366, 'br', 'purple') +
      it('c2-log', 262, 234, '<div class="hd">call notes <span id="' + P + 'c2-now" class="bjp-b-clock"></span></div>' + CP_LOG.map(function (l, k) {
        return '<div class="field"><i>' + l[0] + '</i><b id="' + P + 'c2-l' + k + '">…</b></div>';
      }).join(''), { w: 276, cls: 'card amber bjp-b-log hidden' }) +
      it('c2-rep', 24, 84, '<div class="bjp-b-doch">件名:【お詫び】納品数量不足について<small>subject: [Apology] about the short delivery</small></div>' +
        [['経緯', 'what happened', CP.ordered + '個のご注文に対し、' + CP.arrived + '個のみ納品'],
          ['原因', 'cause', '出荷時の数量確認漏れ'],
          ['対応', 'fix', '残り' + CP.short + '個を翌日午前に納品'],
          ['再発防止策', 'prevention', '出荷前のダブルチェックを導入']].map(function (r) {
          return '<div class="bjp-b-rr"><b>' + r[0] + '<small>' + r[1] + '</small></b><span>' + r[2] + '</span></div>';
        }).join(''), { w: 480, cls: 'bjp-b-doc hidden' }) +
      it('c2-side', 526, 84, '<div class="hd">Why in writing</div>' +
        '<div class="bjp-b-li">Kobayashi-sama can share it inside their company.</div>' +
        '<div class="bjp-b-li">It shows you took it seriously.</div>' +
        '<div class="bjp-b-li">The four headings are a common pattern for incident reports.</div>', { w: 250, cls: 'card green hidden' }) +
      moral('c2-moral', 'Listen, apologise, confirm, promise a time — then beat your own deadline'),
    steps: [
      { line: cpAt('# Case', 'Kobayashi-sama', ' ordered'), say: 'The case: Kobayashi-sama calls at ' + CP.call + '. Only <b>' + CP.arrived + '</b> of ' + CP.ordered + ' items arrived.', run: function (a) {
        cpScene(X(a), 0, 0, CP.call, '', jp('今朝届いた商品ですが、注文した数と違うんです。', 'kesa todoita shōhin desu ga, chūmon shita kazu to chigau n desu', '“The goods that came this morning — it’s not the number we ordered.”'), 'sad');
      }, wait: 3800 },
      { line: cpAt('# 1 Listen', 'はい… /', '- Don’t interrupt'), say: '<b>Listen to the end.</b> Short responses (aizuchi) show you are listening; take notes, don’t interrupt.', run: function (a) {
        cpScene(X(a), 1, 0, CP.call,
          jp('はい……。さようでございますか。', 'hai… sayō de gozaimasu ka', '“Yes… I see.”'),
          jp('来週のイベントで使う予定なので、困っているんです。', 'raishū no ibento de tsukau yotei na node, komatte iru n desu', '“We need them for an event next week, so this is a real problem.”'), 'sad');
      }, wait: 4200 },
      { line: cpAt('# 2 Apologise', 'ご迷惑をおかけし'), say: '<b>Apologise for the trouble</b> it causes them — even before you know the cause.', run: function (a) {
        cpScene(X(a), 2, 0, CP.call,
          jp('ご迷惑をおかけし、大変申し訳ございません。', 'go-meiwaku o okake shi, taihen mōshiwake gozaimasen', '“I am very sorry for the trouble this has caused.”'), '', 'sad');
      }, wait: 3600 },
      { line: cpAt('# 3 Confirm', 'ということでよろしい'), say: '<b>Confirm the facts</b> by repeating them back (fukushō). The notes fill in.', run: function (a) {
        cpScene(X(a), 3, 3, CP.call,
          jp('確認させてください。ご注文' + CP.ordered + '個のうち、届いたのは' + CP.arrived + '個ということで、よろしいでしょうか。', 'kakunin sasete kudasai. go-chūmon nihyakko no uchi, todoita no wa hyakugojukko to iu koto de, yoroshii deshō ka', '“Let me check: of the ' + CP.ordered + ' you ordered, ' + CP.arrived + ' arrived — is that right?”'),
          jp('はい、そうです。', 'hai, sō desu', '“Yes, that’s right.”'), null);
      }, wait: 4400 },
      { line: cpAt('# 4 No excuses', '✗ 運送会社', '✓ すぐに'), say: '<b>No excuses, no guesses.</b> Blaming the carrier before you know sounds like dodging.', run: function (a) {
        cpScene(X(a), 4, 3, CP.call,
          '<div class="bjp-b-li bjp-b-no">✗ 運送会社のミスかもしれません。<small>“It might be the carrier’s mistake.”</small></div>' +
          '<div class="bjp-b-li bjp-b-yes">' + jp('✓ すぐにこちらで確認いたします。', 'sugu ni kochira de kakunin itashimasu', '“I will check this on our side right away.”') + '</div>', '', null);
      }, wait: 4000 },
      { line: cpAt('# 5 Promise', '折り返しご連絡'), say: '<b>Promise a time</b>, not “soon”: a call back by ' + CP.promise + ' today.', run: function (a) {
        cpScene(X(a), 5, 4, CP.call,
          jp('確認のうえ、本日' + CP.promise.split(':')[0] + '時までに折り返しご連絡いたします。', 'kakunin no ue, honjitsu jūgo-ji made ni orikaeshi go-renraku itashimasu', '“I will check and call you back by ' + CP.promise + ' today.”'),
          jp('わかりました。お願いします。', 'wakarimashita. onegai shimasu', '“All right. Please do.”'), null);
      }, wait: 4000 },
      { line: cpAt('# 6 Call back', '残りの'), say: 'Priya calls back at ' + CP.back + ' — <b>' + CP.early + ' minutes early</b> — with the cause and the fix.', run: function (a) {
        cpScene(X(a), 6, 5, CP.back,
          jp('出荷時の数量確認に漏れがございました。残りの' + CP.short + '個は、明日の午前中にお届けいたします。', 'shukka-ji no sūryō kakunin ni more ga gozaimashita. nokori no gojukko wa, ashita no gozen-chū ni o-todoke itashimasu', '“Our quantity check at shipping missed it. We will deliver the other ' + CP.short + ' tomorrow morning.”'),
          jp('早めにご連絡いただき、助かりました。', 'hayame ni go-renraku itadaki, tasukarimashita', '“Thank you for getting back so quickly.”'), 'hap');
      }, wait: 4600 },
      { line: cpAt('# 7 Put it in writing', '経緯と再発防止策'), say: 'Then <b>put it in writing</b>: what happened, the cause, the fix and the prevention.', run: function (a) {
        var x = X(a);
        trackSet(x, 'c2-tr', 7, CP_TR);
        x.paint(CP_ALL, 'c2-tr c2-rep c2-side');
      }, wait: 4400 },
      { line: cpAt('# 2 Apologise', '# 3 Confirm', '# 5 Promise'), say: 'Seven moves turned an angry call into trust: the promise was kept <b>' + CP.early + ' minutes early</b>.', run: function (a) {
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
    '# Case: the deadline will slip',
    'Due ' + DUE_JP + ' · a spec change added ' + DL.added + ' person-days',
    'Need ' + DL.need + ' person-days · have ' + DL.have + ' before the 12th',
    '',
    '# 1 Tell your own boss first (相談)',
    '中村さん、ご相談があります',
    '# 2 Contact the client early',
    '今お時間よろしいでしょうか',
    '# 3 Cushion, then the point',
    '大変申し上げにくいのですが…',
    '# 4 Reason as facts, no blame',
    '作業が' + DL.added + '人日ほど増えております',
    '# 5 Propose a new date',
    NEXT_JP + 'に変更していただくことは可能でしょうか',
    '# 6 Offer an option',
    '主要な画面を先にお届けする形でも対応可能です',
    '# 7 Thank, apologise, confirm in writing',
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
    ['いつもお世話になっております。アオバシステムのプリヤです。<br>先ほどはお電話でのご対応、ありがとうございました。', 'set opening + who you are + thanks for the call'],
    ['仕様変更により作業が' + DL.added + '人日増えたため、' + DUE_JP + 'の納品が難しい状況です。', 'the reason, as facts'],
    ['案A:全体を' + NEXT_JP + 'に納品<br>案B:主要画面を' + DUE_JP + '、残りを' + NEXT_JP + 'に納品', 'two options, dates with weekdays'],
    ['お忙しいところ恐縮ですが、ご検討のほどよろしくお願いいたします。', 'cushion + closing']
  ];
  S.push({
    level: 'pro', id: 'bj-deadline', title: 'Case: Asking to Move a Deadline', pillar: 'Case', file: 'deadline.md',
    tag: 'Tell your boss first, call the client <b>early</b>, give the reason as facts, and bring a new date <b>and</b> an option.',
    code: dlCode.join('\n'),
    html: it('d3-cal', 24, 10, DL_DAYS.map(function (d, k) {
        return '<span id="' + P + 'd3-d' + k + '"><em>' + WDE[d.getDay()] + '</em><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b><small></small></span>';
      }).join(''), { w: 672, cls: 'bjp-b-cal hidden' }) +
      it('d3-wk', 24, 92, '<span class="bjp-b-wl">person-days (人日 nin-nichi)</span>' +
        '<span class="bjp-b-wb">planned <b>' + DL.before + '</b></span>' +
        '<span class="bjp-b-wb" id="' + P + 'd3-wadd">+ spec change <b>' + DL.added + '</b></span>' +
        '<span class="bjp-b-wb">= need <b>' + DL.need + '</b></span>' +
        '<span class="bjp-b-wb">have by the 12th: ' + DL.people + ' people × ' + DL.days + ' days = <b>' + DL.have + '</b></span>' +
        '<span class="bjp-b-wb bjp-b-wr" id="' + P + 'd3-wshort">short <b>' + DL.short + '</b> → +1 week</span>', { w: 752, cls: 'bjp-b-work hidden' }) +
      fig('d3-pri', 96, 290, 'Priya', 'Aoba System', 'blue') +
      fig('d3-naka', 640, 290, 'Nakamura', 'your boss · kachō', 'amber bjp-b-mgr') +
      fig('d3-mori', 640, 290, 'Mori', 'client · Hikari Shōji', 'purple bjp-b-mgr') +
      bub('d3-bp', 24, 142, 372, 'bl', 'blue') +
      bub('d3-bo', 410, 142, 366, 'br', 'purple') +
      it('d3-mail', 24, 76, CL_MAILH() + DL_MAIL.map(function (r) {
        return '<div class="bjp-b-mrow"><span class="bjp-b-mj">' + r[0] + '</span><span class="bjp-b-me">' + r[1] + '</span></div>';
      }).join(''), { w: 540, cls: 'bjp-b-doc hidden' }) +
      it('d3-side', 580, 76, '<div class="hd">Call, then write</div>' +
        '<div class="bjp-b-li">The call softens the news; the email records it.</div>' +
        '<div class="bjp-b-li">Both options carry dates with the weekday.</div>' +
        '<div class="bjp-b-li">Sent ' + DL_LEFT + ' working days before the due date — not the day before.</div>', { w: 196, cls: 'card green hidden' }) +
      moral('d3-moral', 'Early, factual, with a new date and an option — then confirm in writing'),
    steps: [
      { line: dlAt('# Case', 'Due ', 'Need '), say: 'The case: a spec change added <b>' + DL.added + '</b> person-days. The team needs ' + DL.need + ' but has only ' + DL.have + ' before ' + ed(DL.due) + '.', run: function (a) {
        dlScene(X(a), 'naka', { today: 1, due: 1 }, '', '', 'sad', null, 'short');
        X(a).paint(DL_ALL, 'd3-cal d3-wk d3-pri');
      }, wait: 4200 },
      { line: dlAt('# 1 Tell your own boss', '中村さん'), say: '<b>Ho-ren-so</b>: tell your own boss first (sōdan), so the client hears one agreed message.', run: function (a) {
        dlScene(X(a), 'naka', { today: 1, due: 1 },
          jp('中村さん、ご相談があります。仕様変更の影響で、12日の納品が難しそうです。', 'Nakamura-san, go-sōdan ga arimasu. shiyō henkō no eikyō de, jūni-nichi no nōhin ga muzukashisō desu', '“Nakamura-san, can I ask your advice? Because of the spec change, delivery on the 12th looks difficult.”'),
          jp('わかった。早めにお客様に相談しよう。代わりの案も考えておいて。', 'wakatta. hayame ni o-kyakusama ni sōdan shiyō. kawari no an mo kangaete oite', '“OK. Let’s talk to the client early. Have an alternative ready too.”'), 'sad', null, 'short');
      }, wait: 4600 },
      { line: dlAt('# 2 Contact', '今お時間'), say: 'Call the client <b>early</b> — today, with ' + DL_LEFT + ' working days left — and ask if it is a good time.', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1 },
          jp('納期の件でご相談がございまして、今お時間よろしいでしょうか。', 'nōki no ken de go-sōdan ga gozaimashite, ima o-jikan yoroshii deshō ka', '“I’d like to consult you about the deadline — do you have a moment now?”'),
          jp('はい、大丈夫ですよ。', 'hai, daijōbu desu yo', '“Yes, go ahead.”'), null, null, '');
      }, wait: 4000 },
      { line: dlAt('# 3 Cushion', '大変申し上げにくい'), say: 'A cushion, then the point: <b>taihen mōshiage nikui no desu ga</b> — “this is hard to say, but…”.', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1 },
          jp('大変申し上げにくいのですが、' + DUE_JP + 'の納品が難しい状況です。', 'taihen mōshiage nikui no desu ga, sangatsu jūni-nichi (kin) no nōhin ga muzukashii jōkyō desu', '“I’m very sorry to say this, but delivery on ' + ed(DL.due) + ' will be difficult.”'),
          '', null, 'sad', '');
      }, wait: 4000 },
      { line: dlAt('# 4 Reason', '人日ほど増えて'), say: 'The reason as <b>facts</b> — what changed and by how much. Not “because of <i>your</i> change”.', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1 },
          jp('先日の仕様変更により、作業が' + DL.added + '人日ほど増えております。', 'senjitsu no shiyō henkō ni yori, sagyō ga hachi-nin-nichi hodo fuete orimasu', '“With the recent spec change, the work has grown by about ' + DL.added + ' person-days.”'),
          '', null, null, 'add');
      }, wait: 4000 },
      { line: dlAt('# 5 Propose', '変更していただくことは'), say: 'Bring a <b>new date</b>, asked as a question: one more week, to ' + ed(DL.next) + '.', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1 },
          jp('つきましては、納期を' + NEXT_JP + 'に変更していただくことは可能でしょうか。', 'tsukimashite wa, nōki o sangatsu jūku-nichi (kin) ni henkō shite itadaku koto wa kanō deshō ka', '“Would it be possible to move the deadline to ' + ed(DL.next) + '?”'),
          '', null, null, 'short');
      }, wait: 4200 },
      { line: dlAt('# 6 Offer', '主要な画面'), say: 'And an <b>option</b>: the main screens (' + DL.core + ' person-days) still on the 12th, the rest (' + DL.rest + ') on the 19th.', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1, split: 1 },
          jp('もしくは、主要な画面を12日に先にお届けし、残りを19日に納品する形でも対応可能です。', 'moshiku wa, shuyō na gamen o jūni-nichi ni saki ni o-todoke shi, nokori o jūku-nichi ni nōhin suru katachi demo taiō kanō desu', '“Or we can deliver the main screens first on the 12th and the rest on the 19th.”'),
          '', null, null, '');
      }, wait: 4400 },
      { line: dlAt('# 7 Thank'), say: 'Let them decide. Thank them, and apologise for the inconvenience.', run: function (a) {
        dlScene(X(a), 'mori', { today: 1, due: 1, next: 1, split: 1 },
          jp('ありがとうございます。ご迷惑をおかけし、申し訳ございません。', 'arigatō gozaimasu. go-meiwaku o okake shi, mōshiwake gozaimasen', '“Thank you. I’m sorry for the inconvenience.”'),
          jp('社内で確認して、明日お返事します。', 'shanai de kakunin shite, ashita o-henji shimasu', '“We’ll check internally and reply tomorrow.”'), null, null, '');
      }, wait: 4200 },
      { line: dlAt('# 7 Thank', '件名:【ご相談】'), say: 'Right after the call, <b>confirm in writing</b>: the reason, both options and their dates.', run: function (a) {
        var x = X(a);
        dlCal(x, { today: 1, due: 1, next: 1, split: 1 });
        x.paint(DL_ALL, 'd3-cal d3-mail d3-side');
      }, wait: 4600 },
      { line: dlAt('# 5 Propose', '# 6 Offer'), say: 'The next day Mori-sama chooses <b>option B</b>. Asking early, with options, kept the trust.', run: function (a) {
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
        ['受付 uketsuke', 'company + name + who you are meeting + time; many offices now use a reception tablet or phone instead of a person'],
        ['お足元の悪い中', 'o-ashimoto no warui naka · set phrase thanking someone for coming in bad weather'],
        ['早速ですが', 'sassoku desu ga · “let me get straight to it” — a polite switch to business'],
        ['確認してご連絡いたします', 'kakunin shite go-renraku itashimasu · the safe answer when you don’t know'],
        ['お礼メール', 'a thank-you email the same day is common after a first visit']
      ],
      pitfalls: [
        'Arriving at the reception desk 20+ minutes early — it can put pressure on the host. Wait nearby instead.',
        'Starting the proposal before greetings and cards are done.',
        'Ending with “we’ll be in touch” instead of a concrete next step and date.',
        'Promising an answer you are not sure of — say you will check.'
      ],
      uses: [
        'A first sales or kickoff visit.',
        'An online version: join a minute early, greet, introduce in order, share the agenda on screen, send the thank-you email after.',
        'Visiting a partner company: the same flow, with your own manager introduced first.'
      ],
      interview: [
        { q: 'What do you say at reception?', a: '“〇〇の〇〇と申します。〇時に〇〇部の〇〇様とお約束をいただいております。” — company, name, appointment time and person.' },
        { q: 'How should a first client meeting end?', a: 'With thanks, a concrete next step with an owner and a date (with the weekday), and a thank-you email the same day that repeats it.' }
      ]
    },

    'bj-complaint': {
      facts: [
        ['さようでございますか', 'sayō de gozaimasu ka · polite “I see”; shows you are listening without agreeing to blame'],
        ['ご迷惑をおかけし…', 'apologises for the effect on the client, even before the cause is known'],
        ['折り返し orikaeshi', 'calling back; give a time (〇時までに) rather than “later”'],
        ['経緯・原因・対応・再発防止策', 'a common structure for a written apology or incident report'],
        ['上の者 ue no mono', 'what you call your own supervisor to a client, e.g. 上の者と相談いたします']
      ],
      pitfalls: [
        'Interrupting to defend your company before the client has finished.',
        'Guessing the cause on the phone (“maybe the carrier…”).',
        'Saying おっしゃる通りです (“you are right”) about blame before you have checked the facts.',
        'Promising a time you cannot keep — choose one you can beat.'
      ],
      uses: [
        'A wrong or late delivery, a billing error, a bug reported by a client.',
        'Escalation: if the problem is beyond your authority, tell the client you will consult your supervisor and when you will call back.',
        'Internal: report the call to your boss at once (ho-ren-so), before the client calls them.'
      ],
      interview: [
        { q: 'A client calls angry about a mistake. What are your first three moves?', a: 'Listen to the end with short aizuchi, apologise for the trouble (ご迷惑をおかけし申し訳ございません), and confirm the facts by repeating them back.' },
        { q: 'Why give a specific call-back time?', a: '“Soon” leaves the client waiting and anxious. A time like 15:00 is a small promise you can keep — or beat — which rebuilds trust.' }
      ]
    },

    'bj-deadline': {
      facts: [
        ['納期 nōki', 'delivery date / deadline; 納品 nōhin is the delivery itself'],
        ['人日 nin-nichi', 'person-days, the usual unit for effort in Japanese IT estimates'],
        ['大変申し上げにくいのですが', 'a strong cushion before unwelcome news'],
        ['〜していただくことは可能でしょうか', 'a soft way to ask whether something is possible'],
        ['【ご相談】', 'brackets in a subject line flag the purpose: ご相談 (consultation), ご確認 (please check), 至急 (urgent)']
      ],
      pitfalls: [
        'Telling the client before your own boss knows — they may hear two different stories.',
        'Waiting until the day before the deadline.',
        'Blaming the client’s change (“because you changed the spec…”) instead of stating facts.',
        'Bringing only a problem. Bring a new date and at least one option.'
      ],
      uses: [
        'Moving a delivery, a review date or a release.',
        'Asking a supplier for more time on your side, using the same structure.',
        'Change requests: pair the new date with the extra effort (人日) and, if needed, the cost.'
      ],
      interview: [
        { q: 'You will miss a deadline. Who do you tell first, and when?', a: 'My own manager first (相談), as soon as I know, then the client early — with the reason as facts, a new date and an option.' },
        { q: 'How do you ask a client for a new date politely?', a: '“大変申し上げにくいのですが… つきましては、納期を〇月〇日(〇)に変更していただくことは可能でしょうか.” — then offer an alternative and confirm by email.' }
      ]
    }
  });
})();
