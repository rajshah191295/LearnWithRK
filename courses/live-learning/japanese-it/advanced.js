/* Japanese for IT Work track — Advanced lessons (level 'adv'): estimates & schedules (見積もり),
 * asking about specs (確認事項), incidents & release notices (障害報告).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback. Effort, dates, weekdays, durations and
 * counts are computed from the fixed data next to each lesson, with checks that throw if they drift.
 * Japanese is shown with a Hepburn romaji reading (with macrons) and an English meaning. All sentences are
 * original; all people and companies (Hoshizora Systems, Kaede Logistics) are fictional.
 * CSS: advanced.css (every class and id prefixed jit-b-; shared styles are reused by realworld.js). */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'jit-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };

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

  var X = function (a) {
    var x = {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), c); else a.rm(px(k), c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      mood: function (k, m) { a.rm(px(k), P + 'hap ' + P + 'sad'); if (m) a.add(px(k), P + m); },
      flash: function (k) { a.flash(px(k)); },
      pos: function (k, left, top, w) { a.move(px(k), left, top); if (w) a.css(px(k), 'width', w + 'px'); },
      /* rows of a doc / list: show the first `n`, highlight the indexes in `hl` */
      rows: function (k, total, n, hl) {
        hl = [].concat(hl === undefined ? [] : hl);
        range(total).forEach(function (j) {
          x.on(k + '-' + j, P + 'off', j >= n);
          x.on(k + '-' + j, P + 'hl', hl.indexOf(j) !== -1);
        });
      },
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
    return x;
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="jit-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jit-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jit-b-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jit-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jit-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="jit-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jit-b-mo jit-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jit-b-mo jit-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jit-b-mo jit-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (k, x, y, name, role, cls) {
    return it(k, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'jit-b-fig ' + (cls || 'gray') + ' hidden' });
  };
  var bub = function (k, x, y, w, tail, cls) { return it(k, x, y, '', { w: w, cls: 'jit-b-bub jit-b-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* a key phrase: Japanese, romaji, English */
  var jp = function (j, r, e) {
    return '<span class="jit-b-jp">' + j + '</span>' + (r ? '<span class="jit-b-ro">' + r + '</span>' : '') + (e ? '<span class="jit-b-en">' + e + '</span>' : '');
  };
  var li = function (html, cls) { return '<div class="jit-b-li' + (cls ? ' jit-b-' + cls : '') + '">' + html + '</div>'; };
  var side = function (hd, body) { return '<div class="hd">' + hd + '</div>' + body; };
  /* a document: optional head + rows [jp, en]; row ids <k>-<j> */
  var doc = function (k, x, y, w, head, rows, cls) {
    return it(k, x, y, (head ? '<div class="jit-b-dh">' + head + '</div>' : '') + rows.map(function (r, j) {
      return '<div class="jit-b-dr" id="' + P + k + '-' + j + '"><span class="jit-b-dj">' + r[0] + '</span>' +
        (r[1] ? '<span class="jit-b-de">' + r[1] + '</span>' : '') + '</div>';
    }).join(''), { w: w, cls: 'jit-b-doc ' + (cls || '') + ' hidden' });
  };
  /* a station track: rows [jp, en, small]; ids <k><j> */
  var track = function (k, x, y, w, rows) {
    return it(k, x, y, rows.map(function (r, j) {
      return '<span id="' + P + k + j + '"><i></i><b>' + r[0] + '</b><em>' + r[1] + '</em>' + (r[2] ? '<small>' + r[2] + '</small>' : '') + '</span>';
    }).join(''), { w: w, cls: 'jit-b-track hidden' });
  };
  var trackSet = function (x, k, n, total) {
    range(total).forEach(function (j) { x.on(k + j, P + 'on', j < n); x.on(k + j, P + 'now', j === n - 1); });
  };

  /* dates */
  var WD = ['日', '月', '火', '水', '木', '金', '土'], WDE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var jd = function (d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日(' + WD[d.getDay()] + ')'; };
  var ed = function (d) { return WDE[d.getDay()] + ' ' + MON[d.getMonth()] + ' ' + d.getDate(); };
  var dayAdd = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var isBiz = function (d) { return d.getDay() > 0 && d.getDay() < 6; };
  /* the n-th business day, counting `start` as day 1 when it is a weekday */
  var nthBiz = function (start, n) {
    var d = start, c = 0;
    for (;;) { if (isBiz(d)) { c++; if (c === n) return d; } d = dayAdd(d, 1); }
  };
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };

  /* the cast (fictional) */
  var RAVI = ['Ravi', 'Hoshizora · engineer'], ISHI = ['Ishikawa', 'Kaede Logistics · client'];

  var S = [];

  /* ======================= 1. Estimates & schedules (見積もり) ======================= */
  var ES_TASKS = [
    ['詳細設計', 'shōsai sekkei', 'detailed design', 1.5],
    ['実装', 'jissō', 'build', 4],
    ['単体テスト', 'tantai tesuto', 'unit test', 2],
    ['結合テスト', 'ketsugō tesuto', 'integration test', 1.5],
    ['レビュー・修正', 'rebyū · shūsei', 'review & fixes', 1]
  ];
  var ES_BASE = sum(ES_TASKS.map(function (t) { return t[3]; }));
  var ES_PCT = 15, ES_BUF = r1(ES_BASE * ES_PCT / 100), ES_TOTAL = r1(ES_BASE + ES_BUF);
  var ES_DPM = 20;                                   /* person-days per person-month (a common rule; teams differ) */
  var ES_PM = r1(ES_TOTAL / ES_DPM);
  var ES_RANGE = [8, 14];                            /* the early rough estimate (概算) */
  var ES_CUT = 2;                                    /* person-days saved by trimming the output columns */
  var ES_START = new Date(2027, 2, 1), ES_DAYS = Math.ceil(ES_TOTAL), ES_END = nthBiz(ES_START, ES_DAYS);
  if (ES_BASE !== 10 || ES_BUF !== 1.5 || ES_TOTAL !== 11.5 || ES_PM !== 0.6 || ES_DAYS !== 12) throw new Error('estimates-ja: effort data');
  if (!(ES_TOTAL >= ES_RANGE[0] && ES_TOTAL <= ES_RANGE[1]) || r1(ES_TOTAL - ES_CUT) !== 9.5) throw new Error('estimates-ja: range data');
  if (ES_START.getDay() !== 1 || jd(ES_START) !== '3月1日(月)' || jd(ES_END) !== '3月16日(火)') throw new Error('estimates-ja: schedule data');
  var ES_START_JP = jd(ES_START), ES_END_JP = jd(ES_END);
  /* three working weeks for the calendar strip */
  var ES_CAL = [];
  (function () { var d = ES_START; while (ES_CAL.length < 15) { if (isBiz(d)) ES_CAL.push(d); d = dayAdd(d, 1); } })();
  var ES_WORK = ES_CAL.filter(function (d) { return d <= ES_END; }).length;
  if (ES_WORK !== ES_DAYS) throw new Error('estimates-ja: calendar');

  var esCode = [
    '# 見積もり mitsumori · an estimate',
    'お見積もりをお願いできますか',
    '',
    '# 概算 vs 詳細',
    '概算 gaisan · early, rough, give a range',
    '詳細見積もり · after the spec is fixed',
    '',
    '# Effort: 工数 kōsū',
    'Break the work into 工程 (phases)',
    '人日 ninnichi · one person, one day',
    '人月 ningetsu · often 20 人日 (check your team)',
    '予備 yobi · a contingency, said openly',
    '',
    '# Say what the number assumes',
    '前提条件 zentei jōken · assumptions',
    '〜を前提としております',
    '対象外 taishōgai · out of scope',
    '〜は今回の対象外とさせていただきます',
    '',
    '# Schedule: 営業日 eigyōbi',
    '着手 chakushu → 完了予定日 (with the weekday)',
    '',
    '# Sending it',
    'お見積もりを添付いたしましたので、ご査収ください',
    '',
    '# Asked to cut it?',
    'Trade scope, not quality: 〜を絞る案でしたら'
  ];
  var esAt = finder(esCode, 'estimates-ja');
  var ES_MAIL = [
    ['件名:【お見積もり】配送実績CSV出力機能の追加', 'subject: 【topic】 + the feature'],
    ['かえで物流株式会社 情報システム部 石川様', 'company · department · name + 様'],
    ['いつもお世話になっております。ホシゾラシステムズのラヴィです。', 'set opening + who you are'],
    ['標記の件、お見積もりを添付いたしましたので、ご査収ください。', '“about the above, the estimate is attached — please check it”'],
    ['工数:' + ES_TOTAL + '人日(予備を含む)/完了予定:' + ES_END_JP, 'effort incl. contingency · finish date with the weekday'],
    ['前提条件と対象外の項目は、添付資料の2ページに記載しております。', 'where the assumptions and exclusions are written'],
    ['ご不明な点がございましたら、お知らせください。', 'invite questions']
  ];
  var ES_MAX = 16, ES_W = 160;                      /* bar scale: 16 person-days = 160 px */
  var esBar = function (v) { return Math.round(v / ES_MAX * ES_W); };
  var esRx = function (v) { return Math.round(v / ES_MAX * 360); };   /* range line: 16 = 360 px */
  var ES_ROWS = ES_TASKS.concat([['予備 (' + ES_PCT + '%)', 'yobi', 'contingency', ES_BUF]]);
  var esBars = it('e1-bars', 24, 90, '<div class="jit-b-dh">工数 kōsū · effort in 人日 (person-days)</div>' + ES_ROWS.map(function (t, j) {
    return '<div class="jit-b-bar' + (j === ES_ROWS.length - 1 ? ' jit-b-buf' : '') + '" id="' + P + 'e1-bars-' + j + '"><span class="jit-b-blab">' + t[0] + '<small>' + t[1] + ' · ' + t[2] + '</small></span>' +
      '<span class="jit-b-bt"><i style="width:' + esBar(t[3]) + 'px"></i><b>' + t[3] + '</b></span></div>';
  }).join('') + '<div class="jit-b-bar jit-b-tot" id="' + P + 'e1-bars-' + ES_ROWS.length + '"><span class="jit-b-blab">合計 gōkei<small>total</small></span>' +
    '<span class="jit-b-bt"><b>' + ES_TOTAL + ' 人日 ≈ ' + ES_PM + ' 人月</b></span></div>', { w: 476, cls: 'jit-b-doc hidden' });
  var esRange = it('e1-range', 24, 100, '<div class="jit-b-dh">How sure is the number?</div>' +
    '<div class="jit-b-nl">' + range(ES_MAX / 2 + 1).map(function (k) {
      return '<span style="left:' + esRx(k * 2) + 'px">' + (k * 2) + '</span>';
    }).join('') +
    '<i class="jit-b-band" style="left:' + esRx(ES_RANGE[0]) + 'px;width:' + esRx(ES_RANGE[1] - ES_RANGE[0]) + 'px"><b>概算 ' + ES_RANGE[0] + '〜' + ES_RANGE[1] + '</b></i>' +
    '<i class="jit-b-pin" id="' + P + 'e1-pin" style="left:' + esRx(ES_TOTAL) + 'px"><b>詳細 ' + ES_TOTAL + '</b></i></div>' +
    '<div class="jit-b-nlc">人日 person-days</div>', { w: 476, cls: 'jit-b-doc hidden' });
  var esCal = it('e1-cal', 24, 124, '<div class="jit-b-dh">3 working weeks · 営業日 eigyōbi (Mon–Fri)</div><div class="jit-b-cal">' + ES_CAL.map(function (d, j) {
    var cls = d <= ES_END ? ' jit-b-work' : '';
    if (j === 0) cls += ' jit-b-start'; if (+d === +ES_END) cls += ' jit-b-end';
    return '<span class="' + cls + '"><em>' + WD[d.getDay()] + '</em><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b><small>' + (d <= ES_END ? (j + 1) : '') + '</small></span>';
  }).join('') + '</div>', { w: 752, cls: 'jit-b-doc hidden' });
  var ES_ALL = ['e1-strip', 'e1-me', 'e1-cli', 'e1-bm', 'e1-bc', 'e1-tip', 'e1-bars', 'e1-range', 'e1-cal', 'e1-mail', 'e1-side', 'e1-moral'];
  var esTalk = function (x, me, cli, tip, moods) {
    if (me) x.t('e1-bm', me);
    if (cli) x.t('e1-bc', cli);
    x.t('e1-tip', tip);
    x.mood('e1-me', moods[0]); x.mood('e1-cli', moods[1]);
    x.paint(ES_ALL, 'e1-me e1-cli e1-tip' + (me ? ' e1-bm' : '') + (cli ? ' e1-bc' : ''));
  };
  S.push({
    level: 'adv', id: 'estimates-ja', title: 'Estimates & Schedules (見積もり)', pillar: 'Estimates', file: 'estimate.md',
    tag: 'Give an estimate in <b>人日</b> with what it <b>assumes</b>, what it <b>excludes</b> and a finish date with the weekday.',
    code: esCode.join('\n'),
    html: it('e1-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      fig('e1-me', 96, 284, RAVI[0], RAVI[1], 'blue') +
      fig('e1-cli', 640, 284, ISHI[0], ISHI[1], 'purple jit-b-mgr') +
      bub('e1-bm', 24, 92, 372, 'bl', 'blue') +
      bub('e1-bc', 404, 92, 372, 'br', 'purple') +
      it('e1-tip', 214, 300, '', { w: 372, cls: 'jit-b-tip hidden' }) +
      esBars + esRange + esCal +
      doc('e1-mail', 24, 88, 500, 'To: ishikawa@kaede-butsuryu.example · 添付: 見積書_CSV出力.pdf', ES_MAIL) +
      it('e1-side', 540, 90, '', { w: 236, cls: 'card blue jit-b-side hidden' }) +
      moral('e1-moral', 'A number in 人日 + what it assumes + what it leaves out + a date with the weekday'),
    steps: [
      { line: esAt('# 見積もり', 'お見積もりを'), say: 'The client, <b>Ishikawa-sama</b> at Kaede Logistics, wants a new CSV export and asks Ravi for an <b>estimate</b> — a 見積もり.', run: function (a) {
        var x = X(a);
        esTalk(x, jp('承知いたしました。仕様を確認のうえ、お見積もりをお送りいたします。', 'shōchi itashimashita. shiyō o kakunin no ue, o-mitsumori o o-okuri itashimasu', '“Certainly. I’ll check the spec and send you an estimate.”'),
          jp('配送実績のCSV出力機能を追加したいのですが、お見積もりをお願いできますか。', 'haisō jisseki no CSV shutsuryoku kinō o tsuika shitai no desu ga, o-mitsumori o onegai dekimasu ka', '“We’d like to add a CSV export of delivery records. Could you give us an estimate?”'),
          '<b>見積もり</b> mitsumori = estimate (effort, schedule, often cost). お見積もり when it is for the client.', ['hap', null]);
      }, wait: 4400 },
      { line: esAt('概算 gaisan', '詳細見積もり'), say: 'Early on, the spec is not fixed, so give a <b>概算</b> (rough estimate) as a <b>range</b>. The 詳細 (detailed) estimate comes later.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('概算ですが、' + ES_RANGE[0] + '〜' + ES_RANGE[1] + '人日程度を想定しております。', 'gaisan desu ga, hachi kara jūyon ninnichi teido o sōtei shite orimasu', '“As a rough figure, we expect about 8 to 14 person-days.”'));
        x.on('e1-pin', P + 'off', true);
        x.t('e1-side', side('概算 vs 詳細', li(jp('概算 gaisan', '', 'early, rough — say it as a range')) + li(jp('詳細見積もり', 'shōsai mitsumori', 'after the spec is fixed — task by task')) + li('Say which one it is, every time. A 概算 quoted as a promise causes trouble later.', 'no')));
        x.paint(ES_ALL, 'e1-strip e1-range e1-side');
      }, wait: 4200 },
      { line: esAt('# Effort', 'Break the work'), say: 'For the detailed estimate, break the work into <b>工程</b> (phases) — design, build, tests, review — and size each one.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('工数 kōsū', '', 'effort: how many person-days the work takes'));
        x.rows('e1-bars', ES_ROWS.length + 1, ES_TASKS.length, []);
        x.t('e1-side', side('Why break it down?', li('Each line can be checked and discussed.') + li('Tests are visible: here <b>' + (ES_TASKS[2][3] + ES_TASKS[3][3]) + ' of ' + ES_BASE + '</b> person-days.') + li('A missing phase is easy to spot.')));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4000 },
      { line: esAt('人日 ninnichi', '人月 ningetsu', '予備 yobi'), say: 'The tasks add up to ' + ES_BASE + ' 人日. Add a <b>予備</b> (contingency) of ' + ES_PCT + '% and say so openly: ' + ES_TOTAL + ' 人日, about ' + ES_PM + ' 人月.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('予備として' + ES_PCT + '%を含めております。', 'yobi to shite jūgo pāsento o fukumete orimasu', '“We have included 15% as contingency.”'));
        x.rows('e1-bars', ES_ROWS.length + 1, ES_ROWS.length + 1, [ES_ROWS.length - 1, ES_ROWS.length]);
        x.t('e1-side', side('Units', li(jp('人日 ninnichi', '', '1 person × 1 day')) + li(jp('人月 ningetsu', '', '1 person × 1 month — often 20 人日')) + li(ES_TOTAL + ' ÷ ' + ES_DPM + ' = <b>' + ES_PM + ' 人月</b> (rounded)') + li('Check your team’s rule: some use 20, some 21 days.', 'no')));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4400 },
      { line: esAt('前提条件 zentei', '〜を前提と'), say: 'A number means nothing without its <b>前提条件</b> (assumptions). Write them down with 〜を前提としております.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('前提条件 zentei jōken', '', 'the assumptions the estimate depends on'));
        x.rows('e1-bars', ES_ROWS.length + 1, ES_ROWS.length + 1, []);
        x.t('e1-side', side('前提条件', li(jp('出力項目は、現在の一覧画面と同じであることを前提としております。', 'shutsuryoku kōmoku wa, genzai no ichiran gamen to onaji de aru koto o zentei to shite orimasu', '“We assume the output columns match the current list screen.”')) + li(jp('仕様確定後の着手を前提としております。', 'shiyō kakutei-go no chakushu o zentei to shite orimasu', '“We assume work starts after the spec is fixed.”'))));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4800 },
      { line: esAt('対象外 taishōgai', '今回の対象外'), say: 'Then name what is <b>not</b> included — <b>対象外</b>. It prevents the classic “I thought that was in the price”.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('対象外 taishōgai', '', 'out of scope — not in this estimate'));
        x.t('e1-side', side('対象外', li(jp('Excel形式での出力は、今回の対象外とさせていただきます。', 'Ekuseru keishiki de no shutsuryoku wa, konkai no taishōgai to sasete itadakimasu', '“Export in Excel format is out of scope this time.”')) + li('今回 konkai (this time) leaves the door open for later.') + li('Polite, firm: 〜とさせていただきます', 'yes')));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4400 },
      { line: esAt('# Schedule', '着手 chakushu'), say: 'Turn effort into a schedule in <b>営業日</b> (business days). One person, ' + ES_DAYS + ' working days: start ' + ed(ES_START) + ', finish ' + ed(ES_END) + '.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp(ES_START_JP + 'に着手し、' + ES_END_JP + 'の完了を予定しております。', 'sangatsu tsuitachi (getsu) ni chakushu shi, sangatsu jūroku-nichi (ka) no kanryō o yotei shite orimasu', '“We plan to start on Mon Mar 1 and finish on Tue Mar 16.”'));
        x.paint(ES_ALL, 'e1-strip e1-cal');
      }, wait: 4600 },
      { line: esAt('# Sending it', '添付いたしましたので'), say: 'Send it by email: the effort, the finish date with its weekday, and where the assumptions are written.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('ご査収ください', 'go-sashū kudasai', '“please check and accept (the attachment)”'));
        x.rows('e1-mail', ES_MAIL.length, ES_MAIL.length, [3, 4, 5]);
        x.t('e1-side', side('Checklist', li('Effort with 予備 stated', 'yes') + li('Finish date + weekday', 'yes') + li('前提条件 and 対象外 written', 'yes') + li('Estimate file name says what it is')));
        x.paint(ES_ALL, 'e1-strip e1-mail e1-side');
      }, wait: 4600 },
      { line: esAt('# Asked to cut', 'Trade scope'), say: 'Asked to go lower? Don’t cut the tests. Offer a <b>smaller scope</b> instead: ' + ES_TOTAL + ' → ' + r1(ES_TOTAL - ES_CUT) + ' 人日.', run: function (a) {
        var x = X(a);
        esTalk(x, jp('テストを減らすことはおすすめできませんが、出力項目を絞る案でしたら、' + ES_CUT + '人日ほど削減できます。', 'tesuto o herasu koto wa osusume dekimasen ga, shutsuryoku kōmoku o shiboru an deshitara, ni-ninnichi hodo sakugen dekimasu', '“I can’t recommend fewer tests, but if we trim the output columns we can save about 2 person-days.”'),
          jp('もう少し工数を抑えられませんか。', 'mō sukoshi kōsū o osaeraremasen ka', '“Could you bring the effort down a little?”'),
          ES_TOTAL + ' → <b>' + r1(ES_TOTAL - ES_CUT) + ' 人日</b> by changing what is built, not how well.', ['hap', 'hap']);
        a.show(px('e1-moral'));
      }, wait: 5000 }
    ]
  });

  /* ======================= 2. Asking about specs (確認事項) ======================= */
  var SQ_DUE = new Date(2027, 2, 5);
  if (jd(SQ_DUE) !== '3月5日(金)') throw new Error('spec-questions: date data');
  var SQ_DUE_JP = jd(SQ_DUE);
  var SQ_SPEC = [
    ['3.4 出荷日で検索できること。 <i class="jit-b-q">①</i>', 'search by shipping date — one day, or a range?'],
    ['3.4 検索結果は一覧で表示する(最大50件)。 <i class="jit-b-q">②</i> <i class="jit-b-q">④</i>', 'results in a list (max 50) — and when nothing is found?'],
    ['3.6 権限のないユーザーは利用できないこと。 <i class="jit-b-q">③</i>', 'users without permission cannot use it — hide it, or show an error?'],
    ['5.2 性能:一覧は最大100件まで表示する。 <i class="jit-b-q">④</i>', 'performance: the list shows up to 100 — 50 or 100?']
  ];
  /* QA rows: no, place, question, our assumption, status key */
  var SQ_QA = [
    ['1', '3.4', '出荷日は期間指定か', '期間(開始日〜終了日)', 'ans'],
    ['2', '3.4', '0件のときの表示', '「該当データはありません」', 'open'],
    ['3', '3.6', '権限なしの場合の動作', 'A案:メニュー非表示', 'ans'],
    ['4', '3.4/5.2', '一覧の最大件数', '100件', 'closed']
  ];
  var SQ_ST = { open: ['未回答', 'mikaitō · open', 'red'], ans: ['回答済', 'kaitōzumi · answered', 'blue'], closed: ['クローズ', 'kurōzu · closed', 'green'] };
  var SQ_COUNT = {};
  SQ_QA.forEach(function (r) { SQ_COUNT[r[4]] = (SQ_COUNT[r[4]] || 0) + 1; });
  if (SQ_COUNT.open !== 1 || SQ_COUNT.ans !== 2 || SQ_COUNT.closed !== 1 || SQ_QA.length !== 4) throw new Error('spec-questions: QA data');
  var sqCode = [
    '# 確認事項 kakunin jikō · points to confirm',
    '仕様について、何点か確認させてください',
    '- One question per row; quote the section',
    '',
    '# Four kinds of question',
    '① 〜という理解でよろしいでしょうか (check)',
    '② 〜の場合、どのような動作を想定されていますか',
    '③ A案とB案のどちらがよろしいでしょうか',
    '   + 弊社としてはA案を推奨いたします',
    '④ 3.4節では〜、5.2節では〜となっております',
    '✗ 仕様書が間違っています · blames, no question',
    '',
    '# The list: 確認事項一覧 / QA表',
    'No · 箇所 · 確認内容 · 当方の想定 · 期限 · 状態',
    '',
    '# Ask for a date; say how you will proceed',
    '〜までにご回答いただけますと幸いです',
    'ご回答をいただくまでは、〜で進めます',
    '',
    '# Track it',
    '未回答 → 回答済 → クローズ (spec updated)'
  ];
  var sqAt = finder(sqCode, 'spec-questions');
  var SQ_ALL = ['e2-strip', 'e2-spec', 'e2-side', 'e2-qa', 'e2-tally', 'e2-note', 'e2-moral'];
  var sqQa = it('e2-qa', 24, 80, '<div class="jit-b-qa">' +
    '<div class="jit-b-qh"><span>No</span><span>箇所<small>place</small></span><span>確認内容<small>question</small></span><span>当方の想定<small>our assumption</small></span><span>期限<small>by</small></span><span>状態<small>status</small></span></div>' +
    SQ_QA.map(function (r, j) {
      return '<div class="jit-b-qr" id="' + P + 'e2-qa-' + j + '"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span><span>' +
        (SQ_DUE.getMonth() + 1) + '/' + SQ_DUE.getDate() + '(' + WD[SQ_DUE.getDay()] + ')</span><span><i class="jit-b-st ' + SQ_ST[r[4]][2] + '" id="' + P + 'e2-st' + j + '">' + SQ_ST[r[4]][0] + '</i></span></div>';
    }).join('') + '</div>', { w: 752, cls: 'jit-b-doc jit-b-qadoc hidden' });
  var sqTally = it('e2-tally', 24, 332, '<div class="jit-b-tally">' + ['open', 'ans', 'closed'].map(function (k) {
    return '<span class="' + SQ_ST[k][2] + '"><b>' + SQ_COUNT[k] + '</b> ' + SQ_ST[k][0] + '<small>' + SQ_ST[k][1] + '</small></span>';
  }).join('') + '</div>', { w: 480, cls: 'jit-b-plain hidden' });
  var sqSpec = function (x, hl, strip, sideHtml) {
    x.t('e2-strip', strip);
    x.rows('e2-spec', SQ_SPEC.length, SQ_SPEC.length, hl);
    x.t('e2-side', sideHtml);
    x.paint(SQ_ALL, 'e2-strip e2-spec e2-side');
  };
  S.push({
    level: 'adv', id: 'spec-questions', title: 'Asking about Specs (確認事項)', pillar: 'Specs', file: 'qa-list.md',
    tag: 'Turn unclear spec lines into <b>closed, numbered questions</b> with your own assumption, a reply date and a status.',
    code: sqCode.join('\n'),
    html: it('e2-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      doc('e2-spec', 24, 80, 420, '仕様書 v1.2 · 配送検索画面 <small>shiyōsho · delivery search screen</small>', SQ_SPEC, 'jit-b-specdoc') +
      it('e2-side', 460, 80, '', { w: 316, cls: 'card purple jit-b-side hidden' }) +
      sqQa + sqTally +
      it('e2-note', 24, 332, '', { w: 752, cls: 'jit-b-tip hidden' }) +
      moral('e2-moral', 'Closed questions, one per row, with your assumption, a reply date — and a status you keep up to date'),
    steps: [
      { line: sqAt('# 確認事項', '仕様について'), say: 'Ravi reads the spec for the delivery search screen and finds <b>four unclear points</b>. Asking early is cheaper than guessing.', run: function (a) {
        sqSpec(X(a), [], jp('仕様について、何点か確認させてください。', 'shiyō ni tsuite, nanten ka kakunin sasete kudasai', '“Let me confirm a few points about the spec.”'),
          side('確認事項 kakunin jikō', li('Points that must be confirmed before building.') + li('Japanese projects often keep them in a shared list (QA表) that both sides update.') + li('Asking is part of the job — not a sign of weakness.', 'yes')));
      }, wait: 4400 },
      { line: sqAt('- One question'), say: 'Rules for every question: <b>one per row</b>, quote the <b>section</b>, and make it easy to answer with yes / no or A / B.', run: function (a) {
        sqSpec(X(a), [0, 1, 2, 3], jp('3.4節について', 'san-ten-yon setsu ni tsuite', '“About section 3.4 …” — always say where'),
          side('Good questions', li('One point per question') + li('Quote the section: 3.4節, p.12') + li('Closed: yes/no, or A or B', 'yes') + li('✗ “Please explain the search screen.” — too open', 'no')));
      }, wait: 4200 },
      { line: sqAt('① 〜という理解'), say: '<b>①</b> Check your understanding: “I understand it as a <b>date range</b> — is that right?” The client only needs to say yes.', run: function (a) {
        sqSpec(X(a), [0], jp('〜という理解でよろしいでしょうか', 'to iu rikai de yoroshii deshō ka', '“Is it right to understand it as …?”'),
          side('① Check understanding', li(jp('出荷日の検索は、期間(開始日〜終了日)での指定という理解でよろしいでしょうか。', 'shukkabi no kensaku wa, kikan (kaishibi kara shūryōbi) de no shitei to iu rikai de yoroshii deshō ka', '“We understand the shipping-date search as a range (start to end date). Is that right?”'))));
      }, wait: 4800 },
      { line: sqAt('② 〜の場合'), say: '<b>②</b> Ask about a case the spec forgot: “If there are <b>zero results</b>, what should the screen show?”', run: function (a) {
        sqSpec(X(a), [1], jp('〜の場合', 'no baai', '“in the case of …” — ask about edge cases'),
          side('② Edge case', li(jp('検索結果が0件の場合、どのような表示を想定されていますか。', 'kensaku kekka ga zero-ken no baai, dono yō na hyōji o sōtei sarete imasu ka', '“If the search finds nothing, what display do you have in mind?”')) + li('Also: errors, empty input, very large data, time-outs.')));
      }, wait: 4600 },
      { line: sqAt('③ A案とB案', '+ 弊社としては'), say: '<b>③</b> Offer <b>options</b> and recommend one. It is faster for the client to choose than to design.', run: function (a) {
        sqSpec(X(a), [2], jp('A案とB案のどちらがよろしいでしょうか', 'A-an to B-an no dochira ga yoroshii deshō ka', '“Which do you prefer, option A or option B?”'),
          side('③ Options + a recommendation', li(jp('A案:メニューを非表示にする', 'A-an: menyū o hihyōji ni suru', 'option A: hide the menu')) + li(jp('B案:エラーメッセージを表示する', 'B-an: erā messēji o hyōji suru', 'option B: show an error message')) + li(jp('弊社としてはA案を推奨いたします。', 'heisha to shite wa A-an o suishō itashimasu', '“We recommend option A.”'), 'yes')));
      }, wait: 4800 },
      { line: sqAt('④ 3.4節', '✗ 仕様書が'), say: '<b>④</b> Two sections disagree (50 vs 100). Quote <b>both</b> and ask which is right — never “the spec is wrong”.', run: function (a) {
        sqSpec(X(a), [1, 3], jp('どちらが正しいでしょうか', 'dochira ga tadashii deshō ka', '“Which one is correct?”'),
          side('④ A contradiction', li(jp('一覧の最大件数について、3.4節では50件、5.2節では100件となっております。どちらが正しいでしょうか。', 'ichiran no saidai kensū ni tsuite, san-ten-yon setsu de wa gojukken, go-ten-ni setsu de wa hyakken to natte orimasu. dochira ga tadashii deshō ka', '“On the list’s maximum: 3.4 says 50, 5.2 says 100. Which is correct?”')) + li('✗ 仕様書が間違っています — sounds like blame', 'no')));
      }, wait: 5000 },
      { line: sqAt('# The list', 'No · 箇所'), say: 'Put the questions in a <b>QA表</b>: number, place, question, <b>your assumption</b>, reply date and status.', run: function (a) {
        var x = X(a);
        x.t('e2-strip', jp('確認事項一覧 kakunin jikō ichiran', '', 'the QA list — one row per question'));
        x.rows('e2-qa', SQ_QA.length, SQ_QA.length, []);
        SQ_QA.forEach(function (r, j) { x.tone('e2-st' + j, 'red'); x.t('e2-st' + j, SQ_ST.open[0]); });
        x.paint(SQ_ALL, 'e2-strip e2-qa');
      }, wait: 4400 },
      { line: sqAt('〜までにご回答', 'ご回答をいただくまでは'), say: 'Ask for answers by a date — with the weekday — and say how you will proceed <b>until then</b>, so work does not stop.', run: function (a) {
        var x = X(a);
        x.t('e2-strip', jp(SQ_DUE_JP + 'までにご回答いただけますと幸いです。', 'sangatsu itsuka (kin) made ni go-kaitō itadakemasu to saiwai desu', '“We would be grateful for your answers by Fri Mar 5.”'));
        x.rows('e2-qa', SQ_QA.length, SQ_QA.length, [0, 1, 2, 3]);
        SQ_QA.forEach(function (r, j) { x.tone('e2-st' + j, 'red'); x.t('e2-st' + j, SQ_ST.open[0]); });
        x.t('e2-note', '<b>Keep moving</b> · ' + jp('ご回答をいただくまでは、A案で進めさせていただきます。', 'go-kaitō o itadaku made wa, A-an de susumesasete itadakimasu', '“Until we hear from you, we will proceed with option A.”'));
        x.paint(SQ_ALL, 'e2-strip e2-qa e2-note');
      }, wait: 4800 },
      { line: sqAt('# Track it', '未回答 →'), say: 'Keep the status current. Today: ' + SQ_COUNT.ans + ' answered, ' + SQ_COUNT.closed + ' closed (the spec is updated), ' + SQ_COUNT.open + ' still open — chase that one.', run: function (a) {
        var x = X(a);
        x.t('e2-strip', jp('仕様書に反映しました', 'shiyōsho ni han’ei shimashita', '“We have reflected it in the spec.” → クローズ'));
        x.rows('e2-qa', SQ_QA.length, SQ_QA.length, [1]);
        SQ_QA.forEach(function (r, j) { x.tone('e2-st' + j, SQ_ST[r[4]][2]); x.t('e2-st' + j, SQ_ST[r[4]][0]); });
        x.paint(SQ_ALL, 'e2-strip e2-qa e2-tally e2-moral');
      }, wait: 5000 }
    ]
  });

  /* ======================= 3. Incidents & releases (障害報告) ======================= */
  var IR_DAY = new Date(2027, 2, 17), IR_FROM = '22:00', IR_TO = '23:30';
  var IR_STOP = mins(IR_TO) - mins(IR_FROM);
  if (IR_DAY.getDay() !== 3 || jd(IR_DAY) !== '3月17日(水)' || IR_STOP !== 90) throw new Error('incident-reports: release data');
  var IR_NEXT = dayAdd(IR_DAY, 1);
  var IR_TL = [
    ['発生', 'hassei · occurs', '08:50'], ['検知', 'kenchi · detected', '09:05'], ['第一報', 'dai-ippō · 1st report', '09:20'],
    ['暫定対応', 'zantei taiō · workaround', '09:50'], ['復旧', 'fukkyū · recovered', '10:10'], ['恒久対応', 'kōkyū taiō · real fix', 'later']
  ];
  var IR_DETECT = mins(IR_TL[1][2]) - mins(IR_TL[0][2]), IR_REPORT = mins(IR_TL[2][2]) - mins(IR_TL[1][2]);
  var IR_IMPACT = mins(IR_TL[4][2]) - mins(IR_TL[0][2]);
  if (IR_DETECT !== 15 || IR_REPORT !== 15 || IR_IMPACT !== 80) throw new Error('incident-reports: timeline data');
  (function () { for (var k = 1; k < 5; k++) if (mins(IR_TL[k][2]) <= mins(IR_TL[k - 1][2])) throw new Error('incident-reports: times out of order'); })();
  var irCode = [
    '# Release notice リリースのお知らせ',
    'Date + weekday · time · what changes',
    'Impact: 計画停止 keikaku teishi (planned stop)',
    'お問い合わせ先 · who to contact',
    '',
    '# Before you release',
    '検証環境 kenshō kankyō · staging',
    '本番環境 honban kankyō · production',
    '切り戻し kirimodoshi · the rollback plan',
    '',
    '# 障害 shōgai · an incident (service hit now)',
    '発生 → 検知 → 第一報 → 暫定対応 → 復旧',
    '事象 jishō · what users see',
    '影響範囲 eikyō han’i · who / what is hit',
    '',
    '# Facts vs guesses',
    '原因は調査中です · cause under investigation',
    '〜の可能性がございます · it may be …',
    '✗ たぶん大丈夫です · unchecked comfort',
    '',
    '# Two kinds of fix',
    '暫定対応 zantei taiō · quick, stops the harm',
    '恒久対応 kōkyū taiō · removes the cause',
    '',
    '# Recovery and after',
    '〜時〜分に復旧いたしました',
    '障害報告書 · 原因 · 対応 · 再発防止策'
  ];
  var irAt = finder(irCode, 'incident-reports');
  var IR_NOTICE = [
    ['件名:【リリースのお知らせ】' + jd(IR_DAY) + ' 配送管理システム', 'subject: 【release notice】 + date + system'],
    ['日時:' + jd(IR_DAY) + ' ' + IR_FROM + '〜' + IR_TO, 'date with the weekday · time window'],
    ['内容:配送検索画面の改善(検索条件の追加)', 'what changes, in one line'],
    ['影響:作業中(約' + IR_STOP + '分間)は、システムをご利用いただけません。', 'impact: “the system cannot be used during the work (about 90 min)”'],
    ['お問い合わせ先:ホシゾラシステムズ 運用窓口', 'who to contact if something looks wrong']
  ];
  var IR_ENV = [['開発環境', 'kaihatsu kankyō', 'development', 'gray'], ['検証環境', 'kenshō kankyō', 'staging · tested ✓', 'blue'], ['本番環境', 'honban kankyō', 'production', 'green']];
  var irEnv = it('e3-env', 24, 84, '<div class="jit-b-env">' + IR_ENV.map(function (e, j) {
    return (j ? '<b class="jit-b-arr">→</b>' : '') + '<span class="' + e[3] + '"><b>' + e[0] + '</b><em>' + e[1] + '</em><small>' + e[2] + '</small></span>';
  }).join('') + '</div><div class="jit-b-back" id="' + P + 'e3-back">↩ 切り戻し kirimodoshi · back to the previous version if it fails</div>', { w: 752, cls: 'jit-b-plain hidden' });
  var IR_ALL = ['e3-strip', 'e3-notice', 'e3-env', 'e3-tl', 'e3-side', 'e3-left', 'e3-moral'];
  var irInc = function (x, n, strip, left, sideHtml, extra) {
    trackSet(x, 'e3-tl', n, IR_TL.length);
    x.t('e3-strip', strip);
    if (left) x.t('e3-left', left);
    x.t('e3-side', sideHtml);
    x.paint(IR_ALL, 'e3-tl e3-strip e3-side' + (left ? ' e3-left' : '') + (extra ? ' ' + extra : ''));
    x.pos('e3-side', 460, 176, 316);
  };
  S.push({
    level: 'adv', id: 'incident-reports', title: 'Incidents & Releases (障害報告)', pillar: 'Operations', file: 'release-incident.md',
    tag: 'Announce a release clearly, then — if it breaks — report <b>facts</b>, <b>impact</b> and the <b>next update time</b>.',
    code: irCode.join('\n'),
    html: it('e3-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      doc('e3-notice', 24, 80, 500, 'To: かえで物流 各拠点ご担当者様 · From: ホシゾラシステムズ', IR_NOTICE) +
      irEnv +
      track('e3-tl', 24, 84, 752, IR_TL) +
      it('e3-left', 24, 176, '', { w: 420, cls: 'card gray jit-b-side hidden' }) +
      it('e3-side', 460, 176, '', { w: 316, cls: 'card purple jit-b-side hidden' }) +
      moral('e3-moral', 'Announce with date, time and impact; report facts, scope and the time of the next update'),
    steps: [
      { line: irAt('# Release notice', 'Date + weekday'), say: 'A release starts with a clear <b>notice</b>: date with the weekday, time window and what changes.', run: function (a) {
        var x = X(a);
        x.t('e3-strip', jp('リリースのお知らせ', 'rirīsu no oshirase', 'release notice'));
        x.rows('e3-notice', IR_NOTICE.length, IR_NOTICE.length, [0, 1, 2]);
        x.t('e3-side', side('Why so plain?', li('Readers are often non-IT staff at each site.') + li('Date + weekday + 24-hour time leaves no doubt.') + li('One line on what changes is enough.')));
        x.paint(IR_ALL, 'e3-strip e3-notice e3-side');
        x.pos('e3-side', 540, 80, 236);
      }, wait: 4400 },
      { line: irAt('Impact: 計画停止', 'お問い合わせ先'), say: 'Say the <b>impact</b> in the users’ words: the system stops for about ' + IR_STOP + ' minutes. That is a <b>計画停止</b> (planned stop).', run: function (a) {
        var x = X(a);
        x.t('e3-strip', jp('作業中(約' + IR_STOP + '分間)は、システムをご利用いただけません。', 'sagyō-chū (yaku kyūjuppun-kan) wa, shisutemu o go-riyō itadakemasen', '“The system cannot be used during the work (about 90 minutes).”'));
        x.rows('e3-notice', IR_NOTICE.length, IR_NOTICE.length, [3, 4]);
        x.t('e3-side', side('Impact', li(IR_FROM + '–' + IR_TO + ' = <b>' + IR_STOP + ' min</b>') + li(jp('計画停止', 'keikaku teishi', 'planned downtime')) + li(jp('ご不便をおかけしますが、よろしくお願いいたします。', 'go-fuben o okake shimasu ga, yoroshiku onegai itashimasu', '“Sorry for the inconvenience; thank you for your understanding.”'))));
        x.paint(IR_ALL, 'e3-strip e3-notice e3-side');
        x.pos('e3-side', 540, 80, 236);
      }, wait: 4600 },
      { line: irAt('検証環境', '本番環境', '切り戻し kirimodoshi'), say: 'Tested on <b>検証環境</b> (staging), released to <b>本番環境</b> (production) — with a <b>切り戻し</b> (rollback) plan ready.', run: function (a) {
        var x = X(a);
        x.t('e3-strip', jp('問題が発生した場合は、切り戻しを実施いたします。', 'mondai ga hassei shita baai wa, kirimodoshi o jisshi itashimasu', '“If a problem occurs, we will roll back.”'));
        x.t('e3-side', side('リリース判定 · go / no-go', li('Tests on staging passed?') + li('Rollback steps written and timed?') + li('Who decides, who is on call?')));
        x.paint(IR_ALL, 'e3-strip e3-env e3-side');
        x.pos('e3-side', 24, 232, 420);
      }, wait: 4600 },
      { line: irAt('# 障害 shōgai', '発生 → 検知'), say: 'Next morning, ' + ed(IR_NEXT) + ': search is very slow at every site. That is a <b>障害</b> — the service is hit <i>now</i>, not just a bug in a ticket.', run: function (a) {
        irInc(X(a), 2, jp('障害が発生しております', 'shōgai ga hassei shite orimasu', '“An incident is occurring.”'),
          side('障害 vs 不具合', li(jp('障害 shōgai', '', 'users are affected now (outage, slowness)')) + li(jp('不具合 fuguai', '', 'a defect in the product — may not hurt anyone yet'))),
          side('The timeline', li('発生 ' + IR_TL[0][2] + ' → 検知 ' + IR_TL[1][2] + ' (' + IR_DETECT + ' min to notice)') + li('Every step gets a time — you will need them for the report.')));
      }, wait: 4600 },
      { line: irAt('事象 jishō', '影響範囲'), say: 'The first report, ' + IR_REPORT + ' minutes after detection, gives the <b>事象</b> (what users see) and the <b>影響範囲</b> (scope) — including what still works.', run: function (a) {
        irInc(X(a), 3, jp('第一報 dai-ippō', '', 'the first report — fast beats complete'),
          side('事象 · what users see', li(jp('全拠点で、配送検索に30秒以上かかる事象が発生しております。', 'zen-kyoten de, haisō kensaku ni sanjū-byō ijō kakaru jishō ga hassei shite orimasu', '“At all sites, delivery search is taking over 30 seconds.”'))),
          side('影響範囲 · scope', li('全拠点 · all sites') + li('検索画面のみ · search screen only') + li('登録・出力は影響なし · entry and printing OK', 'yes')));
      }, wait: 5000 },
      { line: irAt('# Facts vs', '原因は調査中', '〜の可能性', '✗ たぶん'), say: 'Keep <b>facts</b> and <b>guesses</b> apart. “Under investigation” is a fine answer; a cheerful guess is not.', run: function (a) {
        irInc(X(a), 3, jp('原因は調査中です。', 'gen’in wa chōsa-chū desu', '“The cause is under investigation.”'),
          side('✓ Say', li(jp('昨夜のリリースとの関連を確認しております。', 'sakuya no rirīsu to no kanren o kakunin shite orimasu', '“We are checking the link to last night’s release.”'), 'yes') + li(jp('検索条件の変更による可能性がございます。', 'kensaku jōken no henkō ni yoru kanōsei ga gozaimasu', '“It may be caused by the search-condition change.”'), 'yes')),
          side('✗ Avoid', li('たぶん大丈夫です · “probably fine”', 'no') + li('すぐ直ります · “it’ll be fixed soon” (no time given)', 'no') + li('Give the next update time instead: 10時までにご報告します')));
      }, wait: 5000 },
      { line: irAt('暫定対応 zantei', '恒久対応 kōkyū'), say: 'Two kinds of fix. <b>暫定対応</b> stops the harm now (roll back); <b>恒久対応</b> removes the cause (add the missing index, release again).', run: function (a) {
        irInc(X(a), 4, jp('暫定対応として、切り戻しを実施いたしました。', 'zantei taiō to shite, kirimodoshi o jisshi itashimashita', '“As a workaround, we rolled back.”'),
          side('暫定対応 · ' + IR_TL[3][2], li('Roll back to the previous version') + li('Fast; the new feature is gone for now')),
          side('恒久対応 · later', li('Add the missing database index') + li('Test on staging, then release again') + li('Planned date goes in the report')));
      }, wait: 4800 },
      { line: irAt('# Recovery', '〜時〜分に復旧'), say: 'Report recovery with the exact time and the total impact: ' + IR_TL[0][2] + ' to ' + IR_TL[4][2] + ' = <b>' + IR_IMPACT + ' minutes</b>.', run: function (a) {
        irInc(X(a), 5, jp('10時10分に復旧いたしました。', 'jū-ji juppun ni fukkyū itashimashita', '“Service was restored at 10:10.”'),
          side('Numbers for the report', li('発生 → 検知: <b>' + IR_DETECT + ' min</b>') + li('検知 → 第一報: <b>' + IR_REPORT + ' min</b>') + li('影響時間 (impact): <b>' + IR_IMPACT + ' min</b>')),
          side('復旧報告 · recovery report', li(jp('現在、全拠点で正常に検索できることを確認しております。', 'genzai, zen-kyoten de seijō ni kensaku dekiru koto o kakunin shite orimasu', '“We have confirmed search works normally at all sites.”'))));
      }, wait: 4800 },
      { line: irAt('障害報告書'), say: 'Afterwards comes the <b>障害報告書</b> (incident report): cause, actions and <b>再発防止策</b> — the case lesson walks through one in full.', run: function (a) {
        irInc(X(a), 6, jp('障害報告書 shōgai hōkokusho', '', 'the written incident report'),
          side('Sections', li('概要 · 発生/復旧日時 · 影響範囲') + li('原因 gen’in · cause') + li('対応内容 · what was done') + li('再発防止策 saihatsu bōshi-saku · prevention')),
          side('Vocabulary', li(jp('障害 · 事象 · 影響範囲', '', 'incident · symptom · scope')) + li(jp('暫定 · 恒久 · 復旧', '', 'workaround · permanent · recovered')) + li(jp('切り戻し', 'kirimodoshi', 'rollback'))), 'e3-moral');
      }, wait: 5000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'estimates-ja': {
      facts: [
        ['見積もり mitsumori', 'an estimate of effort, schedule and often cost; お見積もり when you give it to a client; 見積書 is the document'],
        ['人日 / 人月', 'person-day / person-month; many teams count 1 人月 as about 20 人日, but the rule differs — always state it'],
        ['概算 vs 詳細', 'a rough early figure (best as a range) vs a task-by-task estimate after the spec is fixed'],
        ['前提条件 / 対象外', 'what the number assumes, and what it leaves out; both belong in the estimate document'],
        ['Different angle', 'the business-japanese track covers asking to move a deadline; this lesson is about building and presenting the estimate itself']
      ],
      pitfalls: [
        'Giving a single number for a 概算 — it will be remembered as a promise.',
        'Hiding contingency inside tasks instead of naming 予備 openly.',
        'Cutting test effort when asked for a lower number.',
        'Writing a finish date without the weekday, or in calendar days when the team counts 営業日.'
      ],
      uses: [
        'Answering a client’s request for a small enhancement (追加開発).',
        'A change request: the same parts — 工数, 前提条件, 対象外, schedule — appear in its impact analysis.',
        'Internal planning: the same breakdown becomes your WBS and progress baseline.'
      ],
      interview: [
        { q: 'A client asks “how long?” in a meeting, before the spec is fixed. What do you say?', a: 'Give a 概算 as a range and say it is rough: 「概算ですが、8〜14人日程度を想定しております。仕様確定後に詳細なお見積もりをお送りします。」' },
        { q: 'The client asks you to reduce the estimate. How do you respond?', a: 'Keep quality work (tests, review) and offer a scope option: 「〜を絞る案でしたら、〇人日ほど削減できます。」' }
      ]
    },
    'spec-questions': {
      facts: [
        ['確認事項', 'points to confirm; often kept in a shared 確認事項一覧 or QA表 (Q&A sheet) that both sides update'],
        ['〜という理解でよろしいでしょうか', 'the standard way to check your understanding politely'],
        ['当方の想定', 'your own assumption, written next to the question so the client can simply agree'],
        ['Status words', '未回答 (open) → 回答済 (answered) → クローズ (closed, the spec is updated)'],
        ['Different angle', 'reading a 仕様書 is in the core lesson; this one is about writing the questions and running the list']
      ],
      pitfalls: [
        'Open questions (“please explain the screen”) that take the client an hour to answer.',
        'Several questions in one row — only one gets answered.',
        'Saying 仕様書が間違っています instead of quoting both places and asking which is right.',
        'Stopping work while waiting, instead of stating a working assumption.'
      ],
      uses: [
        'Before basic or detailed design, after the first read of the spec.',
        'In a weekly meeting (定例): go through the open rows only.',
        'Before testing: confirm expected results for edge cases.'
      ],
      interview: [
        { q: 'Two sections of the spec disagree. How do you ask?', a: 'Quote both and ask which is correct: 「3.4節では50件、5.2節では100件となっております。どちらが正しいでしょうか。」 No blame.' },
        { q: 'The client has not answered by the date. What now?', a: 'Proceed with the stated assumption, mention it in the progress report, and send a polite reminder with a new date.' }
      ]
    },
    'incident-reports': {
      facts: [
        ['障害 vs 不具合', '障害: users are affected now (outage, slowness, failures); 不具合: a defect in the product'],
        ['第一報', 'the first report — sent fast, with facts known so far and the time of the next update'],
        ['暫定対応 / 恒久対応', 'a quick workaround that stops the harm vs the permanent fix that removes the cause'],
        ['切り戻し', 'rolling back to the previous version; plan and time it before every release'],
        ['Different angle', 'apologising well is covered in business-japanese; this lesson is about IT release and incident wording']
      ],
      pitfalls: [
        'Waiting for the cause before sending anything — the client hears about it from their users first.',
        'Guessing out loud (たぶん…) and having to take it back.',
        'Forgetting what still works — the scope should say both.',
        'A release notice without the weekday, the time window or a contact.'
      ],
      uses: [
        'Planned maintenance and release notices to client sites.',
        'Chat updates during an incident: 事象 · 影響範囲 · 対応状況 · 次回報告.',
        'Monthly service reports that list incidents with their impact time.'
      ],
      interview: [
        { q: 'What goes into a 第一報?', a: 'What happened (事象), when it started, scope (影響範囲), what you are doing now, that the cause is under investigation, and when you will report next.' },
        { q: 'What is the difference between 暫定対応 and 恒久対応?', a: '暫定対応 stops the harm quickly (e.g. roll back); 恒久対応 removes the cause (fix, test, release again) and comes with 再発防止策.' }
      ]
    }
  });
})();
