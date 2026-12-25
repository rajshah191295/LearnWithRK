/* RK Innovation · Learn With RK — the site-wide pages: Search, Learning paths, My progress, What's new.
 * <body data-feature="search|paths|progress|whats-new"> picks the page. Data:
 *   assets/data/catalog.json       built by scripts/build_catalog.mjs (RK.catalog() loads it)
 *   assets/data/paths.json         the learning paths
 *   assets/data/lesson-dates.json  first-seen date of every lesson
 * Progress is read from this browser's localStorage (see the keys in README.md).
 * Words that this script writes are below in English and Japanese (the page's own text is
 * translated by the build, like every other page). */
(function () {
  'use strict';
  var RK = window.RK, ja = RK && RK.lang === 'ja', ROOT = (RK && RK.root) || '';
  var page = document.body.getAttribute('data-feature');
  var esc = RK.esc;

  var W = {
    en: {
      lesson: 'Lessons', track: 'Tracks', cheat: 'Cheat sheets', page: 'Pages', all: 'All',
      results: '{n} results', result1: '1 result', none: 'Nothing matches “{q}”. Try a shorter or different word.',
      typing: 'Type to search {n} lessons, {c} cheat-sheet terms and {p} course pages.',
      more: 'Showing the first {n}. Add a word to narrow it down.', fail: 'Could not load the search data. Check your connection and reload.',
      kLesson: 'Lesson', kTrack: 'Track', kCheat: 'Cheat sheet', kPage: 'Page',
      lessons: '{n} lessons', ofLessons: '{a} / {b} lessons watched', start: 'Start this path', cont: 'Continue', done: 'Path complete ✓',
      review: 'Review again', step: 'Step {n}', open: 'Open',
      watched: 'Lessons watched', mastered: 'Lessons mastered ★', quizzes: 'Quiz score (best tries)', due: 'Reviews due',
      contLast: 'Continue where you left off', lessonN: 'Lesson {n} / {of}',
      noDue: 'Nothing due. Questions you get wrong in a lesson quiz come back here after a day.',
      dueTrack: '{n} due', reviewAll: 'Review all', later: '{n} more coming up in the next days.',
      sumLL: '{w} of {n} lessons watched in {t} tracks', showAll: 'Show all tracks', showActive: 'Show only tracks I started',
      noneLL: 'You have not watched any lessons yet.', startLL: 'Start with Live Learning →',
      awsNone: 'No AWS study yet on this browser.', awsLessons: 'Lessons done', awsQuiz: 'Quizzes taken', awsExam: 'Best practice exam',
      awsUser: 'Profile: {u}',
      jlptNone: 'No JLPT flashcards or quizzes yet on this browser.', jlptKnown: '{n} flashcards known', jlptBest: 'quiz best {p}%',
      exported: 'Exported {n} items.', imported: 'Imported {n} items. Reloading…', badFile: 'That file is not a Learn With RK progress export.',
      confirmImport: 'Replace the progress in this browser with the {n} items in this file?',
      confirmReset: 'Delete all your progress on this site (Live Learning, AWS and JLPT) from this browser? This cannot be undone. Export first if you want a copy.',
      resetDone: 'All progress deleted.', noData: 'There is no progress to export yet.',
      wnSum: '{n} new lessons in {t} tracks.', wnNone: 'No lessons were added in the last 60 days.',
      today: 'Today', yesterday: 'Yesterday', since: 'new since your last visit', newN: '{n} new'
    },
    ja: {
      lesson: 'レッスン', track: 'トラック', cheat: '早見表', page: 'ページ', all: 'すべて',
      results: '{n} 件', result1: '1 件', none: '「{q}」に一致する項目はありません。短い語や別の語で試してください。',
      typing: '{n} のレッスン、{c} の早見表の用語、{p} のコースページを検索できます。',
      more: '最初の {n} 件を表示しています。語を追加すると絞り込めます。', fail: '検索データを読み込めませんでした。接続を確認して再読み込みしてください。',
      kLesson: 'レッスン', kTrack: 'トラック', kCheat: '早見表', kPage: 'ページ',
      lessons: '{n} レッスン', ofLessons: '{b} レッスン中 {a} を視聴済み', start: 'このパスを始める', cont: '続きから', done: 'パス完了 ✓',
      review: 'もう一度見る', step: 'ステップ {n}', open: '開く',
      watched: '視聴したレッスン', mastered: '習得したレッスン ★', quizzes: 'クイズの得点（最高）', due: '復習の期限',
      contLast: '前回の続きから', lessonN: 'レッスン {n} / {of}',
      noDue: '期限の来た復習はありません。レッスンのクイズで間違えた問題は、1 日後にここに戻ってきます。',
      dueTrack: '{n} 問', reviewAll: 'まとめて復習', later: 'この後の数日で、さらに {n} 問が戻ってきます。',
      sumLL: '{t} トラックで {n} レッスン中 {w} を視聴', showAll: 'すべてのトラックを表示', showActive: '始めたトラックだけを表示',
      noneLL: 'まだレッスンを視聴していません。', startLL: 'ライブラーニングを始める →',
      awsNone: 'このブラウザには、まだ AWS の学習記録がありません。', awsLessons: '完了したレッスン', awsQuiz: '受けたクイズ', awsExam: '模擬試験の最高点',
      awsUser: 'プロフィール：{u}',
      jlptNone: 'このブラウザには、まだ JLPT のフラッシュカードやクイズの記録がありません。', jlptKnown: '覚えたカード {n} 枚', jlptBest: 'クイズ最高 {p}%',
      exported: '{n} 件を書き出しました。', imported: '{n} 件を読み込みました。再読み込みします…', badFile: 'このファイルは Learn With RK の進捗ファイルではありません。',
      confirmImport: 'このブラウザの進捗を、ファイル内の {n} 件で置き換えますか？',
      confirmReset: 'このサイトの進捗（ライブラーニング、AWS、JLPT）をこのブラウザからすべて削除しますか？元に戻せません。残したい場合は先に書き出してください。',
      resetDone: '進捗をすべて削除しました。', noData: '書き出す進捗はまだありません。',
      wnSum: '{t} トラックに {n} の新しいレッスン。', wnNone: 'この 60 日間に追加されたレッスンはありません。',
      today: '今日', yesterday: '昨日', since: '前回の訪問以降の新着', newN: '新着 {n}'
    }
  };
  function t(k, v) {
    var s = (W[ja ? 'ja' : 'en'][k]) || W.en[k] || k;
    return v ? s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; }) : s;
  }
  var LV = { core: ja ? '基礎' : 'Foundations', mid: ja ? '中級' : 'Intermediate', adv: ja ? '上級' : 'Advanced', pro: ja ? '実践' : 'Real world' };
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function json(u) { return fetch(ROOT + u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function pick(en, jv) { return ja && jv ? jv : en; }
  function $(id) { return document.getElementById(id); }
  function lessonUrl(k, id) { return ROOT + 'courses/live-learning/' + k + '/index.html' + (id ? '#' + id : ''); }
  function num(n) { return (+n || 0).toLocaleString(ja ? 'ja-JP' : 'en-US'); }
  function bar(p) { return '<div class="ft-bar" role="presentation"><i style="width:' + Math.max(0, Math.min(100, p)).toFixed(1) + '%"></i></div>'; }
  function trackMap(c) { var m = {}; c.tracks.forEach(function (x) { m[x.f] = x; }); return m; }
  function byTrack(c) { var m = {}; c.lessons.forEach(function (l) { (m[l.k] = m[l.k] || []).push(l); }); return m; }
  function day(ms) { return new Date(ms).toISOString().slice(0, 10); }

  /* ================================================================ search */
  function searchPage() {
    var input = $('q'), list = $('sr-list'), count = $('sr-count'), filters = $('sr-filters');
    var kind = 'all', all = [], seq = 0, LIMIT = 200;
    var KINDS = [['all', 'all'], ['lesson', 'lesson'], ['track', 'track'], ['cheat', 'cheat'], ['page', 'page']];
    var KLABEL = { lesson: t('kLesson'), track: t('kTrack'), cheat: t('kCheat'), page: t('kPage') };
    var start = (location.search.match(/[?&]q=([^&]*)/) || [])[1];
    if (start) input.value = decodeURIComponent(start.replace(/\+/g, ' '));
    $('sr-form').addEventListener('submit', function (e) { e.preventDefault(); run(); });

    function hl(s, terms) {
      var out = esc(s);
      terms.forEach(function (x) {
        if (!x) return;
        var re = new RegExp('(' + esc(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
        out = out.replace(/(<[^>]*>)|([^<]+)/g, function (m, tag, txt) { return tag || txt.replace(re, '<mark>$1</mark>'); });
      });
      return out;
    }
    function drawFilters() {
      var n = { all: all.length };
      all.forEach(function (r) { n[r.kind] = (n[r.kind] || 0) + 1; });
      filters.innerHTML = all.length ? KINDS.filter(function (k) { return k[0] === 'all' || n[k[0]]; }).map(function (k) {
        return '<button type="button" class="ft-chip" data-k="' + k[0] + '" aria-pressed="' + (kind === k[0]) + '">' + esc(t(k[1])) + ' <small>' + (n[k[0]] || 0) + '</small></button>';
      }).join('') : '';
    }
    function draw(q) {
      var terms = q.normalize('NFKC').split(/[\s　]+/).filter(Boolean);
      var rows = all.filter(function (r) { return kind === 'all' || r.kind === kind; });
      list.innerHTML = rows.map(function (r) {
        return '<li><a class="rk-card sr-item" href="' + esc(ROOT + r.url) + '"><span class="sr-k sr-k-' + r.kind + '">' + esc(KLABEL[r.kind]) + '</span>' +
          '<span><b>' + hl(r.title, terms) + '</b><small>' + esc(r.sub) + '</small>' + (r.desc ? '<p>' + hl(r.desc, terms) + '</p>' : '') + '</span></a></li>';
      }).join('');
      if (!q) count.textContent = '';
      else if (!all.length) count.textContent = t('none', { q: q });
      else count.textContent = (rows.length === 1 ? t('result1') : t('results', { n: num(rows.length) })) + (all.length >= LIMIT ? ' · ' + t('more', { n: LIMIT }) : '');
    }
    function run() {
      var q = input.value.trim(), my = ++seq;
      var url = location.pathname + (q ? '?q=' + encodeURIComponent(q) : '') + location.hash;
      try { history.replaceState(null, '', url); } catch (e) { /* file:// */ }
      if (!q) {
        all = []; drawFilters(); draw('');
        RK.catalog().then(function (c) {
          if (my === seq) count.textContent = t('typing', { n: num(c.lessons.length), c: num(c.cheats.length), p: num(c.pages.length) });
        }, function () { count.textContent = t('fail'); });
        return;
      }
      RK.search(q, LIMIT).then(function (r) {
        if (my !== seq) return;
        all = r;
        if (kind !== 'all' && !r.some(function (x) { return x.kind === kind; })) kind = 'all';
        drawFilters(); draw(q);
      }, function () { count.textContent = t('fail'); });
    }
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (!b) return;
      kind = b.dataset.k;
      drawFilters(); draw(input.value.trim());
    });
    input.addEventListener('input', run);
    /* keyboard: "/" focuses the box; ↓ / ↑ move between the box and the results */
    document.addEventListener('keydown', function (e) {
      var a = document.activeElement;
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(a && a.tagName)) { e.preventDefault(); input.focus(); input.select(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var links = Array.prototype.slice.call(list.querySelectorAll('a'));
      if (!links.length) return;
      var i = links.indexOf(a);
      if (a === input && e.key === 'ArrowDown') { e.preventDefault(); links[0].focus(); }
      else if (i >= 0) {
        e.preventDefault();
        if (e.key === 'ArrowDown') (links[i + 1] || links[i]).focus();
        else if (i === 0) input.focus();
        else links[i - 1].focus();
      }
    });
    input.focus();
    run();
  }

  /* ================================================================ learning paths */
  function stepLessons(st, lessonsBy) {
    if (st.url) return [];
    var ls = lessonsBy[st.track] || [];
    if (!st.lessons) return ls;
    var m = {}; ls.forEach(function (l) { m[l.id] = l; });
    return st.lessons.map(function (id) { return m[id]; }).filter(Boolean);
  }
  function pathsPage() {
    Promise.all([RK.catalog(), json('assets/data/paths.json'), json('assets/data/schools.json').catch(function () { return { schools: [] }; })]).then(function (r) {
      var c = r[0], P = r[1].paths || [], tracks = trackMap(c), lessonsBy = byTrack(c), watched = get('ll-watched', {});
      /* paths in school order (assets/data/schools.json), each school under its own heading */
      var SC = r[2].schools || [], rank = {};
      SC.forEach(function (sc, i) { rank[sc.id] = i; });
      P = P.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) {
        var x = rank[a.p.school], y = rank[b.p.school];
        return (x == null ? 99 : x) - (y == null ? 99 : y) || a.i - b.i;
      }).map(function (x) { return x.p; });
      var seen = function (k, id) { return (watched[k] || []).indexOf(id) >= 0; };
      $('pt-nav').innerHTML = P.map(function (p) { return '<a class="ft-chip" href="#' + esc(p.id) + '"><span aria-hidden="true">' + esc(p.icon || '') + '</span> ' + esc(pick(p.t, p.tj)) + '</a>'; }).join('');
      var lastSchool = null;
      $('pt-list').innerHTML = P.map(function (p) {
        var head = '';
        if (p.school !== lastSchool) {
          lastSchool = p.school;
          var sc = SC[rank[p.school]];
          if (sc) head = '<h2 class="pt-sh s-' + esc(sc.id) + '"><a href="' + ROOT + 'schools/' + esc(sc.id) + '.html"><span class="sc-ic" aria-hidden="true">' +
            esc(sc.icon) + '</span>' + esc(pick(sc.t, sc.tj)) + '</a></h2>';
        }
        var total = 0, got = 0, next = null, nextAny = null;
        var steps = p.steps.map(function (st, i) {
          var ls = stepLessons(st, lessonsBy), have = 0;
          ls.forEach(function (l) {
            if (seen(l.k, l.id)) have++;
            else if (!next) next = l;
            if (!nextAny) nextAny = l;
          });
          total += ls.length; got += have;
          var tr = tracks[st.track] || {};
          var name = st.url ? pick(st.t, st.tj) : pick(tr.t, tr.tj) || st.track;
          var href = st.url ? ROOT + st.url : (st.lessons && ls[0] ? lessonUrl(st.track, ls[0].id) : lessonUrl(st.track));
          var state = st.url ? '' : (ls.length && have === ls.length ? 'done' : have ? 'part' : '');
          var meta = st.url ? '' : '<small>' + (st.lessons ? have + ' / ' + ls.length : t('lessons', { n: ls.length }) + (have ? ' · ✓ ' + have : '')) + '</small>';
          var chips = st.lessons ? '<div class="pt-ls">' + ls.map(function (l) {
            return '<a href="' + lessonUrl(l.k, l.id) + '"' + (seen(l.k, l.id) ? ' class="seen"' : '') + '>' + esc(pick(l.t, l.tj)) + '</a>';
          }).join('') + '</div>' : '';
          return '<li class="pt-step ' + state + '"><span class="pt-n" aria-hidden="true">' + (state === 'done' ? '✓' : i + 1) + '</span><div>' +
            '<h3><a href="' + esc(href) + '"><span class="ft-sr">' + esc(t('step', { n: i + 1 })) + ': </span>' + esc(name) + '</a>' + meta + '</h3>' +
            '<p>' + esc(pick(st.why, st.wj)) + '</p>' + chips + '</div></li>';
        }).join('');
        var pct = total ? got / total * 100 : 0;
        var go = next || nextAny;
        var btn = go ? '<a class="rk-btn-p" href="' + lessonUrl(go.k, go.id) + '">' + esc(!got ? t('start') : next ? t('cont') : t('review')) + ' →</a>' : '';
        return head + '<section class="rk-card pt-card" id="' + esc(p.id) + '" aria-labelledby="h-' + esc(p.id) + '">' +
          '<div class="pt-top"><span class="pt-ic" aria-hidden="true">' + esc(p.icon || '') + '</span><div><h2 id="h-' + esc(p.id) + '">' + esc(pick(p.t, p.tj)) + '</h2><p>' + esc(pick(p.d, p.dj)) + '</p></div>' + btn + '</div>' +
          '<div class="pt-prog">' + bar(pct) + '<span>' + (got && got === total ? esc(t('done')) : esc(t('ofLessons', { a: got, b: total }))) + '</span></div>' +
          '<ol class="pt-steps">' + steps + '</ol></section>';
      }).join('');
      if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
    }).catch(function () { $('pt-list').innerHTML = '<p class="ft-empty">' + esc(t('fail')) + '</p>'; });
  }

  /* ================================================================ progress */
  /* Every storage prefix of the site: export, import and reset only touch these keys.
   * Each exam-prep course keeps its own (its USERS_KEY in courses/<course>/app.js minus "users");
   * scripts/check_site.py fails when a course's prefix is missing here. */
  var PREFIXES = ['ll-', 'rk-', 'ljwr-',
    'aib-c01-', 'aws-clf-c02-', 'aws-dva-c02-', 'aws-mla-c01-', 'aws-saa-c03-', 'azure-ai-900-', 'bjt-',
    'ckad-', 'fe-exam-', 'gcp-genai-leader-', 'it-passport-', 'pmp-', 'psm-1-',
    'jlpt-original-n5-', 'jlpt-original-n4-', 'jlpt-original-n3-', 'jlpt-original-n2-', 'jlpt-original-n1-'];
  var KEEP_ON_RESET = ['rk-lang', 'rk-theme', 'll-theme', 'ljwr-theme', 'rk-sw'];
  function ourKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (PREFIXES.some(function (p) { return k.indexOf(p) === 0; })) out.push(k);
      }
    } catch (e) { /* storage off */ }
    return out.sort();
  }
  function quizStats(quiz, track) {
    var best = 0, total = 0, due = 0, later = 0, now = Date.now(), items = [];
    Object.keys(quiz).forEach(function (key) {
      var cut = key.indexOf('/'), k = key.slice(0, cut), e = quiz[key];
      if (cut < 1 || (track && k !== track) || !e) return;
      if (e.total) { best += +e.best || 0; total += +e.total || 0; }
      (Array.isArray(e.wrong) ? e.wrong : []).forEach(function (w) {
        if (w.due <= now) { due++; items.push({ k: k, id: key.slice(cut + 1), due: w.due }); } else later++;
      });
    });
    return { best: best, total: total, due: due, later: later, items: items };
  }
  function progressPage() {
    var msg = $('pg-msg');
    var say = function (s, bad) { msg.textContent = s; msg.classList.toggle('bad', !!bad); };

    $('pg-export').addEventListener('click', function () {
      var keys = ourKeys(), data = {};
      keys.forEach(function (k) { data[k] = localStorage.getItem(k); });
      if (!keys.filter(function (k) { return KEEP_ON_RESET.indexOf(k) < 0; }).length) { say(t('noData'), true); return; }
      var blob = new Blob([JSON.stringify({ app: 'learn-with-rk', v: 1, exported: new Date().toISOString(), data: data }, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'learn-with-rk-progress-' + day(Date.now()) + '.json';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      say(t('exported', { n: keys.length }));
    });
    $('pg-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var j = null;
        try { j = JSON.parse(rd.result); } catch (err) { /* below */ }
        var data = j && j.app === 'learn-with-rk' && j.data && typeof j.data === 'object' ? j.data : null;
        var keys = data ? Object.keys(data).filter(function (k) {
          return typeof data[k] === 'string' && PREFIXES.some(function (p) { return k.indexOf(p) === 0; });
        }) : [];
        e.target.value = '';
        if (!keys.length) { say(t('badFile'), true); return; }
        if (!confirm(t('confirmImport', { n: keys.length }))) return;
        ourKeys().forEach(function (k) { if (KEEP_ON_RESET.indexOf(k) < 0) localStorage.removeItem(k); });
        keys.forEach(function (k) { try { localStorage.setItem(k, data[k]); } catch (err) { /* full */ } });
        say(t('imported', { n: keys.length }));
        setTimeout(function () { location.reload(); }, 900);
      };
      rd.readAsText(f);
    });
    $('pg-reset').addEventListener('click', function () {
      if (!confirm(t('confirmReset'))) return;
      ourKeys().forEach(function (k) { if (KEEP_ON_RESET.indexOf(k) < 0) localStorage.removeItem(k); });
      say(t('resetDone'));
      draw();
    });
    var showAll = false;
    $('pg-all').addEventListener('click', function () {
      showAll = !showAll;
      this.setAttribute('aria-pressed', showAll ? 'true' : 'false');
      this.textContent = showAll ? t('showActive') : t('showAll');
      draw();
    });

    var C = null;
    function draw() {
      if (!C) return;
      var c = C, tracks = trackMap(c), lessonsBy = byTrack(c);
      var watched = get('ll-watched', {}), mastered = get('ll-mastered', {}), quiz = get('ll-quiz', {}), last = get('ll-last', null);
      var has = function (m, k, id) { return (m[k] || []).indexOf(id) >= 0; };
      var W1 = 0, M1 = 0, started = 0;
      var rows = c.tracks.map(function (tr) {
        var ls = lessonsBy[tr.f] || [], w = 0, m = 0;
        ls.forEach(function (l) { if (has(watched, tr.f, l.id)) w++; if (has(mastered, tr.f, l.id)) m++; });
        var q = quizStats(quiz, tr.f);
        W1 += w; M1 += m;
        if (w || m || q.total || q.due) started++;
        return { tr: tr, n: ls.length, w: w, m: m, q: q };
      });
      var qa = quizStats(quiz, null);
      $('pg-tiles').innerHTML = [
        [num(W1), t('watched')], [num(M1), t('mastered')],
        [qa.total ? Math.round(qa.best / qa.total * 100) + '%' : '—', t('quizzes')], [num(qa.due), t('due')]
      ].map(function (x) { return '<div class="rk-card pg-tile"><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('');

      if (last && last.t && last.id) {
        var tr0 = tracks[last.t];
        $('pg-cont').innerHTML = '<a class="rk-card pg-cont" href="' + lessonUrl(last.t, last.id) + '"><span><small>' + esc(t('contLast')) + '</small><b>' + esc(last.title || last.id) + '</b>' +
          '<small>' + esc(tr0 ? pick(tr0.t, tr0.tj) : last.track || last.t) + (last.n ? ' · ' + esc(t('lessonN', { n: last.n, of: last.of })) : '') + '</small></span><span class="go">→</span></a>';
      } else $('pg-cont').innerHTML = '';

      /* reviews due, grouped by track */
      if (!qa.due) $('pg-due').innerHTML = '<p class="ft-muted">' + esc(t('noDue')) + (qa.later ? ' ' + esc(t('later', { n: qa.later })) : '') + '</p>';
      else {
        var g = {};
        qa.items.forEach(function (x) { (g[x.k] = g[x.k] || {})[x.id] = ((g[x.k] || {})[x.id] || 0) + 1; });
        var titleOf = function (k, id) { var l = (lessonsBy[k] || []).filter(function (x) { return x.id === id; })[0]; return l ? pick(l.t, l.tj) : id; };
        $('pg-due').innerHTML = '<ul>' + Object.keys(g).map(function (k) {
          var tr = tracks[k] || { t: k }, ids = Object.keys(g[k]), n = ids.reduce(function (s, id) { return s + g[k][id]; }, 0);
          return '<li><span><b>' + esc(pick(tr.t, tr.tj)) + '</b> · ' + ids.map(function (id) {
            return '<a href="' + ROOT + 'courses/live-learning/' + k + '/index.html#review/' + encodeURIComponent(id) + '">' + esc(titleOf(k, id)) + '</a> <small class="ft-muted">(' + g[k][id] + ')</small>';
          }).join(', ') + '</span><a class="rk-btn-g" href="' + ROOT + 'courses/live-learning/' + k + '/index.html#review">' + esc(t('reviewAll')) + ' · ' + esc(t('dueTrack', { n: n })) + '</a></li>';
        }).join('') + '</ul>' + (qa.later ? '<p class="ft-muted">' + esc(t('later', { n: qa.later })) + '</p>' : '');
      }

      /* Live Learning table, by section */
      var total = rows.reduce(function (s, r) { return s + r.n; }, 0);
      $('pg-ll-sum').textContent = t('sumLL', { w: num(W1), n: num(total), t: started });
      var body = '', secs = c.sections || [];
      var order = rows.slice().sort(function (a, b) { return (a.tr.s < 0 ? 99 : a.tr.s) - (b.tr.s < 0 ? 99 : b.tr.s); });
      var lastSec = null;
      order.forEach(function (r) {
        var active = r.w || r.m || r.q.total || r.q.due;
        if (!showAll && !active) return;
        if (r.tr.s !== lastSec) {
          lastSec = r.tr.s;
          var sec = secs[r.tr.s];
          if (sec) body += '<tr class="pg-sec"><td colspan="5">' + esc(pick(sec.en, sec.ja)) + '</td></tr>';
        }
        body += '<tr><th scope="row"><a href="' + lessonUrl(r.tr.f) + '">' + esc(pick(r.tr.t, r.tr.tj)) + '</a></th>' +
          '<td class="num">' + bar(r.n ? r.w / r.n * 100 : 0) + r.w + ' / ' + r.n + '</td>' +
          '<td class="num">' + (r.m ? '★ ' + r.m : '—') + '</td>' +
          '<td class="num">' + (r.q.total ? Math.round(r.q.best / r.q.total * 100) + '%' : '—') + '</td>' +
          '<td class="num">' + (r.q.due ? '<a href="' + ROOT + 'courses/live-learning/' + r.tr.f + '/index.html#review">' + r.q.due + '</a>' : '—') + '</td></tr>';
      });
      $('pg-table').tBodies[0].innerHTML = body ||
        '<tr><td colspan="5" class="ft-empty">' + esc(t('noneLL')) + ' <a href="' + ROOT + 'courses/live-learning/index.html">' + esc(t('startLL')) + '</a></td></tr>';

      /* AWS: one or more saved profiles */
      var awsTotal = c.pages.filter(function (p) { return p.c === 'aws' && /#lesson-/.test(p.u); }).length;
      var users = get('aib-c01-users', []), aws = '';
      (Array.isArray(users) ? users : []).forEach(function (u) {
        var S = get('aib-c01-progress-v1-' + String(u).toLowerCase().replace(/[^a-z0-9]+/g, '-'), null);
        if (!S) return;
        var done = Object.keys(S.lessonsDone || {}).length, ex = S.examHistory || [], qz = S.quizHistory || [];
        var bestEx = ex.reduce(function (b, e) { return Math.max(b, e.total ? e.correct / e.total * 100 : 0); }, -1);
        aws += '<ul><li><span class="ft-muted">' + esc(t('awsUser', { u: u })) + '</span></li>' +
          '<li><span>' + esc(t('awsLessons')) + '</span><b>' + done + (awsTotal ? ' / ' + awsTotal : '') + '</b></li>' +
          '<li><span>' + esc(t('awsQuiz')) + '</span><b>' + qz.length + '</b></li>' +
          '<li><span>' + esc(t('awsExam')) + '</span><b>' + (bestEx >= 0 ? Math.round(bestEx) + '%' : '—') + '</b></li></ul>';
      });
      $('pg-aws').innerHTML = (aws || '<p class="ft-muted">' + esc(t('awsNone')) + '</p>') +
        '<p style="margin:10px 0 0"><a class="rk-btn-g" href="' + ROOT + 'courses/aws-ai-strategist/index.html">' + esc(t('open')) + ' →</a></p>';

      /* JLPT: flashcards known and quiz best per level */
      var jl = '';
      ['n5', 'n4', 'n3', 'n2', 'n1'].forEach(function (lv) {
        var known = get('ljwr-fc-' + lv + '-known', []), best = get('ljwr-quiz-' + lv + '-best', 0);
        var kn = Array.isArray(known) ? known.length : 0;
        if (!kn && !best) return;
        jl += '<li><a href="' + ROOT + 'courses/japanese-jlpt/' + lv + '/index.html"><b>JLPT ' + lv.toUpperCase() + '</b></a><span>' +
          [kn ? esc(t('jlptKnown', { n: num(kn) })) : '', best ? esc(t('jlptBest', { p: Math.round(best) })) : ''].filter(Boolean).join(' · ') + '</span></li>';
      });
      $('pg-jlpt').innerHTML = (jl ? '<ul>' + jl + '</ul>' : '<p class="ft-muted">' + esc(t('jlptNone')) + '</p>') +
        '<p style="margin:10px 0 0"><a class="rk-btn-g" href="' + ROOT + 'courses/japanese-jlpt/index.html">' + esc(t('open')) + ' →</a></p>';
    }
    RK.catalog().then(function (c) { C = c; draw(); }, function () { $('pg-tiles').innerHTML = '<p class="ft-empty">' + esc(t('fail')) + '</p>'; });
    window.addEventListener('storage', draw);
  }

  /* ================================================================ what's new */
  var NEW_DAYS = 60, SEEN_KEY = 'rk-new-seen';
  function whatsNewPage() {
    Promise.all([RK.catalog(), json('assets/data/lesson-dates.json')]).then(function (r) {
      var c = r[0], dates = r[1], tracks = trackMap(c);
      var lastSeen = get(SEEN_KEY, null);
      var cut = day(Date.now() - NEW_DAYS * 864e5), today = day(Date.now()), yest = day(Date.now() - 864e5);
      var groups = {}, n = 0, tset = {};
      c.lessons.forEach(function (l) {
        var d = dates[l.k + '/' + l.id];
        if (!d || d < cut) return;
        ((groups[d] = groups[d] || {})[l.k] = groups[d][l.k] || []).push(l);
        n++; tset[l.k] = 1;
      });
      var days = Object.keys(groups).sort().reverse();
      $('wn-sum').textContent = n ? t('wnSum', { n: num(n), t: Object.keys(tset).length }) : '';
      var fmt = function (d) {
        var label = d === today ? t('today') : d === yest ? t('yesterday') : '';
        var nice = new Date(d + 'T00:00:00').toLocaleDateString(ja ? 'ja-JP' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
        return label ? label + ' · ' + nice : nice;
      };
      $('wn-list').innerHTML = days.length ? days.map(function (d) {
        var g = groups[d], ks = Object.keys(g).sort(function (a, b) { return g[b].length - g[a].length || a.localeCompare(b); });
        var cnt = ks.reduce(function (s, k) { return s + g[k].length; }, 0);
        var fresh = lastSeen && d > lastSeen;
        return '<section class="wn-day" aria-labelledby="d-' + d + '"><h2 id="d-' + d + '"><time datetime="' + d + '">' + esc(fmt(d)) + '</time>' +
          (fresh ? ' <span class="ft-new">' + esc(t('since')) + '</span>' : '') + '<small>' + esc(t('lessons', { n: cnt })) + '</small></h2><div class="wn-tracks">' +
          ks.map(function (k) {
            var tr = tracks[k] || { t: k };
            return '<div class="rk-card wn-track"><h3><a href="' + lessonUrl(k) + '">' + esc(pick(tr.t, tr.tj)) + '</a><small>' + esc(t('lessons', { n: g[k].length })) + '</small></h3><ul>' +
              g[k].map(function (l) { return '<li><a href="' + lessonUrl(k, l.id) + '"><b>' + esc(pick(l.t, l.tj)) + '</b><small>' + esc(LV[l.l] || '') + '</small></a></li>'; }).join('') +
              '</ul></div>';
          }).join('') + '</div></section>';
      }).join('') : '<p class="ft-empty">' + esc(t('wnNone')) + '</p>';
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(today)); } catch (e) { /* ignore */ }
    }).catch(function () { $('wn-list').innerHTML = '<p class="ft-empty">' + esc(t('fail')) + '</p>'; });
  }

  /* ================================================================ home: "New" badge on the What's new card */
  function homeBadge() {
    var card = $('hub-new'), b = card && card.querySelector('h3');
    if (!b) return;
    json('assets/data/lesson-dates.json').then(function (dates) {
      var seen = get(SEEN_KEY, null), cut = seen || day(Date.now() - 14 * 864e5), n = 0;
      Object.keys(dates).forEach(function (k) { if (dates[k] > cut || (!seen && dates[k] === cut)) n++; });
      if (!n) return;
      var el = document.createElement('span');
      el.className = 'hub-new';
      el.textContent = t('newN', { n: n > 99 ? '99+' : num(n) });
      b.appendChild(document.createTextNode(' '));
      b.appendChild(el);
    }).catch(function () { /* no badge */ });
  }

  if (page === 'search') searchPage();
  else if (page === 'paths') pathsPage();
  else if (page === 'progress') progressPage();
  else if (page === 'whats-new') whatsNewPage();
  else homeBadge();
})();
