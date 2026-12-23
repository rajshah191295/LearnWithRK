/* Japanese for IT Work track — Real world lessons (level 'pro'): three cases that put the track together —
 * the first week on a Japanese project, reporting an incident, handling a change request.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; panels that
 * move are re-positioned every step), so a deep link or fast-forward lands on the same picture as live playback.
 * Dates, weekdays, times, durations, effort, cost and counts come from the fixed data next to each lesson, with
 * checks that throw if they drift. Japanese is shown with a Hepburn romaji reading (with macrons) and an English
 * meaning. All sentences are original; all people and companies (Hoshizora Systems, Kaede Logistics) are fictional.
 * CSS: figures, bubbles, phrases, documents and bars come from advanced.css; realworld.css adds the rest (prefix jit-b-). */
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

  var SUZU = ['Suzuki', 'Hoshizora · PM'], NAKA = ['Nakamura', 'Hoshizora · team lead'];
  var plusBiz = function (d, n) { var c = 0; while (c < n) { d = dayAdd(d, 1); if (isBiz(d)) c++; } return d; };
  var yen = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* two figures + two bubbles + a tip: the conversation layout used by all three cases */
  var talk = function (p, left, right) {
    return fig(p + '-l', 96, 284, left[0], left[1], 'blue') +
      fig(p + '-r', 640, 284, right[0], right[1], 'purple' + (right[2] ? ' jit-b-mgr' : '')) +
      bub(p + '-bl', 24, 92, 372, 'bl', 'blue') +
      bub(p + '-br', 404, 92, 372, 'br', 'purple') +
      it(p + '-tip', 214, 300, '', { w: 372, cls: 'jit-b-tip hidden' });
  };
  var TALK = function (p) { return [p + '-l', p + '-r', p + '-bl', p + '-br', p + '-tip']; };
  var say2 = function (x, p, all, bl, br, tip, moods, extra) {
    if (bl) x.t(p + '-bl', bl);
    if (br) x.t(p + '-br', br);
    x.t(p + '-tip', tip);
    x.mood(p + '-l', moods[0]); x.mood(p + '-r', moods[1]);
    x.paint(all, p + '-l ' + p + '-r ' + p + '-tip' + (bl ? ' ' + p + '-bl' : '') + (br ? ' ' + p + '-br' : '') + (extra ? ' ' + extra : ''));
  };

  /* ======================= 1. Case: first week on a Japanese project ======================= */
  var FW_MON = new Date(2027, 3, 5);
  var FW_DAYS = range(5).map(function (k) { return dayAdd(FW_MON, k); });
  if (FW_MON.getDay() !== 1 || jd(FW_DAYS[4]) !== '4月9日(金)' || jd(plusBiz(FW_DAYS[4], 1)) !== '4月12日(月)') throw new Error('jt-first-week: date data');
  var FW_TL = FW_DAYS.map(function (d, k) { return [WD[d.getDay()] + '曜日', WDE[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate(), ['朝会 · setup', '資料 · words', 'first ticket', 'stuck → ask', '週報'][k]]; });
  /* setup checklist: [jp, en, done on Mon, done by Fri] */
  var FW_SETUP = [
    ['PC・開発環境のセットアップ', 'PC and dev environment', 1, 1],
    ['Gitリポジトリの権限', 'Git repository access', 1, 1],
    ['チャット・メールのアカウント', 'chat and mail accounts', 1, 1],
    ['課題管理ツールの権限', 'issue tracker access', 0, 1],
    ['VPNアカウント', 'VPN account (for remote work)', 0, 0]
  ];
  var FW_MON_DONE = sum(FW_SETUP.map(function (r) { return r[2]; })), FW_FRI_DONE = sum(FW_SETUP.map(function (r) { return r[3]; }));
  if (FW_MON_DONE !== 3 || FW_FRI_DONE !== 4 || FW_SETUP.length !== 5) throw new Error('jt-first-week: setup data');
  var FW_WORDS = [6, 9, 5, 4, 3], FW_WORDS_ALL = sum(FW_WORDS);
  if (FW_WORDS_ALL !== 27) throw new Error('jt-first-week: glossary data');
  var FW_TREE = [
    ['📁 01_要件定義', 'yōken teigi · requirements'],
    ['📁 02_基本設計', 'kihon sekkei · basic design'],
    ['📁 03_詳細設計', 'shōsai sekkei · detailed design'],
    ['📁 04_テスト', 'tesuto · test plans and results'],
    ['📁 05_議事録', 'gijiroku · meeting minutes — decisions live here'],
    ['📄 課題管理表.xlsx', 'kadai kanri-hyō · the issue list']
  ];
  var FW_GLOSS = [
    ['出荷 shukka', 'shipping (goods leaving the depot)'],
    ['伝票 denpyō', 'a slip / form (here: the delivery slip)'],
    ['拠点 kyoten', 'a site or depot'],
    ['配車 haisha', 'assigning trucks to deliveries'],
    ['締め処理 shime shori', 'the closing process (end of day / month)'],
    ['差し戻し sashimodoshi', 'sent back for rework (review, approval)']
  ];
  var FW_REPORT = [
    ['件名:【週報】ラヴィ ' + (FW_DAYS[0].getMonth() + 1) + '/' + FW_DAYS[0].getDate() + '〜' + (FW_DAYS[4].getMonth() + 1) + '/' + FW_DAYS[4].getDate(), 'subject: 【weekly report】 + name + dates'],
    ['■ 今週の実績 <small>konshū no jisseki · done this week</small>', ''],
    ['・開発環境の構築(' + FW_FRI_DONE + '/' + FW_SETUP.length + '完了)、仕様書・設計書の読み込み', 'dev setup (4 of 5), read the spec and design docs'],
    ['・チケット#128 検索条件の追加 → 完了(レビュー済み)', 'ticket #128 done and reviewed'],
    ['■ 来週の予定 <small>raishū no yotei · plan for next week</small>', ''],
    ['・チケット#131 に' + jd(plusBiz(FW_DAYS[4], 1)) + 'から着手', 'start ticket #131 on Mon Apr 12'],
    ['■ 課題・相談事項 <small>kadai · sōdan jikō · issues, questions</small>', ''],
    ['・VPNアカウントが承認待ちのため、在宅勤務ができません', 'VPN still awaiting approval, so no remote work yet']
  ];
  var fwCode = [
    '# Case: Ravi’s first week',
    'Goal: learn the map, the words, the rhythm',
    '',
    '# Mon · 朝会 (morning meeting) + setup',
    '本日からこのプロジェクトに参加しました',
    '〜は、どなたにお願いすればよろしいでしょうか',
    '',
    '# Tue · the map and the words',
    '資料の格納場所を教えていただけますか',
    'Read the last month of 議事録 (minutes)',
    'Keep your own 用語集 yōgoshū (glossary)',
    '「〜」とは、具体的にどの処理を指しますか',
    '',
    '# Wed · first ticket',
    '完了条件 kanryō jōken · what counts as done',
    '〜という認識で合っていますか',
    '',
    '# Thu · stuck? ask after ~30 minutes',
    'What you tried + how long + the question',
    '',
    '# Fri · 週報 shūhō (weekly report)',
    '今週の実績 · 来週の予定 · 課題・相談事項'
  ];
  var fwAt = finder(fwCode, 'jt-first-week');
  var FW_ALL = TALK('f1').concat(['f1-tl', 'f1-doc', 'f1-tree', 'f1-gl', 'f1-rep', 'f1-side', 'f1-tally', 'f1-moral']);
  var fwSetup = function (n) {
    return '<div class="jit-b-dh">環境構築 kankyō kōchiku · setup checklist</div>' + FW_SETUP.map(function (r) {
      var ok = r[n];
      return '<div class="jit-b-ck' + (ok ? ' jit-b-done' : '') + '"><i>' + (ok ? '✓' : '…') + '</i><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span></div>';
    }).join('') + '<div class="jit-b-ckn">' + (n === 2 ? FW_MON_DONE : FW_FRI_DONE) + ' / ' + FW_SETUP.length + ' done</div>';
  };
  var fwDay = function (x, n) { trackSet(x, 'f1-tl', n, FW_TL.length); };
  S.push({
    level: 'pro', id: 'jt-first-week', title: 'Case: First Week on a Japanese Project', pillar: 'Case', file: 'first-week.md',
    tag: 'Five days, five habits: ask <b>where things are</b>, collect the <b>words</b>, confirm <b>done</b>, ask when stuck, <b>report</b> weekly.',
    code: fwCode.join('\n'),
    html: track('f1-tl', 24, 8, 580, FW_TL) +
      talk('f1', RAVI, NAKA.concat([1])) +
      it('f1-doc', 24, 96, '', { w: 440, cls: 'jit-b-doc hidden' }) +
      doc('f1-tree', 24, 96, 440, '共有フォルダ kyōyū forudā · shared folder', FW_TREE) +
      doc('f1-gl', 24, 96, 440, 'My 用語集 yōgoshū · project words', FW_GLOSS) +
      doc('f1-rep', 24, 88, 500, 'To: 中村さん · Cc: 鈴木さん · ' + jd(FW_DAYS[4]) + ' 17:30', FW_REPORT) +
      it('f1-side', 480, 96, '', { w: 296, cls: 'card blue jit-b-side hidden' }) +
      it('f1-tally', 24, 96, '<div class="jit-b-dh">Week 1 in numbers</div><div class="jit-b-tally">' + FW_DAYS.map(function (d, k) {
        return '<span class="blue"><b>' + FW_WORDS[k] + '</b>' + WD[d.getDay()] + '<small>new words</small></span>';
      }).join('') + '</div><div class="jit-b-sum">用語集: <b>' + FW_WORDS_ALL + '</b> words · setup <b>' + FW_FRI_DONE + '/' + FW_SETUP.length + '</b> · tickets done <b>1</b> · 週報 sent <b>✓</b></div>', { w: 440, cls: 'jit-b-doc hidden' }) +
      moral('f1-moral', 'Ask where things are, collect the words, confirm “done”, ask after 30 minutes stuck — and report every week'),
    steps: [
      { line: fwAt('# Case', 'Goal:'), say: 'Ravi joins Hoshizora Systems’ project for Kaede Logistics on ' + ed(FW_MON) + '. The first week is about the <b>map</b>, the <b>words</b> and the <b>rhythm</b>.', run: function (a) {
        var x = X(a); fwDay(x, 0);
        say2(x, 'f1', FW_ALL, '', '', '<b>Week 1</b> · nobody expects speed. They do notice good questions, clear reports and a tidy glossary.', [null, null], 'f1-tl');
      }, wait: 4200 },
      { line: fwAt('# Mon', '本日からこの'), say: 'Monday, the 朝会 (morning meeting): a short self-introduction with <b>what you worked on before</b> — the team wants to know what to give you.', run: function (a) {
        var x = X(a); fwDay(x, 1);
        say2(x, 'f1', FW_ALL,
          jp('本日からこのプロジェクトに参加しました、ラヴィと申します。前のプロジェクトでは、Javaでのバックエンド開発を担当しておりました。', 'honjitsu kara kono purojekuto ni sanka shimashita, Ravi to mōshimasu. mae no purojekuto de wa, Java de no bakkuendo kaihatsu o tantō shite orimashita', '“I’m Ravi, joining the project from today. On my last project I did Java back-end work.”'),
          jp('よろしくお願いします。まずは環境構築からお願いします。', 'yoroshiku onegai shimasu. mazu wa kankyō kōchiku kara onegai shimasu', '“Welcome. Please start with setting up your environment.”'),
          '<b>朝会</b> asakai · the daily morning meeting. Keep the intro to ~20 seconds.', ['hap', 'hap'], 'f1-tl');
      }, wait: 5000 },
      { line: fwAt('〜は、どなたに'), say: 'Setup: ' + FW_MON_DONE + ' of ' + FW_SETUP.length + ' items done on day one. For the rest, ask <b>who</b> handles each request — every company has its own route.', run: function (a) {
        var x = X(a); fwDay(x, 1);
        x.t('f1-doc', fwSetup(2));
        x.t('f1-side', side('Ask who, not just how', li(jp('VPNのアカウント申請は、どなたにお願いすればよろしいでしょうか。', 'VPN no akaunto shinsei wa, donata ni onegai sureba yoroshii deshō ka', '“Who should I ask for a VPN account?”')) + li(jp('開発環境の構築手順書は、どちらにありますか。', 'kaihatsu kankyō no kōchiku tejunsho wa, dochira ni arimasu ka', '“Where is the setup guide for the dev environment?”'))));
        x.paint(FW_ALL, 'f1-tl f1-doc f1-side');
      }, wait: 5000 },
      { line: fwAt('# Tue', '資料の格納場所', 'Read the last month'), say: 'Tuesday: learn the <b>map</b>. Where do the spec, the designs, the minutes and the issue list live? Read recent 議事録 — the decisions are there.', run: function (a) {
        var x = X(a); fwDay(x, 2);
        x.rows('f1-tree', FW_TREE.length, FW_TREE.length, [4, 5]);
        x.t('f1-side', side('The map', li(jp('資料の格納場所を教えていただけますか。', 'shiryō no kakunō basho o oshiete itadakemasu ka', '“Could you tell me where the documents are stored?”')) + li('Folders often follow the phases: 要件定義 → 基本設計 → 詳細設計 → テスト.') + li('議事録 + 課題管理表 = why things are the way they are.', 'yes')));
        x.paint(FW_ALL, 'f1-tl f1-tree f1-side');
      }, wait: 5000 },
      { line: fwAt('用語集 yōgoshū', '具体的にどの処理'), say: 'Every project has its own <b>words</b>. Ravi keeps a personal 用語集 and asks about any word whose meaning <i>here</i> is unclear.', run: function (a) {
        var x = X(a); fwDay(x, 2);
        x.rows('f1-gl', FW_GLOSS.length, FW_GLOSS.length, [4]);
        x.t('f1-side', side('Ask what it means here', li(jp('すみません、「締め処理」とは、具体的にどの処理を指しますか。', 'sumimasen, “shime shori” to wa, gutaiteki ni dono shori o sashimasu ka', '“Sorry — what exactly does ‘shime shori’ refer to here?”')) + li('Same word, different meaning per project: 締め can be daily, monthly, or per depot.') + li('Check the project’s own 用語集 first, if there is one.')));
        x.paint(FW_ALL, 'f1-tl f1-gl f1-side');
      }, wait: 5000 },
      { line: fwAt('# Wed', '完了条件', '認識で合っていますか'), say: 'Wednesday: the first ticket. Before starting, confirm the <b>完了条件</b> — what counts as done — and the date.', run: function (a) {
        var x = X(a); fwDay(x, 3);
        say2(x, 'f1', FW_ALL,
          jp('承知しました。完了条件を確認させてください。単体テストとレビューまで、という認識で合っていますか。', 'shōchi shimashita. kanryō jōken o kakunin sasete kudasai. tantai tesuto to rebyū made, to iu ninshiki de atte imasu ka', '“Got it. Let me confirm the done condition: up to unit tests and review — is that right?”'),
          jp('このチケット、金曜日までにお願いできますか。', 'kono chiketto, kin’yōbi made ni onegai dekimasu ka', '“Could you take this ticket, by Friday?”'),
          '<b>完了条件</b> kanryō jōken · the definition of done. Ask once now, not on Friday.', ['hap', null], 'f1-tl');
      }, wait: 5000 },
      { line: fwAt('# Thu', 'What you tried'), say: 'Thursday: stuck on a build error. After about <b>30 minutes</b>, ask — and say what you already tried, so the answer is quick.', run: function (a) {
        var x = X(a); fwDay(x, 4);
        say2(x, 'f1', FW_ALL,
          jp('今、少しよろしいですか。ビルドのエラーで詰まっていて、30分ほど調べたのですが、原因が分かりません。', 'ima, sukoshi yoroshii desu ka. birudo no erā de tsumatte ite, sanjuppun hodo shirabeta no desu ga, gen’in ga wakarimasen', '“Do you have a moment? I’m stuck on a build error — I’ve looked for 30 minutes but can’t find the cause.”'),
          jp('いいですよ。何を試しましたか。', 'ii desu yo. nani o tameshimashita ka', '“Sure. What have you tried?”'),
          'Have the answer ready: the error, what you tried, what you think. (30 min is a common team rule — ask yours.)', ['sad', 'hap'], 'f1-tl');
      }, wait: 5000 },
      { line: fwAt('# Fri', '今週の実績'), say: 'Friday: the <b>週報</b>. Three headings — done, next, issues — short lines, and the open problem (VPN) stated plainly.', run: function (a) {
        var x = X(a); fwDay(x, 5);
        x.rows('f1-rep', FW_REPORT.length, FW_REPORT.length, [6, 7]);
        x.t('f1-side', side('週報 shūhō', li('■ headings, ・ bullets — easy to scan') + li('Numbers: ' + FW_FRI_DONE + '/' + FW_SETUP.length + ', ticket numbers, dates') + li('課題 = what blocks you, so someone can act', 'yes')));
        x.pos('f1-side', 540, 92, 236);
        x.paint(FW_ALL, 'f1-tl f1-rep f1-side');
      }, wait: 5000 },
      { line: fwAt('Goal:'), say: 'End of week one: ' + FW_WORDS_ALL + ' new project words, ' + FW_FRI_DONE + ' of ' + FW_SETUP.length + ' setup items, one ticket done — and a team that knows what Ravi needs.', run: function (a) {
        var x = X(a); fwDay(x, 5);
        x.t('f1-side', side('Five habits', li('Mon · ask <b>who</b> handles what') + li('Tue · learn the map, keep a 用語集') + li('Wed · confirm 完了条件') + li('Thu · ask after ~30 min stuck') + li('Fri · 週報 with 課題')));
        x.pos('f1-side', 480, 96, 296);
        x.paint(FW_ALL, 'f1-tl f1-tally f1-side f1-moral');
      }, wait: 5200 }
    ]
  });

  /* ======================= 2. Case: reporting an incident ======================= */
  var IN_DAY = new Date(2027, 4, 12), IN_DUE = new Date(2027, 4, 14);
  if (jd(IN_DAY) !== '5月12日(水)' || jd(IN_DUE) !== '5月14日(金)' || jd(dayAdd(IN_DAY, -1)) !== '5月11日(火)') throw new Error('jt-incident: date data');
  var IN_TL = [
    ['発生', 'hassei', '08:40'], ['検知', 'kenchi', '08:52'], ['相談', 'sōdan · PM', '08:58'], ['第一報', 'dai-ippō', '09:10'],
    ['切り戻し', 'kirimodoshi', '09:25'], ['復旧', 'fukkyū', '10:05'], ['復旧報告', 'report', '10:20']
  ];
  var IN_T = IN_TL.map(function (r) { return mins(r[2]); });
  (function () { for (var k = 1; k < IN_T.length; k++) if (IN_T[k] <= IN_T[k - 1]) throw new Error('jt-incident: times out of order'); })();
  var IN_DETECT = IN_T[1] - IN_T[0], IN_FIRST = IN_T[3] - IN_T[1], IN_IMPACT = IN_T[5] - IN_T[0];
  if (IN_DETECT !== 12 || IN_FIRST !== 18 || IN_IMPACT !== 85 || IN_FIRST > 30) throw new Error('jt-incident: timeline data');
  var IN_SITES = [['東京', 'Tōkyō', 412], ['横浜', 'Yokohama', 530], ['千葉', 'Chiba', 298]];
  var IN_FAIL = sum(IN_SITES.map(function (s) { return s[2]; }));
  if (IN_FAIL !== 1240 || yen(IN_FAIL) !== '1,240') throw new Error('jt-incident: site data');
  var IN_FAIL_S = yen(IN_FAIL);
  var IN_WHY = [
    ['配送伝票のPDFが出力できない', 'delivery-slip PDFs fail'],
    ['PDF生成時に、フォントファイルが見つからない', 'the PDF engine cannot find a font file'],
    ['本番環境に、新しいフォントが配置されていなかった', 'the new font was never put on production'],
    ['検証環境には、手作業でフォントを入れていた', 'on staging, someone had added it by hand'],
    ['環境の差分を確認する手順がなかった', 'no step checked the difference between environments']
  ];
  var IN_MAIL = [
    ['件名:【障害報告・第一報】配送伝票のPDFが出力できない事象について', 'subject: 【incident · first report】 + the symptom'],
    ['かえで物流株式会社 石川様', 'recipient'],
    ['現在、配送伝票のPDFが出力できない事象が発生しております。', '“Delivery-slip PDFs currently cannot be output.”'],
    ['発生日時:' + jd(IN_DAY) + ' 8時40分ごろ', 'when it started (approx.)'],
    ['影響範囲:全拠点の伝票出力(登録・検索はご利用いただけます)', 'scope: slip printing at all sites; entry and search still work'],
    ['原因:調査中です。昨夜のリリースとの関連を確認しております。', 'cause: under investigation; checking last night’s release'],
    ['次回のご報告:10時までにご連絡いたします。', 'next update: by 10:00']
  ];
  var IN_REP = [
    ['件名', '【障害報告書】配送伝票PDF出力障害(' + jd(IN_DAY) + ')'],
    ['発生 / 復旧', jd(IN_DAY) + ' ' + IN_TL[0][2] + ' / ' + IN_TL[5][2] + '(影響時間 ' + IN_IMPACT + '分)'],
    ['影響範囲', '全' + IN_SITES.length + '拠点・伝票' + IN_FAIL_S + '件(再出力済み)'],
    ['原因', '本番環境へのフォントファイルの配置漏れ'],
    ['暫定対応', '前バージョンへの切り戻し(' + IN_TL[4][2] + '〜' + IN_TL[5][2] + ')'],
    ['恒久対応', 'フォントを構成管理に追加し、再リリース'],
    ['再発防止策', 'リリース前チェックに「環境差分の確認」を追加']
  ];
  var inCode = [
    '# Case: slips stop printing after a release',
    'Release ' + jd(dayAdd(IN_DAY, -1)) + ' night · alert next morning',
    '',
    '# 1 Tell your PM first (相談)',
    '至急ご相談です · facts, time, your guess',
    '',
    '# 2 第一報 within ~30 min of detection',
    '事象 · 発生日時 · 影響範囲 · 原因(調査中)',
    '次回のご報告:〜時までにご連絡いたします',
    '取り急ぎ、お電話にてご報告いたします',
    '',
    '# 3 Ask before you roll back',
    '切り戻しを実施してもよろしいでしょうか',
    '',
    '# 4 Recovery report',
    '〜時〜分に復旧いたしました + numbers',
    '',
    '# 5 Find the cause: なぜなぜ分析',
    'Ask “why?” until you reach a process gap',
    '',
    '# 6 障害報告書 by ' + jd(IN_DUE),
    '再発防止策: concrete, checkable',
    '✗ 今後は十分注意いたします'
  ];
  var inAt = finder(inCode, 'jt-incident');
  var IN_ALL = TALK('f2').concat(['f2-tl', 'f2-log', 'f2-side', 'f2-mail', 'f2-sites', 'f2-why', 'f2-rep', 'f2-moral']);
  var inStep = function (x, n) { trackSet(x, 'f2-tl', n, IN_TL.length); };
  var IN_MAXW = 180;
  S.push({
    level: 'pro', id: 'jt-incident', title: 'Case: Reporting an Incident', pillar: 'Case', file: 'incident-case.md',
    tag: 'From the first alert to the written report: tell the PM, send a <b>第一報</b> fast, ask before rolling back, find the <b>real cause</b>.',
    code: inCode.join('\n'),
    html: track('f2-tl', 24, 8, 580, IN_TL) +
      talk('f2', RAVI, SUZU.concat([1])) +
      it('f2-log', 24, 96, '<div class="jit-b-dh">監視ログ kanshi rogu · monitoring log</div>' +
        '<div class="jit-b-log"><span>08:40:12 ERROR PdfService font not found</span><span>08:40:15 ERROR PdfService font not found</span>' +
        '<span>08:41:02 ERROR PdfService font not found</span><span>08:52:00 ALERT  PDF error rate 100%</span><span>… slips failing at 東京 · 横浜 · 千葉</span></div>', { w: 440, cls: 'jit-b-doc hidden' }) +
      it('f2-side', 480, 96, '', { w: 296, cls: 'card purple jit-b-side hidden' }) +
      doc('f2-mail', 24, 88, 520, 'To: 石川様 · Cc: 鈴木 · ' + IN_TL[3][2], IN_MAIL) +
      it('f2-sites', 24, 96, '<div class="jit-b-dh">出力できなかった伝票 · failed slips by site</div>' + IN_SITES.map(function (s) {
        return '<div class="jit-b-bar"><span class="jit-b-blab">' + s[0] + '<small>' + s[1] + '</small></span><span class="jit-b-bt"><i style="width:' + Math.round(s[2] / 600 * IN_MAXW) + 'px"></i><b>' + s[2] + '</b></span></div>';
      }).join('') + '<div class="jit-b-bar jit-b-tot"><span class="jit-b-blab">合計<small>total</small></span><span class="jit-b-bt"><b>' + IN_FAIL_S + '件 · ' + IN_IMPACT + '分</b></span></div>', { w: 440, cls: 'jit-b-doc hidden' }) +
      it('f2-why', 24, 92, '<div class="jit-b-why">' + IN_WHY.map(function (w, k) {
        return '<div id="' + P + 'f2-why-' + k + '"><i>' + (k ? 'なぜ? ' + k : '事象') + '</i><span><b>' + w[0] + '</b><small>' + w[1] + '</small></span></div>';
      }).join('') + '</div>', { w: 500, cls: 'jit-b-plain hidden' }) +
      it('f2-rep', 24, 92, '<div class="jit-b-doch">障害報告書 <small>shōgai hōkokusho · incident report · 提出 ' + jd(IN_DUE) + '</small></div>' + IN_REP.map(function (r, k) {
        return '<div class="jit-b-rr" id="' + P + 'f2-rep-' + k + '"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
      }).join(''), { w: 520, cls: 'jit-b-doc hidden' }) +
      moral('f2-moral', 'Fast facts, a next-update time, permission before rollback — and prevention you can check'),
    steps: [
      { line: inAt('# Case', 'Release'), say: ed(IN_DAY) + ', 08:52: an alert. Since <b>08:40</b>, every delivery-slip PDF fails — the morning after a release.', run: function (a) {
        var x = X(a); inStep(x, 2);
        x.t('f2-side', side('Known / not known', li('Since ' + IN_TL[0][2] + ', all PDFs fail', 'yes') + li('All 3 sites (東京 · 横浜 · 千葉)', 'yes') + li('Entry and search still work', 'yes') + li('Cause: not known yet', 'no')));
        x.pos('f2-side', 480, 96, 296);
        x.paint(IN_ALL, 'f2-tl f2-log f2-side');
      }, wait: 4600 },
      { line: inAt('# 1 Tell', '至急ご相談'), say: 'First, Ravi tells the PM, Suzuki — <b>facts</b>, the start time and a clearly labelled guess. The PM owns the client contact.', run: function (a) {
        var x = X(a); inStep(x, 3);
        x.t('f2-l', FIG + '<b>' + RAVI[0] + '</b><small>' + RAVI[1] + '</small>');
        x.t('f2-r', FIG + '<b>' + SUZU[0] + '</b><small>' + SUZU[1] + '</small>');
        say2(x, 'f2', IN_ALL,
          jp('鈴木さん、至急ご相談です。8時40分ごろから、配送伝票のPDFが出力できない障害が発生しています。昨夜のリリースの影響の可能性があります。', 'Suzuki-san, shikyū go-sōdan desu. hachi-ji yonjuppun goro kara, haisō denpyō no PDF ga shutsuryoku dekinai shōgai ga hassei shite imasu. sakuya no rirīsu no eikyō no kanōsei ga arimasu', '“Suzuki-san, urgent: since about 8:40 delivery-slip PDFs fail. It may be last night’s release.”'),
          jp('了解です。石川様に第一報を入れます。切り戻しの準備をお願いします。', 'ryōkai desu. Ishikawa-sama ni dai-ippō o iremasu. kirimodoshi no junbi o onegai shimasu', '“Understood. I’ll send Ishikawa-sama a first report. Please prepare a rollback.”'),
          '<b>至急</b> shikyū · urgent. Inside the team: short, polite, facts first.', ['sad', null], 'f2-tl');
      }, wait: 5400 },
      { line: inAt('# 2 第一報', '事象 · 発生日時', '次回のご報告'), say: 'The 第一報 goes out at ' + IN_TL[3][2] + ' — <b>' + IN_FIRST + ' minutes</b> after detection. Facts, scope (including what still works), “under investigation”, and the <b>next update time</b>.', run: function (a) {
        var x = X(a); inStep(x, 4);
        x.rows('f2-mail', IN_MAIL.length, IN_MAIL.length, [4, 5, 6]);
        x.t('f2-side', side('Check', li('Detected → first report: <b>' + IN_FIRST + ' min</b> (target ≤ 30)', 'yes') + li('No guess stated as fact', 'yes') + li('Next update time given', 'yes')));
        x.pos('f2-side', 556, 96, 220);
        x.paint(IN_ALL, 'f2-tl f2-mail f2-side');
      }, wait: 5400 },
      { line: inAt('取り急ぎ'), say: 'For an urgent incident, Suzuki also <b>phones</b> — the email can wait in an inbox. 取り急ぎ means “quickly, for now”.', run: function (a) {
        var x = X(a); inStep(x, 4);
        x.t('f2-l', FIG + '<b>' + SUZU[0] + '</b><small>' + SUZU[1] + '</small>');
        x.t('f2-r', FIG + '<b>' + ISHI[0] + '</b><small>' + ISHI[1] + '</small>');
        say2(x, 'f2', IN_ALL,
          jp('お忙しいところ恐れ入ります。障害が発生しておりますので、取り急ぎ、お電話にてご報告いたします。', 'o-isogashii tokoro osoreirimasu. shōgai ga hassei shite orimasu no de, toriisogi, o-denwa nite go-hōkoku itashimasu', '“Sorry to call when you’re busy. An incident is occurring, so I’m reporting by phone for now.”'),
          jp('分かりました。現場には、手書きの伝票で対応するよう伝えます。', 'wakarimashita. genba ni wa, tegaki no denpyō de taiō suru yō tsutaemasu', '“Understood. I’ll tell the sites to use handwritten slips.”'),
          'Phone for speed, email for the record — send both.', ['sad', null], 'f2-tl');
      }, wait: 5200 },
      { line: inAt('# 3 Ask', '切り戻しを実施'), say: 'Rolling back removes last night’s changes too, so Suzuki asks the client <b>before</b> doing it.', run: function (a) {
        var x = X(a); inStep(x, 5);
        x.t('f2-l', FIG + '<b>' + SUZU[0] + '</b><small>' + SUZU[1] + '</small>');
        x.t('f2-r', FIG + '<b>' + ISHI[0] + '</b><small>' + ISHI[1] + '</small>');
        say2(x, 'f2', IN_ALL,
          jp('暫定対応として、昨夜のリリースを切り戻したいと考えております。実施してもよろしいでしょうか。', 'zantei taiō to shite, sakuya no rirīsu o kirimodoshitai to kangaete orimasu. jisshi shite mo yoroshii deshō ka', '“As a workaround, we’d like to roll back last night’s release. May we go ahead?”'),
          jp('はい、進めてください。', 'hai, susumete kudasai', '“Yes, please go ahead.”'),
          'Say what is lost: the new search conditions disappear until the fix.', ['hap', 'hap'], 'f2-tl');
      }, wait: 5000 },
      { line: inAt('# 4 Recovery', '〜時〜分に復旧'), say: 'Recovered at ' + IN_TL[5][2] + ': <b>' + IN_IMPACT + ' minutes</b> of impact and <b>' + IN_FAIL_S + '</b> failed slips across three sites — numbers the client can pass on.', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.t('f2-side', side('復旧報告 · ' + IN_TL[6][2], li(jp('10時5分に復旧いたしました。出力できなかった伝票' + IN_FAIL_S + '件は、現在再出力を進めております。', 'jū-ji gofun ni fukkyū itashimashita. shutsuryoku dekinakatta denpyō sen-nihyaku-yonjukken wa, genzai sai-shutsuryoku o susumete orimasu', '“Recovered at 10:05. We are re-issuing the 1,240 slips that failed.”')) + li('Report by ' + jd(IN_DUE) + ' promised', 'yes')));
        x.pos('f2-side', 480, 96, 296);
        x.paint(IN_ALL, 'f2-tl f2-sites f2-side');
      }, wait: 5200 },
      { line: inAt('# 5 Find', 'Ask “why?”'), say: '<b>なぜなぜ分析</b> (why-why analysis): keep asking “why?” past the technical cause until you reach the <b>process gap</b>.', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.rows('f2-why', IN_WHY.length, IN_WHY.length, [IN_WHY.length - 1]);
        x.t('f2-side', side('Where to stop', li('“The font was missing” is a fact, not a cause you can prevent.') + li('Stop at something a <b>process</b> can catch: here, no environment check.', 'yes') + li('Blame the process, not a person.')));
        x.pos('f2-side', 540, 92, 236);
        x.paint(IN_ALL, 'f2-tl f2-why f2-side');
      }, wait: 5400 },
      { line: inAt('# 6 障害報告書'), say: 'The 障害報告書, due ' + ed(IN_DUE) + ': dates and times, impact in numbers, cause, both fixes and prevention — one line each, details in attachments.', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.rows('f2-rep', IN_REP.length, IN_REP.length, []);
        x.t('f2-side', side('Tone', li('Facts and numbers, no excuses') + li(jp('ご迷惑をおかけし、誠に申し訳ございませんでした。', 'go-meiwaku o okake shi, makoto ni mōshiwake gozaimasen deshita', '“We sincerely apologise for the trouble.”') + '<small>once, at the top of the cover email</small>')));
        x.pos('f2-side', 560, 92, 216);
        x.paint(IN_ALL, 'f2-tl f2-rep f2-side');
      }, wait: 5200 },
      { line: inAt('再発防止策:', '✗ 今後は'), say: 'Prevention must be <b>concrete and checkable</b>. “We will be more careful” is not a 再発防止策.', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.rows('f2-rep', IN_REP.length, IN_REP.length, [5, 6]);
        x.t('f2-side', side('再発防止策', li('✗ 今後は十分注意いたします<small>“we’ll be more careful” — nothing to check</small>', 'no') + li('✓ リリース前チェックに「環境差分の確認」を追加いたしました<small>a step anyone can verify</small>', 'yes') + li('✓ フォントを構成管理に含めました<small>the file now ships with the code</small>', 'yes')));
        x.pos('f2-side', 560, 92, 216);
        x.paint(IN_ALL, 'f2-tl f2-rep f2-side f2-moral');
      }, wait: 5400 }
    ]
  });

  /* ======================= 3. Case: handling a change request ======================= */
  var CR_ASK = new Date(2027, 5, 2), CR_REPLY = plusBiz(CR_ASK, 2), CR_REL = new Date(2027, 5, 30), CR_NEXT = new Date(2027, 6, 28);
  var CR_IMPACT = [
    ['検索画面', 'kensaku gamen · search screen', 0.5],
    ['検索API', 'API · add the condition', 1],
    ['DBインデックス', 'index for the new filter', 0.5],
    ['追加テスト', 'tsuika tesuto · new tests', 1.5],
    ['回帰テスト', 'kaiki tesuto · regression', 1],
    ['設計書の更新', 'sekkeisho · update designs', 0.5]
  ];
  var CR_DAYS = sum(CR_IMPACT.map(function (r) { return r[2]; })), CR_RATE = 50000, CR_COST = CR_DAYS * CR_RATE;
  var CR_A = plusBiz(CR_REL, Math.ceil(CR_DAYS));
  if (CR_DAYS !== 5 || CR_COST !== 250000 || yen(CR_COST) !== '250,000') throw new Error('jt-change-request: impact data');
  if (jd(CR_ASK) !== '6月2日(水)' || jd(CR_REPLY) !== '6月4日(金)' || jd(CR_REL) !== '6月30日(水)' || jd(CR_A) !== '7月7日(水)' || jd(CR_NEXT) !== '7月28日(水)') throw new Error('jt-change-request: date data');
  var CR_LOG = [['CR-005', '帳票レイアウトの変更', 'form layout change', 'ok'], ['CR-006', 'ログイン画面のデザイン変更', 'login screen redesign', 'no'], ['CR-007', '検索条件に「拠点」を追加', 'add “site” to search', 'ok']];
  var CR_ST = { ok: ['承認済', 'green'], no: ['見送り', 'gray'], wait: ['承認待ち', 'amber'] };
  var CR_OK = CR_LOG.filter(function (r) { return r[3] === 'ok'; }).length;
  if (CR_OK !== 2 || CR_LOG.length !== 3) throw new Error('jt-change-request: log data');
  var CR_OPTS = [
    ['A案', 'include it in this release', 'リリース ' + jd(CR_REL) + ' → ' + jd(CR_A), '+' + yen(CR_COST) + '円 · release moves', 'amber'],
    ['B案', 'do it in the next release', '次回リリース ' + jd(CR_NEXT), '+' + yen(CR_COST) + '円 · no slip', 'green'],
    ['C案', 'work around it for now', 'CSVを出力し、Excelで拠点を絞り込む', 'no cost · manual step', 'gray']
  ];
  var CR_FORM = [
    ['変更番号', 'CR-007'],
    ['依頼日 / 依頼者', jd(CR_ASK) + ' / かえで物流 石川様'],
    ['変更内容', '配送検索画面の検索条件に「拠点」を追加'],
    ['区分', '追加要件(要件定義書に記載なし)'],
    ['影響', '画面・API・DB・テスト・設計書'],
    ['工数 / 費用', CR_DAYS.toFixed(1) + '人日 / ' + yen(CR_COST) + '円(税抜)'],
    ['対応案', 'B案:次回リリース(' + jd(CR_NEXT) + ')で対応'],
    ['承認', '石川様 · 承認待ち']
  ];
  var crCode = [
    '# Case: “just a small change”',
    'In the 定例, mid-testing, the client asks',
    'for one more search condition',
    '',
    '# 1 Don’t say yes (or no) on the spot',
    '影響を確認のうえ、〜までにご回答いたします',
    '',
    '# 2 What kind of request is it?',
    '不具合 · 仕様変更 · 追加要件',
    'Check the 要件定義書 / 基本設計書',
    '',
    '# 3 影響調査 eikyō chōsa · impact analysis',
    'Screen · API · DB · tests · documents',
    '',
    '# 4 Options, with dates and cost',
    'A案 / B案 / C案 + 弊社としては〜をおすすめします',
    '',
    '# 5 変更依頼書 henkō iraisho (change request)',
    '',
    '# 6 Agree in writing',
    'ご承認をお願いいたします',
    '変更管理表 · every CR, its status'
  ];
  var crAt = finder(crCode, 'jt-change-request');
  var CR_ALL = TALK('f3').concat(['f3-strip', 'f3-kind', 'f3-bars', 'f3-opts', 'f3-form', 'f3-log', 'f3-side', 'f3-moral']);
  var crKind = it('f3-kind', 24, 92, '<div class="jit-b-env">' + [
    ['不具合', 'fuguai · bug', 'spec says X, system does Y → fix it, no charge', 'red'],
    ['仕様変更', 'shiyō henkō · spec change', 'an agreed spec changes → change request', 'amber'],
    ['追加要件', 'tsuika yōken · new requirement', 'not in the spec at all → change request', 'purple']
  ].map(function (k, j) {
    return (j ? '<b class="jit-b-arr">·</b>' : '') + '<span class="' + k[3] + '" id="' + P + 'f3-k' + j + '"><b>' + k[0] + '</b><em>' + k[1] + '</em><small>' + k[2] + '</small></span>';
  }).join('') + '</div>', { w: 752, cls: 'jit-b-plain jit-b-kind hidden' });
  var CR_MAXW = 200;
  var crBars = it('f3-bars', 24, 92, '<div class="jit-b-dh">影響調査 · effort in 人日</div>' + CR_IMPACT.map(function (r) {
    return '<div class="jit-b-bar"><span class="jit-b-blab">' + r[0] + '<small>' + r[1] + '</small></span><span class="jit-b-bt"><i style="width:' + Math.round(r[2] / 2 * CR_MAXW) + 'px"></i><b>' + r[2] + '</b></span></div>';
  }).join('') + '<div class="jit-b-bar jit-b-tot"><span class="jit-b-blab">合計<small>total</small></span><span class="jit-b-bt"><b>' + CR_DAYS.toFixed(1) + ' 人日</b></span></div>', { w: 470, cls: 'jit-b-doc hidden' });
  var crOpts = it('f3-opts', 24, 92, '<div class="jit-b-opts">' + CR_OPTS.map(function (o, j) {
    return '<span class="' + o[4] + '" id="' + P + 'f3-o' + j + '"><b>' + o[0] + '</b><em>' + o[1] + '</em><span class="jit-b-ojp">' + o[2] + '</span><small>' + o[3] + '</small></span>';
  }).join('') + '</div>', { w: 752, cls: 'jit-b-plain hidden' });
  var crLog = it('f3-log', 24, 92, '<div class="jit-b-dh">変更管理表 henkō kanri-hyō · change log</div>' + CR_LOG.map(function (r, j) {
    return '<div class="jit-b-rr" id="' + P + 'f3-log-' + j + '"><b>' + r[0] + '</b><span>' + r[1] + '<small>' + r[2] + '</small></span><i class="jit-b-st ' + CR_ST[r[3]][1] + '">' + CR_ST[r[3]][0] + '</i></div>';
  }).join(''), { w: 520, cls: 'jit-b-doc jit-b-logdoc hidden' });
  S.push({
    level: 'pro', id: 'jt-change-request', title: 'Case: Handling a Change Request', pillar: 'Case', file: 'change-request.md',
    tag: 'A “small change” mid-test: don’t promise on the spot — <b>classify</b>, size the <b>impact</b>, offer <b>options</b>, agree <b>in writing</b>.',
    code: crCode.join('\n'),
    html: it('f3-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      talk('f3', SUZU, ISHI.concat([1])) +
      crKind + crBars + crOpts + crLog +
      it('f3-form', 24, 88, '<div class="jit-b-doch">変更依頼書 <small>henkō iraisho · change request form</small></div>' + CR_FORM.map(function (r, k) {
        return '<div class="jit-b-rr" id="' + P + 'f3-form-' + k + '"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
      }).join(''), { w: 500, cls: 'jit-b-doc jit-b-form hidden' }) +
      it('f3-side', 500, 92, '', { w: 276, cls: 'card purple jit-b-side hidden' }) +
      moral('f3-moral', 'No change without its impact, options with dates and cost — and approval in writing'),
    steps: [
      { line: crAt('# Case', 'In the 定例', 'for one more'), say: 'In the weekly 定例 during integration testing, Ishikawa-sama asks for one more search filter — “just a small change”.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('ちょっとした変更', 'chotto shita henkō', '“a small change” — the phrase to listen for'));
        say2(x, 'f3', CR_ALL, '',
          jp('検索画面に、拠点での絞り込みを追加できませんか。ちょっとした変更なので、今回のリリースに入れていただけると助かります。', 'kensaku gamen ni, kyoten de no shiborikomi o tsuika dekimasen ka. chotto shita henkō na no de, konkai no rirīsu ni irete itadakeru to tasukarimasu', '“Could you add a filter by site to the search screen? It’s a small change, so it would help to have it in this release.”'),
          'Release is ' + ed(CR_REL) + '. Testing is under way. Small for the user is not always small for the system.', [null, 'hap'], 'f3-strip');
      }, wait: 5200 },
      { line: crAt('# 1 Don’t', '影響を確認のうえ'), say: 'Suzuki neither promises nor refuses. Thank them, then commit to an <b>answer date</b>: ' + ed(CR_REPLY) + '.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('持ち帰って確認いたします', 'mochikaette kakunin itashimasu', '“I’ll take it back and check.”'));
        say2(x, 'f3', CR_ALL,
          jp('ご要望ありがとうございます。影響を確認のうえ、' + jd(CR_REPLY) + 'までにご回答いたします。', 'go-yōbō arigatō gozaimasu. eikyō o kakunin no ue, rokugatsu yokka (kin) made ni go-kaitō itashimasu', '“Thank you for the request. We’ll check the impact and answer by Fri Jun 4.”'),
          '', '✗ 簡単なので大丈夫です (“it’s easy, no problem”) · ✗ できません (“we can’t”) — both too early.', ['hap', null], 'f3-strip');
      }, wait: 5000 },
      { line: crAt('# 2 What kind', '不具合 · 仕様変更', 'Check the 要件定義書'), say: 'Classify it. A <b>不具合</b> is fixed free; a <b>仕様変更</b> or <b>追加要件</b> goes through change control. The filter is in no document: an 追加要件.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('要件定義書に記載がございません', 'yōken teigisho ni kisai ga gozaimasen', '“It is not written in the requirements document.”'));
        x.on('f3-k0 f3-k1', P + 'dim', true); x.on('f3-k2', P + 'dim', false); x.on('f3-k2', P + 'pick', true);
        x.t('f3-side', side('This request', li('要件定義書 and 基本設計書: no filter by site → <b>追加要件</b>') + li(jp('今回のご要望は、追加要件として変更管理の対象となります。', 'konkai no go-yōbō wa, tsuika yōken to shite henkō kanri no taishō to narimasu', '“This request is a new requirement, so it goes through change control.”'))));
        x.pos('f3-side', 24, 236, 752);
        x.paint(CR_ALL, 'f3-strip f3-kind f3-side');
      }, wait: 5000 },
      { line: crAt('# 3 影響調査', 'Screen · API'), say: 'The <b>影響調査</b> (impact analysis): screen, API, a DB index, new and regression tests, design documents — <b>' + CR_DAYS.toFixed(1) + ' person-days</b>, half of it testing.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('影響調査 eikyō chōsa', '', 'impact analysis: everything the change touches'));
        x.t('f3-side', side('“Small” change, real work', li('The screen itself: only <b>' + CR_IMPACT[0][2] + '</b> 人日') + li('Tests: <b>' + (CR_IMPACT[3][2] + CR_IMPACT[4][2]) + '</b> 人日 — mid-test, everything must be re-checked') + li('Design documents must match the system.')));
        x.pos('f3-side', 510, 92, 266);
        x.paint(CR_ALL, 'f3-strip f3-bars f3-side');
      }, wait: 5200 },
      { line: crAt('# 4 Options', 'A案 / B案'), say: 'Three options with <b>dates and cost</b>. A moves the release to ' + ed(CR_A) + '; B keeps it and adds the filter on ' + ed(CR_NEXT) + '; C is a free workaround.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('弊社としては、B案をおすすめいたします。', 'heisha to shite wa, B-an o osusume itashimasu', '“We recommend option B.”'));
        x.on('f3-o0 f3-o1 f3-o2', P + 'pick', false);
        x.on('f3-o1', P + 'pick', true);
        x.t('f3-side', side('Why B?', li(jp('今回のリリース日を守りつつ、十分にテストできるためです。', 'konkai no rirīsu-bi o mamoritsutsu, jūbun ni tesuto dekiru tame desu', '“It keeps this release date and allows proper testing.”')) + li('Cost: ' + CR_DAYS.toFixed(1) + ' 人日 × ' + yen(CR_RATE) + '円 = <b>' + yen(CR_COST) + '円</b> (fictional rate, tax excl.)')));
        x.pos('f3-side', 24, 270, 752);
        x.paint(CR_ALL, 'f3-strip f3-opts f3-side');
      }, wait: 5600 },
      { line: crAt('# 5 変更依頼書'), say: 'Write it up in a <b>変更依頼書</b> (change request form): number, who asked when, what, type, impact, effort and cost, the option — and an approval line.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('変更依頼書 henkō iraisho', '', 'the change request form'));
        x.rows('f3-form', CR_FORM.length, CR_FORM.length, [3, 5, 6]);
        x.t('f3-side', side('Phrases', li(jp('追加費用は' + (CR_COST / 10000) + '万円(税抜)となります。', 'tsuika hiyō wa nijūgo-man en (zeinuki) to narimasu', '“The additional cost is ¥250,000 (excl. tax).”')) + li(jp('詳細は変更依頼書に記載しております。', 'shōsai wa henkō iraisho ni kisai shite orimasu', '“Details are in the change request form.”'))));
        x.pos('f3-side', 540, 88, 236);
        x.paint(CR_ALL, 'f3-strip f3-form f3-side');
      }, wait: 5400 },
      { line: crAt('# 6 Agree', 'ご承認を'), say: 'Ishikawa-sama chooses B. Suzuki confirms it will be <b>in writing</b> — minutes and the form — and asks for formal approval.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('ご承認をお願いいたします', 'go-shōnin o onegai itashimasu', '“We ask for your approval.”'));
        say2(x, 'f3', CR_ALL,
          jp('承知いたしました。合意内容を議事録と変更依頼書に記載し、本日中にお送りいたします。ご承認をお願いいたします。', 'shōchi itashimashita. gōi naiyō o gijiroku to henkō iraisho ni kisai shi, honjitsu-chū ni o-okuri itashimasu. go-shōnin o onegai itashimasu', '“Certainly. We’ll put the agreement in the minutes and the form and send them today. Please approve them.”'),
          jp('B案でお願いします。', 'B-an de onegai shimasu', '“Option B, please.”'),
          'Spoken agreement is a start. The written approval protects both sides.', ['hap', 'hap'], 'f3-strip');
      }, wait: 5400 },
      { line: crAt('変更管理表'), say: 'Every request goes in the <b>変更管理表</b> (change log) with its status — approved, declined or waiting. CR-007 joins ' + (CR_LOG.length - 1) + ' earlier ones.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('変更管理表 henkō kanri-hyō', '', 'the change log: one row per request'));
        x.rows('f3-log', CR_LOG.length, CR_LOG.length, [CR_LOG.length - 1]);
        x.t('f3-side', side('Why a log?', li('Approved so far: <b>' + CR_OK + '</b> of ' + CR_LOG.length) + li('Shows scope growth at a glance') + li('Feeds the next estimate and the final 検収 (acceptance)')));
        x.pos('f3-side', 560, 92, 216);
        x.paint(CR_ALL, 'f3-strip f3-log f3-side');
      }, wait: 5000 },
      { line: crAt('# 1 Don’t', '# 2 What kind', '# 3 影響調査', '# 4 Options', '# 6 Agree'), say: 'The pattern for any “small change”: hold, classify, size, offer options, agree in writing, log it.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('書面での合意', 'shomen de no gōi', 'agreement in writing'));
        x.t('f3-side', side('The pattern', li('1 · 持ち帰る — answer by a date') + li('2 · 不具合? 仕様変更? 追加要件?') + li('3 · 影響調査 in 人日') + li('4 · options + dates + cost + a recommendation') + li('5 · 変更依頼書 → 承認 → 変更管理表')));
        x.pos('f3-side', 24, 92, 470);
        x.paint(CR_ALL, 'f3-strip f3-side f3-moral');
      }, wait: 5200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jt-first-week': {
      facts: [
        ['朝会 asakai', 'the short daily morning meeting; many teams use it like a stand-up'],
        ['環境構築', 'setting up the development environment; access requests often need a named approver'],
        ['用語集 yōgoshū', 'a glossary; business words (出荷, 伝票, 締め) often matter more than technical ones'],
        ['完了条件', 'the done condition for a task — confirm it when you accept the task'],
        ['週報 shūhō', 'a weekly report; common headings are 今週の実績 · 来週の予定 · 課題・相談事項']
      ],
      pitfalls: [
        'Waiting silently for access instead of asking who approves it.',
        'Guessing the meaning of a business word because it “looks” clear.',
        'Asking after three hours stuck — or after three minutes without trying anything.',
        'A weekly report with no 課題, so nobody knows you are blocked.'
      ],
      uses: [
        'Joining any client project, onsite or remote.',
        'Onboarding a new member yourself: give them the map, the glossary and a first small ticket.',
        'Moving to a new team inside the same company.'
      ],
      interview: [
        { q: 'You join a Japanese project tomorrow. What do you do in week one?', a: 'Introduce myself with my background, get access by asking who approves it, learn where documents live, read recent minutes, start a glossary, confirm the done condition of my first task, and send a weekly report.' },
        { q: 'You are stuck. How do you ask for help?', a: 'After a reasonable time box, say what the problem is, what I tried and for how long: 「〜で詰まっていて、30分ほど調べたのですが…」' }
      ]
    },
    'jt-incident': {
      facts: [
        ['Order of contact', 'inside first (PM / lead), then the client — usually the PM owns the client message'],
        ['第一報', 'fast and factual; many teams aim for about 30 minutes from detection — check your contract or SLA'],
        ['取り急ぎ', '“quickly / for now” — used when a fuller report will follow'],
        ['なぜなぜ分析', 'why-why analysis: repeat “why?” until you reach something a process can prevent'],
        ['再発防止策', 'prevention measures; good ones are concrete, owned and checkable']
      ],
      pitfalls: [
        'Rolling back without the client’s OK when it removes features they rely on.',
        'Stopping the “why” chain at a person (“X forgot”) instead of a process gap.',
        'Writing 今後は十分注意いたします as the only prevention.',
        'A report with no numbers: no times, no counts, no impact minutes.'
      ],
      uses: [
        'Production incidents after a release, batch failures, data errors.',
        'Monthly service reports that summarise incidents and prevention status.',
        'Post-incident reviews with the client (振り返り).'
      ],
      interview: [
        { q: 'Production breaks right after your release. What are your first three actions?', a: 'Tell my PM with facts and time, help send a 第一報 with scope and the next update time, and prepare a rollback to propose to the client as a workaround.' },
        { q: 'What makes a good 再発防止策?', a: 'It targets the process gap from the why-why analysis, has an owner and a date, and can be checked — e.g. a new item on the release checklist.' }
      ]
    },
    'jt-change-request': {
      facts: [
        ['不具合 / 仕様変更 / 追加要件', 'bug (fix in scope) vs change to an agreed spec vs a new requirement — the last two need change control'],
        ['影響調査', 'impact analysis: screens, APIs, data, tests, documents, schedule and cost'],
        ['変更依頼書', 'a change request form; in many contracts work starts only after it is approved'],
        ['変更管理表', 'a log of all change requests and their status'],
        ['Different angle', 'asking to move a deadline is in business-japanese; project-management covers change control in general — this case is the Japanese wording and documents']
      ],
      pitfalls: [
        'Saying 簡単です in the meeting and absorbing the work for free.',
        'Refusing flatly instead of offering options.',
        'Forgetting regression tests and document updates in the impact.',
        'Starting work on a verbal OK with no written approval.'
      ],
      uses: [
        'Any request in a fixed-price (請負) project after the spec is agreed.',
        'Client feedback during UAT that is really a new requirement.',
        'Internal requests from another team that change your API.'
      ],
      interview: [
        { q: 'A client asks for a “small change” mid-testing. What do you say in the meeting?', a: 'Thank them and promise an answer by a date after checking the impact: 「影響を確認のうえ、〇日までにご回答いたします。」' },
        { q: 'What goes into a change request?', a: 'Number, requester and date, content, type, impact, effort and cost, options with dates, the chosen option and the approval.' }
      ]
    }
  });
})();
