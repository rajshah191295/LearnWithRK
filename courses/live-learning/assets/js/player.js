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
          '<div class="caption" aria-live="polite"><span class="cap-step"></span><span class="cap-text"></span></div>' +
          '<div class="controls">' +
            '<button class="cbtn" data-act="prev" title="Previous step (←)" aria-label="Previous step">' + ICON.prev + '</button>' +
            '<button class="cbtn primary" data-act="toggle" title="Play / pause (Space)" aria-label="Play or pause"></button>' +
            '<button class="cbtn" data-act="next" title="Next step (→)" aria-label="Next step">' + ICON.next + '</button>' +
            '<button class="cbtn" data-act="restart" title="Restart (R)" aria-label="Restart">' + ICON.restart + '</button>' +
            '<div class="dots"></div>' +
            '<div class="speed" role="group" aria-label="Speed">' +
              '<button data-spd="0.5">0.5×</button><button data-spd="1">1×</button><button data-spd="2">2×</button>' +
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
    this.render();
    if (opts.autoplay !== false) this.play(); else this.updateUI();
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
    this.host.querySelectorAll('[data-spd]').forEach(function (b) { b.classList.toggle('on', +b.dataset.spd === s); });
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
    var lines = st && st.line !== undefined ? [].concat(st.line) : [];
    this.lineEls.forEach(function (el, k) { el.classList.toggle('on', lines.indexOf(k) !== -1); });
    if (lines.length) {
      var el = this.lineEls[lines[0]], pre = this.codeEl;
      if (el && (el.offsetTop < pre.scrollTop || el.offsetTop + el.offsetHeight > pre.scrollTop + pre.clientHeight)) {
        pre.scrollTo({ top: Math.max(0, el.offsetTop - pre.clientHeight / 3), behavior: 'smooth' });
      }
    }
    this.dotEls.forEach(function (d, k) {
      d.classList.toggle('on', k === self.i);
      d.classList.toggle('done', k < self.i);
    });
    this.toggleBtn.innerHTML = this.playing ? ICON.pause : ICON.play;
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
   *   tryit: { task: 'html', hint: 'html', solution: 'code', lang: 'python' } } } */
  function renderPractice(el, pr, onPass) {
    if (!pr || (!pr.quiz && !pr.tryit)) { el.hidden = true; el.innerHTML = ''; return; }
    var html = '<div class="pr-grid">';
    if (pr.quiz && pr.quiz.length) {
      html += '<div class="pr-card pr-quiz"><div class="pr-h"><span class="pr-ic">?</span><b>Check yourself</b><small>' +
        pr.quiz.length + ' questions</small></div>' +
        pr.quiz.map(function (q, qi) {
          return '<div class="pq" data-q="' + qi + '"><p class="pq-q"><span>' + (qi + 1) + '.</span> ' + q.q + '</p><div class="pq-o">' +
            q.o.map(function (o, oi) { return '<button type="button" data-o="' + oi + '">' + o + '</button>'; }).join('') +
            '</div><div class="pq-why" hidden></div></div>';
        }).join('') +
        '<div class="pq-score" hidden></div></div>';
    }
    if (pr.tryit) {
      var t = pr.tryit, lang = t.lang || 'python';
      html += '<div class="pr-card pr-try"><div class="pr-h"><span class="pr-ic">✎</span><b>Try it</b><small>hands-on</small></div>' +
        '<div class="pt-task">' + t.task + '</div>' +
        (t.hint ? '<details class="pt-d"><summary>Hint</summary><div>' + t.hint + '</div></details>' : '') +
        (t.solution ? '<details class="pt-d"><summary>Show solution</summary><pre class="pt-code" data-lang="' + lang + '">' +
          t.solution.split('\n').map(function (l) { return '<span class="ln">' + (LL.hl(l, lang) || ' ') + '</span>'; }).join('') +
          '</pre></details>' : '') + '</div>';
    }
    el.innerHTML = html + '</div>';
    el.hidden = false;
    if (!pr.quiz) return;
    var right = 0, answered = 0, n = pr.quiz.length;
    var score = el.querySelector('.pq-score');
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
        why.innerHTML = (ok ? '<b class="pq-ok">✓ Correct.</b> ' : '<b class="pq-no">✗ Not quite.</b> ') + (q.why || '');
        why.hidden = false;
        answered++; if (ok) right++;
        if (answered === n) {
          score.hidden = false;
          score.innerHTML = '<b>' + right + ' / ' + n + ' correct</b>' +
            (right === n ? '<span>Lesson mastered ★</span>' : '<button type="button" class="pq-retry">Try again</button>');
          if (right === n && onPass) onPass();
          var rb = score.querySelector('.pq-retry');
          if (rb) rb.addEventListener('click', function () { renderPractice(el, pr, onPass); });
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
        (p.stretch && p.stretch.length ? '<div class="pj-card"><h3>Stretch goals</h3><ul>' + p.stretch.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' : '') +
        '</div>';
    }
    el.innerHTML = html;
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
    var hint = document.querySelector('.kbd-hint');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var player = null, speed = 1;

    var side = document.querySelector('.side-h small');
    if (side) side.textContent = side.textContent.replace(/\d+/, scenes.length);

    /* progress: which lessons this viewer has watched to the end, and which quizzes they passed */
    var parts0 = location.pathname.replace(/\\/g, '/').split('/');
    var trackKey = parts0[parts0.length - 2] || 'track';
    var watchedAll = store.get('ll-watched', {});
    var watched = watchedAll[trackKey] || [];
    var mastered = (store.get('ll-mastered', {})[trackKey]) || [];
    var totals = store.get('ll-total', {});
    totals[trackKey] = scenes.length;
    store.set('ll-total', totals);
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
        '</span><span class="nm"><b>' + s.title + '</b><small>' + s.pillar + '</small></span><i class="tick" aria-hidden="true"></i></a>';
    }).join('') + (track ? '<div class="side-sec lv-res"><span>Track resources</span></div>' + RES.filter(function (r) { return track[r.id]; }).map(function (r) {
      return '<a href="#' + r.id + '" data-res="' + r.id + '" class="res"><span class="num">' + (r.id === 'cheatsheet' ? '≡' : '⚑') +
        '</span><span class="nm"><b>' + r.title + '</b><small>' + r.small + '</small></span></a>';
    }).join('') : '');
    paintProgress();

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
      resEl.hidden = false;
      renderResource(resEl, id, track);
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
      renderPractice(pr, practice[s.id], function () { markMastered(s.id); });
      renderDeeper(dp, deeper[s.id]);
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
      if (e.code === 'Space') {
        if (e.target.closest && e.target.closest('button, a')) return;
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
  };

  /* ?llcheck — play every step of every lesson off-screen and report errors / missing ids
     into <pre id="llcheck"> (used by headless Chrome: --dump-dom). */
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
        for (var k = 0; k < s.steps.length; k++) { pl.next(); pl.flushTimers(); pl.flushTimers(); }
        pl.jump(s.steps.length - 1);
        s.steps.forEach(function (st, k) {
          [].concat(st.line === undefined ? [] : st.line).forEach(function (l) { if (l >= s.code.split('\n').length) errs.push('step ' + (k + 1) + ' line ' + l + ' out of range'); });
        });
        pl.destroy();
      } catch (e) { errs.push('ERROR ' + e.message); }
      var miss = LL.missing.filter(function (v, i, a) { return a.indexOf(v) === i; });
      if (miss.length) warns.push('missing ids: ' + miss.join(' '));
      var pr = practice[s.id];
      if (pr && pr.quiz) pr.quiz.forEach(function (q, i) { if (!(q.a >= 0 && q.a < q.o.length)) errs.push('quiz ' + (i + 1) + ' bad answer index'); });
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
