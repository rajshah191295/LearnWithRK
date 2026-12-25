/* Japanese Through Stories track: the shared story engine (window.TGR, used by every level file) + the
 * Foundations lessons (level 'core'): three original N5–N4 graded stories.
 * Stage is 800 x 450 px. The right-hand NOTES panel holds the story itself (one numbered line per sentence)
 * followed by reading notes; a step points at story lines by number and at note lines by their full text,
 * and the builder throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * A sentence is S = [japanese, kana ('' when the same), romaji ('' at higher levels), english].
 * Every story, sentence and question is original, written for this track. Unofficial practice; not JLPT material.
 * People, shops and companies are fictional. CSS: core.css (every class and id starts with tgradedread-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var P = 'tgradedread-';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('graded-readers ' + where + ': ' + what); };
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length !== 4 || s.some(function (v) { return typeof v !== 'string'; }) || !s[0] || !s[3]) {
      fail(where, 'bad sentence ' + JSON.stringify(s));
    }
    return s;
  };
  /* the English meaning is hidden when it equals the Japanese (the Japanese copy of the page) */
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="tgradedread-ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="tgradedread-ro">' + s[2] + '</span>' : '';
    return '<span class="tgradedread-jp">' + s[0] + '</span>' + (ka || ro ? '<span class="tgradedread-rd">' + ka + ro + '</span>' : '') +
      (s[3] !== s[0] ? '<span class="tgradedread-en">' + s[3] + '</span>' : '');
  };
  var D = function (ms) { return ' style="--d:' + ms + 'ms"'; };
  var note = function (n, ms) { return n ? '<div class="tgradedread-note tgradedread-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    a.show(on.trim());
  };

  /* a small person figure and an umbrella, drawn in SVG */
  var FIG = '<svg class="tgradedread-fig" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tgradedread-bd" d="M12 64 C12 46 20 39 32 39 C44 39 52 46 52 64 Z"/>' +
    '<circle class="tgradedread-hd" cx="32" cy="21" r="13"/>' +
    '<circle class="tgradedread-eye" cx="27.5" cy="19.5" r="1.7"/><circle class="tgradedread-eye" cx="36.5" cy="19.5" r="1.7"/>' +
    '<path class="tgradedread-mo" d="M27 26 Q32 30 37 26"/></svg>';
  var UMB = function (tone) {
    return '<svg class="tgradedread-umb ' + tone + '" viewBox="0 0 60 60" aria-hidden="true">' +
      '<path d="M4 28 Q30 -2 56 28 Q49 23 43 28 Q36 23 30 28 Q24 23 17 28 Q11 23 4 28 Z"/>' +
      '<path class="tgradedread-umb-st" d="M30 28 L30 50 Q30 56 24 56 Q20 56 20 51"/></svg>';
  };
  var who = function (c, cls) {
    return '<div class="tgradedread-who ' + c[2] + ' ' + (cls || '') + '">' + FIG + '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* page: the story so far on a book page + a gloss of the current line.
     { upto: lines shown, on: current line (1-based), words: [S], note } ; lesson.win = most lines shown at once */
  V.page = function (d, w, L) {
    var st = L.story, n = d.upto, on = d.on || d.upto;
    if (!n || n > st.length || on > n || on < 1) fail(w, 'page: upto / on');
    var win = L.win || 7, first = Math.max(0, n - win);
    var book = '<div class="tgradedread-book' + (L.wide ? ' tgradedread-wide' : '') + '"><div class="tgradedread-bt">' + L.stitle + '</div>' +
      (first ? '<p class="tgradedread-pl tgradedread-gone">… ' + first + ' ▲</p>' : '') +
      st.slice(first, n).map(function (s, j) {
        var k = first + j;
        return '<p class="tgradedread-pl' + (k === on - 1 ? ' tgradedread-on' : '') + (k === n - 1 ? ' tgradedread-pop' : '') + '"' + D(150) + '>' +
          '<i>' + (k + 1) + '</i>' + s[0] + '</p>';
      }).join('') + '</div>';
    var words = (d.words || []).map(function (s, k) {
      checkS(s, w);
      return '<span class="chip tgradedread-wd tgradedread-pop"' + D(900 + k * 220) + '><b>' + s[0] + '</b><small>' + (s[1] || '') +
        (s[3] !== s[0] ? (s[1] ? ' · ' : '') + s[3] : '') + '</small></span>';
    }).join('');
    return '<div class="tgradedread-pg' + (L.wide ? ' tgradedread-wide' : '') + '">' + book +
      '<div class="tgradedread-side"><div class="card blue tgradedread-gc tgradedread-pop"' + D(450) + '><div class="tgradedread-h">' + L.lineWord + ' ' + on + '</div>' + J(st[on - 1]) + '</div>' +
      (words ? '<div class="tgradedread-wds">' + words + '</div>' : '') + note(d.note, 1000 + (d.words || []).length * 220) + '</div></div>';
  };
  /* words: vocabulary tiles { items: [S], t, note } */
  V.words = function (d, w) {
    if (!d.items.length || d.items.length > 8) fail(w, 'words: 1-8 items');
    return '<div class="tgradedread-tiles">' + d.items.map(function (s, k) {
      checkS(s, w);
      return '<div class="card ' + (d.t || 'green') + ' tgradedread-tile tgradedread-pop"' + D(k * 160) + '>' + J(s) + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 160 + 300);
  };
  /* cards: { items: [{ h, t, s: S, big, n }], on, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tgradedread-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined ? '' : d.on === k ? ' tgradedread-on' : ' tgradedread-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tgradedread-cd tgradedread-pop' + st + '"' + D(k * 260) + '>' +
        (c.h ? '<div class="tgradedread-h">' + c.h + '</div>' : '') + (c.big ? '<b class="tgradedread-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tgradedread-nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 260 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="tgradedread-flow">' +
      '<div class="card gray tgradedread-fb">' + (d.fh ? '<div class="tgradedread-h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="tgradedread-via ' + t + ' tgradedread-pop"' + D(400) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tgradedread-fb tgradedread-to tgradedread-pop"' + D(950) + '>' + (d.th ? '<div class="tgradedread-h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      note(d.note, 1500);
  };
  /* rows: { cols: [head], ct: [tone per column], w: grid template, rows: [[cell]], on: row, note } */
  V.rows = function (d, w) {
    var n = d.cols.length, ct = d.ct || [];
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    if (d.rows.length > 6) fail(w, 'rows: at most 6');
    return '<div class="tgradedread-grid" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tgradedread-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="tgradedread-c ' + (ct[j] || 'gray') + ' tgradedread-pop' + (d.on === k ? ' tgradedread-on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };
  /* arc: story shape on a curve { pts: [[mark, label, lines]], on, note } (4 points) */
  var ARC_X = [95, 285, 475, 665], ARC_Y = [190, 140, 52, 160];
  V.arc = function (d, w) {
    if (d.pts.length !== 4) fail(w, 'arc: 4 points');
    var path = 'M30 205 C 70 200, 80 ' + ARC_Y[0] + ', ' + ARC_X[0] + ' ' + ARC_Y[0] + ' S 230 ' + ARC_Y[1] + ', ' + ARC_X[1] + ' ' + ARC_Y[1] +
      ' S 420 ' + ARC_Y[2] + ', ' + ARC_X[2] + ' ' + ARC_Y[2] + ' S 600 ' + ARC_Y[3] + ', ' + ARC_X[3] + ' ' + ARC_Y[3] + ' S 720 205, 740 208';
    var on = d.on === undefined ? 3 : d.on;
    return '<div class="tgradedread-arc"><svg viewBox="0 0 760 230" aria-hidden="true"><path class="tgradedread-arcp tgradedread-draw" d="' + path + '"/></svg>' +
      d.pts.map(function (p, k) {
        if (k > on) return '';
        return '<div class="tgradedread-dot tgradedread-pop' + (k === on ? ' tgradedread-on' : '') + '" style="left:' + ARC_X[k] + 'px;top:' + ARC_Y[k] + 'px;--d:' + (300 + k * 300) + 'ms"><b>' + p[0] + '</b></div>' +
          '<div class="tgradedread-al tgradedread-pop' + (k === on ? ' tgradedread-on' : '') + '" style="left:' + ARC_X[k] + 'px;--d:' + (450 + k * 300) + 'ms"><b>' + p[1] + '</b><small>' + p[2] + '</small></div>';
      }).join('') + '</div>' + note(d.note, 1700);
  };
  /* ask: comprehension check { q: S, o: [S], a: right index, ev: story line (1-based), note } */
  V.ask = function (d, w, L) {
    checkS(d.q, w);
    if (d.o.length !== 4 || !(d.a >= 0 && d.a < 4)) fail(w, 'ask: 4 options and a right index');
    if (!L.story[d.ev - 1]) fail(w, 'ask: evidence line');
    return '<div class="card purple tgradedread-q">' + J(d.q) + '</div><div class="tgradedread-opts">' + d.o.map(function (s, k) {
      checkS(s, w);
      return '<div class="tgradedread-op tgradedread-pop' + (k === d.a ? ' tgradedread-ok' : '') + '"' + D(250 + k * 160) + '><i>' + 'ABCD'.charAt(k) + '</i>' +
        '<span class="tgradedread-jp">' + s[0] + '</span>' + (s[3] !== s[0] ? '<span class="tgradedread-en">' + s[3] + '</span>' : '') + '</div>';
    }).join('') + '</div><div class="tgradedread-ev tgradedread-pop"' + D(1500) + '><div class="tgradedread-h">' + L.evWord + ' · ' + L.lineWord + ' ' + d.ev + '</div>' + J([L.story[d.ev - 1][0], '', '', L.story[d.ev - 1][3]]) + '</div>';
  };
  /* chain: one sentence cut into chunks { parts: [[japanese, label, tone]], s: S, note } */
  V.chain = function (d, w) {
    checkS(d.s, w);
    return '<div class="tgradedread-chain">' + d.parts.map(function (p, k) {
      return '<div class="tgradedread-ck ' + (p[2] || 'gray') + ' tgradedread-pop"' + D(200 + k * 380) + '><b>' + p[0] + '</b><small>' + p[1] + '</small></div>';
    }).join('') + '</div><div class="card gray tgradedread-cs tgradedread-pop"' + D(300 + d.parts.length * 380) + '>' + J(d.s) + '</div>' + note(d.note, 700 + d.parts.length * 380);
  };
  /* scale: { lo, hi, marks: [[pct, japanese, english, tone]], on, note } */
  V.scale = function (d, w) {
    return '<div class="tgradedread-scale"><div class="tgradedread-rail"></div><span class="tgradedread-lo">' + d.lo + '</span><span class="tgradedread-hi">' + d.hi + '</span>' +
      d.marks.map(function (m, k) {
        if (!(m[0] >= 0 && m[0] <= 100)) fail(w, 'scale: pct');
        return '<div class="tgradedread-mk ' + m[3] + ' tgradedread-pop' + (d.on === k ? ' tgradedread-on' : '') + (k % 2 ? ' tgradedread-dn' : '') + '" style="left:' + m[0] + '%;--d:' + (250 + k * 300) + 'ms">' +
          '<b>' + m[1] + '</b><small>' + m[2] + '</small></div>';
      }).join('') + '</div>' + note(d.note, 500 + d.marks.length * 300);
  };
  /* bars: { groups: [{ h, bars: [[label, value, tone]] }], max, unit, note } — values are checked by the lesson */
  V.bars = function (d, w) {
    return '<div class="tgradedread-bars" style="--n:' + d.groups.length + '">' + d.groups.map(function (g, gi) {
      return '<div class="tgradedread-bg"><div class="tgradedread-h">' + g.h + '</div>' + g.bars.map(function (b, k) {
        if (!(b[1] >= 0 && b[1] <= d.max)) fail(w, 'bars: value out of range');
        return '<div class="tgradedread-br"><span class="tgradedread-bl">' + b[0] + '</span><div class="tgradedread-bt2"><div class="tgradedread-bf ' + b[2] + ' tgradedread-grow" style="width:' + (b[1] / d.max * 100) + '%;--d:' + (300 + gi * 500 + k * 200) + 'ms"></div></div>' +
          '<b class="tgradedread-bv">' + b[1] + d.unit + '</b></div>';
      }).join('') + (g.total ? '<div class="tgradedread-tot tgradedread-pop"' + D(900 + gi * 500) + '>' + g.total + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, 1500);
  };
  /* time: { ticks: [label], marks: [[tick index, tone, text]], note } */
  V.time = function (d, w) {
    var n = d.ticks.length, x = function (i) { return 14 + i * (72 / (n - 1)); };
    return '<div class="tgradedread-time"><div class="tgradedread-trail"></div>' + d.ticks.map(function (t, i) {
      return '<div class="tgradedread-tick" style="left:' + x(i) + '%">' + t + '</div>';
    }).join('') + d.marks.map(function (m, k) {
      if (!(m[0] >= 0 && m[0] < n)) fail(w, 'time: tick');
      return '<div class="tgradedread-tm ' + m[1] + ' tgradedread-pop' + (k % 2 ? ' tgradedread-dn' : '') + '" style="left:' + x(m[0]) + '%;--d:' + (300 + k * 450) + 'ms"><span>' + m[2] + '</span></div>';
    }).join('') + '</div>' + note(d.note, 600 + d.marks.length * 450);
  };
  /* give: favours between people { people: [[name, role, tone]] (2-3), from, to, verb: [big, small], s: S, note } */
  V.give = function (d, w) {
    var n = d.people.length, X = n === 3 ? [120, 380, 640] : [190, 570];
    if (n < 2 || n > 3 || !d.people[d.from] || !d.people[d.to] || d.from === d.to) fail(w, 'give: people / from / to');
    checkS(d.s, w);
    var xf = X[d.from], xt = X[d.to], dir = xt > xf ? 1 : -1, x1 = xf + dir * 52, x2 = xt - dir * 52, mid = (xf + xt) / 2;
    return '<div class="tgradedread-give"><svg class="tgradedread-arw tgradedread-pop"' + D(300) + ' viewBox="0 0 760 150" aria-hidden="true"><path d="M' + x1 + ' 70 Q' + mid + ' 22 ' + x2 + ' 70"/>' +
      '<polygon points="' + x2 + ',70 ' + (x2 - dir * 14) + ',58 ' + (x2 - dir * 16) + ',75"/></svg>' +
      d.people.map(function (c, k) { return '<div class="tgradedread-gp" style="left:' + X[k] + 'px">' + who(c, k === d.from || k === d.to ? '' : 'tgradedread-dim') + '</div>'; }).join('') +
      '<div class="tgradedread-vb tgradedread-pop" style="left:' + mid + 'px;--d:600ms"><b>' + d.verb[0] + '</b>' + (d.verb[1] ? '<small>' + d.verb[1] + '</small>' : '') + '</div>' +
      '</div><div class="card amber tgradedread-gs tgradedread-pop"' + D(1200) + '>' + J(d.s) + '</div>' + note(d.note, 1700);
  };
  /* dist: こそあど — who is near which thing { people: [[name, role, tone], ...2], things: [[x, tone, word, label]], note } */
  V.dist = function (d, w) {
    return '<div class="tgradedread-dist"><div class="tgradedread-floor"></div>' +
      '<div class="tgradedread-dp" style="left:110px">' + who(d.people[0]) + '</div>' +
      '<div class="tgradedread-dp" style="left:410px">' + who(d.people[1]) + '</div>' +
      d.things.map(function (t, k) {
        return '<div class="tgradedread-th2 tgradedread-pop" style="left:' + t[0] + 'px;--d:' + (300 + k * 500) + 'ms">' + UMB(t[1]) +
          '<b class="' + t[1] + '">' + t[2] + '</b><small>' + t[3] + '</small></div>';
      }).join('') + '</div>' + note(d.note, 300 + d.things.length * 500);
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique), id, title, pillar, tag, stitle (story title in Japanese), story: [S],
            notes: [lines], win, wide, moral, steps: [{ at: [story line numbers or full note lines], head: S, say, v, d, wait, t }] }
     The notes panel = '# ' + story title, the numbered story, a blank line, then the notes. */
  var WORDS = { line: 'line', ev: 'in the story' };
  var lesson = function (cfg) {
    var pre = P + cfg.key, w = cfg.id;
    cfg.story.forEach(function (s) { checkS(s, w); });
    var code = ['# ' + cfg.stitle].concat(cfg.story.map(function (s, k) { return (k + 1) + '  ' + s[0]; }), [''], cfg.notes);
    var at = function (list) {
      return list.map(function (x) {
        if (typeof x === 'number') { if (!cfg.story[x - 1] && x !== 0) fail(w, 'no story line ' + x); return x; }
        var k = code.indexOf(x);
        if (k < 0) fail(w, 'note line not found: ' + x);
        return k;
      });
    };
    var ALL = [pre + '-hd', pre + '-mn', pre + '-mo'];
    var L = { story: cfg.story, stitle: cfg.stitle, win: cfg.win, wide: cfg.wide, lineWord: WORDS.line, evWord: WORDS.ev };
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w, L), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at(st.at), say: st.say, wait: st.wait || 4600,
        run: function (a) {
          a.text(pre + '-hd', head);
          a.text(pre + '-mn', html);
          a.rm(pre + '-hd', TONES); a.add(pre + '-hd', st.t || cfg.t || 'purple');
          paint(a, ALL, pre + '-hd ' + pre + '-mn' + (last ? ' ' + pre + '-mo' : ''));
        }
      };
    });
    return {
      level: cfg.level, id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.id + '.md', tag: cfg.tag,
      code: code.join('\n'),
      html: I(pre + '-hd', 40, 10, '', { w: 620, cls: 'tgradedread-strip purple hidden' }) +
        I(pre + '-mn', 20, 66, '', { w: 760, cls: 'hidden' }) +
        I(pre + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TGR = { lesson: lesson, J: J, checkS: checkS, fail: fail };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Mai's morning (N5) ======================= */
  var MAI = [
    ['まいさんは毎朝六時に起きます。', 'まいさんはまいあさろくじにおきます。', 'Mai-san wa maiasa rokuji ni okimasu.', 'Mai gets up at six every morning.'],
    ['顔を洗って、コーヒーを飲みます。', 'かおをあらって、コーヒーをのみます。', 'Kao o aratte, kōhī o nomimasu.', 'She washes her face and drinks coffee.'],
    ['朝ご飯はパンと卵です。', 'あさごはんはパンとたまごです。', 'Asagohan wa pan to tamago desu.', 'Breakfast is bread and eggs.'],
    ['七時半に家を出ます。', 'しちじはんにいえをでます。', 'Shichiji han ni ie o demasu.', 'She leaves home at seven thirty.'],
    ['駅まで歩いて十分です。', 'えきまであるいてじゅっぷんです。', 'Eki made aruite juppun desu.', 'It is ten minutes on foot to the station.'],
    ['でも、今日は雨です。', 'でも、きょうはあめです。', 'Demo, kyō wa ame desu.', 'But today it is raining.'],
    ['まいさんは傘を持って、少し早く家を出ます。', 'まいさんはかさをもって、すこしはやくいえをでます。', 'Mai-san wa kasa o motte, sukoshi hayaku ie o demasu.', 'Mai takes an umbrella and leaves home a little early.']
  ];
  if (MAI.length !== 7) fail('gr-n5-morning', 'story length');
  S.push(lesson({
    level: 'core', key: 'c1', id: 'gr-n5-morning', title: 'Mai’s Morning (N5)', pillar: 'N5 story', stitle: 'まいさんの朝',
    tag: 'A seven-sentence N5 story, read the graded-reader way: <b>one sentence at a time</b>, guessing from context and never stopping for long.',
    moral: 'Read in whole sentences, keep moving, and let the story explain the words',
    story: MAI,
    notes: [
      '# What a graded reader is',
      'A story written with only the words and grammar of one level',
      '',
      '# Reading notes',
      '- Time + に: 六時に (at six) · 七時半に (at 7:30)',
      '- て form joins actions in order: 洗って、飲みます',
      '- A と B (nouns) = A and B: パンと卵',
      '- まで = as far as: 駅まで',
      '- でも = but: the story turns here',
      '',
      '# How to read',
      '- Read a whole sentence before you stop',
      '- Guess a new word from the story first',
      '- Check the gloss only when you are stuck'
    ],
    steps: [
      { at: ['# What a graded reader is', 'A story written with only the words and grammar of one level'], head: ['多読用の読み物', 'たどくようのよみもの', 'tadoku-yō no yomimono', 'graded readers'],
        say: 'A <b>graded reader</b> tells a story with only the words and grammar of one level. The same idea, rain, reads very differently at N5, N3 and N1.',
        v: 'cards', d: { items: [
          { h: 'N5', t: 'green', s: ['今日は雨です。', 'きょうはあめです。', 'Kyō wa ame desu.', 'It is raining today.'] },
          { h: 'N3', t: 'blue', s: ['朝から雨が降り続いている。', 'あさからあめがふりつづいている。', 'Asa kara ame ga furitsuzuite iru.', 'It has been raining since morning.'] },
          { h: 'N1', t: 'purple', s: ['夜明け前から降りしきる雨が、街の音を消していた。', 'よあけまえからふりしきるあめが、まちのおとをけしていた。', '', 'The rain, pouring since before dawn, had muted the sounds of the town.'] }],
          note: 'Start at a level where you know almost every word. That is where reading gets fast.' } },
      { at: [1, '- Time + に: 六時に (at six) · 七時半に (at 7:30)'], head: ['一文ずつ読む', 'いちぶんずつよむ', 'ichibun zutsu yomu', 'one sentence at a time'],
        say: 'Read the whole first sentence before you stop. <b>Who</b>: まいさん. <b>When</b>: 毎朝 六時<b>に</b>. <b>What</b>: 起きます (gets up).',
        v: 'page', d: { upto: 1, on: 1, words: [
          ['毎朝', 'まいあさ', 'maiasa', 'every morning'], ['六時に', 'ろくじに', 'rokuji ni', 'at six o’clock'], ['起きます', 'おきます', 'okimasu', 'get up']] } },
      { at: [2, '- て form joins actions in order: 洗って、飲みます'], head: ['て形でつなぐ', 'てけいでつなぐ', 'te-kei de tsunagu', 'joining with the て form'],
        say: 'The <b>て form</b> links actions in time order: first 洗って (washes), then 飲みます (drinks). Only the last verb shows the tense.',
        v: 'page', d: { upto: 2, on: 2, words: [
          ['顔を洗って', 'かおをあらって', 'kao o aratte', 'wash one’s face, and'], ['飲みます', 'のみます', 'nomimasu', 'drink']] } },
      { at: [3, '- A と B (nouns) = A and B: パンと卵'], head: ['名詞と名詞', 'めいしとめいし', 'meishi to meishi', 'noun and noun'],
        say: 'Between nouns, <b>と</b> means “and”: パンと卵. You may not know 卵 yet, but breakfast plus パン makes a good guess easy.',
        v: 'page', d: { upto: 3, on: 3, words: [
          ['朝ご飯', 'あさごはん', 'asagohan', 'breakfast'], ['パンと卵', 'パンとたまご', 'pan to tamago', 'bread and eggs']] } },
      { at: [4, 5, '- まで = as far as: 駅まで'], head: ['時間と道', 'じかんとみち', 'jikan to michi', 'time and the way'],
        say: 'Two quick facts: she leaves at 7:30, and the station is ten minutes away <b>on foot</b> (歩いて). まで marks the end point.',
        v: 'page', d: { upto: 5, on: 5, words: [
          ['家を出ます', 'いえをでます', 'ie o demasu', 'leave home'], ['駅まで', 'えきまで', 'eki made', 'as far as the station'], ['歩いて十分', 'あるいてじゅっぷん', 'aruite juppun', 'ten minutes on foot']] } },
      { at: [6, '- でも = but: the story turns here'], head: ['でも · 話が変わる', 'でも · はなしがかわる', 'demo · hanashi ga kawaru', 'but: the story turns'],
        say: '<b>でも</b> warns you: something is different today. Even a tiny story has a turn, and the reader should feel it coming.',
        v: 'page', d: { upto: 6, on: 6, words: [['でも', '', 'demo', 'but'], ['今日は雨', 'きょうはあめ', 'kyō wa ame', 'today it rains']],
          note: 'Words like <b>でも</b> are signposts. Slow down when you see one.' } },
      { at: [7, '- Guess a new word from the story first'], head: ['結末', 'けつまつ', 'ketsumatsu', 'the ending'],
        say: 'The ending answers the turn: rain, so she takes an umbrella and leaves <b>a little early</b>. You can guess 傘 from the story before you check it.',
        v: 'page', d: { upto: 7, on: 7, words: [['傘を持って', 'かさをもって', 'kasa o motte', 'taking an umbrella'], ['少し早く', 'すこしはやく', 'sukoshi hayaku', 'a little early']] } },
      { at: [6, 7], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'The story never says <b>why</b> she leaves early. You infer it: rain makes the walk slower. Good readers fill gaps like this without noticing.',
        v: 'ask', d: { q: ['まいさんは、どうして今日少し早く家を出ますか。', 'まいさんは、どうしてきょうすこしはやくいえをでますか。', 'Mai-san wa, dōshite kyō sukoshi hayaku ie o demasu ka.', 'Why does Mai leave home a little early today?'],
          o: [['コーヒーを飲みませんから。', '', '', 'Because she doesn’t drink coffee.'], ['駅が遠いですから。', '', '', 'Because the station is far.'],
            ['雨ですから。', '', '', 'Because it is raining.'], ['六時に起きますから。', '', '', 'Because she gets up at six.']], a: 2, ev: 6 } },
      { at: ['# How to read', '- Read a whole sentence before you stop', '- Guess a new word from the story first', '- Check the gloss only when you are stuck'], head: ['読み方のコツ', 'よみかたのコツ', 'yomikata no kotsu', 'how to read'],
        say: 'Three habits make graded reading work: read whole sentences, <b>guess first</b>, and look things up only when the story stops making sense.',
        v: 'rows', d: { cols: ['habit', 'why it helps'], ct: ['green', 'gray'], w: '300px 1fr', rows: [
          ['Read the whole sentence', 'The end of a Japanese sentence carries the verb and the meaning'],
          ['Guess from the story', 'Context often explains a word before a dictionary does'],
          ['Look up only when stuck', 'Stopping too often breaks the story and slows you down'],
          ['Choose easy books', 'If you know almost every word, you can read for the story']] } }
    ]
  }));

  /* ======================= 2. The blue umbrella (N5) ======================= */
  var UMBR = [
    ['金曜日の夕方、ケンさんは駅にいました。', 'きんようびのゆうがた、ケンさんはえきにいました。', 'Kin’yōbi no yūgata, Ken-san wa eki ni imashita.', 'On Friday evening, Ken was at the station.'],
    ['でも、青い傘がありませんでした。', 'でも、あおいかさがありませんでした。', 'Demo, aoi kasa ga arimasen deshita.', 'But his blue umbrella was gone.'],
    ['「すみません、青い傘はありませんか。」', '「すみません、あおいかさはありませんか。」', '“Sumimasen, aoi kasa wa arimasen ka.”', '“Excuse me, do you have a blue umbrella?”'],
    ['駅の人は「これですか」と聞きました。', 'えきのひとは「これですか」とききました。', 'Eki no hito wa “kore desu ka” to kikimashita.', 'The station worker asked, “Is it this one?”'],
    ['「いいえ、それは私のじゃありません。」', '「いいえ、それはわたしのじゃありません。」', '“Iie, sore wa watashi no ja arimasen.”', '“No, that one isn’t mine.”'],
    ['「じゃ、あれは？」', '', '“Ja, are wa?”', '“Then how about that one over there?”'],
    ['「あ、あれです！ありがとうございます。」', '', '“A, are desu! Arigatō gozaimasu.”', '“Oh, that’s it! Thank you very much.”']
  ];
  var KEN = ['Ken', 'passenger', 'blue'], STAFF = ['station worker', '', 'green'];
  S.push(lesson({
    level: 'core', key: 'c2', id: 'gr-n5-umbrella', title: 'The Blue Umbrella (N5)', pillar: 'N5 story', stitle: '青い傘',
    tag: 'A short N5 story told mostly in dialogue: <b>past ました forms</b>, quotes with と聞きました, and <b>これ・それ・あれ</b> to follow who points at what.',
    moral: 'In dialogue stories, track the speaker and where each thing is: これ, それ, あれ',
    story: UMBR,
    notes: [
      '# Reading notes',
      '- います / いました: people and animals are somewhere',
      '- あります / ありませんでした: things are (not) there',
      '- 「…」と聞きました = asked, “…”',
      '- これ near the speaker · それ near the listener · あれ far from both',
      '- じゃ、あれは？ The rest of the question is dropped',
      '',
      '# Polite past',
      'ます → ました · ません → ませんでした',
      'です → でした · じゃありません → じゃありませんでした'
    ],
    steps: [
      { at: [1, '- います / いました: people and animals are somewhere'], head: ['いつ・どこ・だれ', '', 'itsu · doko · dare', 'when, where, who'],
        say: 'The first line sets the scene: <b>when</b> (Friday evening), <b>who</b> (Ken) and <b>where</b> (the station). People use <b>いました</b>.',
        v: 'page', d: { upto: 1, on: 1, words: [['金曜日', 'きんようび', 'kin’yōbi', 'Friday'], ['夕方', 'ゆうがた', 'yūgata', 'evening'], ['いました', '', 'imashita', 'was (a person)']] } },
      { at: [2, '- あります / ありませんでした: things are (not) there'], head: ['問題が起きる', 'もんだいがおきる', 'mondai ga okiru', 'the problem'],
        say: 'Things use ある: <b>ありませんでした</b> = was not there. In two lines the story already has a problem to solve.',
        v: 'page', d: { upto: 2, on: 2, words: [['青い傘', 'あおいかさ', 'aoi kasa', 'blue umbrella'], ['ありませんでした', '', 'arimasen deshita', 'was not there']] } },
      { at: ['# Polite past', 'ます → ました · ません → ませんでした', 'です → でした · じゃありません → じゃありませんでした'], head: ['です・ますの過去', 'です・ますのかこ', 'desu · masu no kako', 'polite past'],
        say: 'N5 stories are often told in the <b>polite past</b>. Four endings cover almost every line.',
        v: 'rows', d: { cols: ['now', 'past', 'meaning'], ct: ['gray', 'blue', 'gray'], w: '1fr 1fr 1fr', rows: [
          [['います', 'imasu'], ['いました', 'imashita'], 'is / was (a person)'],
          [['ありません', 'arimasen'], ['ありませんでした', 'arimasen deshita'], 'is not / was not (a thing)'],
          [['聞きます', 'kikimasu'], ['聞きました', 'kikimashita'], 'asks / asked'],
          [['です', 'desu'], ['でした', 'deshita'], 'is / was']] } },
      { at: [3, 4, '- 「…」と聞きました = asked, “…”'], head: ['会話を読む', 'かいわをよむ', 'kaiwa o yomu', 'reading dialogue'],
        say: 'Ken speaks in 「 」. Then the narrator reports the worker’s question: <b>「これですか」と聞きました</b>, “asked, ‘Is it this one?’”',
        v: 'page', d: { upto: 4, on: 4, words: [['駅の人', 'えきのひと', 'eki no hito', 'station worker'], ['と聞きました', 'とききました', 'to kikimashita', 'asked (that …)']] } },
      { at: ['- これ near the speaker · それ near the listener · あれ far from both'], head: ['これ・それ・あれ', '', 'kore · sore · are', 'this, that, that over there'],
        say: 'Picture the scene. The worker holds an umbrella: for <b>her</b> it is これ, for Ken it is それ. A third one on the far shelf is <b>あれ</b> for both.',
        v: 'dist', d: { people: [STAFF, KEN], things: [[190, 'gray', 'これ', 'near the speaker'], [480, 'gray', 'それ', 'near the listener'], [670, 'blue', 'あれ', 'far from both']],
          note: 'The same umbrella is これ to the worker and それ to Ken.' } },
      { at: [5, 6, '- じゃ、あれは？ The rest of the question is dropped'], head: ['省略', 'しょうりゃく', 'shōryaku', 'leaving words out'],
        say: 'Ken answers with <b>それ</b>: the one near her. Then she asks just <b>じゃ、あれは？</b> Real dialogue drops what both people already know.',
        v: 'page', d: { upto: 6, on: 6, words: [['それは私のじゃありません', 'それはわたしのじゃありません', 'sore wa watashi no ja arimasen', 'that is not mine'], ['じゃ', '', 'ja', 'then, well']],
          note: 'Full version: あれは<b>あなたの傘ですか</b>。 Both people know it, so it goes.' } },
      { at: [7], head: ['見つかった', 'みつかった', 'mitsukatta', 'found it'],
        say: 'Happy ending: <b>あれです！</b> Notice the story never says “Ken got his umbrella back.” The dialogue shows it.',
        v: 'page', d: { upto: 7, on: 7, words: [['あれです', '', 'are desu', 'that’s the one'], ['ありがとうございます', '', 'arigatō gozaimasu', 'thank you very much']] } },
      { at: [5, 6, 7], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'Follow the pointing words to answer. The worker first held up one umbrella, then pointed far away.',
        v: 'ask', d: { q: ['ケンさんの傘はどれでしたか。', 'ケンさんのかさはどれでしたか。', 'Ken-san no kasa wa dore deshita ka.', 'Which one was Ken’s umbrella?'],
          o: [['駅の人が持っていた傘', '', '', 'The one the worker was holding'], ['遠くにあった傘', '', '', 'The one far away'],
            ['ケンさんが持っていた傘', '', '', 'The one Ken was holding'], ['駅の外の傘', '', '', 'One outside the station']], a: 1, ev: 7 } }
    ]
  }));

  /* ======================= 3. The first snow (N4) ======================= */
  var SNOW = [
    ['リナは南の島で育ったので、雪を見たことがなかった。', 'リナはみなみのしまでそだったので、ゆきをみたことがなかった。', 'Rina wa minami no shima de sodatta node, yuki o mita koto ga nakatta.', 'Rina grew up on a southern island, so she had never seen snow.'],
    ['十二月、仕事で札幌に引っ越した。', 'じゅうにがつ、しごとでさっぽろにひっこした。', 'Jūnigatsu, shigoto de Sapporo ni hikkoshita.', 'In December, she moved to Sapporo for work.'],
    ['ある朝、窓の外が真っ白だった。', 'あるあさ、まどのそとがまっしろだった。', 'Aru asa, mado no soto ga masshiro datta.', 'One morning, everything outside the window was white.'],
    ['「これが雪か」とリナは思った。', '「これがゆきか」とリナはおもった。', '“Kore ga yuki ka” to Rina wa omotta.', '“So this is snow,” Rina thought.'],
    ['急いでコートを着て、外に出た。', 'いそいでコートをきて、そとにでた。', 'Isoide kōto o kite, soto ni deta.', 'She quickly put on her coat and went outside.'],
    ['雪は思ったより冷たくて、柔らかかった。', 'ゆきはおもったよりつめたくて、やわらかかった。', 'Yuki wa omotta yori tsumetakute, yawarakakatta.', 'The snow was colder and softer than she had imagined.'],
    ['その夜、リナは島の家族に雪の写真を送った。', 'そのよる、リナはしまのかぞくにゆきのしゃしんをおくった。', 'Sono yoru, Rina wa shima no kazoku ni yuki no shashin o okutta.', 'That night, Rina sent a photo of the snow to her family on the island.']
  ];
  S.push(lesson({
    level: 'core', key: 'c3', id: 'gr-n4-first-snow', title: 'The First Snow (N4)', pillar: 'N4 story', stitle: 'はじめての雪',
    tag: 'An N4 story in <b>plain style</b>, the voice of most written stories: reasons with ので, experience with 〜たことがない, thoughts in 「 」と思った, and the four-part shape <b>起承転結</b>.',
    moral: 'Stories are told in plain style: read だ and た as narration, not rudeness',
    story: SNOW,
    notes: [
      '# Plain style (普通体)',
      'Stories and diaries use plain forms: 見た · なかった · だった',
      '',
      '# Reading notes',
      '- A ので B = B because of A (reason first)',
      '- 〜たことがない = have never done',
      '- ある朝 = one morning (a classic story opener)',
      '- 「…」と思った = thought, “…” (inner voice)',
      '- 思ったより = than (she) had thought',
      '',
      '# Story shape: 起承転結',
      '起 set-up · 承 development · 転 turn · 結 ending'
    ],
    steps: [
      { at: ['# Plain style (普通体)', 'Stories and diaries use plain forms: 見た · なかった · だった'], head: ['普通体で語る', 'ふつうたいでかたる', 'futsūtai de kataru', 'telling in plain style'],
        say: 'From N4 on, stories switch to <b>plain style</b>. It is not rude: it is simply the narrator’s voice, like the past tense in an English novel.',
        v: 'flow', d: { fh: 'polite (to a person)', from: ['雪を見たことがありませんでした。', 'ゆきをみたことがありませんでした。', 'Yuki o mita koto ga arimasen deshita.', 'I had never seen snow.'],
          via: ['です・ます → だ・た', 'narration'], th: 'plain (in a story)', to: ['雪を見たことがなかった。', 'ゆきをみたことがなかった。', 'Yuki o mita koto ga nakatta.', 'She had never seen snow.'], t: 'green',
          note: 'Dialogue inside 「 」 can still be polite. The narration around it stays plain.' } },
      { at: [1, '- A ので B = B because of A (reason first)', '- 〜たことがない = have never done'], head: ['理由と経験', 'りゆうとけいけん', 'riyū to keiken', 'reason and experience'],
        say: 'Japanese gives the <b>reason first</b>: 南の島で育った<b>ので</b> (because she grew up in the south), then the result: she <b>had never</b> seen snow.',
        v: 'page', d: { upto: 1, on: 1, words: [['育った', 'そだった', 'sodatta', 'grew up'], ['ので', '', 'node', 'because, so'], ['見たことがなかった', 'みたことがなかった', 'mita koto ga nakatta', 'had never seen']] } },
      { at: [2, 3, '- ある朝 = one morning (a classic story opener)'], head: ['場面が動く', 'ばめんがうごく', 'bamen ga ugoku', 'the scene moves'],
        say: 'She moves north for work. Then <b>ある朝</b>, “one morning”, the classic signal that the main event is about to happen.',
        v: 'page', d: { upto: 3, on: 3, words: [['引っ越した', 'ひっこした', 'hikkoshita', 'moved (house)'], ['ある朝', 'あるあさ', 'aru asa', 'one morning'], ['真っ白', 'まっしろ', 'masshiro', 'pure white']] } },
      { at: [4, '- 「…」と思った = thought, “…” (inner voice)'], head: ['心の声', 'こころのこえ', 'kokoro no koe', 'the inner voice'],
        say: '「これが雪か」と<b>思った</b>: 「 」 holds a thought here, not speech. The plain か is how people talk to themselves: “So this is snow.”',
        v: 'page', d: { upto: 4, on: 4, words: [['これが雪か', 'これがゆきか', 'kore ga yuki ka', 'so this is snow'], ['と思った', 'とおもった', 'to omotta', 'thought (that …)']] } },
      { at: [5, 6, '- 思ったより = than (she) had thought'], head: ['想像と現実', 'そうぞうとげんじつ', 'sōzō to genjitsu', 'imagined vs real'],
        say: 'The peak of the story: she touches the snow. 思った<b>より</b> = “than she had imagined”. 冷たくて joins two adjectives: cold <b>and</b> soft.',
        v: 'page', d: { upto: 6, on: 6, words: [['急いで', 'いそいで', 'isoide', 'in a hurry'], ['思ったより', 'おもったより', 'omotta yori', 'than (she) thought'], ['冷たくて、柔らかかった', 'つめたくて、やわらかかった', 'tsumetakute, yawarakakatta', 'cold and soft']] } },
      { at: [7], head: ['結び', 'むすび', 'musubi', 'the close'],
        say: 'The story closes where it began: with the island. She sends the snow home. A good ending often <b>links back</b> to the first line.',
        v: 'page', d: { upto: 7, on: 7, words: [['その夜', 'そのよる', 'sono yoru', 'that night'], ['家族', 'かぞく', 'kazoku', 'family'], ['送った', 'おくった', 'okutta', 'sent']] } },
      { at: ['# Story shape: 起承転結', '起 set-up · 承 development · 転 turn · 結 ending'], head: ['起承転結', 'きしょうてんけつ', 'kishōtenketsu', 'four-part story shape'],
        say: 'Many Japanese stories follow <b>起承転結</b>: set-up, development, a turn, and the ending. Knowing the shape tells you where the important line is.',
        v: 'arc', d: { pts: [['起', 'set-up', 'lines 1–2'], ['承', 'development', 'line 3'], ['転', 'turn', 'lines 4–6'], ['結', 'ending', 'line 7']],
          note: 'The <b>転</b> is the high point: here, the first touch of snow.' } },
      { at: [1], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'The answer sits in the very first line, before ので.',
        v: 'ask', d: { q: ['リナはどうして雪を見たことがなかったのですか。', 'リナはどうしてゆきをみたことがなかったのですか。', 'Rina wa dōshite yuki o mita koto ga nakatta no desu ka.', 'Why had Rina never seen snow?'],
          o: [['雪がきらいだったから', '', '', 'Because she disliked snow'], ['札幌に住んでいたから', '', '', 'Because she lived in Sapporo'],
            ['寒い国の会社で働いていたから', '', '', 'Because she worked for a company in a cold country'], ['南の島で育ったから', '', '', 'Because she grew up on a southern island']], a: 3, ev: 1 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gr-n5-morning': {
      facts: [['Graded reader', 'A book written with the vocabulary and grammar of one level, so a learner can read without a dictionary'],
        ['Extensive reading (多読)', 'Reading a lot of easy text quickly for the story, rather than a little hard text slowly'],
        ['Intensive reading (精読)', 'Reading a short, hard text slowly and checking every word: useful, but a different skill'],
        ['て form chain', 'Several actions in time order; only the last verb carries the tense']],
      pitfalls: ['Choosing a level that is too hard: if almost every line needs the dictionary, step down a level.',
        'Stopping at every unknown word. Read to the end of the sentence first; the context often explains it.',
        'Translating word by word into English instead of picturing the scene.'],
      uses: ['A daily ten-minute habit: one short story a day builds reading speed fast.',
        'Teachers and company trainers use graded stories to give learners realistic Japanese they can actually finish.'],
      interview: [{ q: 'Why read easy stories instead of hard ones?', a: 'Because speed and volume build fluency. When you know nearly every word, you read for meaning, meet the same patterns again and again, and finish books, which keeps you motivated.' }]
    },
    'gr-n5-umbrella': {
      facts: [['これ・それ・あれ・どれ', 'Near the speaker · near the listener · far from both · which?'],
        ['いる / ある', 'いる for people and animals, ある for things and plants'],
        ['「…」と聞いた', 'A direct quote; と marks what was said, asked or thought'],
        ['Ellipsis (省略)', 'Japanese drops subjects and repeated words that the listener already knows']],
      pitfalls: ['Reading それ as “that far away”. それ is near the listener; far from both is あれ.',
        'Using ある for a person: 駅に人がいます, not 人があります.'],
      uses: ['Lost-and-found, shops and stations: これ / それ / あれ are how people point at things every day.',
        'Following dialogue in manga, dramas and novels, where most subjects are left out.'],
      interview: [{ q: 'How do you know who is speaking in a Japanese dialogue with no names?', a: 'From the speech style and the context: polite or casual endings, words like 私 or the speaker’s role, and what each line answers. The narrator’s と聞きました / と言いました also tells you.' }]
    },
    'gr-n4-first-snow': {
      facts: [['普通体 (plain style)', 'The narrator’s voice in stories, diaries and news: だ · た · ない'],
        ['ので vs から', 'Both give a reason; ので sounds softer and more objective'],
        ['〜たことがある / ない', 'Have / have never done something (an experience)'],
        ['起承転結', 'Set-up, development, turn, ending: a common four-part shape for stories and even four-panel comics']],
      pitfalls: ['Reading plain style in a story as rude. Narration is plain; only speech style tells you about politeness.',
        'Thinking 「 」 always means speech. With と思った it is a thought.'],
      uses: ['Reading short stories, essays and blog posts, which are almost always in plain style.',
        'Four-panel comics (4コマ) often follow 起承転結, so the punchline is in the third or fourth panel.'],
      interview: [{ q: 'What is 起承転結, and why does it help a reader?', a: 'It is a four-part structure: set-up, development, a turn and an ending. If you expect it, you know the key event is in the 転, and you can follow a story even when some words are new.' }]
    }
  });
})();
