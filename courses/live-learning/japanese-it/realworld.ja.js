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

  var SUZU = ['Suzuki', 'Hoshizora · PM'], NAKA = ['Nakamura', 'Hoshizora · チームリーダー'];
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
  var FW_TL = FW_DAYS.map(function (d, k) { return [WD[d.getDay()] + '曜日', WDE[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate(), ['朝会 · 環境構築', '資料 · 言葉', '初めてのチケット', '詰まる → 質問', '週報'][k]]; });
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
    ['件名:【週報】ラヴィ ' + (FW_DAYS[0].getMonth() + 1) + '/' + FW_DAYS[0].getDate() + '〜' + (FW_DAYS[4].getMonth() + 1) + '/' + FW_DAYS[4].getDate(), '件名：【週報】+ 名前 + 日付'],
    ['■ 今週の実績 <small>konshū no jisseki · done this week</small>', ''],
    ['・開発環境の構築(' + FW_FRI_DONE + '/' + FW_SETUP.length + '完了)、仕様書・設計書の読み込み', 'dev setup (4 of 5), read the spec and design docs'],
    ['・チケット#128 検索条件の追加 → 完了(レビュー済み)', 'ticket #128 done and reviewed'],
    ['■ 来週の予定 <small>raishū no yotei · plan for next week</small>', ''],
    ['・チケット#131 に' + jd(plusBiz(FW_DAYS[4], 1)) + 'から着手', 'start ticket #131 on Mon Apr 12'],
    ['■ 課題・相談事項 <small>kadai · sōdan jikō · issues, questions</small>', ''],
    ['・VPNアカウントが承認待ちのため、在宅勤務ができません', 'VPN still awaiting approval, so no remote work yet']
  ];
  var fwCode = [
    '# 事例：Ravi の最初の 1 週間',
    '目標：全体像・言葉・リズムをつかむ',
    '',
    '# 月曜 · 朝会（朝のミーティング）+ 環境構築',
    '本日からこのプロジェクトに参加しました',
    '〜は、どなたにお願いすればよろしいでしょうか',
    '',
    '# 火曜 · 全体像と言葉',
    '資料の格納場所を教えていただけますか',
    '直近 1 か月分の 議事録 を読む',
    '自分の 用語集 yōgoshū（用語の一覧）を作る',
    '「〜」とは、具体的にどの処理を指しますか',
    '',
    '# 水曜 · 最初のチケット',
    '完了条件 kanryō jōken · 何をもって完了とするか',
    '〜という認識で合っていますか',
    '',
    '# 木曜 · 詰まったら？ 約 30 分で質問',
    '試したこと + かかった時間 + 質問',
    '',
    '# 金曜 · 週報 shūhō（週次の報告）',
    '今週の実績 · 来週の予定 · 課題・相談事項'
  ];
  var fwAt = finder(fwCode, 'jt-first-week');
  var FW_ALL = TALK('f1').concat(['f1-tl', 'f1-doc', 'f1-tree', 'f1-gl', 'f1-rep', 'f1-side', 'f1-tally', 'f1-moral']);
  var fwSetup = function (n) {
    return '<div class="jit-b-dh">環境構築 kankyō kōchiku · チェックリスト</div>' + FW_SETUP.map(function (r) {
      var ok = r[n];
      return '<div class="jit-b-ck' + (ok ? ' jit-b-done' : '') + '"><i>' + (ok ? '✓' : '…') + '</i><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span></div>';
    }).join('') + '<div class="jit-b-ckn">' + (n === 2 ? FW_MON_DONE : FW_FRI_DONE) + ' / ' + FW_SETUP.length + ' 完了</div>';
  };
  var fwDay = function (x, n) { trackSet(x, 'f1-tl', n, FW_TL.length); };
  S.push({
    level: 'pro', id: 'jt-first-week', title: '事例：日本のプロジェクトでの最初の 1 週間', pillar: 'ケース', file: 'first-week.md',
    tag: '5 日間で 5 つの習慣：<b>物の場所</b>を聞く、<b>言葉</b>を集める、<b>完了</b>の条件を確認する、詰まったら聞く、毎週<b>報告</b>する。',
    code: fwCode.join('\n'),
    html: track('f1-tl', 24, 8, 580, FW_TL) +
      talk('f1', RAVI, NAKA.concat([1])) +
      it('f1-doc', 24, 96, '', { w: 440, cls: 'jit-b-doc hidden' }) +
      doc('f1-tree', 24, 96, 440, '共有フォルダ kyōyū forudā · shared folder', FW_TREE) +
      doc('f1-gl', 24, 96, 440, '自分の 用語集 yōgoshū · プロジェクトの言葉', FW_GLOSS) +
      doc('f1-rep', 24, 88, 500, 'To: 中村さん · Cc: 鈴木さん · ' + jd(FW_DAYS[4]) + ' 17:30', FW_REPORT) +
      it('f1-side', 480, 96, '', { w: 296, cls: 'card blue jit-b-side hidden' }) +
      it('f1-tally', 24, 96, '<div class="jit-b-dh">1 週目を数字で</div><div class="jit-b-tally">' + FW_DAYS.map(function (d, k) {
        return '<span class="blue"><b>' + FW_WORDS[k] + '</b>' + WD[d.getDay()] + '<small>新しい言葉</small></span>';
      }).join('') + '</div><div class="jit-b-sum">用語集: <b>' + FW_WORDS_ALL + '</b> 語 · 環境構築 <b>' + FW_FRI_DONE + '/' + FW_SETUP.length + '</b> · 完了チケット <b>1</b> · 週報 送信 <b>✓</b></div>', { w: 440, cls: 'jit-b-doc hidden' }) +
      moral('f1-moral', '物の場所を聞き、言葉を集め、「完了」を確認し、30 分詰まったら質問し、毎週報告する'),
    steps: [
      { line: fwAt('# 事例', '目標：'), say: 'Ravi は Kaede Logistics 向けの Hoshizora Systems のプロジェクトに ' + ed(FW_MON) + 'から参加します。最初の 1 週間の目的は、<b>全体像</b>、<b>言葉</b>、<b>リズム</b>をつかむことです。', run: function (a) {
        var x = X(a); fwDay(x, 0);
        say2(x, 'f1', FW_ALL, '', '', '<b>1 週目</b> · 誰もスピードは期待していません。でも、よい質問、わかりやすい報告、整理された用語集には気づいてくれます。', [null, null], 'f1-tl');
      }, wait: 4200 },
      { line: fwAt('# 月曜', '本日からこの'), say: '月曜日の 朝会（朝のミーティング）：<b>以前に担当していた仕事</b>を入れた短い自己紹介をします。チームは何を任せればよいかを知りたいのです。', run: function (a) {
        var x = X(a); fwDay(x, 1);
        say2(x, 'f1', FW_ALL,
          jp('本日からこのプロジェクトに参加しました、ラヴィと申します。前のプロジェクトでは、Javaでのバックエンド開発を担当しておりました。', 'honjitsu kara kono purojekuto ni sanka shimashita, Ravi to mōshimasu. mae no purojekuto de wa, Java de no bakkuendo kaihatsu o tantō shite orimashita', '“I’m Ravi, joining the project from today. On my last project I did Java back-end work.”'),
          jp('よろしくお願いします。まずは環境構築からお願いします。', 'yoroshiku onegai shimasu. mazu wa kankyō kōchiku kara onegai shimasu', '“Welcome. Please start with setting up your environment.”'),
          '<b>朝会</b> asakai · 毎朝の短いミーティング。自己紹介は 20 秒ほどに収めます。', ['hap', 'hap'], 'f1-tl');
      }, wait: 5000 },
      { line: fwAt('〜は、どなたに'), say: '環境構築：初日に ' + FW_MON_DONE + ' / ' + FW_SETUP.length + ' 項目が完了。残りについては、それぞれの依頼を<b>誰が</b>担当しているかを聞きます。手続きの流れは会社ごとに違います。', run: function (a) {
        var x = X(a); fwDay(x, 1);
        x.t('f1-doc', fwSetup(2));
        x.t('f1-side', side('方法だけでなく、担当者を聞く', li(jp('VPNのアカウント申請は、どなたにお願いすればよろしいでしょうか。', 'VPN no akaunto shinsei wa, donata ni onegai sureba yoroshii deshō ka', '“Who should I ask for a VPN account?”')) + li(jp('開発環境の構築手順書は、どちらにありますか。', 'kaihatsu kankyō no kōchiku tejunsho wa, dochira ni arimasu ka', '“Where is the setup guide for the dev environment?”'))));
        x.paint(FW_ALL, 'f1-tl f1-doc f1-side');
      }, wait: 5000 },
      { line: fwAt('# 火曜', '資料の格納場所', '直近 1 か月分'), say: '火曜日：<b>全体像</b>をつかみます。仕様書、設計書、議事録、課題管理表はどこにあるでしょうか？ 最近の 議事録 を読みましょう — 決定事項はそこにあります。', run: function (a) {
        var x = X(a); fwDay(x, 2);
        x.rows('f1-tree', FW_TREE.length, FW_TREE.length, [4, 5]);
        x.t('f1-side', side('全体像', li(jp('資料の格納場所を教えていただけますか。', 'shiryō no kakunō basho o oshiete itadakemasu ka', '“Could you tell me where the documents are stored?”')) + li('フォルダは工程に沿っていることが多い：要件定義 → 基本設計 → 詳細設計 → テスト。') + li('議事録 + 課題管理表 = 物事が今の形になっている理由。', 'yes')));
        x.paint(FW_ALL, 'f1-tl f1-tree f1-side');
      }, wait: 5000 },
      { line: fwAt('用語集 yōgoshū', '具体的にどの処理'), say: 'どのプロジェクトにも独自の<b>言葉</b>があります。Ravi は自分用の 用語集 を作り、<i>このプロジェクトで</i>の意味がわからない言葉は質問します。', run: function (a) {
        var x = X(a); fwDay(x, 2);
        x.rows('f1-gl', FW_GLOSS.length, FW_GLOSS.length, [4]);
        x.t('f1-side', side('このプロジェクトでの意味を聞く', li(jp('すみません、「締め処理」とは、具体的にどの処理を指しますか。', 'sumimasen, “shime shori” to wa, gutaiteki ni dono shori o sashimasu ka', '“Sorry — what exactly does ‘shime shori’ refer to here?”')) + li('同じ言葉でも、プロジェクトによって意味が違う：締め は日次の場合も、月次の場合も、拠点ごとの場合もある。') + li('プロジェクト独自の 用語集 があれば、まずそれを確認する。')));
        x.paint(FW_ALL, 'f1-tl f1-gl f1-side');
      }, wait: 5000 },
      { line: fwAt('# 水曜', '完了条件', '認識で合っていますか'), say: '水曜日：最初のチケットです。始める前に、<b>完了条件</b>（何をもって完了とするか）と期限を確認します。', run: function (a) {
        var x = X(a); fwDay(x, 3);
        say2(x, 'f1', FW_ALL,
          jp('承知しました。完了条件を確認させてください。単体テストとレビューまで、という認識で合っていますか。', 'shōchi shimashita. kanryō jōken o kakunin sasete kudasai. tantai tesuto to rebyū made, to iu ninshiki de atte imasu ka', '“Got it. Let me confirm the done condition: up to unit tests and review — is that right?”'),
          jp('このチケット、金曜日までにお願いできますか。', 'kono chiketto, kin’yōbi made ni onegai dekimasu ka', '“Could you take this ticket, by Friday?”'),
          '<b>完了条件</b> kanryō jōken · 完了の定義。金曜日ではなく、今 1 回確認します。', ['hap', null], 'f1-tl');
      }, wait: 5000 },
      { line: fwAt('# 木曜', '試したこと'), say: '木曜日：ビルドエラーで詰まりました。<b>30 分</b>ほどたったら質問します。すでに試したことも伝えれば、早く答えてもらえます。', run: function (a) {
        var x = X(a); fwDay(x, 4);
        say2(x, 'f1', FW_ALL,
          jp('今、少しよろしいですか。ビルドのエラーで詰まっていて、30分ほど調べたのですが、原因が分かりません。', 'ima, sukoshi yoroshii desu ka. birudo no erā de tsumatte ite, sanjuppun hodo shirabeta no desu ga, gen’in ga wakarimasen', '“Do you have a moment? I’m stuck on a build error — I’ve looked for 30 minutes but can’t find the cause.”'),
          jp('いいですよ。何を試しましたか。', 'ii desu yo. nani o tameshimashita ka', '“Sure. What have you tried?”'),
          '答えを用意しておく：エラー、試したこと、自分の考え。（30 分はよくあるチームのルールです — 自分のチームに確認しましょう。）', ['sad', 'hap'], 'f1-tl');
      }, wait: 5000 },
      { line: fwAt('# 金曜', '今週の実績'), say: '金曜日：<b>週報</b>です。見出しは 3 つ（実績、予定、課題）、短い行で、未解決の問題（VPN）もはっきり書きます。', run: function (a) {
        var x = X(a); fwDay(x, 5);
        x.rows('f1-rep', FW_REPORT.length, FW_REPORT.length, [6, 7]);
        x.t('f1-side', side('週報 shūhō', li('■ 見出し、・ 箇条書き — 読み飛ばしやすい') + li('数字： ' + FW_FRI_DONE + '/' + FW_SETUP.length + '、チケット番号、日付') + li('課題 = 自分を止めているもの。誰かが動けるように書く', 'yes')));
        x.pos('f1-side', 540, 92, 236);
        x.paint(FW_ALL, 'f1-tl f1-rep f1-side');
      }, wait: 5000 },
      { line: fwAt('目標：'), say: '1 週目の終わり：プロジェクトの新しい言葉 ' + FW_WORDS_ALL + ' 語、環境構築 ' + FW_FRI_DONE + ' / ' + FW_SETUP.length + ' 項目、チケット 1 件完了。そしてチームは Ravi に何が必要かを把握しています。', run: function (a) {
        var x = X(a); fwDay(x, 5);
        x.t('f1-side', side('5 つの習慣', li('月曜 · 何を<b>誰が</b>担当しているか聞く') + li('火曜 · 全体像をつかみ、用語集 を作る') + li('水曜 · 完了条件 を確認する') + li('木曜 · 約 30 分詰まったら質問する') + li('金曜 · 課題 を入れた 週報')));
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
    ['件名:【障害報告・第一報】配送伝票のPDFが出力できない事象について', '件名：【障害報告・第一報】+ 事象'],
    ['かえで物流株式会社 石川様', '宛先'],
    ['現在、配送伝票のPDFが出力できない事象が発生しております。', '“Delivery-slip PDFs currently cannot be output.”'],
    ['発生日時:' + jd(IN_DAY) + ' 8時40分ごろ', '発生した時刻（おおよそ）'],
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
    '# 事例：更新の翌朝、伝票が出力できない',
    'リリース ' + jd(dayAdd(IN_DAY, -1)) + ' の夜 · 翌朝にアラート',
    '',
    '# 1 まず PM に伝える（相談）',
    '至急ご相談です · 事実、時刻、自分の推測',
    '',
    '# 2 第一報 は検知から約 30 分以内に',
    '事象 · 発生日時 · 影響範囲 · 原因(調査中)',
    '次回のご報告:〜時までにご連絡いたします',
    '取り急ぎ、お電話にてご報告いたします',
    '',
    '# 3 切り戻しの前に確認する',
    '切り戻しを実施してもよろしいでしょうか',
    '',
    '# 4 復旧報告',
    '〜時〜分に復旧いたしました + 数字',
    '',
    '# 5 原因を探る：なぜなぜ分析',
    'プロセスの穴に行き着くまで「なぜ？」を繰り返す',
    '',
    '# 6 障害報告書 の提出期限 ' + jd(IN_DUE),
    '再発防止策: 具体的で、確認できること',
    '✗ 今後は十分注意いたします'
  ];
  var inAt = finder(inCode, 'jt-incident');
  var IN_ALL = TALK('f2').concat(['f2-tl', 'f2-log', 'f2-side', 'f2-mail', 'f2-sites', 'f2-why', 'f2-rep', 'f2-moral']);
  var inStep = function (x, n) { trackSet(x, 'f2-tl', n, IN_TL.length); };
  var IN_MAXW = 180;
  S.push({
    level: 'pro', id: 'jt-incident', title: '事例：障害を報告する', pillar: 'ケース', file: 'incident-case.md',
    tag: '最初のアラートから報告書まで：PM に伝え、<b>第一報</b>をすばやく送り、切り戻しの前に確認し、<b>本当の原因</b>を突き止めます。',
    code: inCode.join('\n'),
    html: track('f2-tl', 24, 8, 580, IN_TL) +
      talk('f2', RAVI, SUZU.concat([1])) +
      it('f2-log', 24, 96, '<div class="jit-b-dh">監視ログ kanshi rogu · monitoring log</div>' +
        '<div class="jit-b-log"><span>08:40:12 ERROR PdfService font not found</span><span>08:40:15 ERROR PdfService font not found</span>' +
        '<span>08:41:02 ERROR PdfService font not found</span><span>08:52:00 ALERT  PDF error rate 100%</span><span>… slips failing at 東京 · 横浜 · 千葉</span></div>', { w: 440, cls: 'jit-b-doc hidden' }) +
      it('f2-side', 480, 96, '', { w: 296, cls: 'card purple jit-b-side hidden' }) +
      doc('f2-mail', 24, 88, 520, 'To: 石川様 · Cc: 鈴木 · ' + IN_TL[3][2], IN_MAIL) +
      it('f2-sites', 24, 96, '<div class="jit-b-dh">出力できなかった伝票 · 拠点別</div>' + IN_SITES.map(function (s) {
        return '<div class="jit-b-bar"><span class="jit-b-blab">' + s[0] + '<small>' + s[1] + '</small></span><span class="jit-b-bt"><i style="width:' + Math.round(s[2] / 600 * IN_MAXW) + 'px"></i><b>' + s[2] + '</b></span></div>';
      }).join('') + '<div class="jit-b-bar jit-b-tot"><span class="jit-b-blab">合計<small>total</small></span><span class="jit-b-bt"><b>' + IN_FAIL_S + '件 · ' + IN_IMPACT + '分</b></span></div>', { w: 440, cls: 'jit-b-doc hidden' }) +
      it('f2-why', 24, 92, '<div class="jit-b-why">' + IN_WHY.map(function (w, k) {
        return '<div id="' + P + 'f2-why-' + k + '"><i>' + (k ? 'なぜ? ' + k : '事象') + '</i><span><b>' + w[0] + '</b><small>' + w[1] + '</small></span></div>';
      }).join('') + '</div>', { w: 500, cls: 'jit-b-plain hidden' }) +
      it('f2-rep', 24, 92, '<div class="jit-b-doch">障害報告書 <small>shōgai hōkokusho · incident report · 提出 ' + jd(IN_DUE) + '</small></div>' + IN_REP.map(function (r, k) {
        return '<div class="jit-b-rr" id="' + P + 'f2-rep-' + k + '"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
      }).join(''), { w: 520, cls: 'jit-b-doc hidden' }) +
      moral('f2-moral', 'すばやく事実を、次回の報告時刻を、切り戻しの前に許可を — そして確認できる再発防止策を'),
    steps: [
      { line: inAt('# 事例', 'リリース'), say: ed(IN_DAY) + '、08:52：アラート。<b>08:40</b> から、配送伝票の PDF がすべて出力できません。リリースの翌朝のことです。', run: function (a) {
        var x = X(a); inStep(x, 2);
        x.t('f2-side', side('わかっていること / わからないこと', li('本日 ' + IN_TL[0][2] + '以降、すべての PDF が失敗', 'yes') + li('3 拠点すべて（東京 · 横浜 · 千葉）', 'yes') + li('登録と検索は動いている', 'yes') + li('原因：まだ不明', 'no')));
        x.pos('f2-side', 480, 96, 296);
        x.paint(IN_ALL, 'f2-tl f2-log f2-side');
      }, wait: 4600 },
      { line: inAt('# 1 まず PM', '至急ご相談'), say: 'まず Ravi は PM の Suzuki さんに伝えます。<b>事実</b>、発生時刻、そして推測だとはっきりわかる推測です。顧客への連絡は PM が担当します。', run: function (a) {
        var x = X(a); inStep(x, 3);
        x.t('f2-l', FIG + '<b>' + RAVI[0] + '</b><small>' + RAVI[1] + '</small>');
        x.t('f2-r', FIG + '<b>' + SUZU[0] + '</b><small>' + SUZU[1] + '</small>');
        say2(x, 'f2', IN_ALL,
          jp('鈴木さん、至急ご相談です。8時40分ごろから、配送伝票のPDFが出力できない障害が発生しています。昨夜のリリースの影響の可能性があります。', 'Suzuki-san, shikyū go-sōdan desu. hachi-ji yonjuppun goro kara, haisō denpyō no PDF ga shutsuryoku dekinai shōgai ga hassei shite imasu. sakuya no rirīsu no eikyō no kanōsei ga arimasu', '“Suzuki-san, urgent: since about 8:40 delivery-slip PDFs fail. It may be last night’s release.”'),
          jp('了解です。石川様に第一報を入れます。切り戻しの準備をお願いします。', 'ryōkai desu. Ishikawa-sama ni dai-ippō o iremasu. kirimodoshi no junbi o onegai shimasu', '“Understood. I’ll send Ishikawa-sama a first report. Please prepare a rollback.”'),
          '<b>至急</b> shikyū · 急ぎ。チーム内では、短く、丁寧に、事実から。', ['sad', null], 'f2-tl');
      }, wait: 5400 },
      { line: inAt('# 2 第一報', '事象 · 発生日時', '次回のご報告'), say: '第一報 を送ったのは ' + IN_TL[3][2] + ' — <b>' + IN_FIRST + ' 分後</b>（検知から）。事実、影響範囲（まだ動いているものも含む）、「調査中」、そして<b>次回の報告時刻</b>を伝えます。', run: function (a) {
        var x = X(a); inStep(x, 4);
        x.rows('f2-mail', IN_MAIL.length, IN_MAIL.length, [4, 5, 6]);
        x.t('f2-side', side('Check（評価）', li('検知 → 第一報：<b>' + IN_FIRST + ' 分</b>（目標 ≤ 30）', 'yes') + li('推測を事実として書いていない', 'yes') + li('次回の報告時刻を書いた', 'yes')));
        x.pos('f2-side', 556, 96, 220);
        x.paint(IN_ALL, 'f2-tl f2-mail f2-side');
      }, wait: 5400 },
      { line: inAt('取り急ぎ'), say: '緊急の障害では、Suzuki さんは<b>電話</b>もかけます — メールは受信箱で埋もれるかもしれません。取り急ぎ は「とりあえず、急いで」という意味です。', run: function (a) {
        var x = X(a); inStep(x, 4);
        x.t('f2-l', FIG + '<b>' + SUZU[0] + '</b><small>' + SUZU[1] + '</small>');
        x.t('f2-r', FIG + '<b>' + ISHI[0] + '</b><small>' + ISHI[1] + '</small>');
        say2(x, 'f2', IN_ALL,
          jp('お忙しいところ恐れ入ります。障害が発生しておりますので、取り急ぎ、お電話にてご報告いたします。', 'o-isogashii tokoro osoreirimasu. shōgai ga hassei shite orimasu no de, toriisogi, o-denwa nite go-hōkoku itashimasu', '“Sorry to call when you’re busy. An incident is occurring, so I’m reporting by phone for now.”'),
          jp('分かりました。現場には、手書きの伝票で対応するよう伝えます。', 'wakarimashita. genba ni wa, tegaki no denpyō de taiō suru yō tsutaemasu', '“Understood. I’ll tell the sites to use handwritten slips.”'),
          '速さのためには電話、記録のためにはメール — 両方送ります。', ['sad', null], 'f2-tl');
      }, wait: 5200 },
      { line: inAt('# 3 切り戻しの前に', '切り戻しを実施'), say: '切り戻しをすると昨夜の変更もなくなるので、Suzuki さんは実施する<b>前に</b>顧客に確認します。', run: function (a) {
        var x = X(a); inStep(x, 5);
        x.t('f2-l', FIG + '<b>' + SUZU[0] + '</b><small>' + SUZU[1] + '</small>');
        x.t('f2-r', FIG + '<b>' + ISHI[0] + '</b><small>' + ISHI[1] + '</small>');
        say2(x, 'f2', IN_ALL,
          jp('暫定対応として、昨夜のリリースを切り戻したいと考えております。実施してもよろしいでしょうか。', 'zantei taiō to shite, sakuya no rirīsu o kirimodoshitai to kangaete orimasu. jisshi shite mo yoroshii deshō ka', '“As a workaround, we’d like to roll back last night’s release. May we go ahead?”'),
          jp('はい、進めてください。', 'hai, susumete kudasai', '“Yes, please go ahead.”'),
          '失われるものを伝える：修正までの間、新しい検索条件は使えなくなる。', ['hap', 'hap'], 'f2-tl');
      }, wait: 5000 },
      { line: inAt('# 4 復旧', '〜時〜分に復旧'), say: '復旧は ' + IN_TL[5][2] + ': <b>' + IN_IMPACT + ' 分</b>の影響と、<b>' + IN_FAIL_S + '</b> 件の出力できなかった伝票（3 拠点）。顧客がそのまま社内に伝えられる数字です。', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.t('f2-side', side('復旧報告 · ' + IN_TL[6][2], li(jp('10時5分に復旧いたしました。出力できなかった伝票' + IN_FAIL_S + '件は、現在再出力を進めております。', 'jū-ji gofun ni fukkyū itashimashita. shutsuryoku dekinakatta denpyō sen-nihyaku-yonjukken wa, genzai sai-shutsuryoku o susumete orimasu', '“Recovered at 10:05. We are re-issuing the 1,240 slips that failed.”')) + li('報告書の提出を約束： ' + jd(IN_DUE) + ' まで', 'yes')));
        x.pos('f2-side', 480, 96, 296);
        x.paint(IN_ALL, 'f2-tl f2-sites f2-side');
      }, wait: 5200 },
      { line: inAt('# 5 原因を探る', '「なぜ？」を繰り返す'), say: '<b>なぜなぜ分析</b>（why-why analysis）：技術的な原因の先まで「なぜ？」を繰り返し、<b>プロセスの穴</b>に行き着くまで続けます。', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.rows('f2-why', IN_WHY.length, IN_WHY.length, [IN_WHY.length - 1]);
        x.t('f2-side', side('どこで止めるか', li('「フォントがなかった」は事実であって、防げる原因ではない。') + li('<b>プロセス</b>で防げるところで止める：ここでは、環境の確認がなかったこと。', 'yes') + li('人ではなく、プロセスを問題にする。')));
        x.pos('f2-side', 540, 92, 236);
        x.paint(IN_ALL, 'f2-tl f2-why f2-side');
      }, wait: 5400 },
      { line: inAt('# 6 障害報告書'), say: '障害報告書 の提出期限は ' + ed(IN_DUE) + '：日時、影響の数字、原因、2 つの対応と再発防止策。それぞれ 1 行で書き、詳細は添付にします。', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.rows('f2-rep', IN_REP.length, IN_REP.length, []);
        x.t('f2-side', side('トーン', li('事実と数字で、言い訳はしない') + li(jp('ご迷惑をおかけし、誠に申し訳ございませんでした。', 'go-meiwaku o okake shi, makoto ni mōshiwake gozaimasen deshita', '“We sincerely apologise for the trouble.”') + '<small>送付メールの冒頭で 1 回だけ</small>')));
        x.pos('f2-side', 560, 92, 216);
        x.paint(IN_ALL, 'f2-tl f2-rep f2-side');
      }, wait: 5200 },
      { line: inAt('再発防止策:', '✗ 今後は'), say: '再発防止策は<b>具体的で確認できる</b>ものでなければなりません。「今後は気をつけます」は 再発防止策 ではありません。', run: function (a) {
        var x = X(a); inStep(x, 7);
        x.rows('f2-rep', IN_REP.length, IN_REP.length, [5, 6]);
        x.t('f2-side', side('再発防止策', li('✗ 今後は十分注意いたします<small>“we’ll be more careful” — 確認できることがない</small>', 'no') + li('✓ リリース前チェックに「環境差分の確認」を追加いたしました<small>誰でも確認できる手順</small>', 'yes') + li('✓ フォントを構成管理に含めました<small>ファイルがコードと一緒に配布される</small>', 'yes')));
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
    ['A案', '今回のリリースに含める', 'リリース ' + jd(CR_REL) + ' → ' + jd(CR_A), '+' + yen(CR_COST) + '円 · リリース日が動く', 'amber'],
    ['B案', '次回のリリースで対応する', '次回リリース ' + jd(CR_NEXT), '+' + yen(CR_COST) + '円 · 遅れなし', 'green'],
    ['C案', '当面は回避策で対応する', 'CSVを出力し、Excelで拠点を絞り込む', '費用なし · 手作業が発生', 'gray']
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
    '# 事例：「ちょっとした変更」',
    '定例 で、テストの途中に顧客から',
    '検索条件をもう 1 つ追加したいと依頼',
    '',
    '# 1 その場で「はい」（も「いいえ」も）言わない',
    '影響を確認のうえ、〜までにご回答いたします',
    '',
    '# 2 どんな種類の依頼か？',
    '不具合 · 仕様変更 · 追加要件',
    '要件定義書 / 基本設計書 を確認',
    '',
    '# 3 影響調査 eikyō chōsa · 影響の分析',
    '画面 · API · DB · テスト · 文書',
    '',
    '# 4 選択肢（日付と費用付き）',
    'A案 / B案 / C案 + 弊社としては〜をおすすめします',
    '',
    '# 5 変更依頼書 henkō iraisho（変更の依頼）',
    '',
    '# 6 書面で合意する',
    'ご承認をお願いいたします',
    '変更管理表 · すべての CR とその状態'
  ];
  var crAt = finder(crCode, 'jt-change-request');
  var CR_ALL = TALK('f3').concat(['f3-strip', 'f3-kind', 'f3-bars', 'f3-opts', 'f3-form', 'f3-log', 'f3-side', 'f3-moral']);
  var crKind = it('f3-kind', 24, 92, '<div class="jit-b-env">' + [
    ['不具合', 'fuguai · bug', '仕様は X、システムは Y → 無償で修正', 'red'],
    ['仕様変更', 'shiyō henkō · spec change', '合意済みの仕様が変わる → 変更依頼', 'amber'],
    ['追加要件', 'tsuika yōken · new requirement', '仕様にまったくない → 変更依頼', 'purple']
  ].map(function (k, j) {
    return (j ? '<b class="jit-b-arr">·</b>' : '') + '<span class="' + k[3] + '" id="' + P + 'f3-k' + j + '"><b>' + k[0] + '</b><em>' + k[1] + '</em><small>' + k[2] + '</small></span>';
  }).join('') + '</div>', { w: 752, cls: 'jit-b-plain jit-b-kind hidden' });
  var CR_MAXW = 200;
  var crBars = it('f3-bars', 24, 92, '<div class="jit-b-dh">影響調査 · 人日単位の工数</div>' + CR_IMPACT.map(function (r) {
    return '<div class="jit-b-bar"><span class="jit-b-blab">' + r[0] + '<small>' + r[1] + '</small></span><span class="jit-b-bt"><i style="width:' + Math.round(r[2] / 2 * CR_MAXW) + 'px"></i><b>' + r[2] + '</b></span></div>';
  }).join('') + '<div class="jit-b-bar jit-b-tot"><span class="jit-b-blab">合計<small>total</small></span><span class="jit-b-bt"><b>' + CR_DAYS.toFixed(1) + ' 人日</b></span></div>', { w: 470, cls: 'jit-b-doc hidden' });
  var crOpts = it('f3-opts', 24, 92, '<div class="jit-b-opts">' + CR_OPTS.map(function (o, j) {
    return '<span class="' + o[4] + '" id="' + P + 'f3-o' + j + '"><b>' + o[0] + '</b><em>' + o[1] + '</em><span class="jit-b-ojp">' + o[2] + '</span><small>' + o[3] + '</small></span>';
  }).join('') + '</div>', { w: 752, cls: 'jit-b-plain hidden' });
  var crLog = it('f3-log', 24, 92, '<div class="jit-b-dh">変更管理表 henkō kanri-hyō · change log</div>' + CR_LOG.map(function (r, j) {
    return '<div class="jit-b-rr" id="' + P + 'f3-log-' + j + '"><b>' + r[0] + '</b><span>' + r[1] + '<small>' + r[2] + '</small></span><i class="jit-b-st ' + CR_ST[r[3]][1] + '">' + CR_ST[r[3]][0] + '</i></div>';
  }).join(''), { w: 520, cls: 'jit-b-doc jit-b-logdoc hidden' });
  S.push({
    level: 'pro', id: 'jt-change-request', title: '事例：変更依頼への対応', pillar: 'ケース', file: 'change-request.md',
    tag: 'テスト中の「ちょっとした変更」：その場で約束せず、<b>分類</b>し、<b>影響</b>を見積もり、<b>選択肢</b>を示し、<b>書面で</b>合意します。',
    code: crCode.join('\n'),
    html: it('f3-strip', 24, 8, '', { w: 580, cls: 'jit-b-strip purple hidden' }) +
      talk('f3', SUZU, ISHI.concat([1])) +
      crKind + crBars + crOpts + crLog +
      it('f3-form', 24, 88, '<div class="jit-b-doch">変更依頼書 <small>henkō iraisho · change request form</small></div>' + CR_FORM.map(function (r, k) {
        return '<div class="jit-b-rr" id="' + P + 'f3-form-' + k + '"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
      }).join(''), { w: 500, cls: 'jit-b-doc jit-b-form hidden' }) +
      it('f3-side', 500, 92, '', { w: 276, cls: 'card purple jit-b-side hidden' }) +
      moral('f3-moral', '影響を示さずに変更しない、日付と費用付きの選択肢を示す — そして書面で承認をもらう'),
    steps: [
      { line: crAt('# 事例', '定例 で、テストの途中', '検索条件をもう 1 つ'), say: '結合テスト期間中の週次の 定例 で、Ishikawa 様が検索の絞り込みをもう 1 つ追加してほしいと依頼します — 「ちょっとした変更」です。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('ちょっとした変更', 'chotto shita henkō', '「ちょっとした変更」— 聞き逃してはいけない言葉'));
        say2(x, 'f3', CR_ALL, '',
          jp('検索画面に、拠点での絞り込みを追加できませんか。ちょっとした変更なので、今回のリリースに入れていただけると助かります。', 'kensaku gamen ni, kyoten de no shiborikomi o tsuika dekimasen ka. chotto shita henkō na no de, konkai no rirīsu ni irete itadakeru to tasukarimasu', '“Could you add a filter by site to the search screen? It’s a small change, so it would help to have it in this release.”'),
          'リリースは ' + ed(CR_REL) + '。テストの最中です。ユーザーにとって小さな変更が、システムにとっても小さいとは限りません。', [null, 'hap'], 'f3-strip');
      }, wait: 5200 },
      { line: crAt('# 1 その場で', '影響を確認のうえ'), say: 'Suzuki さんは約束も断りもしません。お礼を言い、<b>回答日</b>を約束します： ' + ed(CR_REPLY) + '.', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('持ち帰って確認いたします', 'mochikaette kakunin itashimasu', '“I’ll take it back and check.”'));
        say2(x, 'f3', CR_ALL,
          jp('ご要望ありがとうございます。影響を確認のうえ、' + jd(CR_REPLY) + 'までにご回答いたします。', 'go-yōbō arigatō gozaimasu. eikyō o kakunin no ue, rokugatsu yokka (kin) made ni go-kaitō itashimasu', '“Thank you for the request. We’ll check the impact and answer by Fri Jun 4.”'),
          '', '✗ 簡単なので大丈夫です (“it’s easy, no problem”) · ✗ できません (“we can’t”) — どちらも早すぎます。', ['hap', null], 'f3-strip');
      }, wait: 5000 },
      { line: crAt('# 2 どんな種類', '不具合 · 仕様変更', '要件定義書 / 基本設計書 を確認'), say: '分類します。<b>不具合</b>は無償で修正し、<b>仕様変更</b>や<b>追加要件</b>は変更管理の手続きを通します。この絞り込みはどの文書にもないので、追加要件 です。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('要件定義書に記載がございません', 'yōken teigisho ni kisai ga gozaimasen', '“It is not written in the requirements document.”'));
        x.on('f3-k0 f3-k1', P + 'dim', true); x.on('f3-k2', P + 'dim', false); x.on('f3-k2', P + 'pick', true);
        x.t('f3-side', side('今回の依頼', li('要件定義書 と 基本設計書：拠点での絞り込みはない → <b>追加要件</b>') + li(jp('今回のご要望は、追加要件として変更管理の対象となります。', 'konkai no go-yōbō wa, tsuika yōken to shite henkō kanri no taishō to narimasu', '“This request is a new requirement, so it goes through change control.”'))));
        x.pos('f3-side', 24, 236, 752);
        x.paint(CR_ALL, 'f3-strip f3-kind f3-side');
      }, wait: 5000 },
      { line: crAt('# 3 影響調査', '画面 · API'), say: '<b>影響調査</b>：画面、API、DB のインデックス、追加テストと回帰テスト、設計書 — 合計 <b>' + CR_DAYS.toFixed(1) + ' 人日</b>で、その半分はテストです。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('影響調査 eikyō chōsa', '', '影響調査：変更が関わるものすべて'));
        x.t('f3-side', side('「小さな」変更でも、実際の作業はある', li('画面そのものは <b>' + CR_IMPACT[0][2] + '</b> 人日') + li('出題: <b>' + (CR_IMPACT[3][2] + CR_IMPACT[4][2]) + '</b> 人日だけ — テスト期間中なので、すべてを再確認する必要がある') + li('設計書はシステムと一致していなければならない。')));
        x.pos('f3-side', 510, 92, 266);
        x.paint(CR_ALL, 'f3-strip f3-bars f3-side');
      }, wait: 5200 },
      { line: crAt('# 4 選択肢', 'A案 / B案'), say: '<b>日付と費用</b>付きの 3 つの選択肢。A はリリースを ' + ed(CR_A) + 'に延期、B はリリース日を守り、絞り込みは ' + ed(CR_NEXT) + 'に追加、C は費用のかからない回避策です。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('弊社としては、B案をおすすめいたします。', 'heisha to shite wa, B-an o osusume itashimasu', '“We recommend option B.”'));
        x.on('f3-o0 f3-o1 f3-o2', P + 'pick', false);
        x.on('f3-o1', P + 'pick', true);
        x.t('f3-side', side('なぜ B？', li(jp('今回のリリース日を守りつつ、十分にテストできるためです。', 'konkai no rirīsu-bi o mamoritsutsu, jūbun ni tesuto dekiru tame desu', '“It keeps this release date and allows proper testing.”')) + li('費用： ' + CR_DAYS.toFixed(1) + ' 人日 × ' + yen(CR_RATE) + '円 = <b>' + yen(CR_COST) + '円</b>（架空の単価、税抜）')));
        x.pos('f3-side', 24, 270, 752);
        x.paint(CR_ALL, 'f3-strip f3-opts f3-side');
      }, wait: 5600 },
      { line: crAt('# 5 変更依頼書'), say: '<b>変更依頼書</b>にまとめます：番号、いつ誰が依頼したか、内容、区分、影響、工数と費用、対応案 — そして承認欄。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('変更依頼書 henkō iraisho', '', '変更依頼の書式'));
        x.rows('f3-form', CR_FORM.length, CR_FORM.length, [3, 5, 6]);
        x.t('f3-side', side('フレーズ', li(jp('追加費用は' + (CR_COST / 10000) + '万円(税抜)となります。', 'tsuika hiyō wa nijūgo-man en (zeinuki) to narimasu', '“The additional cost is ¥250,000 (excl. tax).”')) + li(jp('詳細は変更依頼書に記載しております。', 'shōsai wa henkō iraisho ni kisai shite orimasu', '“Details are in the change request form.”'))));
        x.pos('f3-side', 540, 88, 236);
        x.paint(CR_ALL, 'f3-strip f3-form f3-side');
      }, wait: 5400 },
      { line: crAt('# 6 書面で', 'ご承認を'), say: 'Ishikawa 様は B を選びます。Suzuki さんは、それを<b>書面に</b>（議事録と変更依頼書）残すことを伝え、正式な承認を依頼します。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('ご承認をお願いいたします', 'go-shōnin o onegai itashimasu', '“We ask for your approval.”'));
        say2(x, 'f3', CR_ALL,
          jp('承知いたしました。合意内容を議事録と変更依頼書に記載し、本日中にお送りいたします。ご承認をお願いいたします。', 'shōchi itashimashita. gōi naiyō o gijiroku to henkō iraisho ni kisai shi, honjitsu-chū ni o-okuri itashimasu. go-shōnin o onegai itashimasu', '“Certainly. We’ll put the agreement in the minutes and the form and send them today. Please approve them.”'),
          jp('B案でお願いします。', 'B-an de onegai shimasu', '“Option B, please.”'),
          '口頭の合意は出発点です。書面での承認が双方を守ります。', ['hap', 'hap'], 'f3-strip');
      }, wait: 5400 },
      { line: crAt('変更管理表'), say: 'すべての依頼を、状態（承認済・見送り・承認待ち）とともに<b>変更管理表</b>に記録します。CR-007 は、それまでの ' + (CR_LOG.length - 1) + ' 件に加わります。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('変更管理表 henkō kanri-hyō', '', '変更管理表：1 行に 1 つの依頼'));
        x.rows('f3-log', CR_LOG.length, CR_LOG.length, [CR_LOG.length - 1]);
        x.t('f3-side', side('なぜ一覧にするのか？', li('これまでの承認：<b>' + CR_OK + '</b> / ' + CR_LOG.length) + li('範囲の増え方がひと目でわかる') + li('次の見積もりや最後の 検収（受け入れ）に役立つ')));
        x.pos('f3-side', 560, 92, 216);
        x.paint(CR_ALL, 'f3-strip f3-log f3-side');
      }, wait: 5000 },
      { line: crAt('# 1 その場で', '# 2 どんな種類', '# 3 影響調査', '# 4 選択肢', '# 6 書面で'), say: 'どんな「ちょっとした変更」にも使える型：保留し、分類し、見積もり、選択肢を示し、書面で合意し、記録する。', run: function (a) {
        var x = X(a);
        x.t('f3-strip', jp('書面での合意', 'shomen de no gōi', '書面での合意'));
        x.t('f3-side', side('型', li('1 · 持ち帰る — 期限を決めて回答') + li('2 · 不具合? 仕様変更? 追加要件?') + li('3 · 影響調査 を人日で') + li('4 · 選択肢 + 日付 + 費用 + 推奨') + li('5 · 変更依頼書 → 承認 → 変更管理表')));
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
        ['朝会 asakai', '毎朝の短いミーティング。スタンドアップのように使うチームが多い'],
        ['環境構築', '開発環境を整えること。アクセスの申請には承認者が必要なことが多い'],
        ['用語集 yōgoshū', '用語の一覧。技術用語より業務用語（出荷、伝票、締め）の方が重要なことが多い'],
        ['完了条件', 'タスクの完了条件 — タスクを受けるときに確認する'],
        ['週報 shūhō', '週次の報告。よくある見出しは 今週の実績 · 来週の予定 · 課題・相談事項']
      ],
      pitfalls: [
        '誰が承認するのかを聞かずに、アクセスを黙って待つこと。',
        '業務用語の意味を「わかりそう」だからと推測すること。',
        '3 時間詰まってから質問する — または何も試さずに 3 分で質問すること。',
        '課題 のない週報。あなたが止まっていることに誰も気づきません。'
      ],
      uses: [
        '常駐でもリモートでも、顧客のプロジェクトに参加するとき。',
        '新しいメンバーを受け入れるとき：全体像、用語集、最初の小さなチケットを渡す。',
        '同じ会社の中で新しいチームに移るとき。'
      ],
      interview: [
        { q: '明日から日本のプロジェクトに参加します。最初の 1 週間で何をしますか？', a: '経歴を添えて自己紹介し、誰が承認するかを聞いてアクセスを得て、資料の場所を覚え、最近の議事録を読み、用語集を作り始め、最初のタスクの完了条件を確認し、週報を送ります。' },
        { q: '詰まってしまいました。どう助けを求めますか？', a: '適度な時間を区切って調べた後、問題、試したこと、かかった時間を伝えます：「〜で詰まっていて、30分ほど調べたのですが…」' }
      ]
    },
    'jt-incident': {
      facts: [
        ['連絡の順番', 'まず社内（PM / リーダー）、次に顧客 — 顧客への連絡は通常 PM が担当する'],
        ['第一報', 'すばやく、事実に基づいて。検知から約 30 分を目標にするチームが多い — 契約や SLA を確認する'],
        ['取り急ぎ', '「とりあえず、急いで」— 詳しい報告が後に続くときに使う'],
        ['なぜなぜ分析', 'なぜなぜ分析：プロセスで防げるものに行き着くまで「なぜ？」を繰り返す'],
        ['再発防止策', '再発防止策。よいものは具体的で、担当者がいて、確認できる']
      ],
      pitfalls: [
        '顧客が頼りにしている機能がなくなるのに、顧客の了承なしに切り戻すこと。',
        '「なぜ」の連鎖をプロセスの穴ではなく人（「X さんが忘れた」）で止めること。',
        '再発防止策として 今後は十分注意いたします だけを書くこと。',
        '数字のない報告書：時刻も件数も影響時間もない。'
      ],
      uses: [
        'リリース後の本番障害、バッチの失敗、データの誤り。',
        '障害と再発防止策の状況をまとめた月次のサービス報告。',
        '顧客との障害後の振り返り（振り返り）。'
      ],
      interview: [
        { q: 'リリース直後に本番が止まりました。最初の 3 つの行動は？', a: '事実と時刻を添えて PM に伝え、影響範囲と次回の報告時刻を入れた 第一報 の送付を手伝い、回避策として顧客に提案する切り戻しを準備します。' },
        { q: 'よい 再発防止策 とは？', a: 'なぜなぜ分析で見つけたプロセスの穴を対象にし、担当者と期日があり、確認できるものです — 例：リリース前チェックリストへの項目追加。' }
      ]
    },
    'jt-change-request': {
      facts: [
        ['不具合 / 仕様変更 / 追加要件', 'バグ（範囲内で修正）と、合意済みの仕様の変更と、新しい要件 — 後の 2 つは変更管理が必要'],
        ['影響調査', '影響の分析：画面、API、データ、テスト、文書、スケジュール、費用'],
        ['変更依頼書', '変更依頼の書式。多くの契約では、承認されてから作業を始める'],
        ['変更管理表', 'すべての変更依頼とその状態の一覧'],
        ['別の角度', '期限の変更を依頼する方法は「ビジネス日本語」、変更管理全般は「プロジェクトマネジメント」で扱う — この事例は日本語の言い回しと文書が中心']
      ],
      pitfalls: [
        '会議で 簡単です と言って、作業を無償で抱え込むこと。',
        '選択肢を示さずに、きっぱり断ること。',
        '影響に回帰テストや文書の更新を入れ忘れること。',
        '書面の承認がないまま、口頭の OK で作業を始めること。'
      ],
      uses: [
        '仕様の合意後の、請負（固定価格）プロジェクトでのあらゆる依頼。',
        'UAT 中の顧客のフィードバックで、実は新しい要件であるもの。',
        '自分たちの API を変える、他チームからの社内の依頼。'
      ],
      interview: [
        { q: 'テスト中に顧客から「ちょっとした変更」を頼まれました。会議では何と言いますか？', a: 'お礼を言い、影響を確認したうえで期限までに回答すると約束します：「影響を確認のうえ、〇日までにご回答いたします。」' },
        { q: '変更依頼書には何を書きますか？', a: '番号、依頼者と依頼日、内容、区分、影響、工数と費用、日付付きの選択肢、選んだ案、そして承認です。' }
      ]
    }
  });
})();
