/* RK Innovation · Learn With RK — exams, certificates, practice and motivation.
 * <body data-feature="exams|exam|cert|practice|progress|hub"> picks what to draw:
 *   exams.html        every track's final exam and placement test, certificates earned
 *   exam.html?t=<track>[&mode=place]   the exam runner (timed final exam, or untimed placement test)
 *   certificate.html?t=<track>         a printable certificate once the final exam is passed
 *   practice.html     today's reviews across every track + flashcards from all cheat sheets
 *   progress.html     adds: daily goal and streak, this week, badges, exams
 *   index.html        adds the "Today" card (goal, streak, reviews due)
 * Questions come from each track's own quizzes (practice-*.js, LL_PRACTICE), in the page's language.
 * Everything is saved only in this browser (localStorage):
 *   ll-exam   { track: { best, tries, last, passed, score: [right, total], levels } }   final exams
 *   ll-place  { track: { level, at } }                                                    placement results
 *   ll-cards  { "track|term": { b: box, d: due ms } }                                     flashcards
 *   ll-cards-new { d: "YYYY-MM-DD", n }   new cards started today
 *   rk-goal   minutes a day (default 20) · rk-name  name on certificates · rk-activity (see rk.js)
 * Words this script writes are below in English and Japanese. */
(function () {
  'use strict';
  var RK = window.RK, ja = RK && RK.lang === 'ja', ROOT = (RK && RK.root) || '';
  var page = document.body.getAttribute('data-feature');
  var esc = RK.esc;
  var LEVELS = ['core', 'mid', 'adv', 'pro'];
  var EXAM_N = 24, PER_Q_MIN = 1.5, PASS = 70, PLACE_PER_LEVEL = 2, NEW_PER_DAY = 10;
  var BOX_DAYS = [1, 3, 7, 14, 30, 60], DAY = 864e5;
  var MIN = { l: 8, q: 3, r: 0.5, c: 0.3, e: 15, a: 10 };   /* rough minutes per activity, for the daily goal */

  var W = {
    en: {
      lv: { core: 'Foundations', mid: 'Intermediate', adv: 'Advanced', pro: 'Real world' },
      fail: 'Could not load the data. Check your connection and reload.',
      noTrack: 'No such track.', loading: 'Loading the questions…',
      examT: 'Final exam', placeT: 'Placement test',
      examInfo: '{n} questions from all four levels · {m} minutes · pass mark {p}%',
      placeInfo: '{n} questions, two per level · no time limit · shows where to start',
      startExam: 'Start the exam', startPlace: 'Start the test', qOf: 'Question {a} of {b}',
      prev: '← Previous', next: 'Next →', flag: 'Mark for review', flagged: 'Marked', submit: 'Finish and see the result',
      left: '{m}:{s} left', timeUp: 'Time is up: your answers were submitted.',
      unanswered: '{n} questions are not answered yet. Finish anyway?',
      score: '{a} of {b} right', passed: 'Passed', notPassed: 'Not passed yet', passNote: 'Pass mark: {p}%',
      byLevel: 'By level', mistakes: 'Your mistakes', noMistakes: 'No mistakes: every answer was right.',
      yours: 'Your answer', right: 'Right answer', none: '(no answer)', toLesson: 'Watch the lesson again →',
      retake: 'Take it again', toExams: 'All exams', getCert: 'Get your certificate →',
      addedReview: 'Missed questions were added to your spaced review: they come back on the Practice page.',
      placeRes: 'Suggested start: {lv}', placeAll: 'You answered every level well: start with the Real world lessons, or take the final exam.',
      placeGo: 'Start at {lv} →', placeKnown: 'Known', placeLearn: 'To learn',
      noQ: 'This track has no quiz questions yet.',
      best: 'Best {p}%', tries: '{n} tries', try1: '1 try', notTaken: 'Not taken yet', certs: 'Certificates earned: {n}', certN0: 'No certificates yet: pass a final exam (70% or more) to earn one.',
      exam: 'Exam', place: 'Placement', cert: 'Certificate', bank: '{n} questions in the bank',
      certTitle: 'Certificate of Completion', certThat: 'This is to certify that', certPassed: 'passed the final exam of the Live Learning track',
      certDetail: '{n} lessons in four levels · score {p}% · {d}', certCode: 'Certificate code', certIssuer: 'Learn With RK · RK Innovation',
      certNote: 'Issued from the learner’s own exam result saved in this browser. It records learning on Learn With RK; it is not an accredited qualification.',
      certName: 'Name on the certificate', certPrint: 'Print / save as PDF', certNot: 'Pass the final exam of this track (70% or more) to get its certificate.',
      certYour: 'Your name',
      today: 'Today', goal: 'Daily goal', goalMin: '{m} min a day', minToday: '{a} of {b} min', streak: 'Day streak', bestStreak: 'Best streak: {n}',
      streakN: '{n} days', streak1: '1 day', goalDone: 'Goal reached today ✓', goalLeft: '{n} min to go today',
      due: 'Reviews due', cardsDue: 'Flashcards due', practiceNow: 'Practice now →', noDue: 'Nothing due today.',
      dueList: 'Quiz questions you missed, by track', reviewAll: 'Review', more: '{n} more coming up in the next days.',
      fcFrom: 'Cards from', fcMine: 'Tracks I started', fcAll: 'All tracks', fcStart: 'Start', fcShow: 'Show the answer',
      fcAgain: 'Not yet', fcGood: 'I knew it', fcDone: 'Done for now: {n} cards reviewed.', fcEmpty: 'No cards due here. New cards: up to {n} a day.',
      fcEmptyMine: 'Start a track first: cards come from the cheat sheets of the tracks you watch.',
      fcCount: '{a} due · {b} new', fcLeft: '{n} left', fcKeys: 'Space: show · 1: not yet · 2: I knew it',
      week: 'This week', weekSum: '{m} min · lessons {l} · quizzes {q} · cards {c}', weekPrev: 'Last week: {m} min',
      badges: 'Badges', badgesN: '{a} of {b} earned', exams: 'Exams', examsSum: '{p} passed · {t} taken',
      bFirst: 'First lesson', b10: '10 lessons', b50: '50 lessons', b100: '100 lessons', b250: '250 lessons',
      bLevel: 'Level complete', bLevel5: '5 levels complete', bTrack: 'Track complete', bTrack5: '5 tracks complete',
      bExam: 'First exam passed', bExam5: '5 exams passed', bS3: '3-day streak', bS7: '7-day streak', bS30: '30-day streak',
      bPath: 'Path complete', bCards: '100 flashcards', bGoal7: 'Goal met 7 days', bProject: 'First project built', bPapers: '5 papers read',
      pfNone: 'No finished projects yet. Pick one, build it, then mark it finished on its page.', pfProjects: 'Projects finished', pfPapers: 'Papers read',
      pfRepo: 'Repo / demo', pfDone: 'finished {d}', pfReview: 'self-review {p}%', toProjects: 'Browse projects', toResearch: 'Browse research',
      pow: 'Paper of the week', powRead: 'Read the explainer', powAll: 'All papers',
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], minShort: '{m} min'
    },
    ja: {
      lv: { core: '基礎', mid: '中級', adv: '上級', pro: '実践' },
      fail: 'データを読み込めませんでした。接続を確認して再読み込みしてください。',
      noTrack: 'そのトラックはありません。', loading: '問題を読み込んでいます…',
      examT: '修了試験', placeT: 'レベル診断テスト',
      examInfo: '4 つのレベルから {n} 問 · {m} 分 · 合格ライン {p}%',
      placeInfo: '各レベル 2 問、計 {n} 問 · 時間制限なし · どこから始めればよいかを表示',
      startExam: '試験を始める', startPlace: 'テストを始める', qOf: '{b} 問中 {a} 問目',
      prev: '← 前へ', next: '次へ →', flag: '見直しに印を付ける', flagged: '印あり', submit: '終了して結果を見る',
      left: '残り {m}:{s}', timeUp: '時間になりました。解答を提出しました。',
      unanswered: 'まだ {n} 問に解答していません。終了しますか？',
      score: '{b} 問中 {a} 問正解', passed: '合格', notPassed: 'まだ合格していません', passNote: '合格ライン：{p}%',
      byLevel: 'レベル別', mistakes: '間違えた問題', noMistakes: '間違いはありません。すべて正解です。',
      yours: 'あなたの解答', right: '正解', none: '（未解答）', toLesson: 'レッスンをもう一度見る →',
      retake: 'もう一度受ける', toExams: '試験の一覧', getCert: '修了証を受け取る →',
      addedReview: '間違えた問題は間隔反復の復習に追加しました。「練習」ページに戻ってきます。',
      placeRes: 'おすすめの開始レベル：{lv}', placeAll: 'すべてのレベルでよくできました。「実践」のレッスンから始めるか、修了試験を受けましょう。',
      placeGo: '{lv}から始める →', placeKnown: '理解済み', placeLearn: 'これから学ぶ',
      noQ: 'このトラックにはまだクイズの問題がありません。',
      best: '最高 {p}%', tries: '{n} 回受験', try1: '1 回受験', notTaken: '未受験', certs: '取得した修了証：{n}', certN0: '修了証はまだありません。修了試験に合格（70% 以上）すると取得できます。',
      exam: '試験', place: '診断', cert: '修了証', bank: '問題数 {n}',
      certTitle: '修了証', certThat: '以下の者は', certPassed: 'ライブラーニングの次のトラックの修了試験に合格したことを証します',
      certDetail: '4 レベル · {n} レッスン · 得点 {p}% · {d}', certCode: '修了証コード', certIssuer: 'Learn With RK · RK Innovation',
      certNote: 'このブラウザに保存された本人の試験結果から発行しています。Learn With RK での学習の記録であり、公的な資格ではありません。',
      certName: '修了証に載せる名前', certPrint: '印刷 / PDF に保存', certNot: 'このトラックの修了試験に合格（70% 以上）すると修了証を受け取れます。',
      certYour: 'あなたの名前',
      today: '今日', goal: '1 日の目標', goalMin: '1 日 {m} 分', minToday: '{b} 分中 {a} 分', streak: '連続学習日数', bestStreak: '最長記録：{n}',
      streakN: '{n} 日', streak1: '1 日', goalDone: '今日の目標を達成しました ✓', goalLeft: '今日の目標まであと {n} 分',
      due: '期限の来た復習', cardsDue: '期限のカード', practiceNow: '練習する →', noDue: '今日の復習はありません。',
      dueList: '間違えたクイズの問題（トラック別）', reviewAll: '復習する', more: 'この後の数日で、さらに {n} 問が戻ってきます。',
      fcFrom: 'カードの範囲', fcMine: '始めたトラック', fcAll: 'すべてのトラック', fcStart: '始める', fcShow: '答えを見る',
      fcAgain: 'まだ', fcGood: '覚えていた', fcDone: 'ここまでです。{n} 枚を復習しました。', fcEmpty: 'この範囲に期限のカードはありません。新しいカードは 1 日 {n} 枚までです。',
      fcEmptyMine: 'まずトラックを始めましょう。カードは視聴したトラックの早見表から作られます。',
      fcCount: '期限 {a} · 新規 {b}', fcLeft: '残り {n}', fcKeys: 'スペース：答え · 1：まだ · 2：覚えていた',
      week: '今週', weekSum: '{m} 分 · レッスン {l} · クイズ {q} · カード {c}', weekPrev: '先週：{m} 分',
      badges: 'バッジ', badgesN: '{b} 個中 {a} 個を獲得', exams: '試験', examsSum: '合格 {p} · 受験 {t}',
      bFirst: '最初のレッスン', b10: '10 レッスン', b50: '50 レッスン', b100: '100 レッスン', b250: '250 レッスン',
      bLevel: 'レベル修了', bLevel5: '5 レベル修了', bTrack: 'トラック修了', bTrack5: '5 トラック修了',
      bExam: '初めての試験合格', bExam5: '試験 5 つに合格', bS3: '3 日連続', bS7: '7 日連続', bS30: '30 日連続',
      bPath: 'パス修了', bCards: 'カード 100 枚', bGoal7: '目標を 7 日達成', bProject: '初めてのプロジェクト完成', bPapers: '論文を 5 本読了',
      pfNone: 'まだ完成したプロジェクトはありません。1 つ選んで作り、そのページで「完成した」を押しましょう。', pfProjects: '完成したプロジェクト', pfPapers: '読んだ論文',
      pfRepo: 'リポジトリ / デモ', pfDone: '{d} に完成', pfReview: 'セルフレビュー {p}%', toProjects: 'プロジェクト一覧', toResearch: '研究論文の一覧',
      pow: '今週の論文', powRead: '解説を読む', powAll: 'すべての論文',
      days: ['日', '月', '火', '水', '木', '金', '土'], minShort: '{m} 分'
    }
  };
  function t(k, v) {
    var s = W[ja ? 'ja' : 'en'][k];
    if (s == null) s = W.en[k];
    return typeof s !== 'string' ? s : s.replace(/\{(\w+)\}/g, function (m, n) { return v && v[n] != null ? v[n] : m; });
  }
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } }
  function pick(en, jv) { return ja && jv ? jv : en; }
  function $(id) { return document.getElementById(id); }
  function json(u) { return fetch(ROOT + u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function num(n) { return (+n || 0).toLocaleString(ja ? 'ja-JP' : 'en-US'); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function lessonUrl(k, id) { return ROOT + 'courses/live-learning/' + k + '/index.html' + (id ? '#' + id : ''); }
  function param(n) { var m = new RegExp('[?&]' + n + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; }
  function fmtDate(ms) { return new Date(ms).toLocaleDateString(ja ? 'ja-JP' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); }
  function fail(el) { if (el) el.innerHTML = '<p class="ft-empty">' + esc(t('fail')) + '</p>'; }

  /* ---------------------------------------------------------------- activity, goal, streak */
  function activity() { return get('rk-activity', {}) || {}; }
  function minutesOf(d) {
    if (!d) return 0;
    var m = 0;
    Object.keys(MIN).forEach(function (k) { m += (d[k] || 0) * MIN[k]; });
    return Math.round(m);
  }
  function goal() { var g = +get('rk-goal', 20); return g > 0 ? g : 20; }
  function streaks() {
    var a = activity(), cur = 0, best = 0, run = 0, k;
    for (k = 0; k < 400; k++) {                       /* current: from today (or yesterday) back */
      if (minutesOf(a[RK.day(k)]) > 0) cur++;
      else if (k > 0 || cur > 0) break;
    }
    var keys = Object.keys(a).sort(), prev = null;
    keys.forEach(function (d) {
      if (minutesOf(a[d]) <= 0) { run = 0; prev = d; return; }
      var gap = prev ? Math.round((new Date(d) - new Date(prev)) / DAY) : 0;
      run = prev && gap === 1 && minutesOf(a[prev]) > 0 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    });
    return { cur: cur, best: Math.max(best, cur) };
  }
  function streakText(n) { return n === 1 ? t('streak1') : t('streakN', { n: n }); }

  /* reviews due (lesson quizzes) and flashcards due */
  function reviewsDue() {
    var all = get('ll-quiz', {}), now = Date.now(), due = 0, later = 0, by = {};
    Object.keys(all).forEach(function (key) {
      var cut = key.indexOf('/'), e = all[key];
      if (cut < 1 || !e || !Array.isArray(e.wrong)) return;
      e.wrong.forEach(function (w) {
        if (w.due <= now) { due++; by[key.slice(0, cut)] = (by[key.slice(0, cut)] || 0) + 1; } else later++;
      });
    });
    return { due: due, later: later, by: by };
  }
  function cardsDue() {
    var cards = get('ll-cards', {}), now = Date.now(), n = 0;
    Object.keys(cards).forEach(function (k) { if (cards[k] && cards[k].d <= now) n++; });
    return n;
  }

  /* ---------------------------------------------------------------- question bank of a track */
  function loadScript(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  /* resolves to [{ id, level, title, qi, q }] — every quiz question of the track, in the page's language */
  function bank(track, cat) {
    var base = ROOT + 'courses/live-learning/' + track + '/';
    return fetch(base + 'index.html').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
      var files = [], re = /RK\.load\("(practice[^"]*\.js)"\)/g, m;
      while ((m = re.exec(html))) files.push(m[1]);
      window.LL_PRACTICE = {};
      return files.reduce(function (p, f) {
        return p.then(function () { return loadScript(base + (ja ? f.replace(/\.js$/, '.ja.js') : f)); });
      }, Promise.resolve());
    }).then(function () {
      var P = window.LL_PRACTICE || {}, out = [];
      cat.lessons.filter(function (l) { return l.k === track; }).forEach(function (l) {
        var pr = P[l.id];
        if (!pr || !pr.quiz) return;
        pr.quiz.forEach(function (q, qi) {
          if (q && q.o && q.a >= 0 && q.a < q.o.length) out.push({ id: l.id, level: l.l, title: pick(l.t, l.tj), qi: qi, q: q });
        });
      });
      return out;
    });
  }
  /* n questions spread evenly over the levels, then shuffled; options shuffled too */
  function draw(all, perLevel, total) {
    var by = {}, picked = [];
    LEVELS.forEach(function (lv) { by[lv] = shuffle(all.filter(function (x) { return x.level === lv; })); });
    var want = {};
    LEVELS.forEach(function (lv) { want[lv] = Math.min(perLevel, by[lv].length); });
    if (total) {                                       /* top up from other levels if one is short */
      var have = LEVELS.reduce(function (s, lv) { return s + want[lv]; }, 0), k = 0;
      while (have < total && k < 200) {
        var lv = LEVELS[k % 4];
        if (want[lv] < by[lv].length) { want[lv]++; have++; }
        k++;
      }
    }
    LEVELS.forEach(function (lv) { picked = picked.concat(by[lv].slice(0, want[lv])); });
    picked = total ? shuffle(picked) : picked;         /* placement keeps level order */
    return picked.map(function (x) {
      var order = shuffle(x.q.o.map(function (_, i) { return i; }));
      return { src: x, opts: order, right: order.indexOf(x.q.a), pick: -1, flag: false };
    });
  }

  /* missed exam questions join the lesson's spaced review (same format as the player) */
  function addToReview(track, items) {
    var all = get('ll-quiz', {}), now = Date.now();
    items.forEach(function (it) {
      var key = track + '/' + it.src.id, e = all[key];
      if (!e || typeof e !== 'object') e = all[key] = { best: 0, total: 0, tries: 0, last: 0, wrong: [] };
      if (!Array.isArray(e.wrong)) e.wrong = [];
      var w = e.wrong.filter(function (x) { return x.q === it.src.qi; })[0];
      if (!w) { w = { q: it.src.qi }; e.wrong.push(w); }
      w.s = 0; w.due = now + DAY;
    });
    set('ll-quiz', all);
  }

  /* ---------------------------------------------------------------- exam runner */
  function examPage() {
    var track = param('t'), place = param('mode') === 'place', box = $('ex-app');
    RK.catalog().then(function (cat) {
      var tr = cat.tracks.filter(function (x) { return x.f === track; })[0];
      if (!tr) { box.innerHTML = '<p class="ft-empty">' + esc(t('noTrack')) + ' <a href="exams.html">' + esc(t('toExams')) + '</a></p>'; return; }
      var name = pick(tr.t, tr.tj);
      document.title = name + ' · ' + t(place ? 'placeT' : 'examT') + ' · Learn With RK';
      $('ex-kicker').textContent = name;
      $('ex-title').textContent = t(place ? 'placeT' : 'examT');
      box.innerHTML = '<p class="ft-muted">' + esc(t('loading')) + '</p>';
      bank(track, cat).then(function (all) {
        if (!all.length) { box.innerHTML = '<p class="ft-empty">' + esc(t('noQ')) + '</p>'; return; }
        var n = place ? Math.min(all.length, PLACE_PER_LEVEL * 4) : Math.min(EXAM_N, all.length);
        var minutes = Math.round(n * PER_Q_MIN);
        box.innerHTML = '<div class="rk-card ex-intro"><p>' + esc(t(place ? 'placeInfo' : 'examInfo', { n: n, m: minutes, p: PASS })) + '</p>' +
          '<button type="button" class="rk-btn-p" id="ex-go">' + esc(t(place ? 'startPlace' : 'startExam')) + '</button></div>';
        $('ex-go').addEventListener('click', function () {
          run(cat, tr, all, place ? draw(all, PLACE_PER_LEVEL, 0) : draw(all, Math.ceil(EXAM_N / 4), EXAM_N), place, minutes);
        });
      }, function () { fail(box); });
    }, function () { fail(box); });
  }

  function run(cat, tr, all, qs, place, minutes) {
    var box = $('ex-app'), i = 0, end = place ? 0 : Date.now() + minutes * 60e3, timer = null, done = false;
    function answered() { return qs.filter(function (q) { return q.pick >= 0; }).length; }
    function paint() {
      var it = qs[i], q = it.src.q;
      var nav = qs.map(function (x, k) {
        return '<button type="button" class="ex-dot' + (k === i ? ' on' : '') + (x.pick >= 0 ? ' done' : '') + (x.flag ? ' flag' : '') +
          '" data-k="' + k + '" aria-label="' + esc(t('qOf', { a: k + 1, b: qs.length })) + '"' + (k === i ? ' aria-current="step"' : '') + '>' + (k + 1) + '</button>';
      }).join('');
      box.innerHTML =
        '<div class="ex-bar"><span>' + esc(t('qOf', { a: i + 1, b: qs.length })) + ' · <small>' + esc(t('lv')[it.src.level] || '') + '</small></span>' +
        (place ? '' : '<span class="ex-time" id="ex-time" role="timer" aria-live="off"></span>') + '</div>' +
        '<div class="rk-card ex-q"><h2 class="ex-qt" id="ex-qt">' + q.q + '</h2>' +
        '<div class="ex-opts" role="radiogroup" aria-labelledby="ex-qt">' + it.opts.map(function (oi, k) {
          return '<label class="ex-opt' + (it.pick === k ? ' on' : '') + '"><input type="radio" name="ex-o" value="' + k + '"' + (it.pick === k ? ' checked' : '') + '>' +
            '<span class="ex-key" aria-hidden="true">' + 'ABCDEFG'[k] + '</span><span>' + q.o[oi] + '</span></label>';
        }).join('') + '</div></div>' +
        '<div class="ex-ctl"><button type="button" class="rk-btn-g" id="ex-prev"' + (i ? '' : ' disabled') + '>' + esc(t('prev')) + '</button>' +
        '<button type="button" class="rk-btn-g" id="ex-flag" aria-pressed="' + it.flag + '">' + esc(it.flag ? t('flagged') : t('flag')) + '</button>' +
        (i < qs.length - 1 ? '<button type="button" class="rk-btn-p" id="ex-next">' + esc(t('next')) + '</button>' : '') +
        '<button type="button" class="' + (i < qs.length - 1 ? 'rk-btn-g' : 'rk-btn-p') + '" id="ex-end">' + esc(t('submit')) + '</button></div>' +
        '<nav class="ex-nav" aria-label="' + esc(t('qOf', { a: '…', b: qs.length })) + '">' + nav + '</nav>';
      [].forEach.call(box.querySelectorAll('input[name="ex-o"]'), function (r) {
        r.addEventListener('change', function () { it.pick = +r.value; paint(); focusOpt(); });
      });
      $('ex-prev').addEventListener('click', function () { go(i - 1); });
      if ($('ex-next')) $('ex-next').addEventListener('click', function () { go(i + 1); });
      $('ex-flag').addEventListener('click', function () { it.flag = !it.flag; paint(); $('ex-flag').focus(); });
      $('ex-end').addEventListener('click', function () {
        var left = qs.length - answered();
        if (left && !confirm(t('unanswered', { n: left }))) return;
        finish(false);
      });
      [].forEach.call(box.querySelectorAll('.ex-dot'), function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-k')); }); });
      tick();
    }
    function focusOpt() { var c = box.querySelector('input[name="ex-o"]:checked') || box.querySelector('input[name="ex-o"]'); if (c) c.focus(); }
    function go(k) { if (k < 0 || k >= qs.length) return; i = k; paint(); var h = $('ex-qt'); if (h) { h.tabIndex = -1; h.focus(); } }
    function tick() {
      if (place || done) return;
      var ms = Math.max(0, end - Date.now()), el = $('ex-time');
      if (el) {
        var m = Math.floor(ms / 60e3), s = Math.floor(ms / 1e3) % 60;
        el.textContent = t('left', { m: m, s: ('0' + s).slice(-2) });
        el.classList.toggle('low', ms < 5 * 60e3);
      }
      if (ms <= 0) finish(true);
    }
    function finish(timeUp) {
      if (done) return;
      done = true;
      clearInterval(timer);
      document.removeEventListener('keydown', keys);
      var right = qs.filter(function (q) { return q.pick === q.right; }).length;
      var lv = {};
      LEVELS.forEach(function (l) { lv[l] = [0, 0]; });
      qs.forEach(function (q) { var x = lv[q.src.level]; if (x) { x[1]++; if (q.pick === q.right) x[0]++; } });
      var wrong = qs.filter(function (q) { return q.pick !== q.right; });
      RK.log('e');
      if (place) return placeResult(cat, tr, lv);
      var p = pct(right, qs.length), ok = p >= PASS, ex = get('ll-exam', {}), r = ex[tr.f] || {};
      r.tries = (r.tries || 0) + 1; r.last = Date.now();
      if (p >= (r.best || 0)) { r.best = p; r.score = [right, qs.length]; r.levels = lv; }
      if (ok && !r.passed) r.passed = Date.now();
      ex[tr.f] = r; set('ll-exam', ex);
      if (wrong.length) addToReview(tr.f, wrong);
      var levels = LEVELS.filter(function (l) { return lv[l][1]; }).map(function (l) {
        return '<li><span>' + esc(t('lv')[l]) + '</span><b>' + lv[l][0] + ' / ' + lv[l][1] + '</b></li>';
      }).join('');
      box.innerHTML = (timeUp ? '<p class="ex-warn" role="alert">' + esc(t('timeUp')) + '</p>' : '') +
        '<div class="rk-card ex-res ' + (ok ? 'ok' : 'no') + '"><div class="ex-big"><b>' + p + '%</b><span>' + esc(t('score', { a: right, b: qs.length })) + '</span></div>' +
        '<div><p class="ex-verdict">' + esc(ok ? t('passed') : t('notPassed')) + '</p><p class="ft-muted">' + esc(t('passNote', { p: PASS })) + '</p>' +
        '<div class="ft-btns">' + (ok || r.passed ? '<a class="rk-btn-p" href="certificate.html?t=' + encodeURIComponent(tr.f) + '">' + esc(t('getCert')) + '</a>' : '') +
        '<button type="button" class="rk-btn-g" id="ex-again">' + esc(t('retake')) + '</button><a class="rk-btn-g" href="exams.html">' + esc(t('toExams')) + '</a></div></div>' +
        '<div><h3>' + esc(t('byLevel')) + '</h3><ul class="ex-lv">' + levels + '</ul></div></div>' +
        '<h2 class="ex-h">' + esc(t('mistakes')) + '</h2>' + review(tr, wrong) +
        (wrong.length ? '<p class="ft-muted">' + esc(t('addedReview')) + '</p>' : '');
      $('ex-again').addEventListener('click', function () { location.reload(); });
      box.querySelector('.ex-res').scrollIntoView();
    }
    function keys(ev) {
      if (done || /INPUT|TEXTAREA|SELECT/.test((ev.target || {}).tagName || '') && ev.target.type !== 'radio') return;
      var k = ev.key.toUpperCase(), n = 'ABCDEFG'.indexOf(k);
      if (n >= 0 && n < qs[i].opts.length) { qs[i].pick = n; paint(); focusOpt(); }
      else if (ev.key === 'ArrowRight' && ev.altKey) go(i + 1);
      else if (ev.key === 'ArrowLeft' && ev.altKey) go(i - 1);
    }
    document.addEventListener('keydown', keys);
    if (!place) timer = setInterval(tick, 1000);
    paint();
  }

  function review(tr, wrong) {
    if (!wrong.length) return '<p class="rk-card ex-none">' + esc(t('noMistakes')) + '</p>';
    return '<ol class="ex-rev">' + wrong.map(function (it) {
      var q = it.src.q;
      return '<li class="rk-card"><p class="ex-rq">' + q.q + '</p>' +
        '<p><span class="ex-tag no">' + esc(t('yours')) + '</span> ' + (it.pick >= 0 ? q.o[it.opts[it.pick]] : esc(t('none'))) + '</p>' +
        '<p><span class="ex-tag ok">' + esc(t('right')) + '</span> ' + q.o[q.a] + '</p>' +
        (q.why ? '<p class="ex-why">' + q.why + '</p>' : '') +
        '<p><a href="' + lessonUrl(tr.f, it.src.id) + '">' + esc(it.src.title) + ' · ' + esc(t('toLesson')) + '</a></p></li>';
    }).join('') + '</ol>';
  }

  function placeResult(cat, tr, lv) {
    var start = null;
    LEVELS.forEach(function (l) { if (!start && lv[l][1] && lv[l][0] < lv[l][1]) start = l; });
    var pl = get('ll-place', {});
    pl[tr.f] = { level: start || 'done', at: Date.now() };
    set('ll-place', pl);
    var first = start && cat.lessons.filter(function (x) { return x.k === tr.f && x.l === start; })[0];
    $('ex-app').innerHTML = '<div class="rk-card ex-res">' +
      '<div><p class="ex-verdict">' + esc(start ? t('placeRes', { lv: t('lv')[start] }) : t('placeAll')) + '</p>' +
      '<ul class="ex-lv">' + LEVELS.filter(function (l) { return lv[l][1]; }).map(function (l) {
        var good = lv[l][0] === lv[l][1];
        return '<li><span>' + esc(t('lv')[l]) + '</span><b class="' + (good ? 'ok' : 'no') + '">' + lv[l][0] + ' / ' + lv[l][1] + ' · ' + esc(good ? t('placeKnown') : t('placeLearn')) + '</b></li>';
      }).join('') + '</ul>' +
      '<div class="ft-btns">' + (first ? '<a class="rk-btn-p" href="' + lessonUrl(tr.f, first.id) + '">' + esc(t('placeGo', { lv: t('lv')[start] })) + '</a>' : '') +
      '<a class="rk-btn-g" href="exam.html?t=' + encodeURIComponent(tr.f) + '">' + esc(t('examT')) + '</a>' +
      '<a class="rk-btn-g" href="exams.html">' + esc(t('toExams')) + '</a></div></div></div>';
  }

  /* ---------------------------------------------------------------- exams list */
  function examsPage() {
    Promise.all([RK.catalog(), json('assets/data/schools.json')]).then(function (r) {
      var cat = r[0], S = r[1], ex = get('ll-exam', {}), tracks = {}, qn = {};
      cat.tracks.forEach(function (x) { tracks[x.f] = x; });
      cat.lessons.forEach(function (l) { qn[l.k] = (qn[l.k] || 0) + (l.q || 0); });
      var passed = Object.keys(ex).filter(function (k) { return ex[k] && ex[k].passed && tracks[k]; });
      $('xs-certs').innerHTML = passed.length ? '<p>' + esc(t('certs', { n: passed.length })) + '</p><ul class="xs-cert-list">' + passed.map(function (k) {
        return '<li><a href="certificate.html?t=' + encodeURIComponent(k) + '">🎓 ' + esc(pick(tracks[k].t, tracks[k].tj)) + '</a> <small class="ft-muted">' + esc(fmtDate(ex[k].passed)) + '</small></li>';
      }).join('') + '</ul>' : '<p class="ft-muted">' + esc(t('certN0')) + '</p>';
      var html = '';
      S.schools.forEach(function (s) {
        var list = [];
        (s.groups || []).forEach(function (g) { g.tracks.forEach(function (f) { if (tracks[f] && qn[f]) list.push(f); }); });
        if (!list.length) return;
        html += '<h2 class="xs-h s-' + esc(s.id) + '">' + esc(pick(s.t, s.tj)) + '</h2><ul class="xs-list">' + list.map(function (f) {
          var tr = tracks[f], r = ex[f] || {};
          var st = r.tries ? esc(t('best', { p: r.best })) + ' · ' + esc(r.tries === 1 ? t('try1') : t('tries', { n: r.tries })) : esc(t('notTaken'));
          return '<li class="rk-card' + (r.passed ? ' passed' : '') + '"><div><b>' + esc(pick(tr.t, tr.tj)) + (r.passed ? ' <span class="xs-ok" aria-label="' + esc(t('passed')) + '">✓</span>' : '') + '</b>' +
            '<small>' + st + ' · ' + esc(t('bank', { n: qn[f] })) + '</small></div><div class="xs-btns">' +
            '<a class="rk-btn-p" href="exam.html?t=' + encodeURIComponent(f) + '">' + esc(t('exam')) + '</a>' +
            '<a class="rk-btn-g" href="exam.html?t=' + encodeURIComponent(f) + '&amp;mode=place">' + esc(t('place')) + '</a>' +
            (r.passed ? '<a class="rk-btn-g" href="certificate.html?t=' + encodeURIComponent(f) + '">' + esc(t('cert')) + '</a>' : '') + '</div></li>';
        }).join('') + '</ul>';
      });
      $('xs-list').innerHTML = html;
    }, function () { fail($('xs-list')); });
  }

  /* ---------------------------------------------------------------- certificate */
  function hash(s) {                                   /* FNV-1a, shown as XXXX-XXXX */
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var x = ('00000000' + h.toString(36).toUpperCase()).slice(-8);
    return x.slice(0, 4) + '-' + x.slice(4);
  }
  function certPage() {
    var track = param('t'), box = $('ct-app');
    RK.catalog().then(function (cat) {
      var tr = cat.tracks.filter(function (x) { return x.f === track; })[0], r = (get('ll-exam', {}) || {})[track];
      if (!tr) { box.innerHTML = '<p class="ft-empty">' + esc(t('noTrack')) + '</p>'; return; }
      var name = pick(tr.t, tr.tj);
      if (!r || !r.passed) {
        box.innerHTML = '<p class="rk-card ft-empty">' + esc(t('certNot')) + ' <a href="exam.html?t=' + encodeURIComponent(track) + '">' + esc(t('examT')) + ' →</a></p>';
        return;
      }
      var n = cat.lessons.filter(function (l) { return l.k === track; }).length;
      function draw() {
        var who = get('rk-name', '') || '';
        box.innerHTML =
          '<div class="ct-tools rk-card"><label for="ct-name">' + esc(t('certName')) + '</label>' +
          '<input id="ct-name" type="text" maxlength="60" autocomplete="name" value="' + esc(who) + '" placeholder="' + esc(t('certYour')) + '">' +
          '<button type="button" class="rk-btn-p" id="ct-print">' + esc(t('certPrint')) + '</button></div>' +
          '<article class="ct-sheet" aria-label="' + esc(t('certTitle')) + '">' +
          '<p class="ct-brand"><span class="rk-logo" aria-hidden="true">RK</span>' + esc(t('certIssuer')) + '</p>' +
          '<h2 class="ct-title">' + esc(t('certTitle')) + '</h2>' +
          '<p class="ct-that">' + esc(t('certThat')) + '</p>' +
          '<p class="ct-name" id="ct-who">' + esc(who || '—') + '</p>' +
          '<p class="ct-that">' + esc(t('certPassed')) + '</p>' +
          '<p class="ct-track">' + esc(name) + '</p>' +
          '<p class="ct-detail">' + esc(t('certDetail', { n: n, p: r.best, d: fmtDate(r.passed) })) + '</p>' +
          '<p class="ct-code">' + esc(t('certCode')) + ': <b>' + hash(who + '|' + track + '|' + r.passed + '|' + r.best) + '</b></p>' +
          '<p class="ct-note">' + esc(t('certNote')) + '</p></article>';
        var inp = $('ct-name');
        inp.addEventListener('change', function () { set('rk-name', inp.value.trim()); draw(); $('ct-name').focus(); });
        $('ct-print').addEventListener('click', function () { set('rk-name', inp.value.trim()); draw(); window.print(); });
      }
      draw();
    }, function () { fail(box); });
  }

  /* ---------------------------------------------------------------- practice: today + flashcards */
  function practicePage() {
    todayCard($('pr-today'), true);
    RK.catalog().then(function (cat) {
      var tracks = {};
      cat.tracks.forEach(function (x) { tracks[x.f] = x; });
      dueList($('pr-due'), tracks);
      flashcards(cat, tracks);
    }, function () { fail($('pr-due')); });
  }
  function dueList(el, tracks) {
    var r = reviewsDue(), keys = Object.keys(r.by);
    if (!r.due) { el.innerHTML = '<p class="ft-muted">' + esc(t('noDue')) + (r.later ? ' ' + esc(t('more', { n: r.later })) : '') + '</p>'; return; }
    el.innerHTML = '<ul class="pr-due-list">' + keys.map(function (k) {
      var tr = tracks[k] || { t: k };
      return '<li><span><b>' + esc(pick(tr.t, tr.tj)) + '</b> · ' + r.by[k] + '</span><a class="rk-btn-g" href="' + ROOT + 'courses/live-learning/' + encodeURIComponent(k) + '/index.html#review">' + esc(t('reviewAll')) + ' →</a></li>';
    }).join('') + '</ul>' + (r.later ? '<p class="ft-muted">' + esc(t('more', { n: r.later })) + '</p>' : '');
  }

  function flashcards(cat, tracks) {
    var sel = $('fc-src'), box = $('fc-app');
    var watched = get('ll-watched', {});
    var mine = Object.keys(watched).filter(function (k) { return tracks[k] && (watched[k] || []).length; });
    sel.innerHTML = '<option value="mine">' + esc(t('fcMine')) + ' (' + mine.length + ')</option><option value="all">' + esc(t('fcAll')) + '</option>' +
      cat.tracks.slice().sort(function (a, b) { return pick(a.t, a.tj).localeCompare(pick(b.t, b.tj)); }).map(function (x) {
        return '<option value="' + esc(x.f) + '">' + esc(pick(x.t, x.tj)) + '</option>';
      }).join('');
    var saved = get('ll-cards-src', 'mine');
    if (sel.querySelector('option[value="' + saved + '"]')) sel.value = saved;
    function pool() {
      var v = sel.value, ks = v === 'mine' ? mine : v === 'all' ? null : [v];
      return cat.cheats.filter(function (c) { return c.t && c.d && (!ks || ks.indexOf(c.k) >= 0); });
    }
    function idOf(c) { return c.k + '|' + c.t; }
    function count() {
      var cards = get('ll-cards', {}), now = Date.now(), p = pool(), due = 0, fresh = 0;
      var nw = get('ll-cards-new', {}), left = nw.d === RK.day(0) ? Math.max(0, NEW_PER_DAY - nw.n) : NEW_PER_DAY;
      p.forEach(function (c) { var s = cards[idOf(c)]; if (s) { if (s.d <= now) due++; } else fresh++; });
      return { due: due, fresh: Math.min(fresh, left), p: p };
    }
    function idle() {
      var c = count();
      if (sel.value === 'mine' && !mine.length) { box.innerHTML = '<p class="ft-muted">' + esc(t('fcEmptyMine')) + '</p>'; return; }
      box.innerHTML = '<p>' + esc(t('fcCount', { a: c.due, b: c.fresh })) + '</p>' +
        (c.due + c.fresh ? '<button type="button" class="rk-btn-p" id="fc-go">' + esc(t('fcStart')) + '</button>' : '<p class="ft-muted">' + esc(t('fcEmpty', { n: NEW_PER_DAY })) + '</p>');
      if ($('fc-go')) $('fc-go').addEventListener('click', start);
    }
    sel.addEventListener('change', function () { set('ll-cards-src', sel.value); idle(); });
    function start() {
      var cards = get('ll-cards', {}), now = Date.now(), c = count();
      var due = shuffle(c.p.filter(function (x) { var s = cards[idOf(x)]; return s && s.d <= now; }));
      var fresh = shuffle(c.p.filter(function (x) { return !cards[idOf(x)]; })).slice(0, c.fresh);
      var queue = due.concat(fresh), seen = 0, shown = false;
      function card() {
        if (!queue.length) {
          document.removeEventListener('keydown', key);
          box.innerHTML = '<p class="rk-card fc-done">' + esc(t('fcDone', { n: seen })) + '</p>';
          todayCard($('pr-today'), true);
          setTimeout(idle, 1800);
          return;
        }
        var x = queue[0], tr = tracks[x.k] || {};
        box.innerHTML = '<div class="rk-card fc-card' + (shown ? ' open' : '') + '">' +
          '<p class="fc-meta">' + esc(pick(tr.t, tr.tj)) + ' · ' + esc(pick(x.h, x.hj)) + ' · <span>' + esc(t('fcLeft', { n: queue.length })) + '</span></p>' +
          '<p class="fc-term">' + pick(x.t, x.tj) + '</p>' +
          (shown ? '<p class="fc-def" id="fc-def" tabindex="-1">' + pick(x.d, x.dj) + '</p>' : '') + '</div>' +
          '<div class="ft-btns fc-btns">' + (shown
            ? '<button type="button" class="rk-btn-g" id="fc-again">1 · ' + esc(t('fcAgain')) + '</button><button type="button" class="rk-btn-p" id="fc-good">2 · ' + esc(t('fcGood')) + '</button>'
            : '<button type="button" class="rk-btn-p" id="fc-show">' + esc(t('fcShow')) + '</button>') + '</div>' +
          '<p class="ft-muted fc-keys">' + esc(t('fcKeys')) + '</p>';
        if (shown) {
          $('fc-again').addEventListener('click', function () { grade(false); });
          $('fc-good').addEventListener('click', function () { grade(true); });
          $('fc-good').focus();
        } else {
          $('fc-show').addEventListener('click', function () { shown = true; card(); });
          $('fc-show').focus();
        }
      }
      function grade(ok) {
        var x = queue.shift(), id = idOf(x), all = get('ll-cards', {}), s = all[id];
        if (!s) {
          var nw = get('ll-cards-new', {});
          if (nw.d !== RK.day(0)) nw = { d: RK.day(0), n: 0 };
          nw.n++; set('ll-cards-new', nw);
          s = { b: 0 };
        }
        s.b = ok ? Math.min(s.b + (all[id] ? 1 : 0), BOX_DAYS.length - 1) : 0;
        s.d = Date.now() + BOX_DAYS[s.b] * DAY;
        all[id] = s; set('ll-cards', all);
        if (!ok) queue.push(x);                         /* once more at the end of this session */
        seen++; shown = false;
        RK.log('c');
        card();
      }
      function key(ev) {
        if (/INPUT|SELECT|TEXTAREA/.test((ev.target || {}).tagName || '')) return;
        if (!shown && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); shown = true; card(); }
        else if (shown && ev.key === '1') grade(false);
        else if (shown && ev.key === '2') grade(true);
      }
      document.addEventListener('keydown', key);
      card();
    }
    idle();
  }

  /* ---------------------------------------------------------------- today card (home, practice, progress) */
  function todayCard(el, full) {
    if (!el) return;
    var a = activity(), m = minutesOf(a[RK.day(0)]), g = goal(), s = streaks(), r = reviewsDue(), cd = cardsDue();
    var p = Math.min(100, pct(m, g));
    el.innerHTML =
      '<div class="td-ring" style="--p:' + p + '" role="img" aria-label="' + esc(t('goal') + ': ' + t('minToday', { a: m, b: g })) + '"><b>' + m + '</b><small>/ ' + g + '</small></div>' +
      '<div class="td-txt"><b>' + esc(m >= g ? t('goalDone') : t('goalLeft', { n: g - m })) + '</b>' +
      '<span>' + esc(t('streak')) + ': <b>' + esc(streakText(s.cur)) + '</b>' + (full ? ' · ' + esc(t('bestStreak', { n: streakText(s.best) })) : '') + '</span></div>' +
      '<div class="td-due"><span>' + esc(t('due')) + ': <b>' + r.due + '</b></span><span>' + esc(t('cardsDue')) + ': <b>' + cd + '</b></span></div>' +
      (full ? '' : '<a class="rk-btn-p" href="' + ROOT + 'practice.html">' + esc(t('practiceNow')) + '</a>');
    el.hidden = false;
  }

  /* ---------------------------------------------------------------- progress additions */
  function goalPicker(el) {
    var g = goal(), opts = [10, 20, 30, 45, 60];
    el.innerHTML = '<label for="pg-goal-sel">' + esc(t('goal')) + '</label> <select id="pg-goal-sel">' + opts.map(function (o) {
      return '<option value="' + o + '"' + (o === g ? ' selected' : '') + '>' + esc(t('goalMin', { m: o })) + '</option>';
    }).join('') + '</select>';
    $('pg-goal-sel').addEventListener('change', function () { set('rk-goal', +this.value); todayCard($('pg-today'), true); week($('pg-week')); });
  }
  function week(el) {
    if (!el) return;
    var a = activity(), days = [], tot = { m: 0, l: 0, q: 0, c: 0 }, prev = 0, max = goal();
    for (var k = 6; k >= 0; k--) {
      var d = RK.day(k), x = a[d] || {}, m = minutesOf(x);
      days.push({ d: d, m: m }); max = Math.max(max, m);
      tot.m += m; tot.l += x.l || 0; tot.q += x.q || 0; tot.c += x.c || 0;
    }
    for (k = 7; k < 14; k++) prev += minutesOf(a[RK.day(k)]);
    var g = goal();
    el.innerHTML = '<div class="wk-bars" role="img" aria-label="' + esc(t('weekSum', tot)) + '">' + days.map(function (x) {
      var dt = new Date(x.d + 'T12:00:00');
      return '<div class="wk-col' + (x.m >= g ? ' met' : '') + '"><i style="height:calc((100% - 22px) * ' + (x.m / max).toFixed(3) + ')"></i><span>' + esc(t('days')[dt.getDay()]) + '</span></div>';
    }).join('') + '<b class="wk-goal" style="bottom:calc(22px + (100% - 22px) * ' + (g / max).toFixed(3) + ')"></b></div>' +
      '<p>' + esc(t('weekSum', tot)) + '</p><p class="ft-muted">' + esc(t('weekPrev', { m: prev })) + '</p>';
  }
  function badges(el, cat, paths) {
    var watched = get('ll-watched', {}), ex = get('ll-exam', {}), cards = get('ll-cards', {}), a = activity(), s = streaks();
    var nW = 0, levels = 0, tracksDone = 0;
    var by = {};
    cat.lessons.forEach(function (l) { ((by[l.k] = by[l.k] || {})[l.l] = by[l.k][l.l] || []).push(l.id); });
    Object.keys(by).forEach(function (k) {
      var w = watched[k] || [], all = 0, got = 0;
      Object.keys(by[k]).forEach(function (lv) {
        var ids = by[k][lv], n = ids.filter(function (id) { return w.indexOf(id) >= 0; }).length;
        all += ids.length; got += n;
        if (ids.length && n === ids.length) levels++;
      });
      nW += got;
      if (all && got === all) tracksDone++;
    });
    var passed = Object.keys(ex).filter(function (k) { return ex[k] && ex[k].passed; }).length;
    var goalDays = Object.keys(a).filter(function (d) { return minutesOf(a[d]) >= goal(); }).length;
    var pathDone = (paths || []).some(function (p) {
      var n = 0, got = 0;
      p.steps.forEach(function (st) {
        if (!st.track) return;
        var ids = st.lessons && st.lessons.length ? st.lessons : (by[st.track] ? [].concat.apply([], Object.keys(by[st.track]).map(function (lv) { return by[st.track][lv]; })) : []);
        ids.forEach(function (id) { n++; if ((watched[st.track] || []).indexOf(id) >= 0) got++; });
      });
      return n && got === n;
    });
    var list = [
      ['bFirst', nW >= 1, '▶'], ['b10', nW >= 10, '10'], ['b50', nW >= 50, '50'], ['b100', nW >= 100, '100'], ['b250', nW >= 250, '250'],
      ['bLevel', levels >= 1, '▤'], ['bLevel5', levels >= 5, '▤5'], ['bTrack', tracksDone >= 1, '★'], ['bTrack5', tracksDone >= 5, '★5'],
      ['bExam', passed >= 1, '✓'], ['bExam5', passed >= 5, '✓5'], ['bPath', pathDone, '➜'],
      ['bS3', s.best >= 3, '3d'], ['bS7', s.best >= 7, '7d'], ['bS30', s.best >= 30, '30d'],
      ['bGoal7', goalDays >= 7, '◎'], ['bCards', Object.keys(cards).length >= 100, '▦'],
      ['bProject', Object.keys(get('rk-projects', {})).some(function (k) { return get('rk-projects', {})[k].d; }), '⚒'],
      ['bPapers', Object.keys(get('rk-papers', {})).length >= 5, '¶']
    ];
    var got = list.filter(function (b) { return b[1]; }).length;
    el.innerHTML = '<p class="ft-muted">' + esc(t('badgesN', { a: got, b: list.length })) + '</p><ul class="bd-grid">' + list.map(function (b) {
      return '<li class="bd' + (b[1] ? ' got' : '') + '"><span class="bd-ic" aria-hidden="true">' + esc(b[2]) + '</span><span>' + esc(t(b[0])) + '</span>' +
        '<span class="ft-sr">' + (b[1] ? '✓' : '—') + '</span></li>';
    }).join('') + '</ul>';
  }
  function progressExtras() {
    goalPicker($('pg-goal'));
    todayCard($('pg-today'), true);
    week($('pg-week'));
    portfolio($('pg-port'));
    Promise.all([RK.catalog(), json('assets/data/paths.json')]).then(function (r) {
      badges($('pg-badges'), r[0], r[1].paths);
      var ex = get('ll-exam', {}), tracks = {};
      r[0].tracks.forEach(function (x) { tracks[x.f] = x; });
      var taken = Object.keys(ex).filter(function (k) { return tracks[k] && ex[k].tries; });
      var passedN = taken.filter(function (k) { return ex[k].passed; }).length;
      $('pg-exams').innerHTML = '<p>' + esc(t('examsSum', { p: passedN, t: taken.length })) + '</p>' + (taken.length ? '<ul class="pr-due-list">' + taken.map(function (k) {
        return '<li><span><b>' + esc(pick(tracks[k].t, tracks[k].tj)) + '</b> · ' + esc(t('best', { p: ex[k].best })) + (ex[k].passed ? ' ✓' : '') + '</span>' +
          (ex[k].passed ? '<a class="rk-btn-g" href="certificate.html?t=' + encodeURIComponent(k) + '">' + esc(t('cert')) + '</a>' : '<a class="rk-btn-g" href="exam.html?t=' + encodeURIComponent(k) + '">' + esc(t('retake')) + '</a>') + '</li>';
      }).join('') + '</ul>' : '') + '<p><a class="rk-btn-g" href="exams.html">' + esc(t('toExams')) + ' →</a></p>';
    }, function () { fail($('pg-badges')); });
    window.addEventListener('storage', function () { todayCard($('pg-today'), true); week($('pg-week')); });
  }

  /* ---------------------------------------------------------------- progress: portfolio (rk-projects, rk-papers) */
  function portfolio(el) {
    if (!el) return;
    json('assets/data/library.json').then(function (lib) {
      var pj = get('rk-projects', {}), pa = get('rk-papers', {}), rv = get('rk-project-review', {});  /* rv: TASKS 8.6 self-review */
      var done = lib.projects.filter(function (x) { return pj[x.id] && pj[x.id].d; })
        .sort(function (a, b) { return pj[b.id].d - pj[a.id].d; });
      var read = lib.papers.filter(function (x) { return pa[x.id]; }).sort(function (a, b) { return pa[b.id] - pa[a.id]; });
      var html = '<h3 class="pg-h">' + esc(t('pfProjects')) + ' · ' + done.length + '</h3>';
      html += done.length ? '<ul class="pf-list">' + done.map(function (x) {
        var u = pj[x.id].u;
        return '<li><a href="' + ROOT + 'projects/' + x.id + '.html"><b>' + esc(pick(x.t, x.tj)) + '</b></a>' +
          ' <small>' + esc(t('pfDone', { d: new Date(pj[x.id].d).toLocaleDateString(ja ? 'ja-JP' : 'en-GB') })) + '</small>' +
          (u ? ' · <a href="' + esc(u) + '" rel="noopener nofollow">' + esc(t('pfRepo')) + ' ↗</a>' : '') +
          (rv[x.id] && rv[x.id].m ? ' · <a href="' + ROOT + 'projects/' + x.id + '.html#lb-review">' + esc(t('pfReview', { p: Math.round(rv[x.id].n * 100 / rv[x.id].m) })) + '</a>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="ft-muted">' + esc(t('pfNone')) + '</p>';
      html += '<h3 class="pg-h">' + esc(t('pfPapers')) + ' · ' + read.length + '</h3>';
      if (read.length) html += '<ul class="pf-list pf-papers">' + read.map(function (x) {
        return '<li><a href="' + ROOT + 'research/' + x.id + '.html">' + esc(pick(x.s, x.sj)) + '</a>' + (x.y ? ' <small>' + x.y + '</small>' : '') + '</li>';
      }).join('') + '</ul>';
      html += '<p class="pf-more"><a class="rk-btn-g" href="' + ROOT + 'projects/index.html">' + esc(t('toProjects')) + ' →</a> ' +
        '<a class="rk-btn-g" href="' + ROOT + 'research/index.html">' + esc(t('toResearch')) + ' →</a></p>';
      el.innerHTML = html;
    }, function () { fail(el); });
  }

  /* ---------------------------------------------------------------- Paper of the week (home, what's new) */
  function paperOfWeek(el) {
    if (!el) return;
    json('assets/data/library.json').then(function (lib) {
      var ps = lib.papers.filter(function (x) { return x.k === 'paper'; });
      if (!ps.length) return;
      var now = new Date(), wk = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5 + 3) / 7);
      var x = ps[wk % ps.length], url = ROOT + 'research/' + x.id + '.html';
      el.innerHTML = '<div class="pw-txt"><p class="rk-kicker">' + esc(t('pow')) + ' · ' + x.y + '</p>' +
        '<h2><a href="' + url + '">' + esc(pick(x.s, x.sj)) + '</a></h2>' +
        '<p class="pw-title">' + esc(pick(x.t, x.tj)) + '</p><p class="pw-one">' + esc(pick(x.d, x.dj)) + '</p></div>' +
        '<p class="pw-go"><a class="rk-btn-p" href="' + url + '">' + esc(t('powRead')) + ' →</a>' +
        '<a class="rk-btn-g" href="' + ROOT + 'research/index.html">' + esc(t('powAll')) + '</a></p>';
      el.hidden = false;
    }, function () { /* leave it hidden */ });
  }

  /* ---------------------------------------------------------------- home: Today card */
  function homeToday() {
    var el = $('hub-today');
    if (!el) return;
    var a = activity(), any = Object.keys(a).length || reviewsDue().due || cardsDue();
    if (any) todayCard(el, false);
  }

  if (page === 'exams') examsPage();
  else if (page === 'exam') examPage();
  else if (page === 'cert') certPage();
  else if (page === 'practice') practicePage();
  else if (page === 'progress') progressExtras();
  if (document.getElementById('hub-today')) homeToday();
  paperOfWeek($('hub-paper') || $('wn-paper'));
})();
