/* Philosophy track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- small local drawing kit (theme-aware: colours via CSS variables) ---- */
  function kit(L) {
    var k = {};
    k.el = function (tag, a, p, st) { var e = L.svg(tag, a || {}, p == null ? undefined : p); if (st) e.setAttribute('style', st); return e; };
    k.g = function (p) { return L.svg('g', {}, p); };
    k.t = function (x, y, s, o) {
      o = o || {};
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'font-size': o.s || 15, 'font-weight': o.w || 400 }, o.p);
      e.textContent = s;
      if (o.f) e.style.fill = o.f; else if (o.dim) e.style.fill = 'var(--muted)';
      return e;
    };
    k.wrap = function (e, s, max, lh) {
      while (e.firstChild) e.removeChild(e.firstChild);
      var words = String(s).split(' '), line = '', lines = [];
      words.forEach(function (w) { if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); });
      if (line) lines.push(line);
      lines.forEach(function (ln, i) { var ts = L.svg('tspan', { x: e.getAttribute('x'), dy: i ? (lh || 20) : 0 }, e); ts.textContent = ln; });
      return lines.length;
    };
    k.box = function (x, y, w, h, o, p) {
      o = o || {};
      return k.el('rect', { x: x, y: y, width: w, height: h, rx: o.rx === undefined ? 10 : o.rx }, p,
        'fill:' + (o.fill || 'var(--surface)') + ';stroke:' + (o.stroke || 'var(--line)') + ';stroke-width:' + (o.sw || 1.5) + (o.op !== undefined ? ';fill-opacity:' + o.op : ''));
    };
    k.line = function (x1, y1, x2, y2, col, w, p, dash) {
      return k.el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'stroke-width': w || 2, 'stroke-dasharray': dash || '' }, p, 'stroke:' + (col || 'var(--line-strong)'));
    };
    k.clear = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
    k.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    k.pct = function (v) { return Math.round(v * 100) + '%'; };
    /* simple line chart frame: returns {sx, sy, g} */
    k.chart = function (x, y, w, h, xmax, ymax, xl, yl) {
      var g = k.g();
      k.line(x, y + h, x + w, y + h, 'var(--muted)', 1.5, g);
      k.line(x, y, x, y + h, 'var(--muted)', 1.5, g);
      if (xl) k.t(x + w, y + h + 22, xl, { a: 'end', dim: 1, s: 14, p: g });
      if (yl) k.t(x + 6, y - 8, yl, { dim: 1, s: 14, p: g });
      return { g: g, sx: function (v) { return x + v / xmax * w; }, sy: function (v) { return y + h - v / ymax * h; } };
    };
    return k;
  }
  var C = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };
  /* ======================= Eastern philosophy: Middle Way + wu wei ======================= */
  LABS['eastern-philosophy'] = {
    title: '中道を見つけ、水のように流れる',
    goal: '中道：贅沢と厳しい断食の間でスライドさせます。無為：岩をドラッグ（またはスライダーを操作）して、岩を回り込む水と、力ずくで押し通す力を比べましょう。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var mode = L.select({ label: '考え方', options: [['mid', '中道'], ['wu', '無為（道教）']], value: 'mid' });
      var life = L.slider({ label: '生き方', min: 0, max: 100, step: 1, value: 15, fmt: function (v) { return v < 35 ? '快楽' : v > 65 ? '苦行' : 'middle'; } });
      var force = L.check({ label: '無為モード：力ずくで突き進む', value: false });
      var oA = L.out('バランス'), oB = L.out('メモ');
      var midG = k.g(), wuG = k.g();
      /* --- Middle Way --- */
      var ch = k.chart(60, 40, 680, 150, 100, 1, '', '明晰さ／幸福感（イメージ）');
      midG.appendChild(ch.g);
      var curve = ''; for (var x = 0; x <= 100; x += 2) curve += (curve ? 'L' : 'M') + ch.sx(x).toFixed(1) + ' ' + ch.sy(Math.exp(-Math.pow((x - 50) / 22, 2))).toFixed(1);
      k.el('path', { d: curve, fill: 'none', 'stroke-width': 3 }, midG, 'stroke:' + C.amber);
      k.t(60, 212, '耽溺：宮殿の贅沢', { s: 14, w: 700, p: midG, f: C.purple });
      k.t(400, 212, '中道', { a: 'middle', s: 14, w: 700, p: midG, f: C.green });
      k.t(740, 212, '苦行：厳しい断食', { a: 'end', s: 14, w: 700, p: midG, f: C.red });
      var mk = k.el('circle', { r: 11 }, midG, 'fill:' + C.red + ';stroke:var(--surface);stroke-width:3');
      var truths = [['1 苦', 'dukkha', '症状'], ['2 その原因', '渇愛 · タンハー', '原因'], ['3 滅することができる', 'nirodha', '治癒'], ['4 八正道', 'そこへ至る道', '治療']];
      truths.forEach(function (t, i) {
        var x = 30 + i * 188;
        k.box(x, 236, 176, 76, { rx: 12 }, midG);
        k.t(x + 88, 260, t[0], { a: 'middle', s: 15, w: 800, p: midG });
        k.t(x + 88, 280, t[1], { a: 'middle', s: 13.5, p: midG, dim: 1 });
        k.t(x + 88, 300, '(' + t[2] + ')', { a: 'middle', s: 13.5, p: midG, f: C.teal });
      });
      /* --- Wu wei: potential flow around a draggable rock --- */
      var rock = { x: 400, y: 165, r: 46 }, parts = [], rnd = L.rand(2), stuck = 0;
      var water = k.g(wuG);
      for (var i = 0; i < 70; i++) parts.push({ x: rnd() * 800, y: 30 + rnd() * 270, el: k.el('circle', { r: 4 }, water, 'fill:' + C.blue) });
      var rockEl = k.el('circle', { r: rock.r }, wuG, 'fill:var(--line-strong);stroke:var(--text);stroke-width:2');
      var rockT = k.t(0, 0, '岩', { a: 'middle', s: 15, w: 700, p: wuG });
      var rx = L.slider({ label: '岩の左右位置', min: 80, max: 720, step: 10, value: 400 });
      var ry = L.slider({ label: '岩の上下位置', min: 70, max: 260, step: 5, value: 165 });
      L.on(function () { if (mode.value === 'wu') { rock.x = rx.value; rock.y = ry.value; place(); } });
      L.drag(rockEl, function (x, y) { rock.x = k.clamp(x, 80, 720); rock.y = k.clamp(y, 70, 260); rx.set(Math.round(rock.x)); ry.set(Math.round(rock.y)); place(); }, { label: '流れの中の岩' });
      function place() { rockEl.setAttribute('cx', rock.x); rockEl.setAttribute('cy', rock.y); rockT.setAttribute('x', rock.x); rockT.setAttribute('y', rock.y + 5); }
      place();
      L.loop(function (dt) {
        if (mode.value !== 'wu' || !dt) return;
        stuck = 0;
        parts.forEach(function (p) {
          var dx = p.x - rock.x, dy = p.y - rock.y, r2 = dx * dx + dy * dy, R2 = rock.r * rock.r * 1.15, U = 120, u = U, v = 0;
          if (!force.value) { var r4 = r2 * r2; if (r2 > R2 * 0.9) { u = U * (1 - R2 * (dx * dx - dy * dy) / r4); v = -U * 2 * R2 * dx * dy / r4; } }
          var nx = p.x + u * dt, ny = p.y + v * dt;
          if (force.value && Math.hypot(nx - rock.x, ny - rock.y) < rock.r + 5) { nx = p.x; stuck++; }
          p.x = nx; p.y = ny;
          if (p.x > 810) { p.x = -10; p.y = 30 + rnd() * 270; }
          p.el.setAttribute('cx', p.x.toFixed(1)); p.el.setAttribute('cy', p.y.toFixed(1));
          p.el.style.fill = force.value && nx === p.x && Math.hypot(p.x - rock.x, p.y - rock.y) < rock.r + 8 ? C.red : C.blue;
        });
        oB.set(force.value ? stuck + ' 回つかえる' : '流れている', force.value ? 'bad' : 'good');
      });
      L.on(function () {
        var wu = mode.value === 'wu';
        midG.style.display = wu ? 'none' : ''; wuG.style.display = wu ? '' : 'none';
        life.input.closest('.lab-f').style.display = wu ? 'none' : '';
        var v = life.value, wb = Math.exp(-Math.pow((v - 50) / 22, 2));
        mk.setAttribute('cx', ch.sx(v)); mk.setAttribute('cy', ch.sy(wb));
        if (!wu) {
          oA.set(k.pct(wb), wb > 0.8 ? 'good' : wb < 0.3 ? 'bad' : 'warn');
          oB.set(v < 35 ? '満たされない' : v > 65 ? '死にかけた' : '明晰', wb > 0.8 ? 'good' : 'bad');
          L.say(v < 35 ? '宮殿の贅沢は、若き王子を<b>満たされない</b>ままにしました。耽溺は苦しみを終わらせませんでした。'
            : v > 65 ? '厳しい断食で<b>死にかけました</b>。苦痛も答えではありませんでした。'
            : '<b>中道</b>：耽溺でも苦行でもありません。そして四諦は医者のように働きます。症状 → 原因 → 治癒 → 治療法です。');
        } else {
          oA.set(force.value ? '力ずく' : '力まない', force.value ? 'bad' : 'good');
          L.say(force.value ? 'まっすぐ押し通す：水は岩に<b>せき止められ</b>ます — 努力しても進みません。'
            : '<b>無為</b>：無理のない自然な行動。岩を回り込んで流れる水のようです。岩をドラッグしてみましょう。水はただ道を見つけます。');
        }
      });
      var tgl = L.panel.querySelectorAll('.lab-tg');
      L.on(function () { var wu = mode.value === 'wu'; tgl[tgl.length - 1].style.display = wu ? '' : 'none'; [rx, ry].forEach(function (c) { c.input.closest('.lab-f').style.display = wu ? '' : 'none'; }); });
    }
  };

  /* ======================= Fallacy spotter ======================= */
  LABS['logic-fallacies'] = {
    title: '誤謬を見抜こう',
    goal: 'それぞれの論証を読み、どこが間違っているか答えるか、妥当だと印をつけます。妥当は健全と同じではないので注意してください。',
    h: 320,
    build: function (L) {
      var k = kit(L);
      /* names are compared, so they live in arrays / variables (translated alike in labs.ja.js), never as object keys */
      var POP = '多数派への訴え', VALID = '妥当';
      var TIPL = [['人身攻撃', '反論は主張に向いている？ それとも人に？'], ['わら人形論法', '相手は、それが自分の意見だと認めるだろうか？'], ['誤った二分法', '第三の道は？'], ['滑りやすい坂', '各ステップは本当に起こりそう？'], [POP, '人気があることは、正しいこととは違います。'], [VALID, '前提が真なら、結論も必ず真になります。']];
      var TIPS = {}; TIPL.forEach(function (x) { TIPS[x[0]] = x[1]; });
      var Q = [
        ['Priyaは橋の設計が危険だと言うが、運転免許試験に落ちたのだから無視しよう。', '人身攻撃'],
        ['Samは都心の車を減らしたい。つまりSamはすべての車を禁止して、すべての店をつぶしたいのだ。', 'わら人形論法'],
        ['金曜日にリリースするか、会社全体が潰れるかだ。', '誤った二分法'],
        ['すべての哺乳類は空気を呼吸する。クジラは哺乳類である。よってクジラは空気を呼吸する。', VALID, '妥当かつ健全：前提も真です。'],
        ['リモート勤務を1日認めたら、すぐに誰も出社しなくなり、オフィスは閉鎖されるだろう。', '滑りやすい坂'],
        ['何百万人もがこの療法を使っているのだから、効くに違いない。', POP],
        ['すべての鳥は飛べる。ペンギンは鳥である。よってペンギンは飛べる。', VALID, '妥当だが健全ではない：「すべての鳥は飛べる」は偽です。'],
        ['彼の降雨データは信用できない — 地元の人ですらないのだから。', '人身攻撃'],
        ['この計画を批判する人は、何も変わってほしくないだけだ。', 'わら人形論法'],
        ['私たちの味方か、敵か、どちらかだ。', '誤った二分法'],
        ['コードレビューを1回飛ばしたら、品質は崩壊し、顧客は全員去るだろう。', '滑りやすい坂'],
        ['クラスの全員がテストは不公平だと思っている。だから不公平だった。', POP]
      ];
      var r = L.rand(8); for (var i = Q.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = Q[i]; Q[i] = Q[j]; Q[j] = t; }
      var st = { i: 0, ans: null, score: 0, n: 0 };
      TIPL.forEach(function (tp) {
        var n = tp[0];
        L.button(n === POP ? '人気に訴える論証' : n, function () {
          if (st.ans || st.i >= Q.length) return;
          st.ans = n; st.n++; if (n === Q[st.i][1]) st.score++; L.update();
        });
      });
      L.button('次へ →', function () { if (!st.ans) return; st.i++; st.ans = null; if (st.i >= Q.length) { st.i = 0; st.score = 0; st.n = 0; } L.update(); }, { primary: true });
      var oS = L.out('スコア'), oQ = L.out('論証');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var q = Q[st.i];
        k.box(20, 20, 760, 110, { rx: 16 }, g);
        var t = k.t(44, 58, '', { s: 19, w: 700, p: g }); k.wrap(t, '“' + q[0] + '”', 70, 26);
        /* premise → conclusion link */
        k.box(120, 170, 200, 50, { rx: 12 }, g); k.t(220, 200, '前提', { a: 'middle', s: 16, w: 700, p: g });
        k.box(480, 170, 200, 50, { rx: 12 }, g); k.t(580, 200, '結論', { a: 'middle', s: 16, w: 700, p: g });
        var right = st.ans === q[1], isValid = q[1] === VALID;
        if (!st.ans) k.line(320, 195, 480, 195, 'var(--line-strong)', 3, g, '6 5');
        else if (isValid) { k.line(320, 195, 480, 195, C.green, 4, g); k.t(400, 186, '妥当', { a: 'middle', s: 14, w: 700, f: C.green, p: g }); }
        else { k.line(320, 195, 385, 195, C.red, 4, g); k.line(415, 195, 480, 195, C.red, 4, g); k.t(400, 186, '✗ つながりが壊れている', { a: 'middle', s: 14, w: 700, f: C.red, p: g }); }
        if (st.ans) {
          var f = k.t(44, 258, '', { s: 16, w: 700, p: g, f: right ? C.green : C.red });
          k.wrap(f, (right ? '✓ ' : '✗ これは ' + (q[1] === POP ? '多数派への訴え' : q[1].toLowerCase()) + '. ') + (q[2] || '見分け方： ' + TIPS[q[1]]), 78, 22);
        }
        oS.set(st.score + ' / ' + st.n, st.n && st.score === st.n ? 'good' : ''); oQ.set((st.i + 1) + ' / ' + Q.length);
        L.say('妥当：前提が真なら結論が必ず成り立つ。健全：妥当<b>かつ</b>前提が真。誤謬はこのつながりを壊します。');
      });
    }
  };

  /* ======================= Theory of knowledge ======================= */
  LABS['theory-of-knowledge'] = {
    title: 'すべてを疑うと、何が残るか？',
    goal: 'デカルトの三つの懐疑を一つずつオンにして、どの信念が崩れるか見てみましょう。または、主張を合理論、経験論、カントの総合に仕分けます。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var mode = L.select({ label: '活動', options: [['doubt', '方法的懐疑'], ['sort', '理性か経験か？']], value: 'doubt' });
      var d1 = L.check({ label: '1. 感覚は人を欺く（棒が曲がって見える）', value: false });
      var d2 = L.check({ label: '2. 今、夢を見ているのかもしれない', value: false });
      var d3 = L.check({ label: '3. 悪い霊が数学でさえ私を欺く', value: false });
      /* which doubt first defeats each belief: 1 senses, 2 dreaming, 3 demon, 0 none */
      var B = [['水の中の棒は曲がっている', 1], ['遠くにあるあの塔は丸い', 1], ['私は火のそばに座っている', 2], ['私には手と体がある', 2], ['2 + 3 = 5', 3], ['正方形には四つの辺がある', 3], ['私は今、考えている', 0], ['私は存在する', 0]];
      var S = [['いくつかの観念 — 数学と論理 — は生まれつき備わっている。', 'R'], ['心は白紙の状態から始まる。', 'E'], ['すべての観念は感覚から作られる。', 'E'], ['「原因」とは、ある出来事の後に別の出来事を予期する習慣である。', 'E'], ['理性だけで確実な真理に到達できる。', 'R'], ['知識は経験とともに始まるが、心が空間・時間・因果でそれを形づくる。', 'K']];
      var NAME = { R: '合理論（Descartes、Spinoza、Leibniz）', E: '経験論（Locke、Hume）', K: 'Kantの総合（1781年）' };
      var st = { i: 0, ans: null, score: 0, n: 0 };
      var sb = [['R', '合理論'], ['E', '経験論'], ['K', 'カント']].map(function (o) {
        return L.button(o[1], function () { if (st.ans || st.i >= S.length) return; st.ans = o[0]; st.n++; if (o[0] === S[st.i][1]) st.score++; L.update(); });
      });
      var nx = L.button('次へ →', function () { if (!st.ans) return; st.ans = null; st.i = (st.i + 1) % S.length; if (!st.i) { st.score = 0; st.n = 0; } L.update(); }, { primary: true });
      var oS = L.out('カウント'), oM = L.out('ステータス');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var doubt = mode.value === 'doubt';
        L.panel.querySelectorAll('.lab-tg').forEach(function (e) { e.style.display = doubt ? '' : 'none'; });
        sb.concat([nx]).forEach(function (b) { b.style.display = doubt ? 'none' : ''; });
        if (doubt) {
          var on = [0, d1.value, d2.value, d3.value], surv = 0;
          B.forEach(function (b, i) {
            var x = 30 + (i % 2) * 380, y = 24 + Math.floor(i / 2) * 64, dead = b[1] && on[b[1]];
            if (!dead) surv++;
            k.box(x, y, 360, 50, { rx: 12, fill: dead ? 'var(--surface-2)' : b[1] === 0 ? C.green : 'var(--surface)', op: b[1] === 0 && !dead ? 0.2 : 1, stroke: dead ? 'var(--line)' : b[1] === 0 ? C.green : 'var(--line-strong)' }, g);
            var t = k.t(x + 16, y + 31, b[0], { s: 16, w: 700, p: g, f: dead ? 'var(--muted)' : 'var(--text)' });
            if (dead) { t.setAttribute('text-decoration', 'line-through'); k.t(x + 344, y + 31, '懐疑 ' + b[1], { a: 'end', s: 13.5, p: g, f: C.red, w: 700 }); }
          });
          oS.set(surv + '/' + B.length + ' が残る', surv === 2 ? 'good' : '');
          var all = d1.value && d2.value && d3.value;
          oM.set(all ? 'コギト' : '疑い中…', all ? 'good' : '');
          L.say(all ? 'たとえ悪霊にだまされていても、<b>私は疑っている</b> — だから私は考えている。「我思う、ゆえに我あり」（『方法序説』1637年）。'
            : d3.value || d2.value || d1.value ? 'いくつかの信念が崩れます。疑い続けましょう。三つすべてに耐えられるものはあるでしょうか。'
            : 'デカルトの方法：疑えるものはすべて捨て、何が残るかを見る。');
        } else {
          var q = S[st.i];
          k.t(30, 40, '主張 ' + (st.i + 1) + ' / ' + S.length, { s: 14, dim: 1, p: g });
          var t2 = k.t(30, 80, '', { s: 21, w: 800, p: g }); k.wrap(t2, '“' + q[0] + '”', 56, 28);
          if (st.ans) { var f = k.t(30, 200, '', { s: 17, w: 700, p: g, f: st.ans === q[1] ? C.green : C.red }); k.wrap(f, (st.ans === q[1] ? '✓ ' : '✗ これは ') + NAME[q[1]], 60, 24); }
          k.t(30, 300, '「内容のない思考は空虚であり、概念のない直観は盲目である。」カント', { s: 14, dim: 1, p: g });
          oS.set(st.score + '/' + st.n + ' 正解', st.n && st.score === st.n ? 'good' : ''); oM.set('sorting');
          L.say('合理論：理性が先。経験論：経験が先。カント：知識は経験から始まるが、心がそれを形づくる。');
        }
      });
    }
  };
  /* ======================= Core lessons (scenes.js) ======================= */
  /* palette through the engine (no hex in the core labs) */
  function pal(L) { var c = {}; ['red', 'blue', 'amber', 'purple', 'teal', 'green', 'ink', 'muted', 'line'].forEach(function (n) { c[n] = L.color(n); }); return c; }

  /* ---------- 1. Socratic method: cross-examine a definition ---------- */
  LABS['socratic-method'] = {
    title: '定義を吟味しよう',
    goal: 'プラトンの対話篇から定義を選び、質問してみましょう。各ケースで、定義が言うことと私たちの実際の判断を比べます。',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var DATA = {
        courage: {
          defs: [['戦場で踏みとどまること', 'ラケスの最初の答え'], ['魂の忍耐', 'Lachesの2つ目の答え'], ['賢明な忍耐', 'ソクラテスが次に検証する修正案']],
          cases: [
            ['攻撃を受けても兵士が持ち場を守る', 1, [1, 1, 1]],
            ['騎兵がいったん退き、向き直って戦って勝つ', 1, [0, 1, 1]],
            ['愚かな計画を続けるために頑固に耐える人', 0, [0, 1, 0]],
            ['患者がつらい手術に落ち着いて耐える', 1, [0, 1, 1]],
            ['利益が出ると確信して損失に耐える投資家', 0, [0, 1, 1]],
            ['未熟な兵士が不利を承知で戦い続ける', 1, [1, 1, 0]]
          ]
        },
        justice: {
          defs: [['真実を語り、借りたものを返す', 'ケパロス（『国家』第1巻）'], ['友を助け、敵を害する', 'ポレマルコス（『国家』第1巻）']],
          cases: [
            ['友人に借金を返す', 1, [1, 1]],
            ['正気を失った友人に、借りたナイフを返す', 0, [1, 0]],
            ['見知らぬ人との約束を守る', 1, [1, 0]],
            ['敵だというだけで善人を害する', 0, [0, 1]],
            ['人を傷つけるためだけに残酷な真実を言う', 0, [1, 1]],
            ['友人の試験でのカンニングを手伝う', 0, [0, 1]]
          ]
        }
      };
      var con = L.select({ label: '概念', options: [['courage', '勇気'], ['justice', '正義']], value: 'courage' });
      var dC = L.select({ label: '定義', options: [[0, '踏みとどまる'], [1, '忍耐'], [2, '賢明な忍耐']], value: 0 });
      var dJ = L.select({ label: '定義', options: [[0, 'ケパロス'], [1, 'ポレマルコス']], value: 0 });
      var st = { n: 1, key: 'courage0' };
      L.button('次の質問へ', function () { var d = DATA[con.value]; if (st.n < d.cases.length) st.n++; L.update(); }, { primary: true });
      L.button('やり直す', function () { st.n = 0; L.update(); });
      var oQ = L.out('質問数'), oX = L.out('反例'), oC = L.out('確信度');
      var g = k.g();
      L.on(function () {
        var d = DATA[con.value], sel = con.value === 'courage' ? dC : dJ, di = +sel.value;
        L.panel.querySelectorAll('.lab-f')[1].style.display = con.value === 'courage' ? '' : 'none';
        L.panel.querySelectorAll('.lab-f')[2].style.display = con.value === 'justice' ? '' : 'none';
        var key = con.value + di; if (key !== st.key) { st.key = key; st.n = 0; }
        k.clear(g);
        var def = d.defs[di];
        k.t(20, 30, con.value === 'courage' ? '勇気とは…' : '正義とは…', { s: 15, dim: 1, p: g });
        k.t(130, 30, '“' + def[0] + '”', { s: 18, w: 800, p: g });
        k.t(780, 30, def[1], { a: 'end', s: 14, dim: 1, p: g });
        k.t(560, 64, '定義', { a: 'middle', s: 14, dim: 1, p: g }); k.t(660, 64, '私たちの判断', { a: 'middle', s: 14, dim: 1, p: g });
        k.line(20, 74, 780, 74, 'var(--line)', 1, g);
        var cert = 90, bad = 0, last = null;
        d.cases.forEach(function (c, i) {
          var y = 100 + i * 40, asked = i < st.n, says = c[2][di], ok = says === c[1];
          if (!asked) { k.t(20, y, (i + 1) + '. ?', { s: 15, dim: 1, p: g }); return; }
          if (!ok) { bad++; cert *= 0.45; k.box(14, y - 22, 772, 34, { rx: 8, fill: P.red, op: 0.1, stroke: P.red }, g); } else cert = Math.min(95, cert + 2);
          last = { c: c, ok: ok, says: says };
          k.t(20, y, (i + 1) + '. ' + c[0], { s: 15, w: 600, p: g });
          k.t(560, y, says ? 'courage' === con.value ? '勇敢' : '正しい' : con.value === 'courage' ? '勇敢でない' : '正しくない', { a: 'middle', s: 15, w: 700, p: g, f: says ? P.green : P.muted });
          k.t(660, y, c[1] ? (con.value === 'courage' ? '勇敢' : '正しい') : (con.value === 'courage' ? '勇敢でない' : '正しくない'), { a: 'middle', s: 15, w: 700, p: g, f: c[1] ? P.green : P.muted });
          k.t(750, y, ok ? '✓' : '✗', { a: 'middle', s: 18, w: 800, p: g, f: ok ? P.green : P.red });
        });
        var all = st.n === d.cases.length;
        oQ.set(st.n + ' / ' + d.cases.length);
        oX.set(String(bad), bad ? 'bad' : st.n ? 'good' : '');
        oC.set(Math.round(cert) + '%', cert > 70 ? 'good' : cert > 30 ? 'warn' : 'bad');
        if (!st.n) L.say('定義を選んで<b>次の質問へ</b>を押してください。ソクラテスがケースごとに検証します。');
        else if (all && bad) L.say('<b>アポリア</b>： ' + bad + ' counter-example' + (bad > 1 ? 's' : '') + ' — この定義は、このままでは正しくありえません。別の定義を試しましょう。生き残るものはありますか？');
        else if (last && !last.ok) L.say('反例です！ 定義の答えは <b>' + (last.says ? 'はい' : 'いいえ') + '</b> ですが、私たちの判断は <b>' + (last.c[1] ? 'はい' : 'いいえ') + '</b> です。Socratesなら、定義の見直しを求めるでしょう。');
        else if (all) L.say('ここでの問いはすべて乗り越えました — でもSocratesなら、もっと難しい例を探し続けるでしょう。');
        else L.say('今のところ当てはまっています。明確な反例が一つあれば、定義は見直しになります。');
      });
    }
  };

  /* ---------- 2. Plato's cave: shadows from a fire ---------- */
  LABS['plato-cave'] = {
    title: '自分で影を作ろう',
    goal: '火と壁の間で物を動かします。影は相似な三角形で計算されますが、本物については多くを語りません。',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var obj = L.select({ label: '運ぶ物', options: [['bird', 'Bird'], ['amph', '壺'], ['tree', '木']], value: 'bird' });
      var dist = L.slider({ label: '火からの距離', min: 120, max: 360, step: 5, value: 200, fmt: function (v) { return v + ' cm'; } });
      var size = L.slider({ label: '実際の高さ', min: 10, max: 60, step: 1, value: 25, fmt: function (v) { return v + ' cm'; } });
      var turn = L.check({ label: '振り向く：本物を見る', value: false });
      var oR = L.out('実際の高さ'), oS = L.out('影の高さ'), oM = L.out('拡大率');
      var WX = 40, FX = 440, FY = 120, YB = 160;
      var SH = {
        bird: 'M-80 50 Q-40 0 0 50 Q40 0 80 50 Q40 40 0 100 Q-40 40 -80 50 Z',
        amph: 'M-14 0 H14 L10 12 Q34 30 22 70 Q14 96 0 100 Q-14 96 -22 70 Q-34 30 -10 12 Z',
        tree: 'M-6 60 H6 V100 H-6 Z M0 0 A35 35 0 1 1 -0.1 0 Z'
      };
      var cid = L.id('cave');
      var cp = L.svg('clipPath', { id: cid }); L.svg('rect', { x: 500, y: 20, width: 280, height: 290 }, cp);
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var d = dist.value, h = size.value, xo = FX - d, m = (FX - WX) / d;
        var top = FY + (YB - h - FY) * m, bot = FY + (YB - FY) * m;
        /* side view */
        k.t(52, 20, '側面図', { s: 14, dim: 1, p: g });
        k.line(WX, 20, WX, 310, P.ink, 4, g);
        k.t(WX + 8, 330, '壁', { s: 14, dim: 1, p: g });
        k.el('polygon', { points: FX + ',' + FY + ' ' + WX + ',' + top.toFixed(1) + ' ' + WX + ',' + bot.toFixed(1) }, g, 'fill:' + P.amber + ';fill-opacity:.14');
        k.line(FX, FY, WX, top, P.amber, 1.5, g, '5 4'); k.line(FX, FY, WX, bot, P.amber, 1.5, g, '5 4');
        k.line(WX, Math.max(20, top), WX, Math.min(310, bot), P.ink, 9, g);
        k.line(xo, YB - h, xo, YB, P.blue, 6, g);
        k.line(xo, YB, xo, 300, P.muted, 2, g);
        k.t(xo, YB - h - 8, h + ' cm', { a: 'middle', s: 14, w: 700, f: P.blue, p: g });
        k.el('circle', { cx: FX, cy: FY, r: 13 }, g, 'fill:' + P.amber);
        k.t(FX, FY - 22, '火', { a: 'middle', s: 14, w: 700, f: P.amber, p: g });
        k.line(WX, 318, FX, 318, P.muted, 1, g);
        k.t((WX + FX) / 2, 312, '火から壁まで4 m', { a: 'middle', s: 14, dim: 1, p: g });
        /* the prisoner's view of the wall */
        k.t(500, 16 + 4, '囚人に見えるもの', { s: 14, dim: 1, p: g });
        k.box(500, 24, 280, 286, { rx: 6, fill: P.amber, op: 0.16, stroke: 'var(--line-strong)' }, g);
        var cg = k.g(g); cg.setAttribute('clip-path', 'url(#' + cid + ')');
        var sh = bot - top, s = sh / 100;
        k.el('path', { d: SH[obj.value], transform: 'translate(640 ' + top.toFixed(1) + ') scale(' + s.toFixed(3) + ')' }, cg, 'fill:black;fill-opacity:.8');
        if (turn.value) {
          var rs = h / 100;
          k.el('path', { d: SH[obj.value], transform: 'translate(740 ' + (300 - h) + ') scale(' + rs.toFixed(3) + ')' }, g, 'fill:' + (obj.value === 'tree' ? P.green : obj.value === 'bird' ? P.blue : P.amber));
          k.t(740, 300 - h - 8, '実物', { a: 'middle', s: 14, w: 700, f: P.blue, p: g });
        }
        var shCm = Math.round(sh);
        oR.set(h + ' cm'); oS.set(shCm + ' cm', ''); oM.set('×' + m.toFixed(2), m > 2.5 ? 'warn' : '');
        var off = top < 20 || bot > 310;
        var alt = Math.round(h * 2), altD = d * 2;
        if (turn.value) L.say('振り向くと：本物の ' + (obj.value === 'amph' ? '壺' : obj.value) + ' は <b>' + h + ' cm</b> で、色も奥行きもあります。壁に映っていたのは、平たく黒い <b>' + shCm + ' cm</b> の輪郭でした。');
        else if (off) L.say('火に近すぎて、影が<b>壁より大きく</b>なっています。囚人たちにはその一部しか見えません。');
        else if (altD < 380) L.say('' + alt + ' cm の物体が火から ' + altD + ' cm の位置なら、<b>まったく同じ</b> ' + shCm + ' cm の影ができます。壁だけを見ても、囚人たちには区別できません。');
        else L.say('影 = 実際の高さ × (火から壁 ÷ 火から物体) = ' + h + ' × ' + m.toFixed(2) + ' = <b>' + shCm + ' cm</b>。壁の上の大きさは、現実の大きさではありません。');
      });
    }
  };

  /* ---------- 3. Golden mean: find the mean, then build the habit ---------- */
  LABS['golden-mean'] = {
    title: '中庸を見つけ、習慣にする',
    goal: '適切な程度は状況によって変わります。行いを選び、繰り返して、人格（性向）がそちらへ動くのを見てみましょう。',
    h: 330,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var V = {
        courage: ['臆病', '勇気', '無謀', '行動の大胆さ', '状況の重大さ'],
        generosity: ['けち', '気前のよさ', '浪費', '与える量', 'あなたの資力'],
        truth: ['偽りの謙遜', '誠実さ', 'ほら吹き', '主張する量', '実際に成し遂げたこと'],
        temper: ['弱腰すぎる', '温和', '短気', '怒りの強さ', '不正の深刻さ']
      };
      var vir = L.select({ label: '徳', options: [['courage', '勇気'], ['generosity', '気前のよさ'], ['truth', '誠実さ'], ['temper', '気質']], value: 'courage' });
      var sit = L.slider({ label: '状況（Situation）', min: 0, max: 100, step: 5, value: 40, fmt: function (v) { return v < 34 ? '低い' : v > 66 ? '高い' : '中くらい'; } });
      var act = L.slider({ label: 'あなたの行い', min: 0, max: 100, step: 1, value: 15 });
      var st = { disp: 20, hist: [20], key: 'courage' };
      L.button('この行いを×5繰り返す', function () {
        for (var i = 0; i < 5; i++) { st.disp += 0.3 * (act.value - st.disp); st.hist.push(st.disp); }
        if (st.hist.length > 41) st.hist = st.hist.slice(-41);
        L.update();
      }, { primary: true });
      L.button('新しい人', function () { st.disp = 20; st.hist = [20]; L.update(); });
      var oV = L.out('この行いは'), oC = L.out('中庸への近さ'), oD = L.out('人格（性向）');
      var g = k.g();
      L.on(function () {
        if (vir.value !== st.key) { st.key = vir.value; st.disp = 20; st.hist = [20]; }
        var v = V[vir.value], m = 25 + 0.5 * sit.value, x = act.value, W = 15;
        L.panel.querySelectorAll('.lab-f .lab-l span')[1].textContent = v[4];
        k.clear(g);
        var X0 = 60, XW = 680, sx = function (u) { return X0 + u / 100 * XW; };
        k.t(X0 + XW, 22, '尺度： ' + v[3], { a: 'end', s: 14, dim: 1, p: g }); k.t(X0, 22, '▼ あなたの行い', { s: 14, w: 700, p: g }); k.t(X0 + 100, 22, '● あなたの人格', { s: 14, w: 700, f: P.purple, p: g });
        var lo = Math.max(0, m - W), hi = Math.min(100, m + W);
        k.box(sx(0), 56, sx(lo) - sx(0), 30, { rx: 0, fill: P.red, op: 0.22, stroke: 'none' }, g);
        k.box(sx(lo), 56, sx(hi) - sx(lo), 30, { rx: 0, fill: P.green, op: 0.35, stroke: P.green }, g);
        k.box(sx(hi), 56, sx(100) - sx(hi), 30, { rx: 0, fill: P.red, op: 0.22, stroke: 'none' }, g);
        k.t((sx(0) + sx(lo)) / 2, 110, v[0], { a: 'middle', s: 15, w: 700, f: P.red, p: g });
        k.t(sx(m), 110, v[1], { a: 'middle', s: 15, w: 700, f: P.green, p: g });
        k.t((sx(hi) + sx(100)) / 2, 110, v[2], { a: 'middle', s: 15, w: 700, f: P.red, p: g });
        k.el('path', { d: 'M' + sx(x) + ' 54 l-9 -14 h18 Z' }, g, 'fill:' + P.ink);
        k.el('circle', { cx: sx(st.disp), cy: 71, r: 8 }, g, 'fill:' + P.purple + ';stroke:var(--surface);stroke-width:2');
        /* habit chart */
        var cy0 = 160, ch = 140, n = st.hist.length;
        k.t(X0, cy0 - 10, '人格の変化（1ステップ＝1回の繰り返し）', { s: 14, dim: 1, p: g });
        k.box(X0, cy0, XW, ch, { rx: 6, fill: 'var(--surface)', op: 0.5 }, g);
        var sy = function (u) { return cy0 + ch - u / 100 * ch; };
        k.box(X0, sy(hi), XW, sy(lo) - sy(hi), { rx: 0, fill: P.green, op: 0.18, stroke: 'none' }, g);
        var d = st.hist.map(function (u, i) { return (i ? 'L' : 'M') + (X0 + i / 40 * XW).toFixed(1) + ' ' + sy(u).toFixed(1); }).join('');
        k.el('path', { d: d, fill: 'none', 'stroke-width': 3 }, g, 'stroke:' + P.purple);
        k.el('circle', { cx: X0 + (n - 1) / 40 * XW, cy: sy(st.disp), r: 5 }, g, 'fill:' + P.purple);
        k.t(X0, cy0 + ch + 22, '繰り返し： ' + (n - 1), { s: 14, dim: 1, p: g });
        k.t(X0 + XW, cy0 + ch + 22, '緑の帯＝この状況での中庸', { a: 'end', s: 14, dim: 1, p: g });
        var zone = x < lo ? 0 : x > hi ? 2 : 1, close = Math.exp(-Math.pow((x - m) / 12, 2));
        var dz = st.disp < lo ? 0 : st.disp > hi ? 2 : 1;
        oV.set(v[zone], zone === 1 ? 'good' : 'bad');
        oC.set(Math.round(close * 100) + '%', close > 0.7 ? 'good' : close > 0.3 ? 'warn' : 'bad');
        oD.set(v[dz], dz === 1 ? 'good' : '');
        if (n > 1 && dz === 1 && zone === 1) L.say('練習が<b>人格</b>になりました。あなたの性向は今や中庸にあります。「私たちは正しい行いをすることで正しい人になる」のです。');
        else if (n > 1 && dz !== 1) L.say('繰り返しは、良くも悪くも人を形づくります。あなたの性向は <b>' + v[dz].toLowerCase() + '</b> へと流れつつあります。習慣は悪徳も育てます。');
        else if (zone === 1) L.say('<b>' + v[1] + '</b>：この状況にちょうどよい量です。次は <b>Repeat</b> を押しましょう — 1回の行為はまだ徳ではありません。');
        else L.say('これは購入者 100 人あたり月 <b>' + v[zone].toLowerCase() + '</b> です。状況を変えてみましょう：中庸も動きます — 固定された中間点ではなく、状況に応じたものです。');
      });
    }
  };

  /* ---------- 4. Trolley: two theories, three cases ---------- */
  LABS['ethics-trolley'] = {
    title: '二つの理論、三つのケース、そしてあなた',
    goal: 'ケースと人数を選びます。功利主義者とカント主義者なら何と言うかを見て、自分でも投票して比べましょう。',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var CASES = {
        lever: ['レバー', 'トロッコを側線に切り替える', 0, '1人は副作用として死ぬ'],
        bridge: ['歩道橋', '大柄な男をトロッコの前に突き落とす', 1, '彼は単なる手段として使われる'],
        organ: ['臓器移植', '外科医が臓器のために患者1人を殺す', 1, '彼は単なる手段として使われる']
      };
      var cs = L.select({ label: 'ケース', options: [['lever', 'レバー'], ['bridge', '歩道橋'], ['organ', '臓器移植']], value: 'lever' });
      var five = L.slider({ label: '行動すれば助かる人数', min: 1, max: 10, step: 1, value: 5 });
      var one = L.slider({ label: '行動すれば死ぬ人数', min: 1, max: 5, step: 1, value: 1 });
      var votes = [];
      var vote = function (yes) { votes.push({ c: cs.value, n: five.value, m: one.value, yes: yes }); if (votes.length > 6) votes.shift(); L.update(); };
      L.button('行動する', function () { vote(true); }, { primary: true });
      L.button('行動しない', function () { vote(false); });
      var oU = L.out('功利主義者'), oK = L.out('カント主義者'), oA = L.out('あなたが一致した理論');
      var util = function (v) { return v.n > v.m; }, kant = function (v) { return CASES[v.c][2] ? false : true; };
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var c = CASES[cs.value], v = { c: cs.value, n: five.value, m: one.value };
        k.t(20, 30, c[0] + ': ' + c[1], { s: 17, w: 800, p: g });
        /* outcome bars */
        var sc = 30;
        k.t(20, 68, '行動した場合', { s: 14, dim: 1, p: g });
        k.box(130, 54, v.n * sc, 20, { rx: 4, fill: P.green, stroke: 'none' }, g); k.t(136 + v.n * sc, 70, v.n + ' 人が助かる', { s: 14, w: 700, f: P.green, p: g });
        k.box(130, 80, v.m * sc, 20, { rx: 4, fill: P.red, stroke: 'none' }, g); k.t(136 + v.m * sc, 96, v.m + ' 人をあなたが殺す', { s: 14, w: 700, f: P.red, p: g });
        /* theory cards */
        var u = util(v), kk = kant(v);
        [[20, '功利主義', 'ベンサム · ミル', u ? 'Act（改善）' : '行動しない', '差し引き ' + (v.n - v.m >= 0 ? '+' : '') + (v.n - v.m) + ' 人', u, P.blue],
         [410, 'カント（義務論）', '義務が先', kk ? '行動してよい' : '行動しない', c[3], kk, P.purple]].forEach(function (t) {
          k.box(t[0], 120, 370, 84, { rx: 12, fill: t[6], op: 0.1, stroke: t[6] }, g);
          k.t(t[0] + 14, 146, t[1], { s: 16, w: 800, f: t[6], p: g }); k.t(t[0] + 356, 146, t[2], { a: 'end', s: 14, dim: 1, p: g });
          k.t(t[0] + 14, 176, t[3], { s: 18, w: 800, f: t[5] ? P.green : P.red, p: g });
          k.t(t[0] + 14, 196, t[4], { s: 14, dim: 1, p: g });
        });
        /* your votes */
        k.t(20, 234, 'あなたの投票', { s: 14, dim: 1, p: g });
        var au = 0, ak = 0;
        votes.forEach(function (x, i) {
          var y = 258 + Math.floor(i / 2) * 26, X = 20 + (i % 2) * 390, mu = util(x) === x.yes, mk = kant(x) === x.yes;
          if (mu) au++; if (mk) ak++;
          k.t(X, y, CASES[x.c][0] + ' ' + x.n + ' vs ' + x.m + ': ' + (x.yes ? 'する' : 'しない'), { s: 14, w: 700, p: g });
          k.t(X + 230, y, (mu ? '✓' : '✗') + ' 功利', { s: 14, w: 700, f: mu ? P.blue : P.muted, p: g });
          k.t(X + 300, y, (mk ? '✓' : '✗') + ' カント', { s: 14, w: 700, f: mk ? P.purple : P.muted, p: g });
        });
        if (!votes.length) k.t(20, 262, 'まだ投票がありません。ボタンを使ってください。', { s: 14, dim: 1, p: g });
        oU.set(u ? 'する' : 'しない', u ? 'good' : 'bad'); oK.set(kk ? 'してもよい' : 'しない', kk ? 'good' : 'bad');
        oA.set(votes.length ? '功利 ' + au + '/' + votes.length + ' · Kant ' + ak + '/' + votes.length : '–');
        var mixed = votes.length >= 2 && au < votes.length && ak < votes.length;
        if (mixed) L.say('あなたの投票は、多くの人と同じように、毎回どちらかの理論に<b>完全には</b>一致しません。この緊張こそ、トロッコ問題が明らかにするために作られたものです。');
        else if (cs.value !== 'lever' && u) L.say('数は同じでも行為が違う：ここで理論は<b>分かれます</b>。数えれば実行、Kantによれば ' + c[3] + '.');
        else if (!u) L.say('ユニット数 ' + v.n + ' 人が助かり ' + v.m + ' 人が死ぬなら、功利主義者でさえ<b>やめるべき</b>と言います — 合計が悪くなるからです。');
        else L.say('レバーのケースでは、どちらの理論も行動を認めうります。死は予見された副作用であり、道具として使われるのではないからです。次に<b>歩道橋</b>を試してみましょう。');
      });
    }
  };

  /* ---------- 5. Stoicism: sort what is up to you ---------- */
  LABS['stoicism'] = {
    title: '自分次第？ そうでない？',
    goal: 'それぞれの心配事を、エピクテトスの二つの円に仕分けます。次にリフレームをオンにして、外側の心配事のうち自分に属する部分は何かを考えましょう。',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var W = [
        ['レース当日に雨が降るか', '雨', 0, 'レインジャケットを持っていく'],
        ['今週どれだけ練習するか', '練習', 1],
        ['同僚が私のアイデアをどう思うか', '相手の見方', 0, 'できるだけ分かりやすく発表する'],
        ['レースに勝つかどうか', '勝敗', 0, '最高の走りをする'],
        ['批判にどう応じるか', '自分の応じ方', 1],
        ['電車の遅れ', '電車の遅れ', 0, '早めに出る、落ち着いている'],
        ['約束を守るかどうか', '自分の約束', 1],
        ['風邪をひくこと', '病気', 0, 'よく寝て、よく食べ、よく休む'],
        ['起きたことについての自分の判断', '自分の判断', 1],
        ['自分の評判', '評判', 0, '誠実にふるまう']
      ];
      var st = { i: 0, ans: [] };
      var pick = function (up) { if (st.i >= W.length) return; st.ans.push(up); st.i++; L.update(); };
      L.button('自分次第', function () { pick(1); }, { primary: true });
      L.button('自分次第ではない', function () { pick(0); });
      L.button('やり直す', function () { st.i = 0; st.ans = []; L.update(); });
      var ref = L.check({ label: 'ストア的リフレームを表示', value: false });
      var oS = L.out('スコア'), oL = L.out('ソート済み'), oE = L.out('自分のことに使う力');
      var CX = 190, CY = 170, R = 150, r = 66;
      var g = k.g();
      L.on(function () {
        k.clear(g);
        k.el('circle', { cx: CX, cy: CY, r: R }, g, 'fill:' + P.muted + ';fill-opacity:.08;stroke:' + P.muted + ';stroke-width:2;stroke-dasharray:7 5');
        k.el('circle', { cx: CX, cy: CY, r: r }, g, 'fill:' + P.green + ';fill-opacity:.14;stroke:' + P.green + ';stroke-width:2.5');
        k.t(CX, CY - R + 30, '自分次第ではない', { a: 'middle', s: 14, dim: 1, p: g }); k.t(CX, CY + r - 10, '自分次第', { a: 'middle', s: 14, f: P.green, p: g });
        var score = 0, ins = [], outs = [];
        st.ans.forEach(function (a, i) { if (a === W[i][2]) score++; (a ? ins : outs).push(i); });
        ins.forEach(function (i, j) {
          var right = W[i][2] === 1;
          k.t(CX, CY - 34 + j * 19, W[i][1], { a: 'middle', s: 14, w: 700, f: right ? P.green : P.red, p: g });
        });
        outs.forEach(function (i, j) {
          var ang = -Math.PI / 2 + (j + 0.5) * (2 * Math.PI / 7) + 0.25, rr = 108, x = CX + rr * Math.cos(ang), y = CY + rr * Math.sin(ang) + 5;
          var right = W[i][2] === 0;
          k.t(x, y, W[i][1], { a: 'middle', s: 14, w: 700, f: right ? 'var(--muted)' : P.red, p: g });

        });
        /* current item */
        if (st.i < W.length) {
          k.t(390, 40, '心配 ' + (st.i + 1) + ' / ' + W.length, { s: 14, dim: 1, p: g });
          var t = k.t(390, 76, '', { s: 20, w: 800, p: g }); k.wrap(t, '“' + W[st.i][0] + '”', 30, 26);
        } else {
          k.t(390, 40, 'すべて分類完了', { s: 14, dim: 1, p: g });
          k.t(390, 76, score + ' / ' + W.length + ' 個が正しい円に', { s: 20, w: 800, p: g, f: score === W.length ? P.green : P.ink });
        }
        var lastI = st.i - 1;
        if (lastI >= 0) {
          var okL = st.ans[lastI] === W[lastI][2];
          var f = k.t(390, 170, '', { s: 15, w: 700, p: g, f: okL ? P.green : P.red });
          k.wrap(f, (okL ? '✓ ' : '✗ ') + '“' + W[lastI][1] + '” は ' + (W[lastI][2] ? '自分次第です。' : '自分次第ではありません' + (ref.value ? ' — でもできること： ' + W[lastI][3] + '.' : '.')), 44, 20);
        }
        if (ref.value) {
          var rf = outs.filter(function (i) { return W[i][2] === 0; });
          k.t(390, 228, rf.length ? '見直し：まだ自分のものである部分' : 'リフレーム：まず外側の心配事を仕分ける', { s: 14, dim: 1, p: g });
          rf.forEach(function (i, j) { k.t(390, 250 + j * 18, W[i][1] + ' → ' + W[i][3], { s: 14, w: 600, f: P.green, p: g }); });
        }
        var n = st.ans.length, mine = n ? Math.round(100 * st.ans.filter(function (a, i) { return a === 1 && W[i][2] === 1; }).length / Math.max(1, W.filter(function (w, i) { return i < n && w[2] === 1; }).length)) : 0;
        oS.set(score + ' / ' + n, n && score === n ? 'good' : n ? 'warn' : '');
        oL.set(n + ' / ' + W.length); oE.set(n ? mine + '%' : '–', mine >= 80 ? 'good' : n ? 'warn' : '');
        if (!n) L.say('「あるものは私たち次第で、あるものはそうではない」。心配事を仕分けましょう。厳しく見て、<b>完全に</b>自分次第でしょうか。');
        else if (st.ans[n - 1] !== W[n - 1][2] && W[n - 1][2] === 0) L.say('注意：<b>' + W[n - 1][1] + '</b> は世界や他人しだいです。影響は与えられますが、自分次第ではありません。');
        else if (st.ans[n - 1] !== W[n - 1][2]) L.say('<b>' + W[n - 1][1] + '</b> はあなたのものです。自分の選択と判断こそ、ストア派が「自分で制御できる」と言うものです。');
        else if (n === W.length) L.say('完了。ストア派は小さい円に力を注ぎ、外側の心配を<b>内側の行動</b>に変えます（見直しをオンにしてみましょう）。');
        else L.say('正解。完全に自分次第のものは意外と少ないことに注目しましょう：自分の選択、努力、反応、判断。');
      });
    }
  };

  /* ---------- 6. Existentialism: choices make the person ---------- */
  LABS['existentialism'] = {
    title: '選択を重ねて自分をつくる',
    goal: '選ぶまでプロフィールは存在しません。五つの選択をして、「本質」が現れるのを見ましょう。そのあと自己欺瞞を試して、責任がどうなるか確かめます。',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var TR = ['courage', 'care', 'honesty', 'freedom', 'security'];
      var D = [
        ['Sartreの学生：兄は亡くなり、母は彼を頼りにしている。', ['自由フランス軍に加わる', { courage: 2, freedom: 1 }], ['母のもとに残る', { care: 2, security: 1 }]],
        ['友人が、自分のために嘘をついてほしいと頼んできます。', ['断って真実を言う', { honesty: 2 }], ['かばう', { care: 2 }]],
        ['安定した仕事のオファーか、リスクのある自分のプロジェクトか？', ['安定した仕事を選ぶ', { security: 2 }], ['プロジェクトを始める', { freedom: 2, courage: 1 }]],
        ['バスで見知らぬ人が嫌がらせを受けている。', ['割って入る', { courage: 2, care: 1 }], ['見て見ぬふりをする', { security: 2 }]],
        ['チームから不当に責められる。', ['声を上げる', { honesty: 1, courage: 1 }], ['受け流す', { security: 1, care: 1 }]]
      ];
      var st = { picks: [] };
      var bA = L.button('選択肢A', function () { if (st.picks.length < D.length) { st.picks.push(0); L.update(); } }, { primary: true });
      var bB = L.button('選択肢B', function () { if (st.picks.length < D.length) { st.picks.push(1); L.update(); } }, { primary: true });
      L.button('やり直す', function () { st.picks = []; L.update(); });
      var bf = L.check({ label: '自己欺瞞：「選択肢はなかった」', value: false });
      var oN = L.out('行った選択'), oR = L.out('責任'), oE = L.out('ここまでのあなたの本質');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var n = st.picks.length, score = {};
        TR.forEach(function (t) { score[t] = 0; });
        st.picks.forEach(function (p, i) { var eff = D[i][1 + p][1]; Object.keys(eff).forEach(function (t) { score[t] += eff[t]; }); });
        /* the current dilemma */
        if (n < D.length) {
          k.t(20, 30, '選択 ' + (n + 1) + ' / ' + D.length, { s: 14, dim: 1, p: g });
          var t = k.t(20, 58, '', { s: 17, w: 800, p: g }); k.wrap(t, D[n][0], 46, 22);
          k.t(20, 112, 'A: ' + D[n][1][0], { s: 15, w: 700, f: P.blue, p: g });
          k.t(20, 136, 'B: ' + D[n][2][0], { s: 15, w: 700, f: P.purple, p: g });
          bA.textContent = 'A: ' + D[n][1][0]; bB.textContent = 'B: ' + D[n][2][0];
        } else {
          k.t(20, 30, 'これまでの人生', { s: 14, dim: 1, p: g });
          bA.textContent = '選択肢A'; bB.textContent = '選択肢B';
        }
        bA.disabled = bB.disabled = n >= D.length;
        /* path of choices */
        st.picks.forEach(function (p, i) {
          var y = (n < D.length ? 170 : 60) + i * 30;
          k.el('circle', { cx: 30, cy: y - 5, r: 7 }, g, 'fill:' + (p ? P.purple : P.blue));
          if (i) k.line(30, y - 35, 30, y - 12, 'var(--line-strong)', 2, g);
          k.t(46, y, D[i][1 + p][0] + (bf.value ? ' — 「選ぶしかなかった」' : ''), { s: 14, w: 700, p: g, f: bf.value ? P.muted : 'var(--text)' });
        });
        /* essence bars */
        k.t(470, 30, '本質：選択からつくられる', { s: 14, dim: 1, p: g });
        var max = 6, top = null;
        TR.forEach(function (t, i) {
          var y = 54 + i * 46, w = score[t] / max * 220;
          k.t(470, y + 16, t, { s: 15, w: 700, p: g });
          k.box(560, y, 220, 24, { rx: 6, fill: 'var(--surface)', stroke: 'var(--line)' }, g);
          if (w > 0) k.box(560, y, w, 24, { rx: 6, fill: [P.red, P.green, P.blue, P.purple, P.amber][i], stroke: 'none', op: bf.value ? 0.35 : 0.9 }, g);
          if (!top || score[t] > score[top]) top = t;
        });
        if (!n) k.t(560, 300, '空：まだ設計図はない', { s: 14, dim: 1, p: g });
        oN.set(n + ' / ' + D.length);
        oR.set(bf.value ? '拒否' : n ? '100%があなたのもの' : '–', bf.value ? 'bad' : n ? 'good' : '');
        oE.set(n && score[top] ? top : 'まだなし', n ? 'good' : '');
        if (bf.value && n) L.say('<b>自己欺瞞</b>：「選ぶしかなかった」という言葉は、自分で下した選択を隠します。Sartre にとって、選ばないこともまた選択です。このプロフィールは、やはりあなたのものです。');
        else if (!n) L.say('実存は本質に先立つ。今、右側には<b>何もありません</b>。選択をしてみましょう。');
        else if (n === 1) L.say('サルトルが実際に挙げた教え子の例です。どんな規則集も彼に代わって決めることはできませんでした。何を選んでも、その価値をあなたが自分のものに<b>した</b>のです。');
        else if (n === D.length) L.say('あなたの「本質」（主に<b>' + top + '</b>）は、先にあったのではありません。それはあなたが選んできたものの総和です。最初からやり直して別の選択をすると、別の人物が現れます。');
        else L.say('選択のたびに、あなたという人が形づくられます。右側のものは、あなたが行動する前には何も存在しませんでした。');
      });
    }
  };

})();
