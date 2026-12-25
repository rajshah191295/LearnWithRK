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
  var WORDS = { line: '行', ev: '物語の中' };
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
    ['まいさんは毎朝六時に起きます。', 'まいさんはまいあさろくじにおきます。', 'Mai-san wa maiasa rokuji ni okimasu.', 'まいさんは毎朝六時に起きます。'],
    ['顔を洗って、コーヒーを飲みます。', 'かおをあらって、コーヒーをのみます。', 'Kao o aratte, kōhī o nomimasu.', '顔を洗って、コーヒーを飲みます。'],
    ['朝ご飯はパンと卵です。', 'あさごはんはパンとたまごです。', 'Asagohan wa pan to tamago desu.', '朝ご飯はパンと卵です。'],
    ['七時半に家を出ます。', 'しちじはんにいえをでます。', 'Shichiji han ni ie o demasu.', '七時半に家を出ます。'],
    ['駅まで歩いて十分です。', 'えきまであるいてじゅっぷんです。', 'Eki made aruite juppun desu.', '駅まで歩いて十分です。'],
    ['でも、今日は雨です。', 'でも、きょうはあめです。', 'Demo, kyō wa ame desu.', 'でも、今日は雨です。'],
    ['まいさんは傘を持って、少し早く家を出ます。', 'まいさんはかさをもって、すこしはやくいえをでます。', 'Mai-san wa kasa o motte, sukoshi hayaku ie o demasu.', 'まいさんは傘を持って、少し早く家を出ます。']
  ];
  if (MAI.length !== 7) fail('gr-n5-morning', 'story length');
  S.push(lesson({
    level: 'core', key: 'c1', id: 'gr-n5-morning', title: 'まいさんの朝（N5）', pillar: 'N5の物語', stitle: 'まいさんの朝',
    tag: '七つの文でできたN5の物語を、多読のやり方で読みます。<b>一文ずつ</b>、文脈から推測し、長く止まらずに読み進めます。',
    moral: '文ごとに読み、止まらず進み、言葉の意味は物語に教えてもらう',
    story: MAI,
    notes: [
      '# 多読用の読み物とは',
      '一つのレベルの言葉と文法だけで書かれた物語',
      '',
      '# 読むためのメモ',
      '- 時間 + に：六時に・七時半に',
      '- て形は動作を順番につなぐ：洗って、飲みます',
      '- A と B（名詞）= A と B：パンと卵',
      '- まで = 終点：駅まで',
      '- でも = 逆接：ここで話が変わる',
      '',
      '# 読み方',
      '- 止まる前に一文を最後まで読む',
      '- 新しい言葉は、まず物語から推測する',
      '- 説明を見るのは、分からなくて困ったときだけ'
    ],
    steps: [
      { at: ['# 多読用の読み物とは', '一つのレベルの言葉と文法だけで書かれた物語'], head: ['多読用の読み物', 'たどくようのよみもの', 'tadoku-yō no yomimono', '多読用の読み物'],
        say: '<b>多読用の読み物</b>は、一つのレベルの言葉と文法だけで物語を語ります。同じ「雨」でも、N5、N3、N1 ではまったく違う文になります。',
        v: 'cards', d: { items: [
          { h: 'N5', t: 'green', s: ['今日は雨です。', 'きょうはあめです。', 'Kyō wa ame desu.', '今日は雨です。'] },
          { h: 'N3', t: 'blue', s: ['朝から雨が降り続いている。', 'あさからあめがふりつづいている。', 'Asa kara ame ga furitsuzuite iru.', '朝から雨が降り続いている。'] },
          { h: 'N1', t: 'purple', s: ['夜明け前から降りしきる雨が、街の音を消していた。', 'よあけまえからふりしきるあめが、まちのおとをけしていた。', '', '夜明け前から降りしきる雨が、街の音を消していた。'] }],
          note: 'ほとんどの言葉が分かるレベルから始めましょう。そこで読む速さが伸びます。' } },
      { at: [1, '- 時間 + に：六時に・七時半に'], head: ['一文ずつ読む', 'いちぶんずつよむ', 'ichibun zutsu yomu', '一文ずつ読む'],
        say: 'まず最初の一文を最後まで読みます。<b>だれ</b>：まいさん。<b>いつ</b>：毎朝 六時<b>に</b>。<b>何を</b>：起きます。',
        v: 'page', d: { upto: 1, on: 1, words: [
          ['毎朝', 'まいあさ', 'maiasa', '毎朝'], ['六時に', 'ろくじに', 'rokuji ni', '六時に'], ['起きます', 'おきます', 'okimasu', '起きます']] } },
      { at: [2, '- て形は動作を順番につなぐ：洗って、飲みます'], head: ['て形でつなぐ', 'てけいでつなぐ', 'te-kei de tsunagu', 'て形でつなぐ'],
        say: '<b>て形</b>は動作を時間の順につなぎます。まず 洗って、次に 飲みます。時制を表すのは最後の動詞だけです。',
        v: 'page', d: { upto: 2, on: 2, words: [
          ['顔を洗って', 'かおをあらって', 'kao o aratte', '顔を洗って'], ['飲みます', 'のみます', 'nomimasu', '飲みます']] } },
      { at: [3, '- A と B（名詞）= A と B：パンと卵'], head: ['名詞と名詞', 'めいしとめいし', 'meishi to meishi', '名詞と名詞'],
        say: '名詞と名詞の間の<b>と</b>は「そして」の意味です：パンと卵。卵 を知らなくても、朝ご飯 と パン から簡単に推測できます。',
        v: 'page', d: { upto: 3, on: 3, words: [
          ['朝ご飯', 'あさごはん', 'asagohan', '朝ご飯'], ['パンと卵', 'パンとたまご', 'pan to tamago', 'パンと卵']] } },
      { at: [4, 5, '- まで = 終点：駅まで'], head: ['時間と道', 'じかんとみち', 'jikan to michi', '時間と道'],
        say: '二つの事実です。七時半に家を出て、駅までは<b>歩いて</b>十分。まで は終点を表します。',
        v: 'page', d: { upto: 5, on: 5, words: [
          ['家を出ます', 'いえをでます', 'ie o demasu', '家を出ます'], ['駅まで', 'えきまで', 'eki made', '駅まで'], ['歩いて十分', 'あるいてじゅっぷん', 'aruite juppun', '歩いて十分']] } },
      { at: [6, '- でも = 逆接：ここで話が変わる'], head: ['でも · 話が変わる', 'でも · はなしがかわる', 'demo · hanashi ga kawaru', 'でも · 話が変わる'],
        say: '<b>でも</b>は合図です。今日は何かが違います。小さな物語にも転があり、読者はそれを感じ取るべきです。',
        v: 'page', d: { upto: 6, on: 6, words: [['でも', '', 'demo', 'でも'], ['今日は雨', 'きょうはあめ', 'kyō wa ame', '今日は雨']],
          note: '<b>でも</b>のような言葉は道しるべです。見つけたら、ゆっくり読みましょう。' } },
      { at: [7, '- 新しい言葉は、まず物語から推測する'], head: ['結末', 'けつまつ', 'ketsumatsu', '結末'],
        say: '結末が転に答えます。雨なので、傘を持って<b>少し早く</b>出ます。傘 は、調べる前に物語から推測できます。',
        v: 'page', d: { upto: 7, on: 7, words: [['傘を持って', 'かさをもって', 'kasa o motte', '傘を持って'], ['少し早く', 'すこしはやく', 'sukoshi hayaku', '少し早く']] } },
      { at: [6, 7], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', '内容チェック'],
        say: '物語は、なぜ早く出るのかを<b>言っていません</b>。雨だと歩くのに時間がかかる、と推測するのです。上手な読み手は、こうした行間を自然に埋めています。',
        v: 'ask', d: { q: ['まいさんは、どうして今日少し早く家を出ますか。', 'まいさんは、どうしてきょうすこしはやくいえをでますか。', 'Mai-san wa, dōshite kyō sukoshi hayaku ie o demasu ka.', 'まいさんは、どうして今日少し早く家を出ますか。'],
          o: [['コーヒーを飲みませんから。', '', '', 'コーヒーを飲みませんから。'], ['駅が遠いですから。', '', '', '駅が遠いですから。'],
            ['雨ですから。', '', '', '雨ですから。'], ['六時に起きますから。', '', '', '六時に起きますから。']], a: 2, ev: 6 } },
      { at: ['# 読み方', '- 止まる前に一文を最後まで読む', '- 新しい言葉は、まず物語から推測する', '- 説明を見るのは、分からなくて困ったときだけ'], head: ['読み方のコツ', 'よみかたのコツ', 'yomikata no kotsu', '読み方のコツ'],
        say: '多読を成功させる三つの習慣：文を最後まで読む、<b>まず推測する</b>、そして物語の意味が通らなくなったときだけ調べる。',
        v: 'rows', d: { cols: ['習慣', '役立つ理由'], ct: ['green', 'gray'], w: '300px 1fr', rows: [
          ['文を最後まで読む', '日本語の文は、最後に動詞と意味がある'],
          ['物語から推測する', '辞書より先に、文脈が言葉を説明してくれることが多い'],
          ['調べるのは困ったときだけ', '何度も止まると物語が途切れ、読むのが遅くなる'],
          ['やさしい本を選ぶ', 'ほとんどの言葉が分かれば、物語そのものを楽しめる']] } }
    ]
  }));

  /* ======================= 2. The blue umbrella (N5) ======================= */
  var UMBR = [
    ['金曜日の夕方、ケンさんは駅にいました。', 'きんようびのゆうがた、ケンさんはえきにいました。', 'Kin’yōbi no yūgata, Ken-san wa eki ni imashita.', '金曜日の夕方、ケンさんは駅にいました。'],
    ['でも、青い傘がありませんでした。', 'でも、あおいかさがありませんでした。', 'Demo, aoi kasa ga arimasen deshita.', 'でも、青い傘がありませんでした。'],
    ['「すみません、青い傘はありませんか。」', '「すみません、あおいかさはありませんか。」', '“Sumimasen, aoi kasa wa arimasen ka.”', '「すみません、青い傘はありませんか。」'],
    ['駅の人は「これですか」と聞きました。', 'えきのひとは「これですか」とききました。', 'Eki no hito wa “kore desu ka” to kikimashita.', '駅の人は「これですか」と聞きました。'],
    ['「いいえ、それは私のじゃありません。」', '「いいえ、それはわたしのじゃありません。」', '“Iie, sore wa watashi no ja arimasen.”', '「いいえ、それは私のじゃありません。」'],
    ['「じゃ、あれは？」', '', '“Ja, are wa?”', '「じゃ、あれは？」'],
    ['「あ、あれです！ありがとうございます。」', '', '“A, are desu! Arigatō gozaimasu.”', '「あ、あれです！ありがとうございます。」']
  ];
  var KEN = ['ケン', '乗客', 'blue'], STAFF = ['駅員', '', 'green'];
  S.push(lesson({
    level: 'core', key: 'c2', id: 'gr-n5-umbrella', title: '青い傘（N5）', pillar: 'N5の物語', stitle: '青い傘',
    tag: 'ほとんど会話で進むN5の短い物語です。<b>ました形の過去</b>、と聞きました による引用、そして<b>これ・それ・あれ</b>で、だれが何を指しているかを追います。',
    moral: '会話の物語では、話し手と、物がどこにあるか（これ・それ・あれ）を追う',
    story: UMBR,
    notes: [
      '# 読むためのメモ',
      '- います / いました：人や動物がどこかにいる',
      '- あります / ありませんでした：物がある（なかった）',
      '- 「…」と聞きました = 「…」とたずねた',
      '- これ は話し手の近く・それ は聞き手の近く・あれ は両方から遠い',
      '- じゃ、あれは？ 質問の残りが省略されている',
      '',
      '# です・ますの過去',
      'ます → ました · ません → ませんでした',
      'です → でした · じゃありません → じゃありませんでした'
    ],
    steps: [
      { at: [1, '- います / いました：人や動物がどこかにいる'], head: ['いつ・どこ・だれ', '', 'itsu · doko · dare', 'いつ・どこ・だれ'],
        say: '最初の行で場面が決まります。<b>いつ</b>（金曜日の夕方）、<b>だれ</b>（ケン）、<b>どこ</b>（駅）。人には<b>いました</b>を使います。',
        v: 'page', d: { upto: 1, on: 1, words: [['金曜日', 'きんようび', 'kin’yōbi', '金曜日'], ['夕方', 'ゆうがた', 'yūgata', '夕方'], ['いました', '', 'imashita', 'いました']] } },
      { at: [2, '- あります / ありませんでした：物がある（なかった）'], head: ['問題が起きる', 'もんだいがおきる', 'mondai ga okiru', '問題が起きる'],
        say: '物には ある を使います。<b>ありませんでした</b> = そこになかった。二行で、物語にはもう解決すべき問題があります。',
        v: 'page', d: { upto: 2, on: 2, words: [['青い傘', 'あおいかさ', 'aoi kasa', '青い傘'], ['ありませんでした', '', 'arimasen deshita', 'ありませんでした']] } },
      { at: ['# です・ますの過去', 'ます → ました · ません → ませんでした', 'です → でした · じゃありません → じゃありませんでした'], head: ['です・ますの過去', 'です・ますのかこ', 'desu · masu no kako', 'です・ますの過去'],
        say: 'N5の物語は<b>です・ますの過去形</b>で語られることがよくあります。四つの文末で、ほぼすべての行が読めます。',
        v: 'rows', d: { cols: ['今', '過去', '意味'], ct: ['gray', 'blue', 'gray'], w: '1fr 1fr 1fr', rows: [
          [['います', 'imasu'], ['いました', 'imashita'], 'いる / いた（人）'],
          [['ありません', 'arimasen'], ['ありませんでした', 'arimasen deshita'], 'ない / なかった（物）'],
          [['聞きます', 'kikimasu'], ['聞きました', 'kikimashita'], '聞く / 聞いた'],
          [['です', 'desu'], ['でした', 'deshita'], 'だ / だった']] } },
      { at: [3, 4, '- 「…」と聞きました = 「…」とたずねた'], head: ['会話を読む', 'かいわをよむ', 'kaiwa o yomu', '会話を読む'],
        say: 'ケンの言葉は「 」の中です。次に語り手が駅員の質問を伝えます：<b>「これですか」と聞きました</b>。',
        v: 'page', d: { upto: 4, on: 4, words: [['駅の人', 'えきのひと', 'eki no hito', '駅員'], ['と聞きました', 'とききました', 'to kikimashita', 'と聞きました']] } },
      { at: ['- これ は話し手の近く・それ は聞き手の近く・あれ は両方から遠い'], head: ['これ・それ・あれ', '', 'kore · sore · are', 'これ・それ・あれ'],
        say: '場面を思い浮かべましょう。駅員が傘を持っています。<b>駅員</b>にとっては これ、ケンにとっては それ です。遠くの棚にある三本目は、二人にとって<b>あれ</b>です。',
        v: 'dist', d: { people: [STAFF, KEN], things: [[190, 'gray', 'これ', '話し手の近く'], [480, 'gray', 'それ', '聞き手の近く'], [670, 'blue', 'あれ', '両方から遠い']],
          note: '同じ傘が、駅員にとっては これ、ケンにとっては それ です。' } },
      { at: [5, 6, '- じゃ、あれは？ 質問の残りが省略されている'], head: ['省略', 'しょうりゃく', 'shōryaku', '省略'],
        say: 'ケンは<b>それ</b>で答えます。駅員の近くにある傘です。次に駅員は<b>じゃ、あれは？</b>とだけ聞きます。実際の会話では、二人とも分かっていることは省きます。',
        v: 'page', d: { upto: 6, on: 6, words: [['それは私のじゃありません', 'それはわたしのじゃありません', 'sore wa watashi no ja arimasen', 'それは私のじゃありません'], ['じゃ', '', 'ja', 'じゃ']],
          note: '省略しない形：あれは<b>あなたの傘ですか</b>。 二人とも分かっているので、省かれます。' } },
      { at: [7], head: ['見つかった', 'みつかった', 'mitsukatta', '見つかった'],
        say: 'ハッピーエンドです：<b>あれです！</b> 物語は「ケンは傘を取り戻した」とは言っていません。会話がそれを示しています。',
        v: 'page', d: { upto: 7, on: 7, words: [['あれです', '', 'are desu', 'あれです'], ['ありがとうございます', '', 'arigatō gozaimasu', 'ありがとうございます']] } },
      { at: [5, 6, 7], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', '内容チェック'],
        say: '指し示す言葉を追って答えましょう。駅員は最初に一本を持ち上げ、次に遠くを指しました。',
        v: 'ask', d: { q: ['ケンさんの傘はどれでしたか。', 'ケンさんのかさはどれでしたか。', 'Ken-san no kasa wa dore deshita ka.', 'ケンさんの傘はどれでしたか。'],
          o: [['駅の人が持っていた傘', '', '', '駅の人が持っていた傘'], ['遠くにあった傘', '', '', '遠くにあった傘'],
            ['ケンさんが持っていた傘', '', '', 'ケンさんが持っていた傘'], ['駅の外の傘', '', '', '駅の外の傘']], a: 1, ev: 7 } }
    ]
  }));

  /* ======================= 3. The first snow (N4) ======================= */
  var SNOW = [
    ['リナは南の島で育ったので、雪を見たことがなかった。', 'リナはみなみのしまでそだったので、ゆきをみたことがなかった。', 'Rina wa minami no shima de sodatta node, yuki o mita koto ga nakatta.', 'リナは南の島で育ったので、雪を見たことがなかった。'],
    ['十二月、仕事で札幌に引っ越した。', 'じゅうにがつ、しごとでさっぽろにひっこした。', 'Jūnigatsu, shigoto de Sapporo ni hikkoshita.', '十二月、仕事で札幌に引っ越した。'],
    ['ある朝、窓の外が真っ白だった。', 'あるあさ、まどのそとがまっしろだった。', 'Aru asa, mado no soto ga masshiro datta.', 'ある朝、窓の外が真っ白だった。'],
    ['「これが雪か」とリナは思った。', '「これがゆきか」とリナはおもった。', '“Kore ga yuki ka” to Rina wa omotta.', '「これが雪か」とリナは思った。'],
    ['急いでコートを着て、外に出た。', 'いそいでコートをきて、そとにでた。', 'Isoide kōto o kite, soto ni deta.', '急いでコートを着て、外に出た。'],
    ['雪は思ったより冷たくて、柔らかかった。', 'ゆきはおもったよりつめたくて、やわらかかった。', 'Yuki wa omotta yori tsumetakute, yawarakakatta.', '雪は思ったより冷たくて、柔らかかった。'],
    ['その夜、リナは島の家族に雪の写真を送った。', 'そのよる、リナはしまのかぞくにゆきのしゃしんをおくった。', 'Sono yoru, Rina wa shima no kazoku ni yuki no shashin o okutta.', 'その夜、リナは島の家族に雪の写真を送った。']
  ];
  S.push(lesson({
    level: 'core', key: 'c3', id: 'gr-n4-first-snow', title: 'はじめての雪（N4）', pillar: 'N4の物語', stitle: 'はじめての雪',
    tag: 'ほとんどの物語の語り口である<b>普通体</b>で書かれたN4の物語です。ので による理由、〜たことがない による経験、「 」と思った による心の声、そして四つの部分からなる<b>起承転結</b>を学びます。',
    moral: '物語は普通体で語られる。だ・た は失礼ではなく、語りの声として読む',
    story: SNOW,
    notes: [
      '# 普通体',
      '物語や日記は普通形を使う：見た・なかった・だった',
      '',
      '# 読むためのメモ',
      '- A ので B = A が理由で B（理由が先）',
      '- 〜たことがない = 一度もしたことがない',
      '- ある朝 = ある日の朝（物語の定番の書き出し）',
      '- 「…」と思った = 「…」と思った（心の声）',
      '- 思ったより = 思っていたよりも',
      '',
      '# 物語の形：起承転結',
      '起 導入・承 展開・転 転換・結 結末'
    ],
    steps: [
      { at: ['# 普通体', '物語や日記は普通形を使う：見た・なかった・だった'], head: ['普通体で語る', 'ふつうたいでかたる', 'futsūtai de kataru', '普通体で語る'],
        say: 'N4からは、物語は<b>普通体</b>に変わります。失礼なのではなく、英語の小説の過去形のような、ただの語り手の声です。',
        v: 'flow', d: { fh: '丁寧（人に向けて）', from: ['雪を見たことがありませんでした。', 'ゆきをみたことがありませんでした。', 'Yuki o mita koto ga arimasen deshita.', '雪を見たことがありませんでした。'],
          via: ['です・ます → だ・た', '語り'], th: '普通（物語の中）', to: ['雪を見たことがなかった。', 'ゆきをみたことがなかった。', 'Yuki o mita koto ga nakatta.', '雪を見たことがなかった。'], t: 'green',
          note: '「 」の中の会話は丁寧なままでもかまいません。その周りの語りは普通体のままです。' } },
      { at: [1, '- A ので B = A が理由で B（理由が先）', '- 〜たことがない = 一度もしたことがない'], head: ['理由と経験', 'りゆうとけいけん', 'riyū to keiken', '理由と経験'],
        say: '日本語は<b>理由が先</b>です：南の島で育った<b>ので</b>（南で育ったから）、そして結果：雪を見たことが<b>なかった</b>。',
        v: 'page', d: { upto: 1, on: 1, words: [['育った', 'そだった', 'sodatta', '育った'], ['ので', '', 'node', 'ので'], ['見たことがなかった', 'みたことがなかった', 'mita koto ga nakatta', '見たことがなかった']] } },
      { at: [2, 3, '- ある朝 = ある日の朝（物語の定番の書き出し）'], head: ['場面が動く', 'ばめんがうごく', 'bamen ga ugoku', '場面が動く'],
        say: '仕事で北へ引っ越します。そして<b>ある朝</b>。大きな出来事がこれから起こるという、定番の合図です。',
        v: 'page', d: { upto: 3, on: 3, words: [['引っ越した', 'ひっこした', 'hikkoshita', '引っ越した'], ['ある朝', 'あるあさ', 'aru asa', 'ある朝'], ['真っ白', 'まっしろ', 'masshiro', '真っ白']] } },
      { at: [4, '- 「…」と思った = 「…」と思った（心の声）'], head: ['心の声', 'こころのこえ', 'kokoro no koe', '心の声'],
        say: '「これが雪か」と<b>思った</b>：ここでの「 」は言葉ではなく、心の中の考えです。普通体の か は、ひとりごとの言い方です。',
        v: 'page', d: { upto: 4, on: 4, words: [['これが雪か', 'これがゆきか', 'kore ga yuki ka', 'これが雪か'], ['と思った', 'とおもった', 'to omotta', 'と思った']] } },
      { at: [5, 6, '- 思ったより = 思っていたよりも'], head: ['想像と現実', 'そうぞうとげんじつ', 'sōzō to genjitsu', '想像と現実'],
        say: '物語の山場：雪にさわります。思った<b>より</b> = 想像していたよりも。冷たくて は二つの形容詞をつなぎます：冷たく、<b>そして</b>柔らかい。',
        v: 'page', d: { upto: 6, on: 6, words: [['急いで', 'いそいで', 'isoide', '急いで'], ['思ったより', 'おもったより', 'omotta yori', '思ったより'], ['冷たくて、柔らかかった', 'つめたくて、やわらかかった', 'tsumetakute, yawarakakatta', '冷たくて、柔らかかった']] } },
      { at: [7], head: ['結び', 'むすび', 'musubi', '結び'],
        say: '物語は始まった場所、島で終わります。雪を家族に送ります。よい結末は、最初の行と<b>つながる</b>ことがよくあります。',
        v: 'page', d: { upto: 7, on: 7, words: [['その夜', 'そのよる', 'sono yoru', 'その夜'], ['家族', 'かぞく', 'kazoku', '家族'], ['送った', 'おくった', 'okutta', '送った']] } },
      { at: ['# 物語の形：起承転結', '起 導入・承 展開・転 転換・結 結末'], head: ['起承転結', 'きしょうてんけつ', 'kishōtenketsu', '起承転結'],
        say: '日本の物語の多くは<b>起承転結</b>に沿っています。導入、展開、転換、結末。形を知っていれば、大事な行がどこにあるか分かります。',
        v: 'arc', d: { pts: [['起', '導入', '1〜2行目'], ['承', '展開', '3行目'], ['転', '転換', '4〜6行目'], ['結', '結末', '7行目']],
          note: '<b>転</b>が山場です。ここでは、初めて雪にさわる場面です。' } },
      { at: [1], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', '内容チェック'],
        say: '答えは最初の行の、ので の前にあります。',
        v: 'ask', d: { q: ['リナはどうして雪を見たことがなかったのですか。', 'リナはどうしてゆきをみたことがなかったのですか。', 'Rina wa dōshite yuki o mita koto ga nakatta no desu ka.', 'リナはどうして雪を見たことがなかったのですか。'],
          o: [['雪がきらいだったから', '', '', '雪がきらいだったから'], ['札幌に住んでいたから', '', '', '札幌に住んでいたから'],
            ['寒い国の会社で働いていたから', '', '', '寒い国の会社で働いていたから'], ['南の島で育ったから', '', '', '南の島で育ったから']], a: 3, ev: 1 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gr-n5-morning': {
      facts: [['多読用の読み物（グレイデッド・リーダー）', '一つのレベルの語彙と文法で書かれた本。学習者が辞書なしで読める'],
        ['多読', '難しい文章を少しゆっくり読むのではなく、やさしい文章をたくさん、物語を楽しみながら速く読むこと'],
        ['精読', '短く難しい文章を、一語ずつ確かめながらゆっくり読むこと。役に立つが、別の力'],
        ['て形のつながり', 'いくつもの動作を時間の順に並べる。時制を表すのは最後の動詞だけ']],
      pitfalls: ['難しすぎるレベルを選ぶこと。ほぼ毎行で辞書が必要なら、レベルを一つ下げましょう。',
        '知らない言葉のたびに止まること。まず文を最後まで読みましょう。たいてい文脈が説明してくれます。',
        '場面を思い浮かべずに、一語ずつ英語に訳すこと。'],
      uses: ['毎日十分の習慣：一日一つの短い物語で、読む速さがぐんと伸びます。',
        '教師や企業の研修担当者は、学習者が最後まで読める自然な日本語として、多読用の物語を使います。'],
      interview: [{ q: 'なぜ難しい物語ではなく、やさしい物語を読むのですか。', a: '速さと量が流暢さを育てるからです。ほぼすべての言葉が分かれば意味を追って読め、同じ文型に何度も出会い、本を読み終えられるので、やる気も続きます。' }]
    },
    'gr-n5-umbrella': {
      facts: [['これ・それ・あれ・どれ', '話し手の近く・聞き手の近く・両方から遠い・どれ？'],
        ['いる / ある', 'いる は人や動物、ある は物や植物'],
        ['「…」と聞いた', '直接引用。と は言ったこと、聞いたこと、思ったことを示す'],
        ['省略', '日本語では、聞き手がすでに知っている主語やくり返しの言葉を省く']],
      pitfalls: ['それ を「遠くのあれ」と読むこと。それ は聞き手の近く、両方から遠いのは あれ です。',
        '人に ある を使うこと：駅に人がいます であり、人があります ではありません。'],
      uses: ['忘れ物の窓口、店、駅：これ・それ・あれ は、毎日物を指すときの言い方です。',
        '主語のほとんどが省かれる、マンガやドラマ、小説の会話を追うとき。'],
      interview: [{ q: '名前のない日本語の会話で、だれが話しているかはどう分かりますか。', a: '話し方と文脈からです。丁寧か普通かの文末、私 などの言葉や話し手の立場、そして各行が何に答えているか。語り手の と聞きました / と言いました も手がかりになります。' }]
    },
    'gr-n4-first-snow': {
      facts: [['普通体', '物語、日記、ニュースの語りの声：だ・た・ない'],
        ['ので と から', 'どちらも理由を表す。ので のほうがやわらかく、客観的に聞こえる'],
        ['〜たことがある / ない', '〜したことがある / 一度もない（経験）'],
        ['起承転結', '導入、展開、転換、結末：物語や四コママンガにもよく見られる四部構成']],
      pitfalls: ['物語の普通体を失礼だと読むこと。語りは普通体で、丁寧さが分かるのは会話の話し方だけです。',
        '「 」はいつも話し言葉だと思うこと。と思った と一緒なら、それは考えです。'],
      uses: ['ほとんどいつも普通体で書かれる、短編小説、随筆、ブログを読むとき。',
        '四コママンガはよく起承転結に沿っているので、オチは三コマ目か四コマ目にあります。'],
      interview: [{ q: '起承転結とは何ですか。なぜ読み手の助けになるのですか。', a: '導入、展開、転換、結末の四部構成です。これを予想していれば、大事な出来事が転にあると分かり、知らない言葉があっても物語を追えます。' }]
    }
  });
})();
