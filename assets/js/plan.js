/* RK Innovation · Learn With RK — Study plan (plan.html, TASKS 8.4).
 * The learner picks a goal (a learning path, a school, a set of tracks or a JLPT level), a target date
 * and hours per week; this script spreads the lessons over the weeks, puts weak topics (low quiz scores)
 * first, ticks what is done and spreads the rest again when the learner falls behind.
 * Everything runs in the browser. Data:
 *   assets/data/catalog.json, paths.json, schools.json, library.json  (fetched, like site-pages.js)
 *   courses/jlpt-original-nX/data/domain1-4(.ja).js                    (script tags, for a JLPT goal)
 * Progress it reads (never writes): ll-watched, ll-quiz (Live Learning), rk-projects (projects),
 *   jlpt-original-n*-current-user + jlpt-original-n*-progress-v1-<user> (JLPT Original course).
 * The plan itself: localStorage 'rk-plan' (the rk- prefix means My progress exports it too).
 * Words this script writes are below in English and Japanese; the page's own text is translated by the
 * build (scripts/i18n/site.ja.json), with a fallback here until the build has run. */
(function () {
  'use strict';
  var RK = window.RK, ja = RK && RK.lang === 'ja', ROOT = (RK && RK.root) || '';
  var esc = RK.esc;
  var KEY = 'rk-plan', LL_MIN = 10, REVIEW_MIN = 8, PART_MAX = 120, STEP_MIN = 600, WEAK = 70;
  var LEVELS = ['core', 'mid', 'adv', 'pro'];
  var JLPT = ['n5', 'n4', 'n3', 'n2', 'n1'];

  var W = {
    en: {
      kicker: 'Your learning', h1: 'Study plan',
      lead: 'Pick a goal and a date. The plan spreads the lessons over the weeks, puts your weak topics first and adjusts when you fall behind. It is saved only in this browser.',
      title: 'Study plan · Learn With RK',
      setup: 'Make your plan', change: 'Change goal, date or hours',
      goal: 'Goal', gPath: 'A learning path', gSchool: 'A school', gTracks: 'Tracks I choose', gJlpt: 'A JLPT level',
      pickPath: 'Learning path', pickSchool: 'School', pickJlpt: 'JLPT level', pickTracks: 'Tracks',
      filter: 'Filter tracks', nSel: '{n} selected', clearSel: 'Clear',
      jlptNote: 'Uses the {t} Live Learning track and the {c} course.',
      levels: 'Live Learning levels', lv_core: 'Foundations', lv_mid: 'Intermediate', lv_adv: 'Advanced', lv_pro: 'Real world',
      levelsNote: 'Path steps that name their own lessons always keep them.',
      target: 'Target date', hours: 'Hours per week', nextJlpt: 'Next JLPT test day ({d})',
      auto: 'Spread the rest again automatically when I fall behind',
      make: 'Make my plan', update: 'Update my plan', cancel: 'Cancel',
      preview: '{n} items, about {h}. Spread evenly until {d}: about {p} a week (you have {w}).',
      previewOver: '{n} items, about {h}. At {w} a week you finish around {d}, after your target date.', previewNone: 'Pick a goal to see how long it takes.',
      errGoal: 'Pick a goal first (at least one track).', errDate: 'Pick a target date after today.', errHours: 'Enter between 0.5 and 60 hours a week.',
      tDone: 'Done', tLeft: 'Time left', tWeeks: 'Weeks to go', tPace: 'Needed a week', tPaceOf: 'you planned {h}',
      onTrack: 'On track. Keep going: this week has {n} items.', allDone: 'Everything in this plan is done. Well done! Set a new goal below.',
      behind: 'You are {n} items behind the plan.', notIn: '{n} new items are not in the plan yet.', replan: 'Spread the rest again', replanned: 'You were {n} items behind, so the plan was spread again over the {w} weeks left.',
      changedPlan: 'New items appeared (a quiz score dropped or lessons were added), so the plan was spread again.',
      over: 'At {h} a week this goal takes until {d}, after your target date. You need about {n} a week, or a later date.',
      past: 'Your target date has passed. Pick a new date below to spread the rest again.',
      weak: 'Weak topics moved earlier', weakNote: 'Quiz scores under {p}% (or questions waiting for review). Their reviews come first and lessons on the same topic move ahead.',
      weekN: 'Week {n}', thisWeek: 'This week', afterTarget: 'after your target date', wkDone: '{a} / {b} done',
      review: 'Review', weakTag: 'Weak topic', part: 'part {a} of {b}', quizP: 'quiz {p}%', dueN: '{n} to review',
      markDone: 'Mark as done: {t}', autoDone: 'Done (from your progress)',
      before: 'Already done before this plan: {n}', doneList: 'Show what is done',
      print: 'Print plan', exportB: 'Export plan', importB: 'Import plan', del: 'Delete plan',
      exported: 'Plan saved to a file.', imported: 'Plan imported.', badFile: 'That file is not a Learn With RK study plan.',
      confirmImport: 'Replace your current plan with the one in this file?', confirmDel: 'Delete your study plan from this browser? Your lesson progress is kept.',
      deleted: 'Plan deleted.', fail: 'Could not load the course data. Check your connection and reload.',
      joNone: 'Open the {c} course and enter a name there to have its lessons ticked here.',
      printed: 'Printed {d}', goalLine: 'Goal: {g} · by {d} · {h} a week',
      empty: 'No plan yet. Pick a goal above to make one.', none: '—',
      hm: '{h} h {m} min', h: '{h} h', m: '{m} min',
      mkPlanLink: 'Plan this path'
    },
    ja: {
      kicker: 'あなたの学習', h1: '学習プラン',
      lead: '目標と期日を選ぶと、レッスンを週ごとに割り振り、苦手な分野を先に回し、遅れたときは組み直します。プランはこのブラウザだけに保存されます。',
      title: '学習プラン · Learn With RK',
      setup: 'プランを作る', change: '目標・期日・時間を変える',
      goal: '目標', gPath: '学習パス', gSchool: 'スクール', gTracks: '選んだトラック', gJlpt: 'JLPT のレベル',
      pickPath: '学習パス', pickSchool: 'スクール', pickJlpt: 'JLPT のレベル', pickTracks: 'トラック',
      filter: 'トラックを絞り込む', nSel: '{n} 件選択', clearSel: 'クリア',
      jlptNote: 'ライブラーニングの「{t}」トラックと「{c}」コースを使います。',
      levels: 'ライブラーニングのレベル', lv_core: '基礎', lv_mid: '中級', lv_adv: '上級', lv_pro: '実践',
      levelsNote: 'レッスンを指定しているパスのステップは、そのレッスンをそのまま使います。',
      target: '目標の期日', hours: '1 週間の学習時間', nextJlpt: '次の JLPT 試験日（{d}）',
      auto: '遅れたら残りを自動で組み直す',
      make: 'プランを作る', update: 'プランを更新', cancel: 'キャンセル',
      preview: '{n} 項目、約 {h}。{d} まで均等に割り振ると、週に約 {p}（予定は週 {w}）。',
      previewOver: '{n} 項目、約 {h}。週 {w} では {d} ごろまでかかり、目標の期日を過ぎます。', previewNone: '目標を選ぶと、かかる時間が表示されます。',
      errGoal: '先に目標を選んでください（トラックは 1 つ以上）。', errDate: '明日以降の期日を選んでください。', errHours: '1 週間の時間は 0.5〜60 時間で入力してください。',
      tDone: '完了', tLeft: '残り時間', tWeeks: '残りの週', tPace: '1 週間に必要', tPaceOf: '予定は {h}',
      onTrack: '予定どおりです。今週は {n} 項目です。', allDone: 'このプランはすべて完了しました。お疲れさまでした！下で新しい目標を設定しましょう。',
      behind: 'プランより {n} 項目遅れています。', notIn: 'まだプランに入っていない新しい項目が {n} 件あります。', replan: '残りを組み直す', replanned: '{n} 項目遅れていたので、残りの {w} 週に組み直しました。',
      changedPlan: '新しい項目が加わった（クイズの得点が下がった、またはレッスンが追加された）ので、プランを組み直しました。',
      over: '週 {h} では {d} までかかり、目標の期日を過ぎます。週に約 {n} 必要です。期日を延ばすこともできます。',
      past: '目標の期日を過ぎました。下で新しい期日を選ぶと、残りを組み直します。',
      weak: '先に回した苦手分野', weakNote: 'クイズの得点が {p}% 未満（または復習待ちの問題がある）レッスンです。その復習を最初に置き、同じ分野のレッスンも前に移します。',
      weekN: '第 {n} 週', thisWeek: '今週', afterTarget: '目標の期日より後', wkDone: '{b} 項目中 {a} 完了',
      review: '復習', weakTag: '苦手分野', part: '{b} 回中 {a} 回目', quizP: 'クイズ {p}%', dueN: '復習 {n} 問',
      markDone: '完了にする：{t}', autoDone: '完了（学習記録より）',
      before: 'プラン作成前に完了：{n}', doneList: '完了した項目を表示',
      print: 'プランを印刷', exportB: 'プランを書き出す', importB: 'プランを読み込む', del: 'プランを削除',
      exported: 'プランをファイルに保存しました。', imported: 'プランを読み込みました。', badFile: 'このファイルは Learn With RK の学習プランではありません。',
      confirmImport: '今のプランを、このファイルのプランで置き換えますか？', confirmDel: 'このブラウザから学習プランを削除しますか？レッスンの進捗は残ります。',
      deleted: 'プランを削除しました。', fail: 'コースのデータを読み込めませんでした。接続を確認して再読み込みしてください。',
      joNone: '「{c}」コースを開いて名前を入力すると、ここでもレッスンにチェックが付きます。',
      printed: '{d} 印刷', goalLine: '目標：{g} · 期日 {d} · 週 {h}',
      empty: 'まだプランがありません。上で目標を選んで作りましょう。', none: '—',
      hm: '{h} 時間 {m} 分', h: '{h} 時間', m: '{m} 分',
      mkPlanLink: 'このパスで計画'
    }
  };
  function t(k, v) {
    var s = (W[ja ? 'ja' : 'en'][k]) || W.en[k] || k;
    if (!ja && v && (v.n === 1 || v.n === '1')) s = s.replace(/\bitems\b/, 'item').replace(/\{n\} new items are/, '{n} new item is');
    return v ? s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; }) : s;
  }
  function $(id) { return document.getElementById(id); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } }
  function json(u) { return fetch(ROOT + u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function pick(en, jv) { return ja && jv ? jv : en; }
  function num(n) { return (+n || 0).toLocaleString(ja ? 'ja-JP' : 'en-US'); }
  function dur(min) {
    min = Math.max(0, Math.round(min / 5) * 5);
    var h = Math.floor(min / 60), m = min % 60;
    return h && m ? t('hm', { h: h, m: m }) : h ? t('h', { h: h }) : t('m', { m: m });
  }
  function hrs(h) { return t('h', { h: Math.round(h * 10) / 10 }); }

  /* ---- dates: local 'YYYY-MM-DD' strings ---- */
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { return new Date(s + 'T00:00:00'); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); }
  function today() { return ymd(new Date()); }
  function monday(s) { var d = parse(s), wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return ymd(d); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
  function nice(s, year) {
    return parse(s).toLocaleDateString(ja ? 'ja-JP' : 'en-GB', year ? { year: 'numeric', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });
  }
  /* JLPT is held on the first Sunday of July and of December */
  function nextJlpt() {
    var now = today();
    for (var y = new Date().getFullYear(); y < new Date().getFullYear() + 2; y++) {
      for (var mi = 0; mi < 2; mi++) {
        var d = new Date(y, mi ? 11 : 6, 1);
        while (d.getDay() !== 0) d.setDate(d.getDate() + 1);
        if (ymd(d) > now) return ymd(d);
      }
    }
    return addDays(now, 180);
  }

  /* ---- data ---- */
  var C = null, PATHS = [], SCH = { schools: [], courses: {} }, LIB = { projects: [] };
  var tracks = {}, lessonsBy = {}, JO = {};
  function lessonUrl(k, id) { return ROOT + 'courses/live-learning/' + k + '/index.html' + (id ? '#' + id : ''); }
  function trackTitle(k) { var tr = tracks[k]; return tr ? pick(tr.t, tr.tj) : k; }
  function courseTitle(id) { var c = SCH.courses && SCH.courses[id]; return c ? pick(c.t, c.tj) : id; }

  /* JLPT Original course lessons for one level, from its data files (script tags work from file:// too) */
  function loadScript(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  function loadJO(lv) {
    if (JO[lv]) return Promise.resolve(JO[lv]);
    var base = ROOT + 'courses/jlpt-original-' + lv + '/data/domain', prev = window.COURSE_DATA;
    window.COURSE_DATA = {};
    var chain = Promise.resolve();
    [1, 2, 3, 4].forEach(function (i) { chain = chain.then(function () { return loadScript(base + i + (ja ? '.ja' : '') + '.js'); }); });
    return chain.then(function () {
      var D = (window.COURSE_DATA && window.COURSE_DATA.domains) || {}, out = [];
      Object.keys(D).sort(function (a, b) { return parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10); }).forEach(function (dk) {
        var d = D[dk];
        (d.tasks || []).forEach(function (tk) {
          /* quiz questions name their lesson id as the skill */
          (tk.lessons || []).forEach(function (l) { out.push({ id: l.id, skill: l.id, title: l.title, minutes: +l.minutes || 10, domain: d.id, dtitle: d.title }); });
        });
      });
      window.COURSE_DATA = prev;
      JO[lv] = out;
      return out;
    }, function (e) { window.COURSE_DATA = prev; throw e; });
  }
  function joState(lv) {
    var u = null;
    try { u = localStorage.getItem('jlpt-original-' + lv + '-current-user'); } catch (e) { /* off */ }
    if (!u) return null;
    return get('jlpt-original-' + lv + '-progress-v1-' + u.toLowerCase().replace(/[^a-z0-9]+/g, '-'), null);
  }

  /* ---- goal → ordered blocks of items ---- */
  function llItems(k, ids, levels) {
    var ls = lessonsBy[k] || [];
    if (ids) {
      var m = {}; ls.forEach(function (l) { m[l.id] = l; });
      ls = ids.map(function (id) { return m[id]; }).filter(Boolean);
    } else ls = ls.filter(function (l) { return levels.indexOf(l.l) >= 0; });
    return ls.map(function (l) {
      return { key: 'll:' + k + '/' + l.id, kind: 'll', k: k, id: l.id, title: pick(l.t, l.tj), grp: trackTitle(k),
        topic: k + '|' + (l.p || ''), mins: LL_MIN, url: lessonUrl(k, l.id) };
    });
  }
  function stepItems(st) {
    var pm = /^projects\/([\w-]+)\.html$/.exec(st.url), proj = null;
    if (pm) proj = (LIB.projects || []).filter(function (x) { return x.id === pm[1]; })[0] || null;
    var total = proj && proj.h ? proj.h * 60 : STEP_MIN, parts = Math.max(1, Math.ceil(total / PART_MAX)), out = [];
    for (var i = 1; i <= parts; i++) {
      out.push({ key: 'st:' + st.url + '#' + i, kind: 'step', url: ROOT + st.url, title: pick(st.t, st.tj), proj: proj ? proj.id : null,
        part: parts > 1 ? [i, parts] : null, grp: proj ? (ja ? 'プロジェクト' : 'Project') : courseTitle('japanese-jlpt'), mins: Math.round(total / parts) });
    }
    return out;
  }
  function schoolTracks(id) {
    var sc = (SCH.schools || []).filter(function (s) { return s.id === id; })[0], seen = {}, out = [];
    if (sc) sc.groups.forEach(function (g) { g.tracks.forEach(function (k) { if (tracks[k] && !seen[k]) { seen[k] = 1; out.push(k); } }); });
    return out;
  }
  /* the tracks of every school in order, for the picker; tracks in no school go last */
  function allTracksOrdered() {
    var seen = {}, out = [];
    (SCH.schools || []).forEach(function (sc) {
      var list = [];
      sc.groups.forEach(function (g) { g.tracks.forEach(function (k) { if (tracks[k] && !seen[k]) { seen[k] = 1; list.push(k); } }); });
      out.push({ t: pick(sc.t, sc.tj), tracks: list });
    });
    var rest = C.tracks.map(function (x) { return x.f; }).filter(function (k) { return !seen[k]; });
    if (rest.length) out.push({ t: ja ? 'その他' : 'Other', tracks: rest });
    return out;
  }
  function goalBlocks(g) {
    var lv = g.levels && g.levels.length ? g.levels : LEVELS, blocks = [];
    if (g.type === 'path') {
      var p = PATHS.filter(function (x) { return x.id === g.id; })[0];
      if (p) p.steps.forEach(function (st) {
        if (st.url) blocks.push({ id: 'st:' + st.url, items: stepItems(st) });
        else blocks.push({ id: 'll:' + st.track, items: llItems(st.track, st.lessons || null, lv) });
      });
    } else if (g.type === 'school') {
      schoolTracks(g.id).forEach(function (k) { blocks.push({ id: 'll:' + k, items: llItems(k, null, lv) }); });
    } else if (g.type === 'tracks') {
      (g.tracks || []).forEach(function (k) { if (tracks[k]) blocks.push({ id: 'll:' + k, items: llItems(k, null, lv) }); });
    } else if (g.type === 'jlpt') {
      blocks.push({ id: 'll:jlpt-' + g.id, items: llItems('jlpt-' + g.id, null, lv) });
      var grp = courseTitle('jlpt-original-' + g.id);
      blocks.push({ id: 'jo:' + g.id, mix: true, items: (JO[g.id] || []).map(function (l) {
        return { key: 'jo:' + g.id + '/' + l.id, kind: 'jo', lv: g.id, id: l.id, skill: l.skill, title: l.id + ' · ' + l.title, grp: grp,
          topic: 'jo:' + g.id + '|' + l.domain, mins: l.minutes, url: ROOT + 'courses/jlpt-original-' + g.id + '/index.html#lesson-' + l.id };
      }) });
    }
    /* the same lesson in two steps counts once */
    var seen = {};
    blocks.forEach(function (b) { b.items = b.items.filter(function (it) { if (seen[it.key]) return false; seen[it.key] = 1; return true; }); });
    return blocks.filter(function (b) { return b.items.length; });
  }
  function goalName(g) {
    if (g.type === 'path') { var p = PATHS.filter(function (x) { return x.id === g.id; })[0]; return p ? pick(p.t, p.tj) : g.id; }
    if (g.type === 'school') { var s = (SCH.schools || []).filter(function (x) { return x.id === g.id; })[0]; return s ? pick(s.t, s.tj) : g.id; }
    if (g.type === 'jlpt') return 'JLPT ' + String(g.id).toUpperCase();
    var ts = (g.tracks || []).map(trackTitle);
    return ts.slice(0, 3).join(', ') + (ts.length > 3 ? ' +' + (ts.length - 3) : '');
  }

  /* ---- progress: status of every item ---- */
  function readProgress(g) {
    var pr = { watched: get('ll-watched', {}), quiz: get('ll-quiz', {}), proj: get('rk-projects', {}), jo: null, now: Date.now() };
    if (g && g.type === 'jlpt') pr.jo = joState(g.id);
    return pr;
  }
  function status(it, pr, manual) {
    var s = { done: false, auto: false, pct: null, due: 0, weak: false };
    if (it.kind === 'll') {
      s.auto = (pr.watched[it.k] || []).indexOf(it.id) >= 0;
      var q = pr.quiz[it.k + '/' + it.id];
      if (q && q.total) s.pct = Math.round((+q.best || 0) / q.total * 100);
      if (q && Array.isArray(q.wrong)) q.wrong.forEach(function (w) { if (w.due <= pr.now) s.due++; });
      s.weak = (s.pct != null && s.pct < WEAK) || s.due > 0;
    } else if (it.kind === 'jo') {
      var S = pr.jo;
      if (S) {
        s.auto = !!(S.lessonsDone && S.lessonsDone[it.id]);
        var seen = (S.seenBySkill || {})[it.skill] || 0, wrong = (S.wrongBySkill || {})[it.skill] || 0;
        if (seen) s.pct = Math.round((seen - wrong) / seen * 100);
        s.weak = seen >= 2 && s.pct < WEAK;
      }
    } else if (it.kind === 'step') {
      s.auto = !!(it.proj && pr.proj[it.proj] && pr.proj[it.proj].d);
    }
    s.done = s.auto || !!(manual && manual[it.key]);
    return s;
  }
  /* weak topics: a topic (track + lesson tag, or course domain) whose scored lessons average under WEAK,
     or with any lesson marked weak; JLPT Original domain quizzes count too */
  function weakTopics(blocks, st, pr) {
    var agg = {}, out = {};
    blocks.forEach(function (b) {
      b.items.forEach(function (it) {
        var s = st[it.key];
        if (!it.topic || !s || s.pct == null) return;
        var a = agg[it.topic] = agg[it.topic] || { sum: 0, n: 0, weak: 0 };
        a.sum += s.pct; a.n++; if (s.weak) a.weak++;
      });
    });
    Object.keys(agg).forEach(function (k) { var a = agg[k]; if (a.weak || a.sum / a.n < WEAK) out[k] = 1; });
    if (pr.jo && Array.isArray(pr.jo.quizHistory)) {
      var best = {};
      pr.jo.quizHistory.forEach(function (h) { if (h && h.total) best[h.quizId] = Math.max(best[h.quizId] || 0, h.correct / h.total * 100); });
      blocks.forEach(function (b) {
        b.items.forEach(function (it) {
          if (it.kind !== 'jo') return;
          var dm = it.topic.split('|')[1];
          if (best[dm] != null && best[dm] < WEAK) out[it.topic] = 1;
        });
      });
    }
    return out;
  }
  /* the remaining work, in the order to do it: reviews of weak done lessons first, then each block's
     lessons with weak-topic lessons moved to the front of their block (blocks keep their order, so a
     track still comes after the one it builds on); a JLPT goal mixes the track and the course evenly */
  function compute(plan) {
    var blocks = goalBlocks(plan.goal), pr = readProgress(plan.goal), st = {}, all = [];
    blocks.forEach(function (b) { b.items.forEach(function (it) { st[it.key] = status(it, pr, plan.manual); all.push(it); }); });
    var wt = weakTopics(blocks, st, pr), reviews = [], weakList = [];
    all.forEach(function (it) {
      var s = st[it.key];
      if (s.weak) weakList.push(it);
      if (s.done && s.weak && it.kind !== 'step') {
        var rk = 'rv:' + it.key;
        var rv = { key: rk, kind: 'review', base: it, title: it.title, grp: it.grp, mins: REVIEW_MIN,
          url: it.kind === 'll' && s.due ? ROOT + 'courses/live-learning/' + it.k + '/index.html#review/' + encodeURIComponent(it.id) : it.url };
        st[rk] = { done: !!(plan.manual && plan.manual[rk]), auto: false, pct: s.pct, due: s.due, weak: true };
        if (!st[rk].done) reviews.push(rv);
        all.push(rv);
      }
    });
    var lists = blocks.map(function (b) {
      var todo = b.items.filter(function (it) { return !st[it.key].done; });
      var w = todo.filter(function (it) { return wt[it.topic]; }), o = todo.filter(function (it) { return !wt[it.topic]; });
      return { mix: b.mix, items: w.concat(o) };
    });
    var queue;
    if (plan.goal.type === 'jlpt' && lists.length === 2) queue = interleave(lists[0].items, lists[1].items);
    else queue = [].concat.apply([], lists.map(function (l) { return l.items; }));
    queue = reviews.concat(queue);
    var byKey = {};
    all.forEach(function (it) { byKey[it.key] = it; });
    return { all: all, byKey: byKey, st: st, queue: queue, wt: wt, weakList: weakList, pr: pr };
  }
  function interleave(a, b) {
    var out = [], i = 0, j = 0, ta = 0, tb = 0;
    a.forEach(function (x) { ta += x.mins; }); b.forEach(function (x) { tb += x.mins; });
    var da = 0, db = 0;
    while (i < a.length || j < b.length) {
      /* take from whichever list is further behind its share of the time */
      if (j >= b.length || (i < a.length && (ta ? da / ta : 1) <= (tb ? db / tb : 1))) { da += a[i].mins; out.push(a[i++]); }
      else { db += b[j].mins; out.push(b[j++]); }
    }
    return out;
  }

  /* ---- scheduling ---- */
  function weeksTo(start, target) { return Math.max(1, Math.floor(daysBetween(start, target) / 7) + 1); }
  function schedule(queue, start, target, hours) {
    var total = 0;
    queue.forEach(function (it) { total += it.mins; });
    var n = weeksTo(start, target), cap = Math.max(30, hours * 60), B = Math.min(cap, total / n) || cap;
    var cum = 0, sched = {};
    queue.forEach(function (it) { sched[it.key] = Math.floor((cum + 0.001) / B); cum += it.mins; });
    return sched;
  }
  function replan(plan, R) {
    plan.start = monday(today());
    plan.sched = schedule(R.queue, plan.start, plan.target, plan.hours);
    plan.made = today();
  }

  /* ---- state ---- */
  var plan = null, msg = '', editing = false;
  function load() {
    var p = get(KEY, null);
    if (!(p && p.goal && p.target && p.hours)) return null;
    if (!p.sched || typeof p.sched !== 'object') p.sched = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.start || '')) p.start = monday(today());
    p.manual = p.manual || {};
    return p;
  }
  function save() { put(KEY, plan); }
  function say(s, bad) { var m = $('pl-msg'); if (!m) return; m.textContent = s; m.classList.toggle('bad', !!bad); }

  /* ---- form ---- */
  var F = { type: 'path', id: null, tracks: [], levels: LEVELS.slice(), target: null, hours: 5, auto: true, filter: '' };
  function formFrom(p) {
    if (p) {
      F.type = p.goal.type; F.id = p.goal.id || null; F.tracks = (p.goal.tracks || []).slice();
      F.levels = (p.goal.levels || LEVELS).slice(); F.target = p.target; F.hours = p.hours; F.auto = p.auto !== false;
    } else {
      var q = location.search;
      var m = /[?&]path=([\w-]+)/.exec(q), j = /[?&]jlpt=(n[1-5])\b/.exec(q), tk = /[?&]track=([\w-]+)/.exec(q), sc = /[?&]school=([\w-]+)/.exec(q);
      if (m) { F.type = 'path'; F.id = m[1]; }
      else if (j) { F.type = 'jlpt'; F.id = j[1]; }
      else if (sc) { F.type = 'school'; F.id = sc[1]; }
      else if (tk && tracks[tk[1]]) { F.type = 'tracks'; F.tracks = [tk[1]]; }
      F.target = F.type === 'jlpt' ? nextJlpt() : addDays(today(), 84);
    }
    if (F.type === 'path' && !PATHS.some(function (x) { return x.id === F.id; })) F.id = PATHS[0] && PATHS[0].id;
    if (F.type === 'school' && !(SCH.schools || []).some(function (x) { return x.id === F.id; })) F.id = SCH.schools[0] && SCH.schools[0].id;
    if (F.type === 'jlpt' && JLPT.indexOf(F.id) < 0) F.id = 'n3';
  }
  function formGoal() {
    var g = { type: F.type, levels: F.levels.slice() };
    if (F.type === 'tracks') g.tracks = F.tracks.slice(); else g.id = F.id;
    return g;
  }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function drawForm() {
    var box = $('pl-form');
    var types = [['path', t('gPath')], ['school', t('gSchool')], ['tracks', t('gTracks')], ['jlpt', t('gJlpt')]];
    var h = '<fieldset class="pl-types"><legend>' + esc(t('goal')) + '</legend>' + types.map(function (x) {
      return '<label class="pl-type"><input type="radio" name="pl-type" value="' + x[0] + '"' + (F.type === x[0] ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>';
    }).join('') + '</fieldset>';
    h += '<div class="pl-pick">';
    if (F.type === 'path') {
      var bySchool = {}, order = [];
      PATHS.forEach(function (p) { if (!bySchool[p.school]) { bySchool[p.school] = []; order.push(p.school); } bySchool[p.school].push(p); });
      var scName = function (id) { var s = (SCH.schools || []).filter(function (x) { return x.id === id; })[0]; return s ? pick(s.t, s.tj) : id; };
      h += '<label class="pl-field"><span>' + esc(t('pickPath')) + '</span><select id="pl-id">' + order.map(function (sid) {
        return '<optgroup label="' + esc(scName(sid)) + '">' + bySchool[sid].map(function (p) { return opt(p.id, (p.icon ? p.icon + ' ' : '') + pick(p.t, p.tj), p.id === F.id); }).join('') + '</optgroup>';
      }).join('') + '</select></label>';
    } else if (F.type === 'school') {
      h += '<label class="pl-field"><span>' + esc(t('pickSchool')) + '</span><select id="pl-id">' + (SCH.schools || []).map(function (s) {
        return opt(s.id, s.icon + ' ' + pick(s.t, s.tj), s.id === F.id);
      }).join('') + '</select></label>';
    } else if (F.type === 'jlpt') {
      h += '<label class="pl-field"><span>' + esc(t('pickJlpt')) + '</span><select id="pl-id">' + JLPT.map(function (lv) {
        return opt(lv, 'JLPT ' + lv.toUpperCase(), lv === F.id);
      }).join('') + '</select></label><p class="pl-note">' + esc(t('jlptNote', { t: trackTitle('jlpt-' + F.id), c: courseTitle('jlpt-original-' + F.id) })) + '</p>';
    } else {
      h += '<div class="pl-field pl-tracks"><span id="pl-tr-l">' + esc(t('pickTracks')) + ' <small id="pl-nsel">' + esc(t('nSel', { n: F.tracks.length })) + '</small></span>' +
        '<div class="pl-tr-top"><input type="search" id="pl-filter" placeholder="' + esc(t('filter')) + '" aria-label="' + esc(t('filter')) + '" value="' + esc(F.filter) + '">' +
        '<button type="button" class="rk-btn-g" id="pl-clear">' + esc(t('clearSel')) + '</button></div>' +
        '<div class="pl-tr-list" id="pl-tr-list" role="group" aria-labelledby="pl-tr-l">' + allTracksOrdered().map(function (g) {
          return '<div class="pl-tr-g"><b>' + esc(g.t) + '</b>' + g.tracks.map(function (k) {
            return '<label data-q="' + esc((tracks[k].t + ' ' + (tracks[k].tj || '') + ' ' + k).toLowerCase()) + '"><input type="checkbox" value="' + esc(k) + '"' +
              (F.tracks.indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(trackTitle(k)) + ' <small>' + (lessonsBy[k] || []).length + '</small></label>';
          }).join('') + '</div>';
        }).join('') + '</div></div>';
    }
    h += '</div>';
    h += '<fieldset class="pl-levels"><legend>' + esc(t('levels')) + '</legend>' + LEVELS.map(function (lv) {
      return '<label><input type="checkbox" name="pl-lv" value="' + lv + '"' + (F.levels.indexOf(lv) >= 0 ? ' checked' : '') + '> ' + esc(t('lv_' + lv)) + '</label>';
    }).join('') + (F.type === 'path' ? '<small>' + esc(t('levelsNote')) + '</small>' : '') + '</fieldset>';
    h += '<div class="pl-row"><label class="pl-field"><span>' + esc(t('target')) + '</span><input type="date" id="pl-target" min="' + addDays(today(), 1) + '" value="' + esc(F.target || '') + '"></label>' +
      '<label class="pl-field pl-hours"><span>' + esc(t('hours')) + '</span><input type="number" id="pl-hours" min="0.5" max="60" step="0.5" value="' + esc(F.hours) + '"></label>' +
      (F.type === 'jlpt' ? '<button type="button" class="ft-chip" id="pl-jlptday">' + esc(t('nextJlpt', { d: nice(nextJlpt(), true) })) + '</button>' : '') + '</div>';
    h += '<label class="pl-check"><input type="checkbox" id="pl-auto"' + (F.auto ? ' checked' : '') + '> ' + esc(t('auto')) + '</label>';
    h += '<p class="pl-preview" id="pl-preview" aria-live="polite"></p>';
    h += '<p class="pl-err" id="pl-err" role="alert"></p>';
    h += '<div class="ft-btns"><button type="submit" class="rk-btn-p">' + esc(plan ? t('update') : t('make')) + '</button>' +
      (plan ? '<button type="button" class="rk-btn-g" id="pl-cancel">' + esc(t('cancel')) + '</button>' : '') + '</div>';
    box.innerHTML = h;
    filterTracks();
    preview();
  }
  function filterTracks() {
    var list = $('pl-tr-list');
    if (!list) return;
    var q = F.filter.trim().toLowerCase();
    Array.prototype.forEach.call(list.querySelectorAll('label'), function (l) { l.hidden = !!q && l.getAttribute('data-q').indexOf(q) < 0; });
    Array.prototype.forEach.call(list.querySelectorAll('.pl-tr-g'), function (g) { g.hidden = !g.querySelector('label:not([hidden])'); });
  }
  function ensureData(g) { return g.type === 'jlpt' ? loadJO(g.id) : Promise.resolve(); }
  function preview() {
    var el = $('pl-preview');
    if (!el) return;
    var g = formGoal();
    if (g.type === 'tracks' && !g.tracks.length) { el.textContent = t('previewNone'); return; }
    ensureData(g).then(function () {
      var R = compute({ goal: g, manual: plan && samGoal(plan.goal, g) ? plan.manual : {} });
      var total = 0; R.queue.forEach(function (it) { total += it.mins; });
      var hours = +F.hours > 0 ? +F.hours : 5;
      var weeks = Math.max(1, Math.ceil(total / (hours * 60)));
      var target = F.target && F.target > today() ? F.target : null;
      var n = target ? weeksTo(monday(today()), target) : 0, v = { n: num(R.queue.length), h: dur(total), w: hrs(hours) };
      if (target && weeks <= n) { v.d = nice(target, true); v.p = dur(total / n); el.textContent = t('preview', v); }
      else { v.d = nice(addDays(monday(today()), weeks * 7 - 1), true); el.textContent = target ? t('previewOver', v) : t('previewNone'); }
    }, function () { el.textContent = t('fail'); });
  }
  function samGoal(a, b) { return JSON.stringify([a.type, a.id, a.tracks]) === JSON.stringify([b.type, b.id, b.tracks]); }
  function submit(e) {
    e.preventDefault();
    var err = $('pl-err'), g = formGoal();
    F.target = $('pl-target').value; F.hours = parseFloat($('pl-hours').value);
    if (g.type === 'tracks' ? !g.tracks.length : !g.id) { err.textContent = t('errGoal'); return; }
    if (!F.target || F.target <= today()) { err.textContent = t('errDate'); $('pl-target').focus(); return; }
    if (!(F.hours >= 0.5 && F.hours <= 60)) { err.textContent = t('errHours'); $('pl-hours').focus(); return; }
    err.textContent = '';
    ensureData(g).then(function () {
      var keep = plan && samGoal(plan.goal, g) ? plan.manual || {} : {};
      plan = { v: 1, goal: g, target: F.target, hours: F.hours, auto: F.auto, manual: keep, created: plan && samGoal(plan.goal, g) ? plan.created : today() };
      var R = compute(plan);
      replan(plan, R);
      save();
      editing = false; msg = '';
      render();
      var top = $('pl-status'); if (top) top.scrollIntoView({ block: 'start' });
    }, function () { err.textContent = t('fail'); });
  }
  function wireForm() {
    var box = $('pl-form');
    box.addEventListener('submit', submit);
    box.addEventListener('change', function (e) {
      var el = e.target;
      if (el.name === 'pl-type') {
        F.type = el.value;
        if (F.type === 'path') F.id = PATHS[0] && PATHS[0].id;
        else if (F.type === 'school') F.id = SCH.schools[0] && SCH.schools[0].id;
        else if (F.type === 'jlpt') { F.id = 'n3'; if (!plan) F.target = nextJlpt(); }
        drawForm();
        var r = box.querySelector('input[name="pl-type"]:checked'); if (r) r.focus();
        return;
      }
      if (el.id === 'pl-id') { F.id = el.value; if (F.type === 'jlpt') { drawForm(); $('pl-id').focus(); return; } }
      else if (el.name === 'pl-lv') F.levels = LEVELS.filter(function (lv) { var c = box.querySelector('input[name="pl-lv"][value="' + lv + '"]'); return c && c.checked; });
      else if (el.id === 'pl-target') F.target = el.value;
      else if (el.id === 'pl-hours') F.hours = parseFloat(el.value) || F.hours;
      else if (el.id === 'pl-auto') F.auto = el.checked;
      else if (el.type === 'checkbox' && el.closest('#pl-tr-list')) {
        var i = F.tracks.indexOf(el.value);
        if (el.checked && i < 0) F.tracks.push(el.value); else if (!el.checked && i >= 0) F.tracks.splice(i, 1);
        $('pl-nsel').textContent = t('nSel', { n: F.tracks.length });
      }
      preview();
    });
    box.addEventListener('input', function (e) {
      if (e.target.id === 'pl-filter') { F.filter = e.target.value; filterTracks(); }
      else if (e.target.id === 'pl-hours') { F.hours = parseFloat(e.target.value) || F.hours; preview(); }
    });
    box.addEventListener('click', function (e) {
      var id = e.target.id;
      if (id === 'pl-jlptday') { F.target = nextJlpt(); $('pl-target').value = F.target; preview(); }
      else if (id === 'pl-clear') {
        F.tracks = [];
        Array.prototype.forEach.call(box.querySelectorAll('#pl-tr-list input'), function (c) { c.checked = false; });
        $('pl-nsel').textContent = t('nSel', { n: 0 });
        preview();
      } else if (id === 'pl-cancel') { editing = false; formFrom(plan); render(); }
    });
  }

  /* ---- plan view ---- */
  function itemRow(it, R, cls) {
    var s = R.st[it.key] || {}, base = it.base || it, bs = R.st[base.key] || {};
    var tags = '';
    if (it.kind === 'review') tags += '<span class="pl-tag pl-tag-rv">' + esc(t('review')) + '</span>';
    else if (!s.done && R.wt[it.topic]) tags += '<span class="pl-tag pl-tag-wk">' + esc(t('weakTag')) + '</span>';
    if (it.part) tags += '<small>' + esc(t('part', { a: it.part[0], b: it.part[1] })) + '</small>';
    if (bs.pct != null && (it.kind === 'review' || bs.weak)) tags += '<small>' + esc(t('quizP', { p: bs.pct })) + '</small>';
    if (it.kind === 'review' && bs.due) tags += '<small>' + esc(t('dueN', { n: bs.due })) + '</small>';
    var lab = t('markDone', { t: it.title });
    var box = s.auto ? '<input type="checkbox" checked disabled aria-label="' + esc(t('autoDone')) + ': ' + esc(it.title) + '" title="' + esc(t('autoDone')) + '">'
      : '<input type="checkbox" data-key="' + esc(it.key) + '"' + (s.done ? ' checked' : '') + ' aria-label="' + esc(lab) + '">';
    return '<li class="pl-it' + (s.done ? ' done' : '') + (cls ? ' ' + cls : '') + '">' + box +
      '<span class="pl-it-t"><a href="' + esc(it.url) + '">' + esc(it.title) + '</a><small>' + esc(it.grp || '') + '</small>' + (tags ? '<span class="pl-tags">' + tags + '</span>' : '') + '</span>' +
      '<span class="pl-it-m">' + esc(dur(it.mins)) + '</span></li>';
  }
  function render() {
    var view = $('pl-view'), fwrap = $('pl-setup');
    fwrap.hidden = !!plan && !editing;
    if (!plan || editing) {
      $('pl-setup-h').textContent = plan ? t('change') : t('setup');
      drawForm();
      if (!plan) { view.innerHTML = '<p class="ft-empty">' + esc(t('empty')) + '</p>'; $('pl-actions').hidden = true; return; }
    }
    $('pl-actions').hidden = false;
    ensureData(plan.goal).then(function () { draw(); }, function () { view.innerHTML = '<p class="ft-empty">' + esc(t('fail')) + '</p>'; });
  }
  function draw() {
    var view = $('pl-view'), R = compute(plan), now = today();
    var cur = Math.floor(daysBetween(plan.start, monday(now)) / 7);
    var remaining = R.queue;
    var behind = remaining.filter(function (it) { return plan.sched[it.key] != null && plan.sched[it.key] < cur; }).length;
    var unsched = remaining.filter(function (it) { return plan.sched[it.key] == null; }).length;
    var past = plan.target < now;
    if (!past && plan.auto !== false && (behind || unsched) && remaining.length) {
      msg = behind ? t('replanned', { n: behind, w: weeksTo(monday(now), plan.target) }) : t('changedPlan');
      replan(plan, R); save();
      cur = 0; behind = 0;
    }
    /* weeks shown: every week that holds an item of the current schedule */
    var weeks = {}, last = 0, total = 0;
    Object.keys(plan.sched).forEach(function (k) {
      var it = R.byKey[k];
      if (!it) return;
      var w = plan.sched[k];
      (weeks[w] = weeks[w] || []).push(it);
      if (w > last) last = w;
    });
    remaining.forEach(function (it) {
      total += it.mins;
      /* not in the schedule (auto re-plan is off): a new review goes into this week; new lessons wait for a re-plan */
      if (plan.sched[it.key] == null && it.kind === 'review') { var cw = Math.max(cur, 0); (weeks[cw] = weeks[cw] || []).push(it); if (cw > last) last = cw; }
    });
    var all = R.all.filter(function (it) { return it.kind !== 'review'; }), doneN = all.filter(function (it) { return R.st[it.key].done; }).length;
    var nW = weeksTo(monday(now), plan.target), finish = addDays(plan.start, last * 7 + 6);
    var need = total / 60 / Math.max(1, past ? 1 : nW);
    var curWeekItems = (weeks[cur] || []).filter(function (it) { return !R.st[it.key].done; }).length;

    /* status line */
    var st = '';
    if (!remaining.length) st = '<p class="pl-ok">' + esc(t('allDone')) + '</p>';
    else if (past) st = '<p class="pl-warn">' + esc(t('past')) + '</p>';
    else {
      if (msg) st += '<p class="pl-info">' + esc(msg) + '</p>';
      var notIn = remaining.filter(function (it) { return plan.sched[it.key] == null && it.kind !== 'review'; }).length;
      if (notIn && !behind) st += '<p class="pl-warn">' + esc(t('notIn', { n: notIn })) + ' <button type="button" class="rk-btn-p" id="pl-replan">' + esc(t('replan')) + '</button></p>';
      if (behind) st += '<p class="pl-warn">' + esc(t('behind', { n: behind })) + ' <button type="button" class="rk-btn-p" id="pl-replan">' + esc(t('replan')) + '</button></p>';
      else if (!msg && !notIn) st += '<p class="pl-ok">' + esc(t('onTrack', { n: curWeekItems })) + '</p>';
      if (last > weeksTo(plan.start, plan.target) - 1) st += '<p class="pl-warn">' + esc(t('over', { h: hrs(plan.hours), d: nice(finish, true), n: hrs(Math.ceil(need * 2) / 2) })) + '</p>';
    }
    if (plan.goal.type === 'jlpt' && !R.pr.jo) st += '<p class="pl-info">' + esc(t('joNone', { c: courseTitle('jlpt-original-' + plan.goal.id) })) + '</p>';

    var h = '<section class="pl-status" id="pl-status" aria-live="polite">' +
      '<p class="pl-goal">' + esc(t('goalLine', { g: goalName(plan.goal), d: nice(plan.target, true), h: hrs(plan.hours) })) + '</p>' + st + '</section>';
    h += '<section class="pg-tiles pl-tiles" aria-label="' + esc(t('tDone')) + '">' + [
      [num(doneN) + ' / ' + num(all.length), t('tDone'), all.length ? doneN / all.length * 100 : 0],
      [dur(total), t('tLeft')],
      [past ? t('none') : num(nW), t('tWeeks')],
      [remaining.length ? hrs(Math.ceil(need * 10) / 10) : t('none'), t('tPace') + ' · ' + t('tPaceOf', { h: hrs(plan.hours) })]
    ].map(function (x) {
      return '<div class="rk-card pg-tile"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span>' +
        (x[2] != null ? '<div class="ft-bar" role="presentation"><i style="width:' + x[2].toFixed(1) + '%"></i></div>' : '') + '</div>';
    }).join('') + '</section>';

    /* weak topics */
    var weak = R.weakList.slice(0, 10);
    if (weak.length) {
      h += '<section class="rk-card pl-weak" aria-labelledby="pl-weak-h"><h2 id="pl-weak-h">' + esc(t('weak')) + '</h2><p class="ft-muted">' + esc(t('weakNote', { p: WEAK })) + '</p><ul>' +
        weak.map(function (it) {
          var s = R.st[it.key];
          return '<li><a href="' + esc(it.url) + '">' + esc(it.title) + '</a> <small>' + esc(it.grp) + (s.pct != null ? ' · ' + esc(t('quizP', { p: s.pct })) : '') +
            (s.due ? ' · ' + esc(t('dueN', { n: s.due })) : '') + '</small></li>';
        }).join('') + '</ul></section>';
    }

    /* weeks */
    h += '<div class="pl-weeks" id="pl-weeks">';
    for (var w = 0; w <= last; w++) {
      var list = weeks[w] || [];
      if (!list.length && w < cur) continue;
      var from = addDays(plan.start, w * 7), to = addDays(from, 6), mins = 0, dn = 0;
      list.forEach(function (it) { mins += it.mins; if (R.st[it.key].done) dn++; });
      var isCur = w === cur, late = from > plan.target, gone = w < cur;
      h += '<details class="rk-card pl-week' + (isCur ? ' cur' : '') + (late ? ' late' : '') + (gone ? ' gone' : '') + '"' + (isCur || w === cur + 1 ? ' open' : '') + '>' +
        '<summary><span class="pl-wk-n">' + esc(t('weekN', { n: w + 1 })) + '</span><span class="pl-wk-d">' + esc(nice(from) + ' – ' + nice(to)) + '</span>' +
        (isCur ? '<span class="pl-tag pl-tag-now">' + esc(t('thisWeek')) + '</span>' : '') +
        (late ? '<span class="pl-tag pl-tag-late">' + esc(t('afterTarget')) + '</span>' : '') +
        '<span class="pl-wk-s">' + esc(t('wkDone', { a: dn, b: list.length })) + ' · ' + esc(dur(mins)) + '</span></summary>' +
        '<ul class="pl-items">' + list.map(function (it) { return itemRow(it, R); }).join('') + '</ul></details>';
    }
    h += '</div>';

    /* done before this plan's weeks */
    var doneOut = R.all.filter(function (it) { return R.st[it.key].done && plan.sched[it.key] == null; });
    if (doneOut.length) {
      h += '<details class="rk-card pl-week pl-donebox"><summary><span class="pl-wk-n">' + esc(t('before', { n: num(doneOut.length) })) + '</span><span class="pl-wk-s">' + esc(t('doneList')) + '</span></summary>' +
        '<ul class="pl-items">' + doneOut.map(function (it) { return itemRow(it, R); }).join('') + '</ul></details>';
    }
    h += '<p class="pl-printed">' + esc(t('printed', { d: nice(now, true) })) + '</p>';
    view.innerHTML = h;
  }

  /* ---- actions ---- */
  function wireView() {
    $('pl-view').addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-key');
      if (!k || !plan) return;
      plan.manual = plan.manual || {};
      if (e.target.checked) plan.manual[k] = 1; else delete plan.manual[k];
      save();
      msg = '';
      draw();
      var again = document.querySelector('#pl-view input[data-key="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]');
      if (again) again.focus();
    });
    $('pl-view').addEventListener('click', function (e) {
      if (e.target.id === 'pl-replan') {
        var R = compute(plan), behind = R.queue.filter(function (it) { return plan.sched[it.key] < Math.floor(daysBetween(plan.start, monday(today())) / 7); }).length;
        replan(plan, R); save();
        msg = t('replanned', { n: behind, w: weeksTo(monday(today()), plan.target) });
        draw();
        var s = $('pl-status');
        if (s) { s.setAttribute('tabindex', '-1'); s.focus(); }
      }
    });
    $('pl-edit').addEventListener('click', function () { editing = true; formFrom(plan); render(); var f = $('pl-setup'); f.scrollIntoView({ block: 'start' }); var r = f.querySelector('input'); if (r) r.focus(); });
    $('pl-print').addEventListener('click', function () { window.print(); });
    $('pl-export').addEventListener('click', function () {
      if (!plan) return;
      var blob = new Blob([JSON.stringify({ app: 'learn-with-rk-plan', v: 1, exported: new Date().toISOString(), plan: plan }, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'learn-with-rk-plan-' + today() + '.json';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      say(t('exported'));
    });
    $('pl-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var j = null;
        try { j = JSON.parse(rd.result); } catch (err) { /* below */ }
        e.target.value = '';
        var p = j && j.app === 'learn-with-rk-plan' && j.plan;
        var ok = p && p.goal && /^(path|school|tracks|jlpt)$/.test(p.goal.type) && /^\d{4}-\d{2}-\d{2}$/.test(p.target) && +p.hours > 0 && p.sched && typeof p.sched === 'object';
        if (!ok) { say(t('badFile'), true); return; }
        if (plan && !confirm(t('confirmImport'))) return;
        plan = { v: 1, goal: p.goal, target: p.target, hours: +p.hours, auto: p.auto !== false, manual: p.manual || {}, sched: p.sched,
          start: /^\d{4}-\d{2}-\d{2}$/.test(p.start) ? p.start : monday(today()), created: p.created || today(), made: p.made };
        save(); editing = false; msg = ''; formFrom(plan); $('pl-setup').hidden = true;
        say(t('imported'));
        render();
      };
      rd.readAsText(f);
    });
    $('pl-delete').addEventListener('click', function () {
      if (!plan || !confirm(t('confirmDel'))) return;
      put(KEY, null); plan = null; msg = ''; editing = false; formFrom(null);
      say(t('deleted'));
      render();
    });
    /* print every week, not only the open ones */
    var opened = [];
    window.addEventListener('beforeprint', function () {
      opened = [];
      Array.prototype.forEach.call(document.querySelectorAll('#pl-view details:not([open])'), function (d) { d.open = true; opened.push(d); });
    });
    window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
    window.addEventListener('storage', function (e) {
      if (!e.key || /^(ll-|rk-|jlpt-original-)/.test(e.key)) { plan = load(); if (plan && !editing) draw(); }
    });
  }

  /* ---- page text fallback: until the build adds these to site.ja.js ---- */
  function pageText() {
    if (!ja) return;
    var J = window.RK_JA || {};
    [['pl-kicker', 'kicker'], ['pl-h1', 'h1'], ['pl-lead', 'lead']].forEach(function (x) {
      var el = $(x[0]);
      if (el && !J[el.getAttribute('data-i18n')]) el.textContent = t(x[1]);
    });
    var tl = document.querySelector('title');
    if (tl && !J[tl.getAttribute('data-i18n')]) document.title = t('title');
    [['pl-edit', 'change'], ['pl-print', 'print'], ['pl-export', 'exportB'], ['pl-import-l', 'importB'], ['pl-delete', 'del']].forEach(function (x) {
      var el = $(x[0]);
      if (el && !J[el.getAttribute('data-i18n')]) el.textContent = t(x[1]);
    });
  }

  /* ---- start ---- */
  pageText();
  Promise.all([
    RK.catalog(), json('assets/data/paths.json'),
    json('assets/data/schools.json').catch(function () { return { schools: [], courses: {} }; }),
    json('assets/data/library.json').catch(function () { return { projects: [] }; })
  ]).then(function (r) {
    C = r[0]; PATHS = r[1].paths || []; SCH = r[2] || SCH; LIB = r[3] || LIB;
    C.tracks.forEach(function (x) { tracks[x.f] = x; });
    C.lessons.forEach(function (l) { (lessonsBy[l.k] = lessonsBy[l.k] || []).push(l); });
    plan = load();
    formFrom(plan);
    $('pl-setup').hidden = !!plan;
    wireForm();
    wireView();
    render();
  }).catch(function () { $('pl-view').innerHTML = '<p class="ft-empty">' + esc(t('fail')) + '</p>'; });
})();
