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
  var WD = ['日', '月', '火', '水', '木', '金', '土'], WDE = ['日', '月', '火', '水', '木', '金', '土'];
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
  var RAVI = ['Ravi', 'Hoshizora · エンジニア'], ISHI = ['Ishikawa', 'Kaede Logistics · 顧客'];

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
    '# 見積もり mitsumori · 作業量や期間の見積もり',
    'お見積もりをお願いできますか',
    '',
    '# 概算と詳細',
    '概算 gaisan · 初期の粗い見積もり、幅で示す',
    '詳細見積もり · 仕様が確定した後に出す',
    '',
    '# 工数 kōsū（作業量）',
    '作業を 工程 に分解する',
    '人日 ninnichi · 1 人で 1 日',
    '人月 ningetsu · 20 人日とすることが多い（チームに確認）',
    '予備 yobi · 予備の工数、明示して伝える',
    '',
    '# 数字の前提を伝える',
    '前提条件 zentei jōken · 前提',
    '〜を前提としております',
    '対象外 taishōgai · 範囲に含まれない内容',
    '〜は今回の対象外とさせていただきます',
    '',
    '# スケジュール：営業日 eigyōbi',
    '着手 chakushu → 完了予定日（曜日も書く）',
    '',
    '# 送付する',
    'お見積もりを添付いたしましたので、ご査収ください',
    '',
    '# 減らしてほしいと言われたら？',
    '品質ではなく範囲で調整：〜を絞る案でしたら'
  ];
  var esAt = finder(esCode, 'estimates-ja');
  var ES_MAIL = [
    ['件名:【お見積もり】配送実績CSV出力機能の追加', '件名：【用件】+ 機能名'],
    ['かえで物流株式会社 情報システム部 石川様', '会社名 · 部署名 · 氏名 + 様'],
    ['いつもお世話になっております。ホシゾラシステムズのラヴィです。', '決まったあいさつ + 名乗り'],
    ['標記の件、お見積もりを添付いたしましたので、ご査収ください。', '“about the above, the estimate is attached — please check it”'],
    ['工数:' + ES_TOTAL + '人日(予備を含む)/完了予定:' + ES_END_JP, '予備を含む工数 · 曜日付きの完了日'],
    ['前提条件と対象外の項目は、添付資料の2ページに記載しております。', '前提条件と対象外の記載場所'],
    ['ご不明な点がございましたら、お知らせください。', '質問を促す']
  ];
  var ES_MAX = 16, ES_W = 160;                      /* bar scale: 16 person-days = 160 px */
  var esBar = function (v) { return Math.round(v / ES_MAX * ES_W); };
  var esRx = function (v) { return Math.round(v / ES_MAX * 360); };   /* range line: 16 = 360 px */
  var ES_ROWS = ES_TASKS.concat([['予備 (' + ES_PCT + '%)', 'yobi', 'contingency', ES_BUF]]);
  var esBars = it('e1-bars', 24, 90, '<div class="jit-b-dh">工数 kōsū · 人日単位の作業量</div>' + ES_ROWS.map(function (t, j) {
    return '<div class="jit-b-bar' + (j === ES_ROWS.length - 1 ? ' jit-b-buf' : '') + '" id="' + P + 'e1-bars-' + j + '"><span class="jit-b-blab">' + t[0] + '<small>' + t[1] + ' · ' + t[2] + '</small></span>' +
      '<span class="jit-b-bt"><i style="width:' + esBar(t[3]) + 'px"></i><b>' + t[3] + '</b></span></div>';
  }).join('') + '<div class="jit-b-bar jit-b-tot" id="' + P + 'e1-bars-' + ES_ROWS.length + '"><span class="jit-b-blab">合計 gōkei<small>合計</small></span>' +
    '<span class="jit-b-bt"><b>' + ES_TOTAL + ' 人日 ≈ ' + ES_PM + ' 人月</b></span></div>', { w: 476, cls: 'jit-b-doc hidden' });
  var esRange = it('e1-range', 24, 100, '<div class="jit-b-dh">その数字はどのくらい確か？</div>' +
    '<div class="jit-b-nl">' + range(ES_MAX / 2 + 1).map(function (k) {
      return '<span style="left:' + esRx(k * 2) + 'px">' + (k * 2) + '</span>';
    }).join('') +
    '<i class="jit-b-band" style="left:' + esRx(ES_RANGE[0]) + 'px;width:' + esRx(ES_RANGE[1] - ES_RANGE[0]) + 'px"><b>概算 ' + ES_RANGE[0] + '〜' + ES_RANGE[1] + '</b></i>' +
    '<i class="jit-b-pin" id="' + P + 'e1-pin" style="left:' + esRx(ES_TOTAL) + 'px"><b>詳細 ' + ES_TOTAL + '</b></i></div>' +
    '<div class="jit-b-nlc">人日</div>', { w: 476, cls: 'jit-b-doc hidden' });
  var esCal = it('e1-cal', 24, 124, '<div class="jit-b-dh">3 週間分の営業日 · 営業日 eigyōbi（月〜金）</div><div class="jit-b-cal">' + ES_CAL.map(function (d, j) {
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
    level: 'adv', id: 'estimates-ja', title: '見積もりとスケジュール', pillar: '見積もり', file: 'estimate.md',
    tag: '<b>人日</b>で見積もりを出し、何を<b>前提</b>とし、何を<b>除外</b>するかと、曜日付きの完了日を示します。',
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
      moral('e1-moral', '人日の数字 + 前提 + 除外する内容 + 曜日付きの日付'),
    steps: [
      { line: esAt('# 見積もり', 'お見積もりを'), say: '顧客である Kaede Logistics の<b>Ishikawa 様</b>が新しい CSV 出力を希望し、Ravi に<b>見積もり</b>を依頼します。', run: function (a) {
        var x = X(a);
        esTalk(x, jp('承知いたしました。仕様を確認のうえ、お見積もりをお送りいたします。', 'shōchi itashimashita. shiyō o kakunin no ue, o-mitsumori o o-okuri itashimasu', '“Certainly. I’ll check the spec and send you an estimate.”'),
          jp('配送実績のCSV出力機能を追加したいのですが、お見積もりをお願いできますか。', 'haisō jisseki no CSV shutsuryoku kinō o tsuika shitai no desu ga, o-mitsumori o onegai dekimasu ka', '“We’d like to add a CSV export of delivery records. Could you give us an estimate?”'),
          '<b>見積もり</b> mitsumori = 見積もり（工数、スケジュール、多くの場合は費用）。顧客に出すときは お見積もり と言います。', ['hap', null]);
      }, wait: 4400 },
      { line: esAt('概算 gaisan', '詳細見積もり'), say: '初期の段階では仕様が確定していないので、<b>概算</b>（粗い見積もり）を<b>幅</b>で示します。詳細 な見積もりは後で出します。', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('概算ですが、' + ES_RANGE[0] + '〜' + ES_RANGE[1] + '人日程度を想定しております。', 'gaisan desu ga, hachi kara jūyon ninnichi teido o sōtei shite orimasu', '“As a rough figure, we expect about 8 to 14 person-days.”'));
        x.on('e1-pin', P + 'off', true);
        x.t('e1-side', side('概算と詳細', li(jp('概算 gaisan', '', '初期の粗い数字 — 幅で伝える')) + li(jp('詳細見積もり', 'shōsai mitsumori', '仕様の確定後 — タスクごとに')) + li('どちらなのかを毎回はっきり伝えましょう。約束として受け取られた 概算 は、後でトラブルになります。', 'no')));
        x.paint(ES_ALL, 'e1-strip e1-range e1-side');
      }, wait: 4200 },
      { line: esAt('# 工数', '作業を 工程'), say: '詳細見積もりでは、作業を<b>工程</b>（設計、実装、テスト、レビュー）に分解し、それぞれの大きさを見積もります。', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('工数 kōsū', '', '工数：その作業に何人日かかるか'));
        x.rows('e1-bars', ES_ROWS.length + 1, ES_TASKS.length, []);
        x.t('e1-side', side('なぜ分解するのか？', li('1 行ごとに確認や議論ができる。') + li('テストが見える：ここでは <b>' + (ES_TASKS[2][3] + ES_TASKS[3][3]) + ' / ' + ES_BASE + '</b> 人日。') + li('抜けている工程に気づきやすい。')));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4000 },
      { line: esAt('人日 ninnichi', '人月 ningetsu', '予備 yobi'), say: 'タスクの合計は ' + ES_BASE + ' 人日です。<b>予備</b>（contingency）を ' + ES_PCT + '% 加え、それを明示します： ' + ES_TOTAL + ' 人日、約 ' + ES_PM + ' 人月.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('予備として' + ES_PCT + '%を含めております。', 'yobi to shite jūgo pāsento o fukumete orimasu', '“We have included 15% as contingency.”'));
        x.rows('e1-bars', ES_ROWS.length + 1, ES_ROWS.length + 1, [ES_ROWS.length - 1, ES_ROWS.length]);
        x.t('e1-side', side('単位', li(jp('人日 ninnichi', '', '1 人 × 1 日')) + li(jp('人月 ningetsu', '', '1 人 × 1 か月 — 20 人日とすることが多い')) + li(ES_TOTAL + ' ÷ ' + ES_DPM + ' = <b>' + ES_PM + ' 人月</b>（四捨五入）') + li('チームのルールを確認しましょう：20 日の場合も 21 日の場合もあります。', 'no')));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4400 },
      { line: esAt('前提条件 zentei', '〜を前提と'), say: '数字は<b>前提条件</b>がなければ意味がありません。〜を前提としております を使って書き出します。', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('前提条件 zentei jōken', '', '見積もりが依存している前提'));
        x.rows('e1-bars', ES_ROWS.length + 1, ES_ROWS.length + 1, []);
        x.t('e1-side', side('前提条件', li(jp('出力項目は、現在の一覧画面と同じであることを前提としております。', 'shutsuryoku kōmoku wa, genzai no ichiran gamen to onaji de aru koto o zentei to shite orimasu', '“We assume the output columns match the current list screen.”')) + li(jp('仕様確定後の着手を前提としております。', 'shiyō kakutei-go no chakushu o zentei to shite orimasu', '“We assume work starts after the spec is fixed.”'))));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4800 },
      { line: esAt('対象外 taishōgai', '今回の対象外'), say: '次に、含ま<b>ない</b>もの、つまり<b>対象外</b>を明示します。「それも金額に入っていると思っていた」という典型的なトラブルを防げます。', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('対象外 taishōgai', '', '範囲外 — この見積もりには含まれない'));
        x.t('e1-side', side('対象外', li(jp('Excel形式での出力は、今回の対象外とさせていただきます。', 'Ekuseru keishiki de no shutsuryoku wa, konkai no taishōgai to sasete itadakimasu', '“Export in Excel format is out of scope this time.”')) + li('今回 konkai（今回は）と言うことで、将来の対応の余地を残します。') + li('丁寧に、しかしはっきりと：〜とさせていただきます', 'yes')));
        x.paint(ES_ALL, 'e1-strip e1-bars e1-side');
      }, wait: 4400 },
      { line: esAt('# スケジュール', '着手 chakushu'), say: '工数を<b>営業日</b>（business days）でスケジュールにします。1 人で ' + ES_DAYS + ' 営業日：開始 ' + ed(ES_START) + '、完了 ' + ed(ES_END) + '.', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp(ES_START_JP + 'に着手し、' + ES_END_JP + 'の完了を予定しております。', 'sangatsu tsuitachi (getsu) ni chakushu shi, sangatsu jūroku-nichi (ka) no kanryō o yotei shite orimasu', '“We plan to start on Mon Mar 1 and finish on Tue Mar 16.”'));
        x.paint(ES_ALL, 'e1-strip e1-cal');
      }, wait: 4600 },
      { line: esAt('# 送付する', '添付いたしましたので'), say: 'メールで送ります：工数、曜日付きの完了日、前提条件の記載場所。', run: function (a) {
        var x = X(a);
        x.t('e1-strip', jp('ご査収ください', 'go-sashū kudasai', '“please check and accept (the attachment)”'));
        x.rows('e1-mail', ES_MAIL.length, ES_MAIL.length, [3, 4, 5]);
        x.t('e1-side', side('チェックリスト', li('予備 を明示した工数', 'yes') + li('完了日 + 曜日', 'yes') + li('前提条件 と 対象外 を記載', 'yes') + li('見積もりのファイル名で内容がわかる')));
        x.paint(ES_ALL, 'e1-strip e1-mail e1-side');
      }, wait: 4600 },
      { line: esAt('# 減らして', '品質ではなく範囲'), say: 'もっと下げてほしいと言われたら？ テストは削らないこと。代わりに<b>範囲を小さく</b>する案を出します： ' + ES_TOTAL + ' → ' + r1(ES_TOTAL - ES_CUT) + ' 人日.', run: function (a) {
        var x = X(a);
        esTalk(x, jp('テストを減らすことはおすすめできませんが、出力項目を絞る案でしたら、' + ES_CUT + '人日ほど削減できます。', 'tesuto o herasu koto wa osusume dekimasen ga, shutsuryoku kōmoku o shiboru an deshitara, ni-ninnichi hodo sakugen dekimasu', '“I can’t recommend fewer tests, but if we trim the output columns we can save about 2 person-days.”'),
          jp('もう少し工数を抑えられませんか。', 'mō sukoshi kōsū o osaeraremasen ka', '“Could you bring the effort down a little?”'),
          ES_TOTAL + ' → <b>' + r1(ES_TOTAL - ES_CUT) + ' 人日</b>。作る品質ではなく、作る範囲を変えます。', ['hap', 'hap']);
        a.show(px('e1-moral'));
      }, wait: 5000 }
    ]
  });

  /* ======================= 2. Asking about specs (確認事項) ======================= */
  var SQ_DUE = new Date(2027, 2, 5);
  if (jd(SQ_DUE) !== '3月5日(金)') throw new Error('spec-questions: date data');
  var SQ_DUE_JP = jd(SQ_DUE);
  var SQ_SPEC = [
    ['3.4 出荷日で検索できること。 <i class="jit-b-q">①</i>', '出荷日で検索 — 1 日だけか、期間か？'],
    ['3.4 検索結果は一覧で表示する(最大50件)。 <i class="jit-b-q">②</i> <i class="jit-b-q">④</i>', '結果を一覧で表示（最大 50 件）— 0 件のときは？'],
    ['3.6 権限のないユーザーは利用できないこと。 <i class="jit-b-q">③</i>', '権限のないユーザーは使えない — 非表示か、エラー表示か？'],
    ['5.2 性能:一覧は最大100件まで表示する。 <i class="jit-b-q">④</i>', '性能：一覧は最大 100 件 — 50 件か 100 件か？']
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
    '# 確認事項 kakunin jikō · 確認すべき点',
    '仕様について、何点か確認させてください',
    '- 1 行に 1 つの質問。該当の節を引用する',
    '',
    '# 4 種類の質問',
    '① 〜という理解でよろしいでしょうか（確認）',
    '② 〜の場合、どのような動作を想定されていますか',
    '③ A案とB案のどちらがよろしいでしょうか',
    '   + 弊社としてはA案を推奨いたします',
    '④ 3.4節では〜、5.2節では〜となっております',
    '✗ 仕様書が間違っています · 非難になり、質問になっていない',
    '',
    '# 一覧：確認事項一覧 / QA表',
    'No · 箇所 · 確認内容 · 当方の想定 · 期限 · 状態',
    '',
    '# 期限を依頼し、進め方を伝える',
    '〜までにご回答いただけますと幸いです',
    'ご回答をいただくまでは、〜で進めます',
    '',
    '# 状況を追う',
    '未回答 → 回答済 → クローズ（仕様書を更新）'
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
    level: 'adv', id: 'spec-questions', title: '仕様の確認事項', pillar: '仕様', file: 'qa-list.md',
    tag: 'あいまいな仕様の行を、自分の想定、回答期限、状態を付けた<b>番号付きのクローズドクエスチョン</b>に変えます。',
    code: sqCode.join('\n'),
    html: it('e2-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      doc('e2-spec', 24, 80, 420, '仕様書 v1.2 · 配送検索画面 <small>shiyōsho · delivery search screen</small>', SQ_SPEC, 'jit-b-specdoc') +
      it('e2-side', 460, 80, '', { w: 316, cls: 'card purple jit-b-side hidden' }) +
      sqQa + sqTally +
      it('e2-note', 24, 332, '', { w: 752, cls: 'jit-b-tip hidden' }) +
      moral('e2-moral', 'はい・いいえで答えられる質問を 1 行に 1 つ、自分の想定と回答期限を添えて — そして状態を常に最新に'),
    steps: [
      { line: sqAt('# 確認事項', '仕様について'), say: 'Ravi は配送検索画面の仕様書を読み、<b>4 つのあいまいな点</b>を見つけます。早めに聞く方が、推測するより安上がりです。', run: function (a) {
        sqSpec(X(a), [], jp('仕様について、何点か確認させてください。', 'shiyō ni tsuite, nanten ka kakunin sasete kudasai', '“Let me confirm a few points about the spec.”'),
          side('確認事項 kakunin jikō', li('作る前に確認しなければならない点。') + li('日本のプロジェクトでは、双方が更新する共有の一覧（QA表）で管理することが多い。') + li('質問するのも仕事のうち — 弱さの表れではない。', 'yes')));
      }, wait: 4400 },
      { line: sqAt('- 1 行に 1 つの質問'), say: 'どの質問にも共通のルール：<b>1 行に 1 つ</b>、<b>節</b>を引用し、はい / いいえ や A / B で答えやすくします。', run: function (a) {
        sqSpec(X(a), [0, 1, 2, 3], jp('3.4節について', 'san-ten-yon setsu ni tsuite', '「3.4節について…」— 必ず場所を示す'),
          side('よい質問', li('1 つの質問に 1 つの論点') + li('節を引用する：3.4節, p.12') + li('クローズド：はい/いいえ、または A か B', 'yes') + li('✗ 「検索画面について説明してください。」— 漠然としすぎ', 'no')));
      }, wait: 4200 },
      { line: sqAt('① 〜という理解'), say: '<b>①</b> 理解を確認する：「<b>期間指定</b>という理解で合っていますか？」顧客は「はい」と言うだけで済みます。', run: function (a) {
        sqSpec(X(a), [0], jp('〜という理解でよろしいでしょうか', 'to iu rikai de yoroshii deshō ka', '“Is it right to understand it as …?”'),
          side('① 理解の確認', li(jp('出荷日の検索は、期間(開始日〜終了日)での指定という理解でよろしいでしょうか。', 'shukkabi no kensaku wa, kikan (kaishibi kara shūryōbi) de no shitei to iu rikai de yoroshii deshō ka', '“We understand the shipping-date search as a range (start to end date). Is that right?”'))));
      }, wait: 4800 },
      { line: sqAt('② 〜の場合'), say: '<b>②</b> 仕様に書かれていないケースを聞く：「検索結果が<b>0 件</b>のとき、画面には何を表示すべきですか？」', run: function (a) {
        sqSpec(X(a), [1], jp('〜の場合', 'no baai', '「〜の場合」— 境界のケースについて聞く'),
          side('② 境界のケース', li(jp('検索結果が0件の場合、どのような表示を想定されていますか。', 'kensaku kekka ga zero-ken no baai, dono yō na hyōji o sōtei sarete imasu ka', '“If the search finds nothing, what display do you have in mind?”')) + li('ほかにも：エラー、未入力、非常に大きなデータ、タイムアウト。')));
      }, wait: 4600 },
      { line: sqAt('③ A案とB案', '+ 弊社としては'), say: '<b>③</b> <b>選択肢</b>を示し、1 つを推奨します。顧客にとっては、設計するより選ぶ方が早いからです。', run: function (a) {
        sqSpec(X(a), [2], jp('A案とB案のどちらがよろしいでしょうか', 'A-an to B-an no dochira ga yoroshii deshō ka', '“Which do you prefer, option A or option B?”'),
          side('③ 選択肢 + 推奨', li(jp('A案:メニューを非表示にする', 'A-an: menyū o hihyōji ni suru', 'A案：メニューを非表示にする')) + li(jp('B案:エラーメッセージを表示する', 'B-an: erā messēji o hyōji suru', 'B案：エラーメッセージを表示する')) + li(jp('弊社としてはA案を推奨いたします。', 'heisha to shite wa A-an o suishō itashimasu', '“We recommend option A.”'), 'yes')));
      }, wait: 4800 },
      { line: sqAt('④ 3.4節', '✗ 仕様書が'), say: '<b>④</b> 2 つの節が食い違っています（50 と 100）。<b>両方</b>を引用し、どちらが正しいかを聞きます。「仕様書が間違っている」とは決して言いません。', run: function (a) {
        sqSpec(X(a), [1, 3], jp('どちらが正しいでしょうか', 'dochira ga tadashii deshō ka', '“Which one is correct?”'),
          side('④ 矛盾', li(jp('一覧の最大件数について、3.4節では50件、5.2節では100件となっております。どちらが正しいでしょうか。', 'ichiran no saidai kensū ni tsuite, san-ten-yon setsu de wa gojukken, go-ten-ni setsu de wa hyakken to natte orimasu. dochira ga tadashii deshō ka', '“On the list’s maximum: 3.4 says 50, 5.2 says 100. Which is correct?”')) + li('✗ 仕様書が間違っています — 非難に聞こえる', 'no')));
      }, wait: 5000 },
      { line: sqAt('# 一覧', 'No · 箇所'), say: '質問を<b>QA表</b>にまとめます：番号、箇所、質問、<b>当方の想定</b>、回答期限、状態。', run: function (a) {
        var x = X(a);
        x.t('e2-strip', jp('確認事項一覧 kakunin jikō ichiran', '', 'QA の一覧 — 1 行に 1 つの質問'));
        x.rows('e2-qa', SQ_QA.length, SQ_QA.length, []);
        SQ_QA.forEach(function (r, j) { x.tone('e2-st' + j, 'red'); x.t('e2-st' + j, SQ_ST.open[0]); });
        x.paint(SQ_ALL, 'e2-strip e2-qa');
      }, wait: 4400 },
      { line: sqAt('〜までにご回答', 'ご回答をいただくまでは'), say: '期限（曜日付き）を決めて回答を依頼し、<b>それまで</b>どう進めるかを伝えます。そうすれば作業が止まりません。', run: function (a) {
        var x = X(a);
        x.t('e2-strip', jp(SQ_DUE_JP + 'までにご回答いただけますと幸いです。', 'sangatsu itsuka (kin) made ni go-kaitō itadakemasu to saiwai desu', '“We would be grateful for your answers by Fri Mar 5.”'));
        x.rows('e2-qa', SQ_QA.length, SQ_QA.length, [0, 1, 2, 3]);
        SQ_QA.forEach(function (r, j) { x.tone('e2-st' + j, 'red'); x.t('e2-st' + j, SQ_ST.open[0]); });
        x.t('e2-note', '<b>作業を止めない</b> · ' + jp('ご回答をいただくまでは、A案で進めさせていただきます。', 'go-kaitō o itadaku made wa, A-an de susumesasete itadakimasu', '“Until we hear from you, we will proceed with option A.”'));
        x.paint(SQ_ALL, 'e2-strip e2-qa e2-note');
      }, wait: 4800 },
      { line: sqAt('# 状況を追う', '未回答 →'), say: '状態を常に最新に保ちます。今日は回答済が ' + SQ_COUNT.ans + ' 件、クローズ（仕様書を更新済み）が ' + SQ_COUNT.closed + ' 件、未回答が ' + SQ_COUNT.open + ' 件です。未回答の 1 件は催促しましょう。', run: function (a) {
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
    ['暫定対応', 'zantei taiō · workaround', '09:50'], ['復旧', 'fukkyū · recovered', '10:10'], ['恒久対応', 'kōkyū taiō · real fix', '後日']
  ];
  var IR_DETECT = mins(IR_TL[1][2]) - mins(IR_TL[0][2]), IR_REPORT = mins(IR_TL[2][2]) - mins(IR_TL[1][2]);
  var IR_IMPACT = mins(IR_TL[4][2]) - mins(IR_TL[0][2]);
  if (IR_DETECT !== 15 || IR_REPORT !== 15 || IR_IMPACT !== 80) throw new Error('incident-reports: timeline data');
  (function () { for (var k = 1; k < 5; k++) if (mins(IR_TL[k][2]) <= mins(IR_TL[k - 1][2])) throw new Error('incident-reports: times out of order'); })();
  var irCode = [
    '# リリース通知 リリースのお知らせ',
    '日付 + 曜日 · 時刻 · 変更内容',
    '影響：計画停止 keikaku teishi（予定した停止）',
    'お問い合わせ先 · 連絡先',
    '',
    '# リリースの前に',
    '検証環境 kenshō kankyō · ステージング',
    '本番環境 honban kankyō · 本番',
    '切り戻し kirimodoshi · ロールバックの計画',
    '',
    '# 障害 shōgai · インシデント（今サービスに影響が出ている）',
    '発生 → 検知 → 第一報 → 暫定対応 → 復旧',
    '事象 jishō · ユーザーに見えている現象',
    '影響範囲 eikyō han’i · 誰・何が影響を受けているか',
    '',
    '# 事実と推測',
    '原因は調査中です · 原因を調査している',
    '〜の可能性がございます · 〜かもしれない',
    '✗ たぶん大丈夫です · 根拠のない気休め',
    '',
    '# 2 種類の対応',
    '暫定対応 zantei taiō · すばやく被害を止める',
    '恒久対応 kōkyū taiō · 原因を取り除く',
    '',
    '# 回復と事後対応',
    '〜時〜分に復旧いたしました',
    '障害報告書 · 原因 · 対応 · 再発防止策'
  ];
  var irAt = finder(irCode, 'incident-reports');
  var IR_NOTICE = [
    ['件名:【リリースのお知らせ】' + jd(IR_DAY) + ' 配送管理システム', '件名：【リリースのお知らせ】+ 日付 + システム名'],
    ['日時:' + jd(IR_DAY) + ' ' + IR_FROM + '〜' + IR_TO, '曜日付きの日付 · 時間帯'],
    ['内容:配送検索画面の改善(検索条件の追加)', '変更内容を 1 行で'],
    ['影響:作業中(約' + IR_STOP + '分間)は、システムをご利用いただけません。', '影響：“the system cannot be used during the work (about 90 min)”'],
    ['お問い合わせ先:ホシゾラシステムズ 運用窓口', '異常に気づいたときの連絡先']
  ];
  var IR_ENV = [['開発環境', 'kaihatsu kankyō', '開発', 'gray'], ['検証環境', 'kenshō kankyō', 'ステージング · テスト済み ✓', 'blue'], ['本番環境', 'honban kankyō', '本番', 'green']];
  var irEnv = it('e3-env', 24, 84, '<div class="jit-b-env">' + IR_ENV.map(function (e, j) {
    return (j ? '<b class="jit-b-arr">→</b>' : '') + '<span class="' + e[3] + '"><b>' + e[0] + '</b><em>' + e[1] + '</em><small>' + e[2] + '</small></span>';
  }).join('') + '</div><div class="jit-b-back" id="' + P + 'e3-back">↩ 切り戻し kirimodoshi · 失敗したら前のバージョンに戻す</div>', { w: 752, cls: 'jit-b-plain hidden' });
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
    level: 'adv', id: 'incident-reports', title: '障害報告とリリース', pillar: '運用', file: 'release-incident.md',
    tag: 'リリースをわかりやすく告知し、もし問題が起きたら、<b>事実</b>、<b>影響</b>、<b>次回の報告時刻</b>を報告します。',
    code: irCode.join('\n'),
    html: it('e3-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      doc('e3-notice', 24, 80, 500, 'To: かえで物流 各拠点ご担当者様 · From: ホシゾラシステムズ', IR_NOTICE) +
      irEnv +
      track('e3-tl', 24, 84, 752, IR_TL) +
      it('e3-left', 24, 176, '', { w: 420, cls: 'card gray jit-b-side hidden' }) +
      it('e3-side', 460, 176, '', { w: 316, cls: 'card purple jit-b-side hidden' }) +
      moral('e3-moral', '日付・時刻・影響を添えて告知し、事実・影響範囲・次回の報告時刻を報告する'),
    steps: [
      { line: irAt('# リリース通知', '日付 + 曜日'), say: 'リリースは、わかりやすい<b>お知らせ</b>から始まります：曜日付きの日付、時間帯、変更内容。', run: function (a) {
        var x = X(a);
        x.t('e3-strip', jp('リリースのお知らせ', 'rirīsu no oshirase', 'release notice'));
        x.rows('e3-notice', IR_NOTICE.length, IR_NOTICE.length, [0, 1, 2]);
        x.t('e3-side', side('なぜこんなにシンプル？', li('読み手は各拠点の IT 以外のスタッフであることが多い。') + li('日付 + 曜日 + 24 時間表記の時刻なら誤解がない。') + li('変更内容は 1 行で十分。')));
        x.paint(IR_ALL, 'e3-strip e3-notice e3-side');
        x.pos('e3-side', 540, 80, 236);
      }, wait: 4400 },
      { line: irAt('影響：計画停止', 'お問い合わせ先'), say: '<b>影響</b>はユーザーの言葉で伝えます：システムは約 ' + IR_STOP + ' 分間止まります。これが<b>計画停止</b>（予定した停止）です。', run: function (a) {
        var x = X(a);
        x.t('e3-strip', jp('作業中(約' + IR_STOP + '分間)は、システムをご利用いただけません。', 'sagyō-chū (yaku kyūjuppun-kan) wa, shisutemu o go-riyō itadakemasen', '“The system cannot be used during the work (about 90 minutes).”'));
        x.rows('e3-notice', IR_NOTICE.length, IR_NOTICE.length, [3, 4]);
        x.t('e3-side', side('影響（Impact）', li(IR_FROM + '–' + IR_TO + ' = <b>' + IR_STOP + ' 分</b>') + li(jp('計画停止', 'keikaku teishi', 'planned downtime')) + li(jp('ご不便をおかけしますが、よろしくお願いいたします。', 'go-fuben o okake shimasu ga, yoroshiku onegai itashimasu', '“Sorry for the inconvenience; thank you for your understanding.”'))));
        x.paint(IR_ALL, 'e3-strip e3-notice e3-side');
        x.pos('e3-side', 540, 80, 236);
      }, wait: 4600 },
      { line: irAt('検証環境', '本番環境', '切り戻し kirimodoshi'), say: '<b>検証環境</b>（ステージング）でテストし、<b>本番環境</b>にリリースします。<b>切り戻し</b>（ロールバック）の計画も用意しておきます。', run: function (a) {
        var x = X(a);
        x.t('e3-strip', jp('問題が発生した場合は、切り戻しを実施いたします。', 'mondai ga hassei shita baai wa, kirimodoshi o jisshi itashimasu', '“If a problem occurs, we will roll back.”'));
        x.t('e3-side', side('リリース判定 · go / no-go（実施可否）', li('ステージングでのテストは合格したか？') + li('切り戻しの手順を書き、所要時間を測ったか？') + li('誰が判断し、誰が待機するか？')));
        x.paint(IR_ALL, 'e3-strip e3-env e3-side');
        x.pos('e3-side', 24, 232, 420);
      }, wait: 4600 },
      { line: irAt('# 障害 shōgai', '発生 → 検知'), say: '翌朝、 ' + ed(IR_NEXT) + '：すべての拠点で検索がとても遅くなっています。これは<b>障害</b>です。<i>今</i>サービスに影響が出ており、チケット上の単なるバグとは違います。', run: function (a) {
        irInc(X(a), 2, jp('障害が発生しております', 'shōgai ga hassei shite orimasu', '“An incident is occurring.”'),
          side('障害 vs 不具合', li(jp('障害 shōgai', '', '今ユーザーに影響が出ている（停止、遅延）')) + li(jp('不具合 fuguai', '', '製品の欠陥 — まだ誰にも影響していないこともある'))),
          side('時系列', li('発生 ' + IR_TL[0][2] + ' → 検知 ' + IR_TL[1][2] + ' (' + IR_DETECT + ' 分で検知)') + li('各ステップに時刻を記録します — 報告書で必要になります。')));
      }, wait: 4600 },
      { line: irAt('事象 jishō', '影響範囲'), say: '第一報は検知の ' + IR_REPORT + ' 分後に送り、<b>事象</b>（ユーザーに見えている現象）と<b>影響範囲</b>を伝えます。まだ正常に動いているものも含めます。', run: function (a) {
        irInc(X(a), 3, jp('第一報 dai-ippō', '', '最初の報告 — 完全さより速さ'),
          side('事象 · ユーザーに見えている現象', li(jp('全拠点で、配送検索に30秒以上かかる事象が発生しております。', 'zen-kyoten de, haisō kensaku ni sanjū-byō ijō kakaru jishō ga hassei shite orimasu', '“At all sites, delivery search is taking over 30 seconds.”'))),
          side('影響範囲 · 影響の及ぶ範囲', li('全拠点 · all sites') + li('検索画面のみ · search screen only') + li('登録・出力は影響なし · entry and printing OK', 'yes')));
      }, wait: 5000 },
      { line: irAt('# 事実と', '原因は調査中', '〜の可能性', '✗ たぶん'), say: '<b>事実</b>と<b>推測</b>を分けます。「調査中です」は立派な答えです。楽観的な推測はいけません。', run: function (a) {
        irInc(X(a), 3, jp('原因は調査中です。', 'gen’in wa chōsa-chū desu', '“The cause is under investigation.”'),
          side('✓ 言うべきこと', li(jp('昨夜のリリースとの関連を確認しております。', 'sakuya no rirīsu to no kanren o kakunin shite orimasu', '“We are checking the link to last night’s release.”'), 'yes') + li(jp('検索条件の変更による可能性がございます。', 'kensaku jōken no henkō ni yoru kanōsei ga gozaimasu', '“It may be caused by the search-condition change.”'), 'yes')),
          side('✗ 避けること', li('たぶん大丈夫です · “probably fine”', 'no') + li('すぐ直ります · “it’ll be fixed soon”（時刻を示していない）', 'no') + li('代わりに次回の報告時刻を伝える：10時までにご報告します')));
      }, wait: 5000 },
      { line: irAt('暫定対応 zantei', '恒久対応 kōkyū'), say: '対応は 2 種類あります。<b>暫定対応</b>は今の被害を止め（切り戻し）、<b>恒久対応</b>は原因を取り除きます（足りないインデックスを追加して再リリース）。', run: function (a) {
        irInc(X(a), 4, jp('暫定対応として、切り戻しを実施いたしました。', 'zantei taiō to shite, kirimodoshi o jisshi itashimashita', '“As a workaround, we rolled back.”'),
          side('暫定対応 · ' + IR_TL[3][2], li('前のバージョンに切り戻す') + li('速いが、新機能はいったんなくなる')),
          side('恒久対応 · 後日', li('足りないデータベースのインデックスを追加する') + li('ステージングでテストしてから再リリースする') + li('予定日を報告書に書く')));
      }, wait: 4800 },
      { line: irAt('# 回復', '〜時〜分に復旧'), say: '正確な時刻と影響の合計時間を添えて復旧を報告します： ' + IR_TL[0][2] + ' 〜 ' + IR_TL[4][2] + ' = <b>' + IR_IMPACT + ' 分</b>。', run: function (a) {
        irInc(X(a), 5, jp('10時10分に復旧いたしました。', 'jū-ji juppun ni fukkyū itashimashita', '“Service was restored at 10:10.”'),
          side('報告書に載せる数字', li('発生 → 検知: <b>' + IR_DETECT + ' 分</b>') + li('検知 → 第一報: <b>' + IR_REPORT + ' 分</b>') + li('影響時間：<b>' + IR_IMPACT + ' 分</b>')),
          side('復旧報告 · 復旧の報告', li(jp('現在、全拠点で正常に検索できることを確認しております。', 'genzai, zen-kyoten de seijō ni kensaku dekiru koto o kakunin shite orimasu', '“We have confirmed search works normally at all sites.”'))));
      }, wait: 4800 },
      { line: irAt('障害報告書'), say: 'その後に<b>障害報告書</b>を作成します：原因、対応内容、<b>再発防止策</b>。事例のレッスンで 1 つを最後まで見ていきます。', run: function (a) {
        irInc(X(a), 6, jp('障害報告書 shōgai hōkokusho', '', '文書にした障害の報告'),
          side('構成', li('概要 · 発生/復旧日時 · 影響範囲') + li('原因 gen’in · cause') + li('対応内容 · what was done') + li('再発防止策 saihatsu bōshi-saku · prevention')),
          side('語彙', li(jp('障害 · 事象 · 影響範囲', '', 'incident · symptom · scope')) + li(jp('暫定 · 恒久 · 復旧', '', 'workaround · permanent · recovered')) + li(jp('切り戻し', 'kirimodoshi', 'rollback'))), 'e3-moral');
      }, wait: 5000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'estimates-ja': {
      facts: [
        ['見積もり mitsumori', '作業量、スケジュール、多くの場合は費用の見積もり。顧客に出すときは お見積もり、文書は 見積書'],
        ['人日 / 人月', '1 人日 / 1 人月。1 人月 を約 20 人日 とするチームが多いが、ルールは異なる — 必ず明示する'],
        ['概算と詳細', '初期の粗い数字（幅で示すのがよい）と、仕様確定後のタスク単位の見積もり'],
        ['前提条件 / 対象外', '数字の前提と、含まれないもの。どちらも見積もりの文書に書く'],
        ['別の角度', '期限の延長を依頼する方法は「ビジネス日本語」トラックで扱う。このレッスンは見積もりそのものの作り方と出し方']
      ],
      pitfalls: [
        '概算 を 1 つの数字で出すこと — 約束として記憶されます。',
        '予備 を明示せず、タスクの中に隠すこと。',
        '低い数字を求められて、テストの工数を削ること。',
        '完了日に曜日を書かない、またはチームが 営業日 で数えているのに暦日で書くこと。'
      ],
      uses: [
        '顧客からの小さな機能追加（追加開発）の依頼に答える。',
        '変更依頼：同じ要素（工数、前提条件、対象外、スケジュール）が影響分析にも出てくる。',
        '社内の計画：同じ分解が WBS と進捗のベースラインになる。'
      ],
      interview: [
        { q: '仕様が確定する前の会議で、顧客に「どのくらいかかりますか？」と聞かれました。何と答えますか？', a: '概算 を幅で示し、粗い数字だと伝えます：「概算ですが、8〜14人日程度を想定しております。仕様確定後に詳細なお見積もりをお送りします。」' },
        { q: '顧客から見積もりを減らしてほしいと言われました。どう対応しますか？', a: '品質のための作業（テスト、レビュー）は残し、範囲を絞る案を出します：「〜を絞る案でしたら、〇人日ほど削減できます。」' }
      ]
    },
    'spec-questions': {
      facts: [
        ['確認事項', '確認すべき点。双方が更新する共有の 確認事項一覧 や QA表（Q&A シート）で管理することが多い'],
        ['〜という理解でよろしいでしょうか', '自分の理解を丁寧に確認する定番の言い方'],
        ['当方の想定', '自分の想定。質問の横に書いておけば、顧客は同意するだけで済む'],
        ['状態を表す言葉', '未回答（未回答）→ 回答済（回答済み）→ クローズ（完了、仕様書を更新済み）'],
        ['別の角度', '仕様書 の読み方は基礎のレッスンで扱う。このレッスンは質問の書き方と一覧の運用']
      ],
      pitfalls: [
        '顧客が答えるのに 1 時間かかるような漠然とした質問（「画面について説明してください」）。',
        '1 行に複数の質問 — 答えてもらえるのは 1 つだけ。',
        '両方の箇所を引用してどちらが正しいか聞く代わりに、仕様書が間違っています と言うこと。',
        '作業の前提を伝えずに、回答待ちで作業を止めること。'
      ],
      uses: [
        '基本設計や詳細設計の前、仕様書を最初に読んだ後。',
        '週次の会議（定例）で、未回答の行だけを確認する。',
        'テストの前に、境界のケースの期待結果を確認する。'
      ],
      interview: [
        { q: '仕様書の 2 つの節が食い違っています。どう聞きますか？', a: '両方を引用し、どちらが正しいか聞きます：「3.4節では50件、5.2節では100件となっております。どちらが正しいでしょうか。」非難はしません。' },
        { q: '期限までに顧客から回答がありません。どうしますか？', a: '伝えておいた前提で作業を進め、進捗報告でそのことに触れ、新しい期限を添えて丁寧に催促します。' }
      ]
    },
    'incident-reports': {
      facts: [
        ['障害 vs 不具合', '障害：今ユーザーに影響が出ている（停止、遅延、エラー）。不具合：製品の欠陥'],
        ['第一報', '最初の報告 — その時点でわかっている事実と次回の報告時刻を添えて、すばやく送る'],
        ['暫定対応 / 恒久対応', '被害を止めるすばやい回避策と、原因を取り除く恒久的な修正'],
        ['切り戻し', '前のバージョンに戻すこと。リリースのたびに事前に計画し、所要時間を測っておく'],
        ['別の角度', '上手な謝り方は「ビジネス日本語」で扱う。このレッスンは IT のリリースと障害の言い回し']
      ],
      pitfalls: [
        '原因がわかるまで何も送らないこと — 顧客は自社のユーザーから先に知ることになります。',
        '推測を口に出し（たぶん…）、後で撤回する羽目になること。',
        'まだ動いているものを伝え忘れること — 影響範囲では両方を伝えます。',
        '曜日、時間帯、連絡先のないリリース通知。'
      ],
      uses: [
        '顧客の拠点への計画メンテナンスやリリースのお知らせ。',
        '障害中のチャットでの報告：事象 · 影響範囲 · 対応状況 · 次回報告。',
        '障害とその影響時間を一覧にした月次のサービス報告。'
      ],
      interview: [
        { q: '第一報 には何を書きますか？', a: '何が起きたか（事象）、いつ始まったか、影響範囲、今何をしているか、原因は調査中であること、そして次にいつ報告するかです。' },
        { q: '暫定対応 と 恒久対応 の違いは何ですか？', a: '暫定対応 はすばやく被害を止めます（例：切り戻し）。恒久対応 は原因を取り除き（修正、テスト、再リリース）、再発防止策 を伴います。' }
      ]
    }
  });
})();
