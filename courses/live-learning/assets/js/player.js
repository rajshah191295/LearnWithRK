/* Live Learning — animation engine
 *
 * A scene is a plain object:
 *   {
 *     id, title, pillar, tag, file,
 *     code:  'source code shown on the right (lines are 0-indexed for steps)',
 *     html:  'stage markup built with LL.item / LL.svg / LL.wire (800 x 450 px canvas)',
 *     steps: [{ line: 3 | [3,4], say: 'caption html', run: a => {...}, wait: ms }]
 *   }
 *
 * The player loops the steps forever like a GIF, but can be paused, stepped and sped up.
 * Step `run` functions receive the API `a` (show/hide/move/send/... see makeApi).
 */
(function () {
  'use strict';
  var W = 800, H = 450;
  var LL = (window.LL = window.LL || {});
  /* this script's own address: shared files beside it (changes.js, tutor.js) are found from here */
  var SELF = (document.currentScript && document.currentScript.src) || '';
  var near = function (rel) { try { return new URL(rel, SELF || location.href).href; } catch (e) { return rel; } };
  var isJa = function () { return String(document.documentElement.lang || '').slice(0, 2) === 'ja'; };
  /* load a script once after the page has loaded (document.write would wipe the page by then) */
  var scriptState = {};
  function loadScript(src, done, fail) {
    var st = scriptState[src];
    if (st === true) { if (done) done(); return; }
    if (st) { st.push([done, fail]); return; }
    st = scriptState[src] = [[done, fail]];
    var tag = document.createElement('script');
    tag.src = src;
    tag.onload = function () { scriptState[src] = true; st.forEach(function (c) { if (c[0]) c[0](); }); };
    tag.onerror = function () { delete scriptState[src]; tag.remove(); st.forEach(function (c) { if (c[1]) c[1](); }); };
    document.head.appendChild(tag);
  }

  /* ---------------- template helpers for scenes ---------------- */
  LL.item = function (id, x, y, html, o) {
    o = o || {};
    return '<div id="' + id + '" class="item ' + (o.cls || '') + '" style="left:' + x + 'px;top:' + y + 'px;' +
      (o.w ? 'width:' + o.w + 'px;' : '') + (o.h ? 'height:' + o.h + 'px;' : '') + (o.style || '') +
      '" data-x="' + x + '" data-y="' + y + '">' + html + '</div>';
  };

  LL.svg = function (inner) {
    return '<svg class="wires" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true"><defs>' +
      '<marker id="m-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="m-fill" d="M0,0 L10,5 L0,10 z"/></marker>' +
      '<marker id="m-tri" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="7" markerHeight="7" orient="auto"><path class="m-hollow" d="M1,1 L11,6 L1,11 z"/></marker>' +
      '</defs>' + (inner || '') + '</svg>';
  };

  LL.wire = function (id, d, o) {
    o = o || {};
    var mk = o.marker === 'none' ? '' : ' marker-end="url(#' + (o.marker || 'm-arrow') + ')"';
    return '<path id="' + id + '" class="wire ' + (o.cls || '') + '" d="' + d + '" pathLength="1"' + mk + '/>';
  };

  /* ---------------- tiny syntax highlighters ----------------
   * Each language: one regex whose capture groups map, in order, to token classes
   * tc = comment, ts = string, tk = keyword, tn = number/flag, tt = type/name */
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var LANGS = {
    java: {
      label: 'Java',
      re: /(\/\/.*$|\/\*.*?\*\/)|("[^"]*"|'[^']*')|\b(class|interface|extends|implements|abstract|new|void|int|double|boolean|char|long|String|private|public|protected|return|if|else|for|while|static|final|this|super|null|true|false)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Z][A-Za-z0-9]*)\b/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    },
    /* JavaScript / TypeScript (also JSX and MongoDB shell): comments, strings and template literals, keywords, numbers, Types */
    javascript: {
      label: 'JavaScript',
      re: /(\/\/.*$|\/\*.*?\*\/)|("[^"]*"|'[^']*'|`[^`]*`)|\b(const|let|var|function|return|if|else|for|while|of|in|new|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|null|undefined|true|false|this|switch|case|break|continue|interface|type|enum|implements|readonly|public|private|protected|as|keyof|never|unknown|any|string|number|boolean|void)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Z][A-Za-z0-9_]*)\b/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    },
    sql: {
      label: 'SQL',
      re: /(--.*$)|('[^']*')|\b(SELECT|FROM|WHERE|INNER|LEFT|RIGHT|OUTER|JOIN|ON|GROUP|BY|ORDER|HAVING|AS|AND|OR|NOT|IN|IS|NULL|INSERT|INTO|VALUES|UPDATE|SET|DELETE|BEGIN|COMMIT|ROLLBACK|CREATE|INDEX|TABLE|LIMIT|DESC|ASC|DISTINCT|COUNT|SUM|AVG|MIN|MAX|TRANSACTION|OVER|PARTITION|ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|ROWS|BETWEEN|PRECEDING|FOLLOWING|CURRENT|ROW|ISOLATION|LEVEL|READ|UNCOMMITTED|COMMITTED|REPEATABLE|SERIALIZABLE|PRIMARY|KEY|FOREIGN|REFERENCES|WITH|CASE|WHEN|THEN|END|EXISTS|UNION|ALL|START)\b|\b(\d+(?:\.\d+)?)\b|(\*)/gi,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    },
    python: {
      label: 'Python',
      re: /(#.*$)|("[^"]*"|'[^']*')|\b(def|return|if|elif|else|for|in|while|import|from|as|class|None|True|False|lambda|and|or|not|range|len|min|max|sum|print|break|continue|with|yield|self)\b|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b|\b([A-Z][A-Za-z0-9_]*)\b/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    },
    shell: {
      label: 'Shell',
      re: /(#.*$)|("[^"]*"|'[^']*')|(^\s*\$|\b(?:git|docker|kubectl|helm|terraform|aws|az|gcloud|curl|ssh|npm|pip|make|sudo|systemctl|dig|nslookup|ping|traceroute|ip|nc|openssl|ss|tcpdump|ssh-keygen|gpg|iptables|ufw|whois|host)\b)|((?:^|\s)--?[A-Za-z][\w-]*)|\b(\d+(?:\.\d+)?)\b/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tn']
    },
    yaml: {
      label: 'YAML',
      re: /(#.*$)|("[^"]*"|'[^']*')|^(\s*-?\s*[\w.\/-]+)(?=\s*:)|\b(\d+(?:\.\d+)?|true|false|null)\b|(\$\{\{[^}]*\}\}|\{\{[^}]*\}\})/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    },
    hcl: {
      label: 'Terraform',
      re: /(#.*$|\/\/.*$)|("[^"]*")|\b(resource|variable|provider|module|output|data|locals|terraform|for_each|count|depends_on)\b|\b(\d+(?:\.\d+)?|true|false)\b|\b(var|local|module|data)\.(?=\w)/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    },
    dockerfile: {
      label: 'Dockerfile',
      re: /(#.*$)|("[^"]*")|^(\s*(?:FROM|RUN|COPY|ADD|WORKDIR|ENV|EXPOSE|CMD|ENTRYPOINT|ARG|USER|LABEL|HEALTHCHECK)\b)|\b(\d+(?:\.\d+)?)\b|(\bAS\b)/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tk']
    },
    /* plain-language notes panel for non-code tracks (philosophy, behaviour, management):
       "# heading", "“quote”" / "\"quote\"", "- bullet" / "1." markers, "Label:" terms */
    notes: {
      label: 'Notes',
      re: /(^\s*#.*$)|(“[^”]*”|"[^"]*")|(^\s*(?:[-•→✓✗]|\d+[.)])\s)|(^\s*[A-Z][\w &'\/-]{0,24}:(?=\s|$))|(\(.*?\))/g,
      cls: ['tk', 'ts', 'tn', 'tt', 'tc']
    },
    git: {
      label: 'Shell',
      re: /(#.*$)|("[^"]*"|'[^']*')|(^\s*\$|\bgit\b)|((?:^|\s)--?[A-Za-z][\w-]*)|\b(add|commit|branch|switch|checkout|merge|rebase|push|pull|fetch|reset|revert|status|log|stash|clone|init|origin|main|HEAD)\b/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    }
  };
  LANGS.typescript = { label: 'TypeScript', re: LANGS.javascript.re, cls: LANGS.javascript.cls };
  LL.langs = LANGS;
  LL.hl = function (line, lang) {
    var L = LANGS[lang] || LANGS.java, re = L.re, out = '', last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(line))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out += esc(line.slice(last, m.index));
      var g = 1;
      while (g < m.length && m[g] === undefined) g++;
      out += '<span class="' + (L.cls[g - 1] || 'tt') + '">' + esc(m[0]) + '</span>';
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  };

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
    fullscreen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5v2H6v3zm11-5h5v5h-2V6h-3zM4 15h2v3h3v2H4zm14 3v-3h2v5h-5v-2z"/></svg>'
  };

  /* small persistent store (per viewer; fails silently in private mode) */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  LL.store = store;
  /* the play button's name follows its state (kept out of calls so the i18n extractor finds it) */
  var PLAY_LABEL = { play: 'Play', pause: 'Pause' };
  var reducedMotion = function () {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };

  /* ---------------- quiz scores + spaced review ----------------
   * localStorage 'll-quiz' = { "<track>/<lessonId>": { best, total, tries, last,
   *   wrong: [{ q: questionIndex, due: ms, s: step }] } }
   * A missed question is due again after 1 day; each right answer in review moves it on
   * (3 days, then 7 days, then it is dropped); a wrong review answer starts it over at 1 day.
   * window.LL_REVIEW is also usable from other pages (e.g. the progress dashboard). */
  var DAY = 864e5, REVIEW_DAYS = [1, 3, 7];
  function quizEntry(all, key) {
    var e = all[key];
    if (!e || typeof e !== 'object') e = all[key] = { best: 0, total: 0, tries: 0, last: 0, wrong: [] };
    if (!Array.isArray(e.wrong)) e.wrong = [];
    return e;
  }
  /* review = true: a right answer always moves the question on; false (normal quiz): only when it is due */
  function reschedule(e, q, ok, review) {
    var now = Date.now(), w = null, k;
    for (k = 0; k < e.wrong.length; k++) if (e.wrong[k].q === q) { w = e.wrong[k]; break; }
    if (!ok) {
      if (!w) { w = { q: q }; e.wrong.push(w); }
      w.s = 0; w.due = now + REVIEW_DAYS[0] * DAY;
      return;
    }
    if (!w || (!review && w.due > now)) return;
    var s = (w.s || 0) + 1;
    if (s >= REVIEW_DAYS.length) e.wrong.splice(k, 1);
    else { w.s = s; w.due = now + REVIEW_DAYS[s] * DAY; }
  }
  var REVIEW = {
    /* due questions, oldest first; trackOrNull limits to one track; later = true also lists ones not due yet */
    due: function (track, later) {
      var all = store.get('ll-quiz', {}), now = Date.now(), out = [];
      Object.keys(all).forEach(function (key) {
        var cut = key.indexOf('/'), t = key.slice(0, cut), id = key.slice(cut + 1), e = all[key];
        if (cut < 1 || (track && t !== track) || !e || !Array.isArray(e.wrong)) return;
        e.wrong.forEach(function (w) {
          if (later || w.due <= now) out.push({ track: t, id: id, q: w.q, due: w.due, s: w.s || 0 });
        });
      });
      return out.sort(function (x, y) { return x.due - y.due; });
    },
    /* record a review answer and reschedule the question */
    answer: function (track, id, q, correct) {
      if (window.RK && RK.log) RK.log('r');
      var all = store.get('ll-quiz', {}), e = quizEntry(all, track + '/' + id);
      reschedule(e, +q, !!correct, true);
      e.last = Date.now();
      store.set('ll-quiz', all);
    },
    /* link to a track's review, relative to the site root (id: only that lesson's questions) */
    link: function (track, id) {
      return 'courses/live-learning/' + track + '/index.html#review' + (id ? '/' + id : '');
    },
    /* a normal quiz answer (called by the lesson quiz) */
    quizAnswer: function (key, q, ok) {
      var all = store.get('ll-quiz', {}), e = quizEntry(all, key);
      reschedule(e, q, ok, false);
      e.last = Date.now();
      store.set('ll-quiz', all);
    },
    /* a finished quiz: best score and number of tries */
    quizDone: function (key, right, total) {
      if (window.RK && RK.log) RK.log('q');
      var all = store.get('ll-quiz', {}), e = quizEntry(all, key);
      e.best = Math.max(e.best || 0, right);
      e.total = total;
      e.tries = (e.tries || 0) + 1;
      e.last = Date.now();
      store.set('ll-quiz', all);
    }
  };
  LL.review = window.LL_REVIEW = REVIEW;

  /* "Report a mistake": a prefilled GitHub issue. Kept in English on purpose (the text is for the
     maintainer), so it lives under a `url` property, which the i18n extractor skips. */
  var SITE = 'https://rajshah191295.github.io/LearnWithRK/';
  var ISSUE = {
    url: function (i) {
      var title = 'Mistake in ' + i.track + '/' + i.id + ': ' + i.title;
      var body = [
        'Track: ' + i.track + ' (' + i.trackTitle + ')',
        'Lesson: ' + i.id + ' · ' + i.title,
        'Step: ' + i.step,
        'Language: ' + i.lang,
        'Page: ' + i.page,
        '',
        'What is wrong: ',
        ''
      ].join('\n');
      return 'https://github.com/rajshah191295/LearnWithRK/issues/new?title=' + encodeURIComponent(title) +
        '&body=' + encodeURIComponent(body);
    }
  };

  /* ---------------- per-render animation API ---------------- */
  function makeApi(p) {
    var stage = p.stage;
    function els(ids) {
      var list = Array.isArray(ids) ? ids : String(ids).trim().split(/\s+/);
      return list.map(function (id) {
        var e = stage.querySelector('#' + CSS.escape(id));
        if (!e && LL.missing) LL.missing.push(id);
        return e;
      }).filter(Boolean);
    }
    function pt(t) {
      if (Array.isArray(t)) return { x: t[0], y: t[1] };
      var e = els(t)[0];
      if (!e) return { x: W / 2, y: H / 2 };
      var r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = s.width / W || 1;
      return { x: (r.left - s.left + r.width / 2) / k, y: (r.top - s.top + r.height / 2) / k };
    }
    var a = {
      instant: false,
      stage: stage,
      pt: pt,
      el: function (id) { return els(id)[0]; },
      show: function (ids) { els(ids).forEach(function (e) { e.classList.remove('hidden'); }); },
      hide: function (ids) { els(ids).forEach(function (e) { e.classList.add('hidden'); }); },
      add: function (ids, c) { els(ids).forEach(function (e) { e.classList.add.apply(e.classList, c.split(' ')); }); },
      rm: function (ids, c) { els(ids).forEach(function (e) { e.classList.remove.apply(e.classList, c.split(' ')); }); },
      css: function (ids, prop, val) { els(ids).forEach(function (e) { e.style.setProperty(prop, val); }); },
      move: function (ids, x, y) { els(ids).forEach(function (e) { e.style.left = x + 'px'; e.style.top = y + 'px'; }); },
      text: function (ids, html) { els(ids).forEach(function (e) { e.innerHTML = html; }); },
      set: function (ids, html) { a.text(ids, html); a.flash(ids, 'changed'); },
      draw: function (ids) { a.add(ids, 'drawn'); },
      flash: function (ids, c) {
        if (a.instant) return;
        c = c || 'pulse';
        els(ids).forEach(function (e) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); });
      },
      /* run fn after ms (scaled by speed); runs immediately while fast-forwarding */
      later: function (ms, fn) {
        if (a.instant) return fn();
        var rec = { fn: fn, done: false };
        rec.id = setTimeout(function () { if (!rec.done) { rec.done = true; fn(); } }, ms / p.speed);
        p.timers.push(rec);
      },
      /* reveal an item by flying it out of another element to its home position */
      spawn: function (id, from) {
        var e = a.el(id);
        if (!e) return;
        if (a.instant) { e.classList.remove('hidden'); return; }
        var f = pt(from);
        e.style.transition = 'none';
        e.style.left = (f.x - e.offsetWidth / 2) + 'px';
        e.style.top = (f.y - e.offsetHeight / 2) + 'px';
        void e.offsetWidth;
        e.style.transition = '';
        e.classList.remove('hidden');
        e.style.left = e.dataset.x + 'px';
        e.style.top = e.dataset.y + 'px';
      },
      /* a message/value packet travelling between two points */
      send: function (from, to, label, cls) {
        if (a.instant) return;
        var s = pt(from), d = pt(to);
        var pk = document.createElement('div');
        pk.className = 'packet ' + (cls || '');
        pk.innerHTML = label || '';
        stage.appendChild(pk);
        var dur = 720 / p.speed;
        var anim = pk.animate([
          { left: s.x + 'px', top: s.y + 'px', opacity: 0, transform: 'translate(-50%,-50%) scale(.6)' },
          { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.18 },
          { left: d.x + 'px', top: d.y + 'px', opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }
        ], { duration: dur, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
        anim.onfinish = function () {
          var out = pk.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 / p.speed, fill: 'forwards' });
          out.onfinish = function () { pk.remove(); };
        };
        /* safety net: never leave a packet behind (e.g. background tabs throttle animations) */
        setTimeout(function () { pk.remove(); }, (720 + 260) / p.speed + 400);
      }
    };
    return a;
  }

  /* ---------------- player ---------------- */
  function Player(host, scene, opts) {
    opts = opts || {};
    var self = this;
    this.host = host;
    this.scene = scene;
    this.n = scene.steps.length;
    this.speed = opts.speed || 1;
    this.timers = [];
    this.i = -1;
    this.playing = false;

    host.innerHTML =
      '<div class="demo">' +
        '<div class="stage-col">' +
          '<div class="stage-wrap paused"><div class="stage"></div><div class="live-badge"><i></i><span class="lb-on">LIVE</span><span class="lb-off">PAUSED</span></div><div class="prog"><i></i></div></div>' +
          '<div class="caption" aria-live="polite" aria-atomic="true"><span class="cap-step"></span><span class="cap-text"></span></div>' +
          '<div class="controls">' +
            '<button class="cbtn" data-act="prev" title="Previous step (←)" aria-label="Previous step">' + ICON.prev + '</button>' +
            '<button class="cbtn primary" data-act="toggle" title="Play / pause (Space)" aria-label="Play or pause"></button>' +
            '<button class="cbtn" data-act="next" title="Next step (→)" aria-label="Next step">' + ICON.next + '</button>' +
            '<button class="cbtn" data-act="restart" title="Restart (R)" aria-label="Restart">' + ICON.restart + '</button>' +
            '<div class="dots"></div>' +
            '<div class="speed" role="group" aria-label="Speed">' +
              '<button data-spd="0.5" aria-pressed="false">0.5×</button><button data-spd="1" aria-pressed="false">1×</button><button data-spd="2" aria-pressed="false">2×</button>' +
            '</div>' +
            '<button class="cbtn" data-act="fullscreen" title="Fullscreen (F)" aria-label="Fullscreen">' + ICON.fullscreen + '</button>' +
          '</div>' +
          '<p class="m-hint">Tip: tap <b>⛶</b> for a big landscape view · swipe the animation to step</p>' +
        '</div>' +
        '<div class="code-col">' +
          '<div class="code-head"><span class="tl"><i></i><i></i><i></i></span><span class="code-file"></span><span class="code-lang">Java</span></div>' +
          '<pre class="code"></pre>' +
        '</div>' +
      '</div>';

    var $ = function (s) { return host.querySelector(s); };
    this.wrap = $('.stage-wrap');
    this.stage = $('.stage');
    this.capText = $('.cap-text');
    this.capStep = $('.cap-step');
    this.captionEl = host.querySelector('.caption');
    this.codeEl = $('.code');
    this.toggleBtn = $('[data-act="toggle"]');
    this.progEl = $('.prog i');
    this.onDone = opts.onDone;
    var lang = scene.lang || opts.lang || 'java';
    $('.code-file').textContent = scene.file || 'Main.java';
    $('.code-lang').textContent = (LANGS[lang] || LANGS.java).label;
    $('.code-col').setAttribute('data-lang', lang);

    this.codeEl.innerHTML = scene.code.split('\n').map(function (l) {
      return '<span class="ln">' + (LL.hl(l, lang) || ' ') + '</span>';
    }).join('');
    this.lineEls = Array.prototype.slice.call(this.codeEl.children);

    $('.dots').innerHTML = scene.steps.map(function (_, k) {
      return '<button class="dot" data-k="' + k + '" aria-label="Go to step ' + (k + 1) + '"></button>';
    }).join('');
    this.dotEls = Array.prototype.slice.call($('.dots').children);

    this.onClick = function (e) {
      var b = e.target.closest('button');
      if (!b || !host.contains(b)) return;
      if (b.dataset.act) self[b.dataset.act]();
      else if (b.dataset.k) { self.pause(); self.jump(+b.dataset.k); }
      else if (b.dataset.spd) self.setSpeed(+b.dataset.spd);
    };
    host.addEventListener('click', this.onClick);

    /* touch: swipe left / right on the stage to step */
    var tx = null, ty = null;
    this.wrapTouchStart = function (e) { var t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY; };
    this.wrapTouchEnd = function (e) {
      if (tx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
      if (self.host.querySelector('.stage-col.pseudo-fs') && window.matchMedia('(orientation: portrait)').matches) { var r = dx; dx = dy; dy = -r; }
      tx = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) self.next(); else self.prev(); }
    };

    this.wrap.addEventListener('touchstart', this.wrapTouchStart, { passive: true });
    this.wrap.addEventListener('touchend', this.wrapTouchEnd, { passive: true });
    this.ro = new ResizeObserver(function () { self.fit(); });
    this.ro.observe(this.wrap);
    this.fit();
    this.setSpeed(this.speed);
    /* screen readers: the stage is one picture described by the current step's caption */
    this.stage.setAttribute('role', 'img');
    this.render();
    /* with reduced motion the lesson waits for the play button */
    if (opts.autoplay !== false && !reducedMotion()) this.play(); else this.updateUI();
  }

  Player.prototype.fit = function () {
    this.stage.style.transform = 'scale(' + (this.wrap.clientWidth / W) + ')';
  };

  Player.prototype.clearTimers = function () {
    clearTimeout(this.tick);
    this.timers.forEach(function (r) { r.done = true; clearTimeout(r.id); });
    this.timers = [];
  };
  /* finish any delayed changes of the current step right now (so a fast "next" can't be overwritten later) */
  Player.prototype.flushTimers = function () {
    var pending = this.timers;
    this.timers = [];
    pending.forEach(function (r) {
      clearTimeout(r.id);
      if (!r.done) { r.done = true; try { r.fn(); } catch (e) { /* ignore */ } }
    });
  };

  Player.prototype.render = function () {
    this.clearTimers();
    this.stage.innerHTML = this.scene.html;
    this.api = makeApi(this);
    this.i = -1;
    this.updateUI();
  };

  Player.prototype.exec = function (i) {
    this.i = i;
    this.api.instant = false;
    var st = this.scene.steps[i];
    if (st.run) st.run(this.api);
    this.updateUI();
    if (i === this.n - 1 && this.onDone) this.onDone();
  };

  /* jump to a step by re-rendering and fast-forwarding with transitions off */
  Player.prototype.jump = function (target) {
    target = Math.max(-1, Math.min(this.n - 1, target));
    this.render();
    if (target >= 0) {
      this.stage.classList.add('instant');
      this.api.instant = true;
      for (var k = 0; k <= target; k++) {
        var st = this.scene.steps[k];
        if (st.run) st.run(this.api);
      }
      void this.stage.offsetWidth;
      this.stage.classList.remove('instant');
      this.api.instant = false;
      this.i = target;
    }
    this.updateUI();
  };

  Player.prototype.schedule = function (ms) {
    var self = this;
    clearTimeout(this.tick);
    if (!this.playing) return;
    this.tick = setTimeout(function () { self.advance(); }, ms / this.speed);
  };

  Player.prototype.advance = function () {
    if (this.i >= this.n - 1) { this.render(); this.schedule(700); return; }
    this.exec(this.i + 1);
    var st = this.scene.steps[this.i];
    this.schedule(st.wait || (this.i === this.n - 1 ? 3200 : 1900));
  };

  Player.prototype.play = function () {
    this.playing = true;
    this.wrap.classList.remove('paused');
    this.schedule(this.i < 0 ? 500 : 900);
    this.updateUI();
  };
  Player.prototype.pause = function () {
    this.playing = false;
    clearTimeout(this.tick);
    this.wrap.classList.add('paused');
    this.updateUI();
  };
  Player.prototype.toggle = function () { if (this.playing) this.pause(); else this.play(); };
  Player.prototype.next = function () {
    this.pause();
    if (this.i >= this.n - 1) { this.render(); return; }
    /* run nested `later`s too: a flushed callback may schedule another one */
    for (var guard = 0; this.timers.length && guard < 10; guard++) this.flushTimers();
    this.exec(this.i + 1);
  };
  Player.prototype.prev = function () { this.pause(); this.jump(this.i - 1); };
  Player.prototype.restart = function () { this.render(); this.play(); };
  /* Fullscreen: real Fullscreen API (+ landscape lock on phones that allow it);
     where it isn't available (e.g. iPhone Safari) fall back to a CSS overlay that
     rotates the lesson sideways in portrait so the stage uses the long edge. */
  Player.prototype.fullscreen = function () {
    var el = this.host.querySelector('.stage-col');
    var self = this;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (el.classList.contains('pseudo-fs')) { this.exitPseudo(); return; }
    var pseudo = function () {
      el.classList.add('pseudo-fs');
      document.documentElement.classList.add('no-scroll');
      self.fit();
    };
    if (el.requestFullscreen) {
      el.requestFullscreen().then(function () {
        try {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () { /* not allowed */ });
        } catch (e) { /* ignore */ }
      }).catch(pseudo);
    } else pseudo();
  };
  Player.prototype.exitPseudo = function () {
    var el = this.host.querySelector('.stage-col');
    if (!el) return;
    el.classList.remove('pseudo-fs');
    document.documentElement.classList.remove('no-scroll');
    this.fit();
  };
  Player.prototype.setSpeed = function (s) {
    this.speed = s;
    this.stage.style.setProperty('--spd', s);
    this.host.querySelectorAll('[data-spd]').forEach(function (b) {
      b.classList.toggle('on', +b.dataset.spd === s);
      b.setAttribute('aria-pressed', +b.dataset.spd === s ? 'true' : 'false');
    });
  };
  Player.prototype.destroy = function () {
    this.playing = false;
    this.clearTimers();
    this.exitPseudo();
    this.ro.disconnect();
    this.host.removeEventListener('click', this.onClick);
    this.host.innerHTML = '';
  };

  Player.prototype.updateUI = function () {
    var self = this, st = this.scene.steps[this.i];
    this.capText.innerHTML = st ? st.say : 'Watch the demo — it plays on a loop.';
    this.capStep.textContent = st ? (this.i + 1) + ' / ' + this.n : '•';
    this.stage.setAttribute('aria-label', (this.scene.title ? this.scene.title + ' · ' : '') +
      (st ? (this.i + 1) + ' / ' + this.n + ' · ' : '') + this.capText.textContent.replace(/\s+/g, ' ').trim());
    var lines = st && st.line !== undefined ? [].concat(st.line) : [];
    this.lineEls.forEach(function (el, k) { el.classList.toggle('on', lines.indexOf(k) !== -1); });
    if (lines.length) {
      var el = this.lineEls[lines[0]], pre = this.codeEl;
      if (el && (el.offsetTop < pre.scrollTop || el.offsetTop + el.offsetHeight > pre.scrollTop + pre.clientHeight)) {
        pre.scrollTo({ top: Math.max(0, el.offsetTop - pre.clientHeight / 3), behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
    }
    this.dotEls.forEach(function (d, k) {
      d.classList.toggle('on', k === self.i);
      d.classList.toggle('done', k < self.i);
      if (k === self.i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    this.toggleBtn.innerHTML = this.playing ? ICON.pause : ICON.play;
    this.toggleBtn.setAttribute('aria-label', this.playing ? PLAY_LABEL.pause : PLAY_LABEL.play);
    /* screen readers: read each caption when stepping by hand, but stay quiet while it plays on a loop */
    this.captionEl.setAttribute('aria-live', this.playing ? 'off' : 'polite');
    if (this.progEl) this.progEl.style.width = ((this.i + 1) / this.n * 100) + '%';
  };

  LL.Player = Player;

  /* ---------------- track page wiring ---------------- */
  /* "Go deeper" panel: window.LL_DEEPER = { sceneId: { facts: [[label, value]], pitfalls: [], uses: [], interview: [{ q, a }] } } */
  function renderDeeper(el, d) {
    if (!d) { el.hidden = true; el.innerHTML = ''; return; }
    var open = false;
    try { open = localStorage.getItem('ll-deeper-open') === '1'; } catch (e) { /* ignore */ }
    var li = function (arr) { return '<ul>' + arr.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
    var html = '<details class="dp"' + (open ? ' open' : '') + '><summary><span class="dp-t">Go deeper</span>' +
      '<small>key facts · pitfalls · real-world uses · interview questions</small><i class="dp-chev"></i></summary><div class="dp-body">';
    if (d.facts && d.facts.length) {
      html += '<div class="dp-card dp-facts"><h4>Key facts</h4><dl>' + d.facts.map(function (f) {
        return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
      }).join('') + '</dl></div>';
    }
    if (d.pitfalls && d.pitfalls.length) html += '<div class="dp-card dp-pit"><h4>Common pitfalls</h4>' + li(d.pitfalls) + '</div>';
    if (d.uses && d.uses.length) html += '<div class="dp-card dp-use"><h4>Where it’s used</h4>' + li(d.uses) + '</div>';
    if (d.interview && d.interview.length) {
      html += '<div class="dp-card dp-iq"><h4>Interview questions</h4>' + d.interview.map(function (x) {
        return '<details class="iq"><summary>' + x.q + '</summary><div>' + x.a + '</div></details>';
      }).join('') + '</div>';
    }
    el.innerHTML = html + '</div></details>';
    el.hidden = false;
    a11yCards(el);
    el.querySelector('.dp').addEventListener('toggle', function (e) {
      try { localStorage.setItem('ll-deeper-open', e.target.open ? '1' : '0'); } catch (err) { /* ignore */ }
    });
  }

  /* ---------------- levels ----------------
   * A scene's `level` is one of the keys below (older files may say 'Advanced').
   * Core scenes (cfg.scenes) are Foundations; window.LL_ADVANCED defaults to Advanced;
   * window.LL_MORE holds extra lessons of any level. Headers for every level appear
   * only when a track has lessons beyond Foundations + Advanced. */
  var LEVELS = [
    { k: 'core', label: 'Foundations' },
    { k: 'mid', label: 'Intermediate' },
    { k: 'adv', label: 'Advanced' },
    { k: 'pro', label: 'Real world' }
  ];
  var LEVEL_ALIAS = { Foundations: 'core', Intermediate: 'mid', Advanced: 'adv', 'Real world': 'pro' };
  var lvKey = function (v) { return LEVEL_ALIAS[v] || v || 'core'; };
  var lvIndex = function (k) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].k === k) return i; return 0; };
  var lvLabel = function (k) { return LEVELS[lvIndex(k)].label; };

  /* ---------------- practice: quiz + try it ----------------
   * window.LL_PRACTICE = { sceneId: {
   *   quiz:  [{ q: 'question html', o: ['option', ...], a: indexOfRightOption, why: 'explanation html' }],
   *   tryit: { task: 'html', hint: 'html', solution: 'code', lang: 'python',
   *     // optional, both or either (8.3: feedback with no AI call):
   *     hints: ['nudge html', 'more specific html', 'almost the answer html'],   staged: hint 1, 2, 3, then the solution
   *     checks: [{ has: /regex/ | 'text', msg: 'what to add' },                  the answer must contain it
   *              { not: /regex/ | 'text', msg: 'what to remove' },               the answer must not contain it
   *              { has: /…/, raw: true, msg }],     raw: also look inside comments (comments are ignored by default)
   *     starter: 'code the answer box starts with' } } }
   * With `checks` the card gets an answer box and a "Check my answer" button; the checks look for the key
   * parts of a good answer (they never run the code). ?llcheck fails a lesson whose solution misses a check.
   * Use regex literals for code patterns: the i18n extractor leaves them alone, while a `msg` is translated. */
  /* quiz feedback text, kept outside the click handlers so the i18n extractor finds it */
  var QT = {
    ok: '<b class="pq-ok">✓ Correct.</b> ',
    no: '<b class="pq-no">✗ Not quite.</b> ',
    score: ' correct</b>',
    mastered: '<span>Lesson mastered ★</span>',
    retry: '<button type="button" class="pq-retry">Try again</button>',
    rvAll: 'Well done. These come back later, a little further apart.',
    rvSome: 'The ones you missed come back tomorrow.',
    back: 'Back to the lessons'
  };
  /* Try-it answer checks and staged hints (no AI call) */
  var TT = {
    answer: 'Your answer',
    check: 'Check my answer',
    hintN: 'Show hint {n} of {m}',
    hintOne: 'Show a hint',
    hintLabel: 'Hint {n}',
    showSol: 'Show solution',
    pass: '✓ All {n} checks passed.',
    passMore: 'Compare your answer with the model answer below.',
    fail: '✗ {k} of {n} checks passed.',
    failMore: 'Still to do:',
    srOk: 'Done:',
    srNo: 'To do:',
    empty: 'Write your answer in the box first, then check it.',
    note: 'The checks look for the key parts of a good answer. They do not run your code.',
    kbd: 'Ctrl + Enter checks it.'
  };
  /* comments are ignored by the checks (unless a check says raw: true), so a commented-out line never counts */
  var COMMENT_RE = {
    java: /\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g,
    python: /(^|\s)#[^\n]*/g,
    sql: /--[^\n]*/g
  };
  ['javascript', 'typescript'].forEach(function (k) { COMMENT_RE[k] = COMMENT_RE.java; });
  ['shell', 'yaml', 'git', 'dockerfile', 'hcl'].forEach(function (k) { COMMENT_RE[k] = COMMENT_RE.python; });
  function runChecks(checks, lang, text) {
    var re = COMMENT_RE[lang], code = re ? text.replace(re, function (m, pre) { return typeof pre === 'string' ? pre : ''; }) : text;
    return (checks || []).map(function (c) {
      var src = c.raw ? text : code;
      var hit = function (p) {
        if (p instanceof RegExp) { p.lastIndex = 0; return p.test(src); }
        return src.indexOf(String(p)) !== -1;
      };
      var ok = (c.has === undefined || hit(c.has)) && (c.not === undefined || !hit(c.not));
      return { ok: ok, msg: c.msg || '' };
    });
  }
  LL.runChecks = runChecks;
  function codeBlock(src, lang) {
    return '<pre class="pt-code" data-lang="' + lang + '">' +
      src.split('\n').map(function (l) { return '<span class="ln">' + (LL.hl(l, lang) || ' ') + '</span>'; }).join('') + '</pre>';
  }
  function tryBody(t, lang, uid) {
    var hasChecks = !!(t.checks && t.checks.length);
    var h = '';
    if (hasChecks) {
      h += '<label class="pt-lbl" for="pt-in-' + uid + '">' + TT.answer + '</label>' +
        '<textarea class="pt-in" id="pt-in-' + uid + '" rows="9" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="pt-note-' + uid + '"></textarea>' +
        '<p class="pt-note" id="pt-note-' + uid + '">' + TT.note + ' <span class="pt-kbd">' + TT.kbd + '</span></p>';
    }
    h += '<div class="pt-acts">' + (hasChecks ? '<button type="button" class="pt-check">' + TT.check + '</button>' : '') +
      '<button type="button" class="pt-next"></button></div>' +
      (hasChecks ? '<div class="pt-res" role="status" aria-live="polite"></div>' : '') +
      '<ol class="pt-hints" hidden></ol>' +
      (t.solution ? '<details class="pt-d pt-sol" hidden><summary>' + TT.showSol + '</summary>' + codeBlock(t.solution, lang) + '</details>' : '');
    return h;
  }
  function wireTry(card, t, key) {
    if (!card) return;
    var lang = t.lang || 'python';
    var hints = t.hints && t.hints.length ? t.hints : (t.hint ? [t.hint] : []);
    var shown = 0, box = card.querySelector('.pt-in'), res = card.querySelector('.pt-res');
    var next = card.querySelector('.pt-next'), list = card.querySelector('.pt-hints'), sol = card.querySelector('.pt-sol');
    var paintNext = function () {
      if (shown < hints.length) {
        next.textContent = hints.length > 1 ? TT.hintN.replace('{n}', shown + 1).replace('{m}', hints.length) : TT.hintOne;
        next.hidden = false;
      } else if (sol && sol.hidden) { next.textContent = TT.showSol; next.hidden = false; }
      else next.hidden = true;
    };
    var showSol = function (open) {
      if (!sol) return;
      sol.hidden = false;
      if (open) sol.open = true;
      paintNext();
    };
    next.addEventListener('click', function () {
      if (shown < hints.length) {
        var li = document.createElement('li');
        li.tabIndex = -1;
        li.innerHTML = '<b>' + TT.hintLabel.replace('{n}', shown + 1) + '</b> ' + hints[shown];
        list.appendChild(li);
        list.hidden = false;
        shown++;
        paintNext();
        li.focus();
      } else if (sol) {
        showSol(true);
        sol.querySelector('summary').focus();
      }
    });
    paintNext();
    if (!box) return;
    var drafts = store.get('ll-tryit', {});
    box.value = drafts && typeof drafts[key] === 'string' ? drafts[key] : (t.starter || '');
    box.addEventListener('input', function () {
      var d = store.get('ll-tryit', {});
      if (box.value.trim() && box.value !== (t.starter || '')) d[key] = box.value; else delete d[key];
      store.set('ll-tryit', d);
    });
    var check = function () {
      if (!box.value.trim() || box.value === (t.starter || '')) { res.innerHTML = '<p class="pt-sum">' + TT.empty + '</p>'; return; }
      var r = runChecks(t.checks, lang, box.value), n = r.length;
      var k = r.filter(function (x) { return x.ok; }).length, all = k === n;
      res.innerHTML = '<p class="pt-sum ' + (all ? 'ok' : 'no') + '"><b class="' + (all ? 'pq-ok' : 'pq-no') + '">' +
        (all ? TT.pass.replace('{n}', n) : TT.fail.replace('{k}', k).replace('{n}', n)) + '</b> ' + (all ? TT.passMore : TT.failMore) + '</p>' +
        '<ul class="pt-checks">' + r.map(function (x) {
          return '<li class="' + (x.ok ? 'ok' : 'no') + '"><span class="pt-ic" aria-hidden="true">' + (x.ok ? '✓' : '✗') + '</span>' +
            '<span class="pt-m"><span class="ll-sr">' + (x.ok ? TT.srOk : TT.srNo) + ' </span>' + x.msg + '</span></li>';
        }).join('') + '</ul>';
      if (all) showSol(false);
    };
    card.querySelector('.pt-check').addEventListener('click', check);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); check(); }
    });
  }
  /* Quiz options are drawn in a fixed shuffled order (seeded by lesson id + question number, so the
   * order is the same on every visit and in both languages). Each button keeps its original index in
   * data-o, so scoring and the spaced-review store are unchanged. This stops the right answer
   * sitting in the same place most of the time. */
  function optionButtons(q, seed) {
    var h = 2166136261, i, idx = q.o.map(function (_, k) { return k; });
    for (i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    function rnd() {                       /* mulberry32 */
      h = (h + 0x6D2B79F5) >>> 0;
      var t = Math.imul(h ^ (h >>> 15), h | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    return idx.map(function (oi) { return '<button type="button" data-o="' + oi + '">' + q.o[oi] + '</button>'; }).join('');
  }
  /* Screen-reader structure added after rendering (done on the DOM so the translated strings stay the same):
     card titles become level-2 headings (the lesson title is the h1), icon glyphs are hidden, and each quiz
     card gets a status line that reads out the feedback. */
  function a11yCards(root) {
    root.querySelectorAll('.pr-h > b, .dp-card > h4, .cs-card > h3, .pj-card > h3').forEach(function (h) {
      h.setAttribute('role', 'heading');
      h.setAttribute('aria-level', '2');
    });
    root.querySelectorAll('.pr-ic').forEach(function (i) { i.setAttribute('aria-hidden', 'true'); });
    root.querySelectorAll('.pr-quiz').forEach(function (card) {
      if (card.querySelector('.pq-live')) return;
      var live = document.createElement('p');
      live.className = 'll-sr pq-live';
      live.setAttribute('role', 'status');
      card.insertBefore(live, card.querySelector('.pq'));
    });
  }
  function renderPractice(el, pr, onPass, qkey) {
    var lid = qkey ? String(qkey).split('/').pop() : '';
    if (!pr || (!pr.quiz && !pr.tryit)) { el.hidden = true; el.innerHTML = ''; return; }
    var html = '<div class="pr-grid">';
    if (pr.quiz && pr.quiz.length) {
      html += '<div class="pr-card pr-quiz"><div class="pr-h"><span class="pr-ic">?</span><b>Check yourself</b><small>' +
        pr.quiz.length + ' questions</small></div>' +
        pr.quiz.map(function (q, qi) {
          return '<div class="pq" data-q="' + qi + '"><p class="pq-q"><span>' + (qi + 1) + '.</span> ' + q.q + '</p><div class="pq-o">' +
            optionButtons(q, lid + ':' + qi) +
            '</div><div class="pq-why" hidden></div></div>';
        }).join('') +
        '<div class="pq-score" hidden></div></div>';
    }
    if (pr.tryit) {
      var t = pr.tryit, lang = t.lang || 'python';
      html += '<div class="pr-card pr-try"><div class="pr-h"><span class="pr-ic">✎</span><b>Try it</b><small>hands-on</small></div>' +
        '<div class="pt-task">' + t.task + '</div>';
      if (t.checks || t.hints) html += tryBody(t, lang, lid || 'x') + '</div>';
      else html += (t.hint ?'<details class="pt-d"><summary>Hint</summary><div>' + t.hint + '</div></details>' : '') +
        (t.solution ? '<details class="pt-d"><summary>Show solution</summary><pre class="pt-code" data-lang="' + lang + '">' +
          t.solution.split('\n').map(function (l) { return '<span class="ln">' + (LL.hl(l, lang) || ' ') + '</span>'; }).join('') +
          '</pre></details>' : '') + '</div>';
    }
    el.innerHTML = html + '</div>';
    el.hidden = false;
    a11yCards(el);
    if (pr.tryit && (pr.tryit.checks || pr.tryit.hints)) wireTry(el.querySelector('.pr-try'), pr.tryit, qkey || lid);
    if (!pr.quiz) return;
    var right = 0, answered = 0, n = pr.quiz.length;
    var score = el.querySelector('.pq-score'), live = el.querySelector('.pq-live');
    el.querySelectorAll('.pq').forEach(function (box) {
      var q = pr.quiz[+box.dataset.q];
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-o]');
        if (!b || box.classList.contains('answered')) return;
        var ok = +b.dataset.o === q.a;
        box.classList.add('answered', ok ? 'ok' : 'bad');
        b.classList.add(ok ? 'right' : 'wrong');
        box.querySelector('button[data-o="' + q.a + '"]').classList.add('right');
        var why = box.querySelector('.pq-why');
        why.innerHTML = (ok ? QT.ok : QT.no) + (q.why || '');
        why.hidden = false;
        if (live) live.textContent = why.textContent;
        answered++; if (ok) right++;
        if (qkey) REVIEW.quizAnswer(qkey, +box.dataset.q, ok);
        if (answered === n) {
          if (qkey) REVIEW.quizDone(qkey, right, n);
          score.hidden = false;
          score.innerHTML = '<b>' + right + ' / ' + n + QT.score +
            (right === n ? QT.mastered : QT.retry);
          if (right === n && onPass) onPass();
          var rb = score.querySelector('.pq-retry');
          if (live) live.textContent = why.textContent + ' ' + score.textContent;
          if (rb) rb.addEventListener('click', function () { renderPractice(el, pr, onPass, qkey); });
        }
      });
    });
  }

  /* ---------------- track resources: cheat sheet + mini project ----------------
   * window.LL_TRACK = {
   *   cheatsheet: [{ h: 'Section', rows: [['term', 'meaning html']] }],
   *   project: { title, intro, steps: ['html'], stretch: ['html'], starter: 'code', lang: 'python' } } */
  var RES = [
    { id: 'cheatsheet', title: 'Cheat sheet', small: 'whole track on one page' },
    { id: 'project', title: 'Mini project', small: 'build it yourself' }
  ];
  function renderResource(el, id, tr) {
    var html = '';
    if (id === 'cheatsheet') {
      html = '<div class="cs-grid">' + tr.cheatsheet.map(function (sec) {
        return '<div class="cs-card"><h3>' + sec.h + '</h3><dl>' + sec.rows.map(function (r) {
          return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
        }).join('') + '</dl></div>';
      }).join('') + '</div>';
    } else {
      var p = tr.project, lang = p.lang || 'python';
      html = '<div class="pj"><p class="pj-intro">' + p.intro + '</p>' +
        '<div class="pj-card"><h3>Steps</h3><ol>' + p.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>' +
        (p.starter ? '<div class="pj-card"><h3>Starter code</h3><pre class="pt-code" data-lang="' + lang + '">' +
          p.starter.split('\n').map(function (l) { return '<span class="ln">' + (LL.hl(l, lang) || ' ') + '</span>'; }).join('') + '</pre></div>' : '') +
        (p.done && p.done.length ? '<div class="pj-card"><h3>Done when</h3><ul class="pj-done">' + p.done.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' : '') +
        (p.stretch && p.stretch.length ? '<div class="pj-card"><h3>Stretch goals</h3><ul>' + p.stretch.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' : '') +
        '</div>';
    }
    el.innerHTML = html;
    a11yCards(el);
  }

  /* ---------------- Live lab: a hands-on playground under the player ----------------
   * window.LL_LABS = { sceneId: { title, goal, h, build: function (L) { ... } } }   (<track>/labs.js)
   * build() gets a toolkit L and draws into L.stage (an SVG, viewBox 0 0 800 h, default 360).
   * Controls go in the side panel; every control change calls the functions given to L.on().
   *   L.svg(tag, attrs, parent?)      create an SVG element (parent defaults to L.stage); attrs.text = its text
   *   L.slider({label,min,max,step,value,fmt})   → { value, set(v), input }
   *   L.select({label, options:[[value,label],..], value})   → { value, set(v) }
   *   L.check({label, value})         → { value, set(v) }   an on / off switch (alias L.toggle)
   *   L.button(label, fn, {primary})  a button in the panel
   *   L.out(label)                    a read-out → .set(html, tone)  tone: good|bad|warn|''
   *   L.say(html)                     the one-line insight under the stage
   *   L.on(fn) / L.update()           register / run the redraw functions
   *   L.drag(el, fn(x, y, ev), {end, label, step, pos})  pointer-drag an SVG element in stage coordinates;
   *                                   keyboard: the element is focusable and arrow keys move it by `step` (10)
   *   L.click(fn(x, y, ev))           click / tap on empty stage space; keyboard: arrows move a crosshair, Enter clicks
   *   L.loop(fn(dt, t))               rAF loop (dt in s); paused off-screen, stopped on destroy;
   *                                   with prefers-reduced-motion it draws one frame and waits for play / any button
   *   L.reduce                        true when the viewer prefers reduced motion
   *   L.rand(seed)                    seeded random() for reproducible demos
   *   L.color(name)                   a palette colour: red blue amber purple teal green ink muted line
   * Return an optional cleanup function.
   * Japanese: labs.ja.js is the translated copy (scripts/i18n-strings.mjs), so nothing is translated here.
   * Option values (first item of each option) and anything a lab compares must stay plain ids. */
  var LAB_COL = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };
  var SVGNS = 'http://www.w3.org/2000/svg';
  /* panel / tool text, kept in one place so the i18n extractor finds it */
  var LT = {
    badge: 'Live lab',
    tryIt: 'Try it yourself',
    play: 'Play animation',
    expand: 'Expand',
    close: 'Close',
    expandLabel: 'Expand lab to full screen',
    closeLabel: 'Close full screen',
    fit: 'Fit',
    fitLabel: 'Fit the drawing to the screen',
    fullLabel: 'Show the drawing at full size',
    tapGo: 'Tap to enlarge',
    tapHere: 'or use it here',
    kbd: 'Keyboard:',
    kbdDrag: 'Tab to a handle, then use the arrow keys to move it (Shift = bigger steps).',
    kbdClick: 'Tab to the drawing, move the crosshair with the arrow keys and press Enter to place a point.',
    handle: 'Handle',
    arrows: 'arrow keys move it',
    cross: 'Arrow keys move the crosshair, Enter places a point.'
  };
  var labIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  function renderLab(el, lab) {
    if (el._labStop) { el._labStop(); el._labStop = null; }
    if (!lab || typeof lab.build !== 'function') { el.hidden = true; el.innerHTML = ''; return false; }
    var H = lab.h || 360;
    var title = lab.title || LT.tryIt;
    var label = String(title).replace(/<[^>]*>/g, '').replace(/"/g, '');
    el.hidden = false;
    el.innerHTML = '<div class="lab"><div class="lab-head"><span class="lab-badge"><i></i>' + LT.badge + '</span>' +
      '<div class="lab-ttl"><b>' + title + '</b>' + (lab.goal ? '<small>' + lab.goal + '</small>' : '') + '</div>' +
      '<div class="lab-tools">' +
        '<button type="button" class="lab-motion" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>' + LT.play + '</span></button>' +
        '<button type="button" class="lab-zoom" hidden aria-pressed="false">1:1</button>' +
        '<button type="button" class="lab-exp" aria-label="' + LT.expandLabel + '">' + labIcon + '<span>' + LT.expand + '</span></button>' +
      '</div></div>' +
      '<div class="lab-body"><div class="lab-stage"><svg viewBox="0 0 800 ' + H + '" role="img" aria-label="' + label + '"></svg>' +
        '<div class="lab-tap"><button type="button" class="lab-tap-go">' + labIcon + LT.tapGo + '</button>' +
        '<button type="button" class="lab-tap-here">' + LT.tapHere + '</button></div></div>' +
      '<div class="lab-panel"></div></div><p class="lab-say" aria-live="polite"></p><p class="lab-kbd" hidden></p></div>';
    var stage = el.querySelector('.lab-stage svg'), panel = el.querySelector('.lab-panel'), sayEl = el.querySelector('.lab-say');
    var box = el.querySelector('.lab'), expBtn = el.querySelector('.lab-exp'), zoomBtn = el.querySelector('.lab-zoom');
    var motionBtn = el.querySelector('.lab-motion'), tap = el.querySelector('.lab-tap'), kbdEl = el.querySelector('.lab-kbd');

    /* ---- full-screen view: on phones the 800-wide drawing is small, so it fills the screen,
       and "1:1" shows it at its real size (text >= 12 px) with panning ---- */
    var setZoom = function (on) {
      box.classList.toggle('lab-z1', on);
      zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      zoomBtn.textContent = on ? LT.fit : '1:1';
      zoomBtn.setAttribute('aria-label', on ? LT.fitLabel : LT.fullLabel);
    };
    var setFull = function (on) {
      box.classList.toggle('lab-full', on);
      document.documentElement.classList.toggle('lab-lock', on);
      expBtn.querySelector('span').textContent = on ? LT.close : LT.expand;
      expBtn.setAttribute('aria-label', on ? LT.closeLabel : LT.expandLabel);
      zoomBtn.hidden = !on;
      if (on) {
        if (tap) { tap.remove(); tap = null; }
        /* real size by default when fitting would shrink the drawing below ~85% */
        requestAnimationFrame(function () {
          var w = box.querySelector('.lab-stage').clientWidth;
          setZoom(w > 0 && w < 680);
        });
      } else setZoom(false);
    };
    expBtn.addEventListener('click', function () {
      if (box.classList.contains('lab-full')) {
        if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
        setFull(false); expBtn.focus(); return;
      }
      setFull(true);
      if (box.requestFullscreen) {
        box.requestFullscreen().then(function () {
          try {
            if (screen.orientation && screen.orientation.lock && matchMedia('(max-width: 900px)').matches) screen.orientation.lock('landscape').catch(function () {});
          } catch (e) { /* ignore */ }
        }).catch(function () {});
      }
    });
    zoomBtn.addEventListener('click', function () { setZoom(!box.classList.contains('lab-z1')); });
    /* phones: suggest the big view with an overlay; "use it here" dismisses it for this visit */
    var inlineOK = false;
    try { inlineOK = sessionStorage.getItem('ll-lab-inline') === '1'; } catch (e) { /* ignore */ }
    if (inlineOK) { tap.remove(); tap = null; }
    else {
      tap.querySelector('.lab-tap-go').addEventListener('click', function () { expBtn.click(); });
      tap.querySelector('.lab-tap-here').addEventListener('click', function () {
        try { sessionStorage.setItem('ll-lab-inline', '1'); } catch (e) { /* ignore */ }
        tap.remove(); tap = null;
      });
    }
    var onFs = function () { if (!document.fullscreenElement && box.classList.contains('lab-full')) setFull(false); };
    document.addEventListener('fullscreenchange', onFs);
    var onKey = function (e) { if (e.key === 'Escape' && box.classList.contains('lab-full') && !document.fullscreenElement) { setFull(false); expBtn.focus(); } };
    document.addEventListener('keydown', onKey);

    var fns = [], raf = null, loops = [], alive = true, visible = true, last = 0, uid = 0;
    /* reduced motion: loops draw one still frame and wait until the viewer presses play / a button */
    var motionOK = !reducedMotion(), stillDrawn = false;
    var startMotion = function () {
      if (motionOK) return;
      motionOK = true; last = 0; motionBtn.hidden = true;
      if (!raf && loops.length) raf = requestAnimationFrame(tick);
    };
    motionBtn.addEventListener('click', startMotion);
    panel.addEventListener('click', function (e) { if (e.target.closest('button')) startMotion(); });

    var L = { stage: stage, h: H, w: 800, panel: panel, reduce: !motionOK };
    L.color = function (n) {
      if (LAB_COL[n]) return LAB_COL[n];
      var v = { ink: '--text', muted: '--muted', line: '--line', bg: '--stage', surface: '--surface' }[n];
      return v ? (getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888') : n;
    };
    L.svg = function (tag, attrs, parent) {
      var e = document.createElementNS(SVGNS, tag);
      for (var k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
      var host = parent === undefined ? stage : parent; if (host) host.appendChild(e);
      return e;
    };
    L.on = function (fn) { fns.push(fn); return fn; };
    L.update = function () { fns.forEach(function (f) { f(); }); };
    function field(text) {
      var w = document.createElement('label'); w.className = 'lab-f';
      w.innerHTML = '<span class="lab-l"><span>' + text + '</span><output></output></span>';
      panel.appendChild(w); return w;
    }
    L.slider = function (o) {
      var w = field(o.label), out = w.querySelector('output'), inp = document.createElement('input');
      inp.type = 'range'; inp.min = o.min; inp.max = o.max; inp.step = o.step || 1; inp.value = o.value;
      inp.setAttribute('aria-label', String(o.label).replace(/<[^>]*>/g, ''));
      w.appendChild(inp);
      var c = { input: inp };
      var paint = function () {
        var txt = o.fmt ? o.fmt(+inp.value) : inp.value;
        out.textContent = txt; inp.setAttribute('aria-valuetext', String(txt).replace(/<[^>]*>/g, ''));
        var p = (inp.value - o.min) / (o.max - o.min) * 100; inp.style.setProperty('--p', p + '%');
      };
      Object.defineProperty(c, 'value', { get: function () { return +inp.value; } });
      c.set = function (v) { inp.value = v; paint(); };
      inp.addEventListener('input', function () { paint(); L.update(); });
      paint(); return c;
    };
    L.select = function (o) {
      var w = field(o.label), s = document.createElement('div'); s.className = 'lab-seg'; s.setAttribute('role', 'radiogroup');
      s.setAttribute('aria-label', String(o.label).replace(/<[^>]*>/g, ''));
      var c = { value: o.value === undefined ? o.options[0][0] : o.value };
      s.innerHTML = o.options.map(function (op, i) { return '<button type="button" role="radio" data-i="' + i + '">' + op[1] + '</button>'; }).join('');
      var btns = function () { return Array.prototype.slice.call(s.querySelectorAll('button')); };
      var paint = function () {
        var list = btns(), any = false;
        list.forEach(function (b) { var on = String(o.options[+b.dataset.i][0]) === String(c.value); any = any || on; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
        if (!any && list[0]) list[0].tabIndex = 0;
      };
      var choose = function (b) { c.value = o.options[+b.dataset.i][0]; paint(); L.update(); };
      s.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) choose(b); });
      /* radio group keyboard: arrows move the choice, roving tabindex */
      s.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        var list = btns(), i = list.indexOf(document.activeElement);
        var b = list[(i + d + list.length) % list.length];
        choose(b); b.focus();
      });
      c.set = function (v) { c.value = v; paint(); };
      w.appendChild(s); paint(); return c;
    };
    /* on / off switch. Labs call it as L.check: the i18n extractor skips arguments of calls named
       `toggle` (classList.toggle), so a label passed to L.toggle would never be translated. */
    L.check = L.toggle = function (o) {
      var w = document.createElement('label'); w.className = 'lab-tg';
      w.innerHTML = '<input type="checkbox"' + (o.value ? ' checked' : '') + '><i></i><span>' + o.label + '</span>';
      panel.appendChild(w);
      var inp = w.querySelector('input'), c = {};
      Object.defineProperty(c, 'value', { get: function () { return inp.checked; } });
      c.set = function (v) { inp.checked = !!v; };
      inp.addEventListener('change', L.update); return c;
    };
    L.button = function (text, fn, o) {
      var row = panel.querySelector('.lab-btns:last-child');
      if (!row) { row = document.createElement('div'); row.className = 'lab-btns'; panel.appendChild(row); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lab-btn' + (o && o.primary ? ' pri' : ''); b.innerHTML = text;
      b.addEventListener('click', function () { fn(b); });
      row.appendChild(b); return b;
    };
    L.out = function (text) {
      var outs = panel.querySelector('.lab-outs:last-child');
      if (!outs) { outs = document.createElement('div'); outs.className = 'lab-outs'; panel.appendChild(outs); }
      var d = document.createElement('div'); d.className = 'lab-o'; d.innerHTML = '<small>' + text + '</small><b>–</b>';
      outs.appendChild(d);
      var b = d.querySelector('b');
      return { el: d, set: function (html, tone) { b.innerHTML = html; d.className = 'lab-o' + (tone ? ' ' + tone : ''); } };
    };
    L.say = function (html) { html = String(html); if (sayEl.innerHTML !== html) sayEl.innerHTML = html; };
    var toStage = function (ev) {
      var r = stage.getBoundingClientRect();
      return [(ev.clientX - r.left) / r.width * 800, (ev.clientY - r.top) / r.height * H];
    };
    L.point = toStage;
    var clampX = function (x) { return Math.max(0, Math.min(800, x)); };
    var clampY = function (y) { return Math.max(0, Math.min(H, y)); };

    /* ---- keyboard access for the drawing ---- */
    var kbdNotes = {};
    var interactive = function (note) {
      stage.setAttribute('role', 'group');
      kbdNotes[note] = true;
      kbdEl.hidden = false;
      kbdEl.innerHTML = '<b>' + LT.kbd + '</b> ' + Object.keys(kbdNotes).map(function (k) {
        return k === 'drag' ? LT.kbdDrag : LT.kbdClick;
      }).join(' ');
    };
    var grabs = function () { return Array.prototype.slice.call(stage.querySelectorAll('.lab-grab')); };
    var centre = function (node) {
      var r = node.getBoundingClientRect();
      return toStage({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    };
    /* labs often redraw their handles on update: give focus back to the handle in the same place */
    var refocus = function (node, idx) {
      var again = function () {
        if (node.isConnected && document.activeElement === node) return;
        if (stage.contains(document.activeElement) && document.activeElement !== stage) return;
        var g = grabs()[idx];
        if (g) g.focus({ preventScroll: true });
      };
      again(); requestAnimationFrame(again);
    };
    /* L.drag(node, fn(x, y, ev), { end, label, step, pos }) — pos() may return the handle's [x, y] */
    L.drag = function (node, fn, o) {
      o = o || {};
      node.classList.add('lab-grab');
      interactive('drag');
      if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '0');
      node.setAttribute('role', 'button');
      node.setAttribute('aria-roledescription', 'draggable');
      if (!node.getAttribute('aria-label')) {
        var txt = (node.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        node.setAttribute('aria-label', o.label || ((txt ? txt : LT.handle + ' ' + (grabs().indexOf(node) + 1)) + ': ' + LT.arrows));
      }
      node.addEventListener('pointerdown', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        if (node.setPointerCapture) node.setPointerCapture(ev.pointerId);
        node.classList.add('lab-grabbing');
        var mv = function (e) { var p = toStage(e); node._llPos = [clampX(p[0]), clampY(p[1])]; fn(node._llPos[0], node._llPos[1], e); };
        var up = function () {
          node.classList.remove('lab-grabbing');
          node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up);
          if (o.end) o.end();
        };
        node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
      });
      node.addEventListener('keydown', function (ev) {
        var step = ev.shiftKey ? 40 : (o.step || 10), dx = 0, dy = 0;
        if (ev.key === 'ArrowLeft') dx = -step; else if (ev.key === 'ArrowRight') dx = step;
        else if (ev.key === 'ArrowUp') dy = -step; else if (ev.key === 'ArrowDown') dy = step;
        else return;
        ev.preventDefault(); ev.stopPropagation();
        startMotion();
        var c = (o.pos && o.pos()) || node._llPos || centre(node);
        var idx = grabs().indexOf(node);
        var nx = clampX(c[0] + dx), ny = clampY(c[1] + dy);
        /* a tiny drag: grab at the current point (labs that keep a grab offset need it), move, release */
        fn(clampX(c[0]), clampY(c[1]), ev);
        fn(nx, ny, ev);
        if (o.end) o.end();
        /* remember where this handle is, also on the redrawn node */
        var g = node.isConnected ? node : grabs()[idx];
        if (g) g._llPos = [nx, ny];
        refocus(node, idx);
      });
    };
    /* L.click(fn(x, y, ev)) — a click / tap on empty stage space; keyboard: a focusable crosshair */
    L.click = function (fn) {
      stage.classList.add('lab-clickable');
      interactive('click');
      stage.setAttribute('tabindex', '0');
      stage.setAttribute('aria-label', label + '. ' + LT.cross);
      var cx = 400, cy = H / 2, ch = null;
      var drawCh = function () {
        if (!ch) {
          ch = document.createElementNS(SVGNS, 'g');
          ch.setAttribute('class', 'lab-cross'); ch.setAttribute('aria-hidden', 'true');
          ch.innerHTML = '<circle r="13"/><path d="M-24 0h12M12 0h12M0 -24v12M0 12v12"/>';
        }
        if (ch.parentNode !== stage || stage.lastChild !== ch) stage.appendChild(ch);
        ch.setAttribute('transform', 'translate(' + cx + ' ' + cy + ')');
      };
      stage.addEventListener('focus', drawCh);
      stage.addEventListener('keydown', function (ev) {
        if (ev.target !== stage) return;
        var step = ev.shiftKey ? 40 : 10;
        if (ev.key === 'ArrowLeft') cx -= step; else if (ev.key === 'ArrowRight') cx += step;
        else if (ev.key === 'ArrowUp') cy -= step; else if (ev.key === 'ArrowDown') cy += step;
        else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); startMotion(); fn(cx, cy, ev); drawCh(); return; }
        else return;
        ev.preventDefault(); ev.stopPropagation();
        cx = clampX(cx); cy = clampY(cy); drawCh();
      });
      /* touch fires on lift without movement (so panning the 1:1 view never adds points) */
      var down = null;
      stage.addEventListener('pointerdown', function (ev) {
        if (ev.target.closest('.lab-grab')) return;
        if (ev.pointerType === 'touch') { down = [ev.clientX, ev.clientY]; return; }
        var p = toStage(ev); fn(p[0], p[1], ev);
      });
      stage.addEventListener('pointerup', function (ev) {
        if (!down || ev.pointerType !== 'touch') return;
        var moved = Math.abs(ev.clientX - down[0]) + Math.abs(ev.clientY - down[1]);
        down = null;
        if (moved < 12) { var p = toStage(ev); fn(p[0], p[1], ev); }
      });
      stage.addEventListener('pointercancel', function () { down = null; });
    };
    L.loop = function (fn) { loops.push(fn); if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    function tick(t) {
      raf = null; if (!alive) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if (!motionOK) {
        /* one still frame, then wait for the viewer */
        if (!stillDrawn) { stillDrawn = true; loops.forEach(function (f) { f(0, t / 1000); }); }
        motionBtn.hidden = false;
        return;
      }
      if (visible) loops.forEach(function (f) { f(dt, t / 1000); });
      raf = requestAnimationFrame(tick);
    }
    L.rand = function (seed) {
      var s = (seed || 1) >>> 0;
      return function () { s = (s + 0x6D2B79F5) >>> 0; var x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    };
    L.id = function (p) { return (p || 'lab') + (++uid); };
    var io = window.IntersectionObserver ? new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) last = 0; }) : null;
    if (io) io.observe(el);
    var cleanup, ok = true;
    try { cleanup = lab.build(L); L.update(); } catch (err) { if (window.console) console.error('lab', err); el.hidden = true; ok = false; }
    el._labStop = function () {
      alive = false; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect();
      document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('lab-lock');
      if (typeof cleanup === 'function') cleanup();
    };
    return ok;
  }
  LL.renderLab = renderLab;

  /* ---------------- lesson extras ----------------
   * "Last updated" date: assets/data/lesson-dates.json ("<track>/<lessonId>": "YYYY-MM-DD"; read over http only,
   *   so file:// shows the date of a change note, if any).
   * "What changed" notes: window.LL_CHANGES from assets/js/changes.js (loaded on demand, shared by all tracks):
   *   { "<track>/<lessonId>": { date: "YYYY-MM-DD", en: ["html", ...], ja: ["html", ...] } }
   * "Explain it again, simpler": window.LL_SIMPLER from an optional <track>/simpler.js (a plain script tag in the
   *   track page, after practice.js): { lessonId: { en: ["html", ...], ja: ["html", ...] } }
   * Both data files carry their own Japanese, so they are not run through the i18n extractor (build.py JS_SKIP).
   * AI tutor (8.7, optional): a button that loads assets/js/tutor.js on first click and calls
   *   window.LLTutor.open(ctx); every lesson change calls window.LLTutor.update(ctx) if it is loaded.
   *   ctx = { track, sceneId, title, lang: 'en'|'ja', text: plain text of the lesson }. */
  var XT = {
    updated: 'Last updated',
    changed: 'What changed in {y}',
    changedSmall: 'notes on a fast-moving topic',
    simpler: 'Explain it again, simpler',
    simplerHead: 'In simpler words',
    tutor: 'AI tutor (your own key)',
    tutorTitle: 'Optional: opens a tutor that uses your own API key, kept only in this browser',
    tutorFail: 'The tutor could not be loaded. Check your connection and try again.'
  };
  var pickLang = function (o) { return o ? (isJa() && o.ja && o.ja.length ? o.ja : o.en) || [] : []; };
  var niceDate = function (d) {
    try { return new Date(d + 'T00:00:00').toLocaleDateString(isJa() ? 'ja-JP' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d; }
  };
  var plain = function (html) {
    try { return (new DOMParser().parseFromString('<p>' + String(html || '') + '</p>', 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) { return String(html || '').replace(/<[^>]*>/g, ''); }
  };
  /* the lesson as plain text, for the tutor: tag line, every caption, the code / notes panel, Go deeper facts */
  function lessonText(s, deeper) {
    var out = [plain(s.tag)];
    s.steps.forEach(function (st, k) { out.push((k + 1) + '. ' + plain(st.say)); });
    if (s.code) out.push(s.code);
    if (deeper && deeper.facts) deeper.facts.forEach(function (f) { out.push(plain(f[0]) + ': ' + plain(f[1])); });
    return out.join('\n');
  }
  /* mounts the extras around the player; returns paint(scene | null) */
  function lessonExtras(host, trackKey, deeper, check) {
    var dates = null, metaRow = document.querySelector('.scene-head .meta'), tagEl = document.getElementById('scene-tag');
    var cur = null;
    var upd = document.createElement('small');
    upd.className = 'll-upd';
    upd.hidden = true;
    if (metaRow) metaRow.insertBefore(upd, metaRow.querySelector('.ll-report'));
    var chg = document.createElement('details');
    chg.className = 'll-chg';
    chg.hidden = true;
    if (tagEl) tagEl.parentNode.insertBefore(chg, tagEl.nextSibling);
    var bar = document.createElement('section');
    bar.className = 'll-xbar';
    bar.hidden = true;
    bar.innerHTML = '<div class="ll-xtools">' +
      '<button type="button" class="ll-simp-btn" aria-expanded="false" aria-controls="ll-simple" hidden><span aria-hidden="true">☺</span> ' + XT.simpler + '<i class="ll-chev" aria-hidden="true"></i></button>' +
      (check ? '' : '<button type="button" class="ll-tutor-btn" title="' + XT.tutorTitle + '"><span aria-hidden="true">✦</span> ' + XT.tutor + '</button>') +
      '</div><div class="ll-simple" id="ll-simple" hidden></div><p class="ll-xmsg" role="status" hidden></p>';
    host.parentNode.insertBefore(bar, host.nextSibling);
    var simpBtn = bar.querySelector('.ll-simp-btn'), simpBox = bar.querySelector('.ll-simple');
    var tutorBtn = bar.querySelector('.ll-tutor-btn'), msg = bar.querySelector('.ll-xmsg');
    var setSimple = function (open) {
      simpBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      simpBox.hidden = !open;
    };
    simpBtn.addEventListener('click', function () {
      var open = simpBtn.getAttribute('aria-expanded') !== 'true';
      setSimple(open);
      store.set('ll-simpler-open', open ? 1 : 0);
    });
    chg.addEventListener('toggle', function () { store.set('ll-changes-open', chg.open ? 1 : 0); });
    var ctx = function () {
      return cur ? { track: trackKey, sceneId: cur.id, title: plain(cur.title), lang: isJa() ? 'ja' : 'en', text: lessonText(cur, deeper[cur.id]) } : null;
    };
    if (tutorBtn) tutorBtn.addEventListener('click', function () {
      msg.hidden = true;
      var go = function () { if (window.LLTutor && LLTutor.open && cur) LLTutor.open(ctx()); };
      if (window.LLTutor) { go(); return; }
      tutorBtn.disabled = true;
      loadScript(near('tutor.js'), function () { tutorBtn.disabled = false; go(); }, function () {
        tutorBtn.disabled = false;
        msg.textContent = XT.tutorFail;
        msg.hidden = false;
      });
    });
    function paint(s) {
      cur = s;
      msg.hidden = true;
      if (!s) { upd.hidden = true; chg.hidden = true; bar.hidden = true; return; }
      var key = trackKey + '/' + s.id, note = (window.LL_CHANGES || {})[key];
      var d = dates && dates[key] ? dates[key] : '';
      if (note && note.date && note.date > d) d = note.date;
      upd.hidden = !d;
      upd.innerHTML = d ? XT.updated + ' <time datetime="' + d + '">' + niceDate(d) + '</time>' : '';
      var lines = pickLang(note);
      chg.hidden = !lines.length;
      if (lines.length) {
        var y = String(note.date || '').slice(0, 4) || String(new Date().getFullYear());
        chg.innerHTML = '<summary><span class="ll-chg-t">' + XT.changed.replace('{y}', y) + '</span><small>' + XT.changedSmall + '</small><i class="ll-chev" aria-hidden="true"></i></summary>' +
          '<ul>' + lines.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
        chg.open = !!store.get('ll-changes-open', 0);
      } else chg.innerHTML = '';
      var simple = pickLang((window.LL_SIMPLER || {})[s.id]);
      simpBtn.hidden = !simple.length;
      simpBox.innerHTML = simple.length ? '<p class="ll-simple-h">' + XT.simplerHead + '</p>' + simple.map(function (x) { return '<p>' + x + '</p>'; }).join('') : '';
      setSimple(!!simple.length && !!store.get('ll-simpler-open', 0));
      bar.hidden = !simple.length && !tutorBtn;
      if (window.LLTutor && LLTutor.update) { try { LLTutor.update(ctx()); } catch (e) { /* the tutor's own problem */ } }
    }
    if (!window.LL_CHANGES) loadScript(near('changes.js'), function () { if (cur) paint(cur); });
    if (!check && location.protocol !== 'file:' && window.fetch) {
      fetch(near('../../../../assets/data/lesson-dates.json')).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j) { dates = j; if (cur) paint(cur); } }).catch(function () { /* no date */ });
    }
    return paint;
  }

  LL.mountTrack = function (cfg) {
    var core = cfg.scenes.map(function (s) { s.level = lvKey(s.level); return s; });
    var adv = (window.LL_ADVANCED || []).map(function (s) { s.level = lvKey(s.level || 'adv'); return s; });
    var more = (window.LL_MORE || []).map(function (s) { s.level = lvKey(s.level || 'mid'); return s; });
    /* stable sort by level, keeping file order inside a level */
    var scenes = core.concat(adv, more).map(function (s, k) { return { s: s, k: k }; })
      .sort(function (x, y) { return lvIndex(x.s.level) - lvIndex(y.s.level) || x.k - y.k; })
      .map(function (x) { return x.s; });
    var multi = more.length > 0;
    var deeper = window.LL_DEEPER || {};
    var practice = window.LL_PRACTICE || {};
    var track = window.LL_TRACK || null;
    var labs = window.LL_LABS || {};
    var hasLab = function (id) { return Object.prototype.hasOwnProperty.call(labs, id) && labs[id] && typeof labs[id].build === 'function'; };
    var list = document.getElementById('scene-list');
    var host = document.getElementById('player');
    var dp = document.createElement('section');
    dp.className = 'deeper';
    dp.hidden = true;
    host.parentNode.insertBefore(dp, host.nextSibling);
    var pr = document.createElement('section');
    pr.className = 'practice';
    pr.hidden = true;
    host.parentNode.insertBefore(pr, dp);
    var resEl = document.createElement('section');
    resEl.className = 'resource';
    resEl.hidden = true;
    host.parentNode.insertBefore(resEl, host);
    /* spaced review banner (shown when questions of this track are due) */
    var rv = document.createElement('section');
    rv.className = 'rv-banner';
    rv.hidden = true;
    host.parentNode.insertBefore(rv, pr);
    /* live lab (window.LL_LABS from <track>/labs.js): between the player and the practice cards */
    var labEl = document.createElement('section');
    labEl.className = 'labwrap';
    labEl.setAttribute('aria-label', LT.badge);
    labEl.hidden = true;
    host.parentNode.insertBefore(labEl, pr);
    /* "Report a mistake" link beside the lesson's meta line; its address is filled in when used */
    var cur = { id: '', title: '' };
    var report = document.createElement('a');
    report.className = 'll-report';
    report.target = '_blank';
    report.rel = 'noopener';
    report.href = 'https://github.com/rajshah191295/LearnWithRK/issues/new';
    report.title = 'Opens a GitHub issue with this lesson and step filled in';
    report.innerHTML = '<span aria-hidden="true">⚑</span> Report a mistake';
    var metaRow = document.querySelector('.scene-head .meta');
    if (metaRow) metaRow.appendChild(report);
    else { var h1 = document.getElementById('scene-title'); if (h1) h1.parentNode.insertBefore(report, h1.nextSibling); }
    var fillReport = function () {
      var step = player && player.i >= 0 ? player.i + 1 : 0;
      var here = location.protocol === 'file:' ? SITE + 'courses/live-learning/' + trackKey + '/index.html' : location.href.split('#')[0];
      report.href = ISSUE.url({
        track: trackKey, trackTitle: cfg.title, id: cur.id, title: cur.title,
        step: player ? (step || '-') + ' / ' + player.n : '-',
        lang: document.documentElement.lang || 'en',
        page: here + '#' + cur.id + (step ? '/' + step : '')
      });
    };
    ['mousedown', 'focus', 'touchstart', 'click'].forEach(function (ev) { report.addEventListener(ev, fillReport, { passive: true }); });
    var hint = document.querySelector('.kbd-hint');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var player = null, speed = 1;

    var side = document.querySelector('.side-h small');
    if (side) {
      side.textContent = side.textContent.replace(/\d+/, scenes.length);
      if (cfg.lang && LANGS[cfg.lang]) side.textContent = side.textContent.replace(/·\s*[^·]*$/, '· ' + LANGS[cfg.lang].label);
    }

    /* progress: which lessons this viewer has watched to the end, and which quizzes they passed */
    var parts0 = location.pathname.replace(/\\/g, '/').split('/');
    var trackKey = parts0[parts0.length - 2] || 'track';
    var watchedAll = store.get('ll-watched', {});
    var watched = watchedAll[trackKey] || [];
    var mastered = (store.get('ll-mastered', {})[trackKey]) || [];
    var totals = store.get('ll-total', {});
    totals[trackKey] = scenes.length;
    store.set('ll-total', totals);
    var extras = lessonExtras(host, trackKey, deeper, /[?&]llcheck\b/.test(location.search));
    var sideH = document.querySelector('.side-h');
    var meter = document.createElement('div');
    meter.className = 'side-prog';
    if (sideH) sideH.appendChild(meter);
    function paintProgress() {
      var done = scenes.filter(function (s) { return watched.indexOf(s.id) !== -1; }).length;
      var stars = scenes.filter(function (s) { return mastered.indexOf(s.id) !== -1; }).length;
      meter.innerHTML = '<div class="sp-bar"><i style="width:' + (done / scenes.length * 100) + '%"></i></div><small>' + done + ' / ' + scenes.length + ' watched</small>' +
        (stars ? '<small class="sp-star">★ ' + stars + ' mastered</small>' : '');
      list.querySelectorAll('a[data-id]').forEach(function (a) {
        a.classList.toggle('done', watched.indexOf(a.dataset.id) !== -1);
        a.classList.toggle('mastered', mastered.indexOf(a.dataset.id) !== -1);
      });
    }
    function markWatched(id) {
      if (watched.indexOf(id) !== -1) return;
      watched.push(id);
      watchedAll = store.get('ll-watched', {});
      watchedAll[trackKey] = watched;
      store.set('ll-watched', watchedAll);
      if (window.RK && RK.log) RK.log('l');
      paintProgress();
    }
    function markMastered(id) {
      if (mastered.indexOf(id) === -1) mastered.push(id);
      var all = store.get('ll-mastered', {});
      all[trackKey] = mastered;
      store.set('ll-mastered', all);
      markWatched(id);
      paintProgress();
    }

    list.innerHTML = scenes.map(function (s, k) {
      var prevLv = k ? scenes[k - 1].level : null;
      var isCore = s.level === 'core';
      var head = '';
      if (s.level !== prevLv && (multi || !isCore)) head = '<div class="side-sec lv-' + s.level + '"><span>' + lvLabel(s.level) + '</span></div>';
      if (isCore && s.section && (k === 0 || scenes[k - 1].section !== s.section)) head += '<div class="side-sec sec2"><span>' + s.section + '</span></div>';
      return head + '<a href="#' + s.id + '" data-id="' + s.id + '"' + (!isCore ? ' class="adv lv-' + s.level + '"' : '') + '><span class="num">' + String(k + 1).padStart(2, '0') +
        '</span><span class="nm"><b>' + s.title + '</b><small>' + s.pillar + (hasLab(s.id) ? ' <em class="lab-tag">' + LT.badge + '</em>' : '') + '</small></span><i class="tick" aria-hidden="true"></i></a>';
    }).join('') + (track ? '<div class="side-sec lv-res"><span>Track resources</span></div>' + RES.filter(function (r) { return track[r.id]; }).map(function (r) {
      return '<a href="#' + r.id + '" data-res="' + r.id + '" class="res"><span class="num">' + (r.id === 'cheatsheet' ? '≡' : '⚑') +
        '</span><span class="nm"><b>' + r.title + '</b><small>' + r.small + '</small></span></a>';
    }).join('') : '');
    paintProgress();

    /* ---- spaced review ---- */
    function dueHere(onlyId) {
      return REVIEW.due(trackKey).filter(function (it) {
        var p = practice[it.id];
        return (!onlyId || it.id === onlyId) && p && p.quiz && p.quiz[it.q];
      });
    }
    function paintReview(inReview) {
      var n = inReview ? 0 : dueHere().length;
      rv.hidden = !n;
      if (!n) { rv.innerHTML = ''; return; }
      rv.innerHTML = '<span class="rv-ic" aria-hidden="true">↻</span><span class="rv-t"><b>Spaced review</b><small>' +
        (n === 1 ? 'One question from an earlier quiz is due for review' : '{n} questions from earlier quizzes are due for review').replace('{n}', n) +
        '</small></span><a class="rv-go" href="#review">Start review</a>';
    }
    function backHref() {
      var last = store.get('ll-last', {});
      return '#' + (last && last.t === trackKey && last.id ? last.id : scenes[0].id);
    }
    function showReview(onlyId) {
      var items = dueHere(onlyId);
      if (onlyId && !items.length) items = dueHere();
      if (player) { speed = player.speed; player.destroy(); player = null; }
      host.hidden = true; dp.hidden = true; pr.hidden = true; if (hint) hint.hidden = true;
      renderLab(labEl, null);
      document.documentElement.classList.remove('ll-cs');
      resEl.hidden = false;
      paintReview(true);
      cur = { id: 'review', title: 'Spaced review' };
      extras(null);
      document.getElementById('scene-title').textContent = 'Spaced review';
      document.getElementById('scene-tag').innerHTML = cfg.title + ' · ' + 'Questions you missed come back after 1, 3 and 7 days';
      document.getElementById('scene-pillar').textContent = 'Review';
      var lv = document.getElementById('scene-level'); if (lv) lv.hidden = true;
      document.getElementById('scene-count').textContent = '';
      document.title = 'Spaced review' + ' · ' + cfg.title + ' · Live Learning';
      list.querySelectorAll('a').forEach(function (a) { a.classList.remove('on'); });
      pager('prev-scene', { id: backHref().slice(1), title: QT.back }, '← Previous');
      pager('next-scene', null, '');
      window.scrollTo(0, 0);
      if (!items.length) {
        resEl.innerHTML = '<div class="pr-card rv-empty"><p>Nothing is due right now. Questions you miss in a quiz come back here after a day.</p>' +
          '<a class="rv-go" href="' + backHref() + '">' + QT.back + '</a></div>';
        return;
      }
      var byId = {};
      scenes.forEach(function (sc) { byId[sc.id] = sc; });
      var n = items.length, right = 0, answered = 0;
      resEl.innerHTML = '<div class="pr-card pr-quiz rv-quiz"><div class="pr-h"><span class="pr-ic">↻</span><b>Spaced review</b><small>' +
        n + ' questions</small></div>' +
        items.map(function (it, k) {
          var q = practice[it.id].quiz[it.q], sc = byId[it.id];
          return '<div class="pq" data-k="' + k + '"><p class="rv-from"><a href="#' + it.id + '">' + (sc ? sc.title : it.id) + '</a></p>' +
            '<p class="pq-q"><span>' + (k + 1) + '.</span> ' + q.q + '</p><div class="pq-o">' +
            optionButtons(q, it.id + ':' + it.q) +
            '</div><div class="pq-why" hidden></div></div>';
        }).join('') + '<div class="pq-score" hidden></div></div>';
      a11yCards(resEl);
      var score = resEl.querySelector('.pq-score'), live = resEl.querySelector('.pq-live');
      resEl.querySelectorAll('.pq').forEach(function (box) {
        var it = items[+box.dataset.k], q = practice[it.id].quiz[it.q];
        box.addEventListener('click', function (e) {
          var b = e.target.closest('button[data-o]');
          if (!b || box.classList.contains('answered')) return;
          var ok = +b.dataset.o === q.a;
          box.classList.add('answered', ok ? 'ok' : 'bad');
          b.classList.add(ok ? 'right' : 'wrong');
          box.querySelector('button[data-o="' + q.a + '"]').classList.add('right');
          var why = box.querySelector('.pq-why');
          why.innerHTML = (ok ? QT.ok : QT.no) + (q.why || '');
          why.hidden = false;
          live.textContent = why.textContent;
          REVIEW.answer(trackKey, it.id, it.q, ok);
          answered++; if (ok) right++;
          if (answered === n) {
            score.hidden = false;
            score.innerHTML = '<b>' + right + ' / ' + n + QT.score + '<small>' + (right === n ? QT.rvAll : QT.rvSome) +
              '</small><a class="pq-retry" href="' + backHref() + '">' + QT.back + '</a>';
            live.textContent = why.textContent + ' ' + score.textContent;
          }
        });
      });
    }

    function pager(id, s, label) {
      var el = document.getElementById(id);
      if (!s) { el.classList.add('none'); el.removeAttribute('href'); el.innerHTML = ''; return; }
      el.classList.remove('none');
      el.href = '#' + s.id;
      el.innerHTML = '<small>' + label + '</small><b>' + s.title + '</b>';
    }

    function showResource(id) {
      var r = RES.filter(function (x) { return x.id === id; })[0];
      if (player) { speed = player.speed; player.destroy(); player = null; }
      host.hidden = true; dp.hidden = true; pr.hidden = true; if (hint) hint.hidden = true;
      renderLab(labEl, null);
      resEl.hidden = false;
      renderResource(resEl, id, track);
      paintReview(false);
      cur = { id: id, title: r.title };
      extras(null);
      document.documentElement.classList.toggle('ll-cs', id === 'cheatsheet');
      if (id === 'cheatsheet') {
        var canon = SITE + 'courses/live-learning/' + trackKey + '/index.html#cheatsheet';
        resEl.insertAdjacentHTML('afterbegin',
          '<div class="cs-print-h"><b>' + cfg.title + ' · ' + r.title + '</b><span>' + canon + '</span></div>' +
          '<div class="cs-tools"><button type="button" class="cs-print"><span aria-hidden="true">⎙</span> Print / save as PDF</button></div>');
        resEl.querySelector('.cs-print').addEventListener('click', function () { window.print(); });
      }
      document.getElementById('scene-title').textContent = r.title;
      document.getElementById('scene-tag').innerHTML = cfg.title + ' · ' + r.small;
      document.getElementById('scene-pillar').textContent = 'Track resources';
      var lv = document.getElementById('scene-level'); if (lv) lv.hidden = true;
      document.getElementById('scene-count').textContent = '';
      document.title = r.title + ' · ' + cfg.title + ' · Live Learning';
      list.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.dataset.res === id); });
      pager('prev-scene', scenes[scenes.length - 1], '← Previous');
      pager('next-scene', null, '');
      window.scrollTo(0, 0);
    }

    function load() {
      /* hash format: #scene-id  or  #scene-id/N  (opens paused on step N, 1-based) */
      var parts = location.hash.slice(1).split('/');
      /* #review, #review/<lessonId> or #<lessonId>?review open the spaced review */
      var hasReviewScene = scenes.some(function (x) { return x.id === 'review'; });
      if (parts[0] === 'review' && !hasReviewScene) { showReview(parts[1]); return; }
      var rq = /^(.+?)[?&]review$/.exec(location.hash.slice(1));
      if (rq) { showReview(rq[1]); return; }
      document.documentElement.classList.remove('ll-cs');
      if (track && track[parts[0]] && RES.some(function (r) { return r.id === parts[0]; })) { showResource(parts[0]); return; }
      host.hidden = false; resEl.hidden = true; if (hint) hint.hidden = false;
      var idx = -1, startStep = parseInt(parts[1], 10);
      scenes.forEach(function (s, k) { if (s.id === parts[0]) idx = k; });
      if (idx < 0) idx = 0;
      var s = scenes[idx];
      if (player) { speed = player.speed; player.destroy(); }
      document.getElementById('scene-title').textContent = s.title;
      document.getElementById('scene-tag').innerHTML = s.tag;
      document.getElementById('scene-pillar').textContent = s.pillar;
      var lv = document.getElementById('scene-level');
      if (!lv) {
        lv = document.createElement('span');
        lv.id = 'scene-level';
        lv.className = 'pill lvl';
        var pill = document.getElementById('scene-pillar');
        pill.parentNode.insertBefore(lv, pill.nextSibling);
      }
      lv.textContent = s.level === 'core' ? '' : lvLabel(s.level);
      lv.className = 'pill lvl lv-' + s.level;
      lv.hidden = s.level === 'core';
      renderPractice(pr, practice[s.id], function () { markMastered(s.id); }, trackKey + '/' + s.id);
      renderDeeper(dp, deeper[s.id]);
      renderLab(labEl, hasLab(s.id) ? labs[s.id] : null);
      paintReview(false);
      cur = { id: s.id, title: s.title };
      extras(s);
      document.getElementById('scene-count').textContent = (idx + 1) + ' of ' + scenes.length;
      document.title = s.title + ' · ' + cfg.title + ' · Live Learning';
      list.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.dataset.id === s.id); });
      pager('prev-scene', scenes[idx - 1], '← Previous');
      if (scenes[idx + 1] || !track) pager('next-scene', scenes[idx + 1], 'Next →');
      else pager('next-scene', { id: track.cheatsheet ? 'cheatsheet' : 'project', title: track.cheatsheet ? 'Cheat sheet' : 'Mini project' }, 'Next →');
      var deep = startStep >= 1;
      store.set('ll-last', { t: trackKey, id: s.id, title: s.title, track: cfg.title, n: idx + 1, of: scenes.length });
      player = new Player(host, s, {
        autoplay: !reduce && !deep, speed: speed, lang: cfg.lang,
        onDone: function () { markWatched(s.id); }
      });
      if (deep) { player.pause(); player.jump(startStep - 1); }
    }

    window.addEventListener('hashchange', load);
    document.addEventListener('keydown', function (e) {
      if (!player || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      /* keys inside a lab belong to the lab's controls */
      if (e.target.closest && e.target.closest('.labwrap')) return;
      if (e.code === 'Space') {
        if (e.target.closest && e.target.closest('button, a, summary, [role="button"], [role="radio"], [role="tab"], [contenteditable]')) return;
        e.preventDefault();
        player.toggle();
      } else if (e.key === 'ArrowRight') player.next();
      else if (e.key === 'ArrowLeft') player.prev();
      else if (e.key === 'r' || e.key === 'R') player.restart();
      else if (e.key === 'f' || e.key === 'F') player.fullscreen();
      else if (e.key === 'Escape') player.exitPseudo();
    });
    load();
    if (/[?&]llcheck\b/.test(location.search)) selfCheck(scenes);
    if (/[?&]labcheck\b/.test(location.search)) labCheck(scenes, labs);
  };

  /* ?labcheck — build every live lab off-screen and report errors into <pre id="labcheck">;
     keys of LL_LABS that match no lesson are listed as "orphan". */
  function labCheck(scenes, labs) {
    var out = [], box = document.createElement('section');
    box.style.cssText = 'position:absolute;left:-9999px;top:0;width:1100px';
    document.body.appendChild(box);
    var ids = {};
    scenes.forEach(function (s) { ids[s.id] = 1; });
    Object.keys(labs).forEach(function (id) {
      var err = '', orig = window.console && console.error;
      if (orig) console.error = function () { err = err || Array.prototype.map.call(arguments, function (a) { return a && a.message ? a.message : String(a); }).join(' '); };
      var ok = false;
      try { ok = renderLab(box, labs[id]); } catch (e) { err = e.message; }
      if (orig) console.error = orig;
      var n = box.querySelectorAll('.lab-stage svg *').length, c = box.querySelectorAll('.lab-panel input, .lab-panel button').length;
      renderLab(box, null);
      out.push((!ids[id] ? 'orphan ' : ok && !err ? 'ok   ' : 'FAIL ') + id + ' svg=' + n + ' controls=' + c + (err ? '  <<' + err + '>>' : ''));
    });
    var pre = document.createElement('pre'); pre.id = 'labcheck';
    pre.textContent = 'LABCHECK-BEGIN\n' + out.join('\n') + '\nLABCHECK-END';
    document.body.appendChild(pre);
  }

  /* ?llcheck — play every step of every lesson off-screen and report errors / missing ids
     into <pre id="llcheck"> (used by headless Chrome: --dump-dom). */
  /* Visible stage text cut off by its box (overflow hidden, text wider than the box): the usual
     symptom of a label that fits in English but not in Japanese. */
  /* true when some text inside el runs past its inner (padding-box) edge, i.e. is really cut off */
  function textOut(el, cs) {
    var r = el.getBoundingClientRect(), k = r.width / (el.offsetWidth || 1) || 1;
    var left = r.left + parseFloat(cs.borderLeftWidth) * k, right = r.right - parseFloat(cs.borderRightWidth) * k;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange(), n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      rg.selectNodeContents(n);
      var t = rg.getBoundingClientRect();
      if (t.width && (t.right > right + 1.5 * k || t.left < left - 1.5 * k)) return true;
    }
    return false;
  }
  function clipped(root, seen) {
    [].forEach.call(root.querySelectorAll('.stage *'), function (el) {
      if (el.closest('.hidden') || !el.textContent.trim()) return;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.opacity === '0' || !el.clientWidth || (cs.overflowX !== 'hidden' && cs.overflowX !== 'clip')) return;
      if (el.scrollWidth > el.clientWidth + 2 && textOut(el, cs)) seen[el.id || ((el.parentNode.closest('[id]') || {}).id || '') + '>' + ((el.className + '').split(' ')[0] || el.tagName.toLowerCase())] = 1;
    });
  }
  function selfCheck(scenes) {
    var out = [], box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:-9999px;top:0;width:900px';
    document.body.appendChild(box);
    var practice = window.LL_PRACTICE || {}, deeper = window.LL_DEEPER || {};
    var ids = Object.create(null);
    scenes.forEach(function (s) {
      var errs = [], warns = [];
      if (ids[s.id]) errs.push('duplicate id'); ids[s.id] = 1;
      LL.missing = [];
      try {
        var h = document.createElement('div'); box.appendChild(h);
        var pl = new Player(h, s, { autoplay: false });
        var clip = Object.create(null);
        for (var k = 0; k < s.steps.length; k++) { pl.next(); pl.flushTimers(); pl.flushTimers(); clipped(h, clip); }
        pl.jump(s.steps.length - 1);
        s.steps.forEach(function (st, k) {
          [].concat(st.line === undefined ? [] : st.line).forEach(function (l) { if (l >= s.code.split('\n').length) errs.push('step ' + (k + 1) + ' line ' + l + ' out of range'); });
        });
        pl.destroy();
      } catch (e) { errs.push('ERROR ' + e.message); }
      var cl = Object.keys(clip || {});
      if (cl.length) warns.push('clipped text: ' + cl.slice(0, 6).join(' ') + (cl.length > 6 ? ' +' + (cl.length - 6) : ''));
      var miss = LL.missing.filter(function (v, i, a) { return a.indexOf(v) === i; });
      if (miss.length) warns.push('missing ids: ' + miss.join(' '));
      var pr = practice[s.id];
      if (pr && pr.quiz) pr.quiz.forEach(function (q, i) { if (!(q.a >= 0 && q.a < q.o.length)) errs.push('quiz ' + (i + 1) + ' bad answer index'); });
      if (pr && pr.tryit && pr.tryit.checks) {
        if (!pr.tryit.solution) errs.push('tryit checks without solution');
        else runChecks(pr.tryit.checks, pr.tryit.lang || 'python', pr.tryit.solution).forEach(function (r, i) { if (!r.ok) errs.push('tryit solution fails check ' + (i + 1)); });
      }
      out.push((errs.length ? 'FAIL ' : warns.length ? 'warn ' : 'ok   ') + s.level + ' ' + s.id + ' steps=' + s.steps.length +
        ' deeper=' + (deeper[s.id] ? 'y' : 'n') + ' quiz=' + (pr && pr.quiz ? pr.quiz.length : 0) + ' try=' + (pr && pr.tryit ? 'y' : 'n') +
        (errs.concat(warns).length ? '  <<' + errs.concat(warns).join('; ') + '>>' : ''));
    });
    LL.missing = null;
    var pre = document.createElement('pre'); pre.id = 'llcheck';
    pre.textContent = 'LLCHECK-BEGIN\n' + out.join('\n') + '\nLLCHECK-END';
    document.body.appendChild(pre);
  }
})();
