/* Idioms & Yojijukugo track: the shared stage engine (window.TYJ, used by every level file) + the
 * Foundations lessons (level 'core'): what a 四字熟語 is, numbers inside idioms, body-part idioms (慣用句).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their text
 * (the `at` list of a step holds full note lines, so the Japanese copy translates both the same way) and
 * throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * Idioms are shared language (facts); every explanation, example sentence and dialogue is original,
 * written for this track. People, companies and figures are fictional examples.
 * CSS: core.css (every class and id starts with tyojijukugo-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var PX = 'tyojijukugo-';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('yojijukugo ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (shown only when it differs) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k !== 1)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="' + PX + 'ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="' + PX + 'ro">' + s[2] + '</span>' : '';
    return '<span class="' + PX + 'jp">' + s[0] + '</span>' + (ka || ro ? '<span class="' + PX + 'rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="' + PX + 'en">' + s[3] + '</span>' : '');
  };
  /* a four-character idiom: { k, r: [reading of each kanji], ro, lit, mean } — the readings must join up */
  var checkY = function (y, where) {
    if (!y || typeof y.k !== 'string' || y.k.length !== 4) fail(where, 'yoji must have 4 characters: ' + (y && y.k));
    if (!Array.isArray(y.r) || y.r.length !== 4 || y.r.some(function (r) { return !r; })) fail(where, 'yoji needs 4 readings: ' + y.k);
    if (!y.ro || !y.mean) fail(where, 'yoji needs romaji and meaning: ' + y.k);
    return y;
  };
  /* finder: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name, 'note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    a.show(on.trim());
  };
  var D = function (ms) { return ' style="--d:' + ms + 'ms"'; };
  var note = function (n, ms) { return n ? '<div class="' + PX + 'note ' + PX + 'pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };

  /* a person: a round head with a short label, used in dialogues */
  var person = function (c, mood) {
    return '<div class="' + PX + 'who ' + c[2] + (mood ? ' ' + PX + mood : '') + '"><i>' + c[3] + '</i>' +
      '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* yoji: { y: idiom, pairs: [label of chars 1-2, label of chars 3-4], mark: [indexes], markNote, ex: S, t, note }
     Four tiles drop in one by one, readings appear under them, brackets join them 2 + 2,
     then the literal picture and the real meaning appear on the right. */
  V.yoji = function (d, w) {
    var y = checkY(d.y, w), t = d.t || 'purple', mk = d.mark || [];
    if (d.ex) checkS(d.ex, w);
    var tiles = y.k.split('').map(function (ch, k) {
      return '<div class="' + PX + 'tile ' + (mk.indexOf(k) >= 0 ? 'amber ' + PX + 'mk' : t) + ' ' + PX + 'drop"' + D(k * 260) + '>' +
        '<b>' + ch + '</b><span class="' + PX + 'pop"' + D(1100 + k * 120) + '>' + y.r[k] + '</span></div>';
    }).join('');
    var pr = d.pairs ? '<div class="' + PX + 'pairs">' + d.pairs.map(function (p, k) {
      return '<div class="' + PX + 'br ' + PX + 'grow"' + D(1700 + k * 300) + '><span>' + p + '</span></div>';
    }).join('') + '</div>' : '';
    return '<div class="' + PX + 'yoji"><div class="' + PX + 'yl"><div class="' + PX + 'tiles">' + tiles + '</div>' + pr +
      '<div class="' + PX + 'yro ' + PX + 'pop"' + D(1500) + '>' + y.ro + '</div></div>' +
      '<div class="' + PX + 'yr">' +
      (y.lit ? '<div class="card gray ' + PX + 'ym ' + PX + 'pop"' + D(2300) + '><div class="' + PX + 'h">literal picture</div>' + y.lit + '</div>' : '') +
      '<div class="card ' + t + ' ' + PX + 'ym ' + PX + 'on ' + PX + 'pop"' + D(2800) + '><div class="' + PX + 'h">real meaning</div>' + y.mean + '</div>' +
      (d.markNote ? '<div class="card amber ' + PX + 'ym ' + PX + 'pop"' + D(3200) + '><div class="' + PX + 'h">watch out</div>' + d.markNote + '</div>' : '') +
      '</div></div>' +
      (d.ex ? '<div class="card ' + t + ' ' + PX + 'ex ' + PX + 'pop"' + D(3400) + '>' + J(d.ex) + '</div>' : '') + note(d.note, 3700);
  };
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    var nc = d.cols || d.items.length;
    return '<div class="' + PX + 'cards' + (nc >= 4 ? ' ' + PX + 'c4' : '') + '" style="--n:' + nc + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' ' + PX + 'on' : ' ' + PX + 'dim';
      return '<div class="card ' + (c.t || 'gray') + ' ' + PX + 'cd ' + PX + 'pop' + st + '"' + D(k * 260) + '>' +
        (c.h ? '<div class="' + PX + 'h">' + c.h + '</div>' : '') + (c.big ? '<b class="' + PX + 'big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="' + PX + 'nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 260 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="' + PX + 'flow">' +
      '<div class="card gray ' + PX + 'fb">' + (d.fh ? '<div class="' + PX + 'h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="' + PX + 'via ' + t + ' ' + PX + 'pop"' + D(400) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' ' + PX + 'fb ' + PX + 'to ' + PX + 'pop"' + D(1000) + '>' + (d.th ? '<div class="' + PX + 'h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      (d.chips ? '<div class="' + PX + 'chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' ' + PX + 'pop"' + D(1500 + k * 220) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1700 + (d.chips ? d.chips.length * 220 : 0));
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    if (d.rows.length > 6) fail(w, 'rows: at most 6 rows');
    var ct = d.ct || [];
    return '<div class="' + PX + 'grid' + (d.rows.length > 4 ? ' ' + PX + 'tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="' + PX + 'th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="' + PX + 'c ' + (ct[j] || 'gray') + ' ' + PX + 'pop' + (d.on === k ? ' ' + PX + 'on' : '') + '"' + D(200 + k * 280 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 280);
  };
  /* talk: { lines: [[who, S, mood]], fresh: how many of the last lines are new } ; cast from the lesson:
     cast entry = [name, role, tone, short label in the avatar, side (0 left / 1 right)] */
  V.talk = function (d, w, L) {
    var n = d.lines.length, f = d.fresh === undefined ? 1 : d.fresh;
    if (n > 4) fail(w, 'talk: at most 4 lines');
    return '<div class="' + PX + 'talk">' + d.lines.map(function (ln, k) {
      var c = L.cast[ln[0]];
      if (!c) fail(w, 'talk: no cast member ' + ln[0]);
      checkS(ln[1], w);
      var side = c[4] === undefined ? ln[0] % 2 : c[4], isNew = k >= n - f;
      return '<div class="' + PX + 'tl ' + PX + 's' + side + (isNew ? ' ' + PX + 'pop' : '') + '"' + D(isNew ? (k - (n - f)) * 900 + 150 : 0) + '>' +
        person(c, ln[2]) + '<div class="' + PX + 'bub ' + c[2] + '">' + J(ln[1]) + '</div></div>';
    }).join('') + '</div>' + note(d.note, f * 900 + 300);
  };
  /* pairs: { items: [[wrong S, right S, why]] } — the wrong line appears, gets struck through, the right one follows */
  V.pairs = function (d, w) {
    if (!d.items.length || d.items.length > 3) fail(w, 'pairs: 1-3 items');
    return d.items.map(function (p, k) {
      checkS(p[0], w); checkS(p[1], w);
      return '<div class="' + PX + 'pair"><div class="' + PX + 'li ' + PX + 'no ' + PX + 'pop"' + D(k * 1300) + '>✗ ' + J(p[0]) + '</div>' +
        '<div class="' + PX + 'li ' + PX + 'yes ' + PX + 'pop"' + D(k * 1300 + 700) + '>✓ ' + J(p[1]) + '</div>' +
        '<div class="' + PX + 'why ' + PX + 'pop"' + D(k * 1300 + 900) + '>' + p[2] + '</div></div>';
    }).join('') + note(d.note, d.items.length * 1300 + 300);
  };
  /* gap: { items: [[before, answer, after, kana with ＿＿, romaji with ___, english]], t } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    if (!d.items.length || d.items.length > 3) fail(w, 'gap: 1-3 items');
    return d.items.map(function (q, k) {
      if (q.length !== 6 || q.some(function (v, j) { return typeof v !== 'string' || (!v && j !== 0 && j !== 2); })) fail(w, 'gap item');
      return '<div class="' + PX + 'li ' + PX + 'q ' + PX + 'pop"' + D(k * 150) + '><span class="' + PX + 'jp">' + q[0] +
        '<i class="' + PX + 'gap ' + t + '"><span class="' + PX + 'fill"' + D(1200 + k * 900) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        '<span class="' + PX + 'rd"><span class="' + PX + 'ka">' + q[3] + '</span><span class="' + PX + 'ro">' + q[4] + '</span></span>' +
        '<span class="' + PX + 'en">' + q[5] + '</span></div>';
    }).join('');
  };
  /* meter: { left, right, items: [[pos 0-100, jp, sub, tone]], on: index, note }
     A scale from one end to the other; each idiom slides from the middle to its place. */
  V.meter = function (d, w) {
    if (!d.items.length || d.items.length > 6) fail(w, 'meter: 1-6 items');
    return '<div class="' + PX + 'meter"><div class="' + PX + 'axis ' + PX + 'grow"' + D(100) + '></div>' +
      '<div class="' + PX + 'end ' + PX + 'e0">' + d.left + '</div><div class="' + PX + 'end ' + PX + 'e1">' + d.right + '</div>' +
      (d.mid ? '<div class="' + PX + 'end ' + PX + 'em">' + d.mid + '</div>' : '') +
      d.items.map(function (it, k) {
        if (typeof it[0] !== 'number' || it[0] < 0 || it[0] > 100) fail(w, 'meter: position 0-100');
        var up = k % 2 === 0, st = d.on === undefined ? '' : d.on === k ? ' ' + PX + 'on' : ' ' + PX + 'dim';
        return '<div class="' + PX + 'pin ' + (it[3] || 'blue') + ' ' + PX + (up ? 'up' : 'dn') + st + ' ' + PX + 'slide" style="left:' + it[0] + '%;--dx:' + (50 - it[0]) * 6.8 + 'px;--d:' + (500 + k * 350) + 'ms">' +
          '<div class="' + PX + 'pl"><b>' + it[1] + '</b><small>' + it[2] + '</small></div></div>';
      }).join('') + '</div>' + note(d.note, 700 + d.items.length * 350);
  };
  /* body: { parts: [[part key, jp, romaji, english]], on: index, note }
     A figure in the middle; each idiom is a callout joined by a line to its body part. */
  var BODY = { atama: [380, 34], kao: [404, 74], me: [370, 66], mimi: [341, 72], hana: [380, 80], kuchi: [380, 96],
    kata: [334, 138], te: [292, 232], hara: [380, 198], ashi: [362, 288], kubi: [380, 118] };
  V.body = function (d, w) {
    if (!d.parts.length || d.parts.length > 6) fail(w, 'body: 1-6 parts');
    var lines = '', calls = '';
    d.parts.forEach(function (p, k) {
      var bp = BODY[p[0]];
      if (!bp) fail(w, 'body: no part ' + p[0]);
      var side = k % 2, slot = Math.floor(k / 2), cy = 6 + slot * 100;
      var pt = [side ? 760 - bp[0] : bp[0], bp[1]];   /* right-hand callouts point at the right side of the body */
      var cx = side ? 520 : 240, st = d.on === undefined ? '' : d.on === k ? ' ' + PX + 'on' : ' ' + PX + 'dim';
      lines += '<path class="' + PX + 'bl ' + PX + 'pop' + st + '"' + D(400 + k * 380) + ' d="M' + cx + ' ' + (cy + 40) + ' L' + pt[0] + ' ' + pt[1] + '"/>' +
        '<circle class="' + PX + 'bd ' + PX + 'pop' + st + '"' + D(400 + k * 380) + ' cx="' + pt[0] + '" cy="' + pt[1] + '" r="5"/>';
      calls += '<div class="' + PX + 'call ' + PX + 'pop' + st + '" style="' + (side ? 'left:520px' : 'left:0') + ';top:' + cy + 'px;--d:' + (300 + k * 380) + 'ms">' +
        '<b>' + p[1] + '</b><span class="' + PX + 'ro">' + p[2] + '</span><small>' + p[3] + '</small></div>';
    });
    return '<div class="' + PX + 'body"><svg class="' + PX + 'fig" viewBox="0 0 760 300" aria-hidden="true">' +
      '<circle class="' + PX + 'fh" cx="380" cy="72" r="40"/>' +
      '<circle class="' + PX + 'fe" cx="366" cy="66" r="3.5"/><circle class="' + PX + 'fe" cx="394" cy="66" r="3.5"/>' +
      '<path class="' + PX + 'fl" d="M370 94 Q380 101 390 94"/><path class="' + PX + 'fl" d="M380 72 L377 82 L383 82"/>' +
      '<ellipse class="' + PX + 'fh" cx="340" cy="72" rx="5" ry="10"/><ellipse class="' + PX + 'fh" cx="420" cy="72" rx="5" ry="10"/>' +
      '<path class="' + PX + 'fb" d="M380 112 L380 118 M336 136 Q380 120 424 136 L432 250 L328 250 Z"/>' +
      '<path class="' + PX + 'fl ' + PX + 'fw" d="M336 140 L296 230 M424 140 L464 230 M356 250 L360 292 M404 250 L400 292"/>' +
      lines + '</svg>' + calls + '</div>' + note(d.note, 500 + d.parts.length * 380);
  };
  /* html: { html } — a ready-made block (used sparingly) */
  V.html = function (d) { return d.html; };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], cast, moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var P = PX + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [P + '-hd', P + '-mn', P + '-mo'];
    var L = { cast: cfg.cast || [] };
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w, L), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4600,
        run: function (a) {
          a.text(P + '-hd', head);
          a.text(P + '-mn', html);
          a.rm(P + '-hd', TONES); a.add(P + '-hd', st.t || cfg.t || 'purple');
          paint(a, ALL, P + '-hd ' + P + '-mn' + (last ? ' ' + P + '-mo' : ''));
        }
      };
    });
    return {
      level: cfg.level, id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.file, tag: cfg.tag,
      code: cfg.code.join('\n'),
      html: I(P + '-hd', 70, 12, '', { w: 660, cls: PX + 'strip purple hidden' }) +
        I(P + '-mn', 20, 70, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  /* the idioms used across the track, checked once here (readings join, 4 characters) */
  var Y = {
    issekinicho: { k: '一石二鳥', r: ['いっ', 'せき', 'に', 'ちょう'], ro: 'isseki nichō', lit: 'one stone, two birds', mean: 'getting <b>two good results from one action</b>' },
    juunintoiro: { k: '十人十色', r: ['じゅう', 'にん', 'と', 'いろ'], ro: 'jūnin toiro', lit: 'ten people, ten colours', mean: '<b>everyone is different</b> in taste and opinion' },
    ichigoichie: { k: '一期一会', r: ['いち', 'ご', 'いち', 'え'], ro: 'ichigo ichie', lit: 'one lifetime, one meeting', mean: '<b>treasure this meeting</b>: it may never come again' },
    mikkabouzu: { k: '三日坊主', r: ['みっ', 'か', 'ぼう', 'ず'], ro: 'mikka bōzu', lit: 'a three-day monk', mean: 'someone who <b>gives up a new habit quickly</b>' },
    shichiten: { k: '七転八起', r: ['しち', 'てん', 'はっ', 'き'], ro: 'shichiten hakki', lit: 'fall seven times, rise eight', mean: '<b>keep getting up</b> after every failure' },
    itchoittan: { k: '一長一短', r: ['いっ', 'ちょう', 'いっ', 'たん'], ro: 'itchō ittan', lit: 'one strength, one weakness', mean: 'every option has <b>pros and cons</b>' },
    jitchuu: { k: '十中八九', r: ['じっ', 'ちゅう', 'はっ', 'く'], ro: 'jitchū hakku', lit: 'eight or nine out of ten', mean: '<b>almost certainly</b>' },
    hanshin: { k: '半信半疑', r: ['はん', 'しん', 'はん', 'ぎ'], ro: 'hanshin hangi', lit: 'half belief, half doubt', mean: '<b>not sure whether to believe</b> it' },
    isshou: { k: '一生懸命', r: ['いっ', 'しょう', 'けん', 'めい'], ro: 'isshō kenmei', lit: 'staking one’s life', mean: 'with <b>all your effort</b>' }
  };
  Object.keys(Y).forEach(function (k) { checkY(Y[k], 'shared idiom ' + k); });
  window.TYJ = { lesson: lesson, J: J, checkS: checkS, checkY: checkY, fail: fail, Y: Y };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. What is a yojijukugo? ======================= */
  S.push(lesson({
    level: 'core', key: 'c1', id: 'yj-what-is', title: 'What Is a Yojijukugo?', pillar: 'Basics', file: 'yj-what-is.md',
    tag: 'A <b>四字熟語</b> packs a whole idea into four kanji. Learn to read the four tiles, split them 2 + 2 and get from the picture to the meaning.',
    moral: 'Read the tiles, split them 2 + 2, then jump from the picture to the meaning',
    code: [
      '# Three kinds of set phrase',
      '四字熟語 yojijukugo = four-kanji compound',
      '慣用句 kan’yōku = idiom (words with a fixed extra meaning)',
      'ことわざ kotowaza = proverb (a short saying)',
      '',
      '# Reading one',
      '1. Read the four kanji (on-readings, mostly)',
      '2. Split them 2 + 2',
      '3. Picture the literal meaning',
      '4. Jump to the real meaning',
      '',
      '# First three',
      '一石二鳥 = two results from one action',
      '十人十色 = everyone is different',
      '一期一会 = treasure this one meeting',
      '',
      '# In a sentence',
      'Most work like a noun: 一石二鳥です。'
    ],
    cast: [['Yui', 'office worker', 'blue', 'Y', 0], ['Tom', 'her colleague', 'green', 'T', 1]],
    steps: [
      { at: ['# Three kinds of set phrase', '四字熟語 yojijukugo = four-kanji compound', '慣用句 kan’yōku = idiom (words with a fixed extra meaning)', 'ことわざ kotowaza = proverb (a short saying)'], head: ['決まった言い方', 'きまったいいかた', 'kimatta iikata', 'set phrases'],
        say: 'Japanese has three kinds of set phrase: <b>四字熟語</b> (four kanji), <b>慣用句</b> (idioms such as “the face is wide”) and <b>ことわざ</b> (proverbs).',
        v: 'cards', d: { items: [
          { h: 'four-kanji compound', t: 'purple', big: '四字熟語', n: 'four kanji, one idea: <b>一石二鳥</b>' },
          { h: 'idiom', t: 'blue', big: '慣用句', n: 'normal words, extra meaning: <b>顔が広い</b>' },
          { h: 'proverb', t: 'green', big: 'ことわざ', n: 'a short saying: <b>急がば回れ</b>' }],
          note: 'This track covers all three, with the <b>four-kanji</b> ones at the centre.' } },
      { at: ['1. Read the four kanji (on-readings, mostly)'], head: ['四字熟語', 'よじじゅくご', 'yojijukugo', 'four-character compound'],
        say: 'The word itself is a four-character compound: <b>四</b> four, <b>字</b> characters, <b>熟語</b> compound word.',
        v: 'yoji', d: { y: { k: '四字熟語', r: ['よ', 'じ', 'じゅく', 'ご'], ro: 'yojijukugo', mean: 'a <b>set phrase of four kanji</b> with a fixed meaning' },
          pairs: ['four characters', 'compound word'], t: 'blue' } },
      { at: ['1. Read the four kanji (on-readings, mostly)', '2. Split them 2 + 2', '3. Picture the literal meaning', '一石二鳥 = two results from one action'], head: ['一石二鳥', 'いっせきにちょう', 'isseki nichō', 'two birds, one stone'],
        say: 'Read the tiles, then <b>split 2 + 2</b>: 一石 “one stone”, 二鳥 “two birds”. The picture is one throw that hits two birds.',
        v: 'yoji', d: { y: TYJ_Y('issekinicho'), pairs: ['one stone', 'two birds'] } },
      { at: ['4. Jump to the real meaning', '一石二鳥 = two results from one action'], head: ['絵から意味へ', 'えからいみへ', 'e kara imi e', 'from the picture to the meaning'],
        say: 'Nobody is throwing stones. The real meaning is <b>one action, two benefits</b> — very close to the English idiom.',
        v: 'flow', d: { fh: 'literal picture', from: ['石を一つ投げて、鳥を二羽とる', 'いしをひとつなげて、とりをにわとる', 'ishi o hitotsu nagete, tori o niwa toru', 'throw one stone, catch two birds'],
          via: ['→', 'meaning'], th: 'real meaning', to: ['一つのことで、二つの得', 'ひとつのことで、ふたつのとく', 'hitotsu no koto de, futatsu no toku', 'one action, two benefits'], t: 'purple',
          chips: ['自転車通勤 = exercise + saving'] } },
      { at: ['十人十色 = everyone is different'], head: ['十人十色', 'じゅうにんといろ', 'jūnin toiro', 'ten people, ten colours'],
        say: '<b>十人十色</b>: ten people, ten colours. Use it when tastes or opinions differ and that is fine.',
        v: 'yoji', d: { y: TYJ_Y('juunintoiro'), pairs: ['ten people', 'ten colours'], t: 'green',
          ex: ['好きなラーメンの味は十人十色だ。', 'すきなラーメンのあじはじゅうにんといろだ。', 'suki na rāmen no aji wa jūnin toiro da.', 'Everyone likes a different kind of ramen.'] } },
      { at: ['一期一会 = treasure this one meeting'], head: ['一期一会', 'いちごいちえ', 'ichigo ichie', 'one time, one meeting'],
        say: '<b>一期一会</b> comes from the tea ceremony: treat each meeting as if it will never happen again. You see it on signs, cups and farewell cards.',
        v: 'yoji', d: { y: TYJ_Y('ichigoichie'), pairs: ['one lifetime', 'one meeting'], t: 'amber',
          ex: ['旅先での出会いは一期一会だ。', 'たびさきでのであいはいちごいちえだ。', 'tabisaki de no deai wa ichigo ichie da.', 'People you meet on a trip are a once-only meeting.'] } },
      { at: ['# In a sentence', 'Most work like a noun: 一石二鳥です。'], head: ['会話で使う', 'かいわでつかう', 'kaiwa de tsukau', 'using one in conversation'],
        say: 'Most four-kanji idioms behave like a <b>noun</b>: just add です or だ. Here Yui explains her new habit.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['最近、自転車で会社に来てるね。', 'さいきん、じてんしゃでかいしゃにきてるね。', 'saikin, jitensha de kaisha ni kiteru ne.', 'You’ve been cycling to work lately.']],
          [0, ['うん。運動になるし、電車代も浮くんだ。', 'うん。うんどうになるし、でんしゃだいもうくんだ。', 'un. undō ni naru shi, denshadai mo uku n da.', 'Yes. It’s exercise, and I save the train fare.']],
          [1, ['へえ、一石二鳥だね。', 'へえ、いっせきにちょうだね。', 'hē, isseki nichō da ne.', 'Oh, that’s two birds with one stone.'], 'hap'],
          [0, ['そうなの。雨の日以外はね。', 'そうなの。あめのひいがいはね。', 'sō na no. ame no hi igai wa ne.', 'Exactly. Except on rainy days.']]] } },
      { at: ['# First three', '一石二鳥 = two results from one action', '十人十色 = everyone is different', '一期一会 = treasure this one meeting'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: pick the idiom that fits each sentence, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['駅まで歩けば運動にもなるし、お金も使わない。', '一石二鳥', 'だ。', 'えきまであるけば…＿＿だ。', 'eki made arukeba… ___ da.', 'Walking to the station is exercise and costs nothing: two birds, one stone.'],
          ['旅行の楽しみ方は', '十人十色', 'だ。', 'りょこうのたのしみかたは＿＿だ。', 'ryokō no tanoshimikata wa ___ da.', 'Everyone enjoys travel in their own way.'],
          ['この出会いも', '一期一会', 'だと思って大切にしたい。', 'このであいも＿＿だとおもって…', 'kono deai mo ___ da to omotte…', 'I want to treasure this meeting as a once-only chance.']] } }
    ]
  }));

  /* ======================= 2. Numbers inside idioms ======================= */
  /* how sure? [idiom, percent placed on the scale] — 十中八九 = 8 or 9 out of 10 */
  var SURE = [['百発百中', 100], ['十中八九', 85], ['半信半疑', 50]];
  if ((8 + 9) / 2 / 10 * 100 !== SURE[1][1]) fail('yj-numbers', '十中八九 should sit at 85%');
  if (SURE[2][1] !== 100 / 2) fail('yj-numbers', '半信半疑 should sit at 50%');
  S.push(lesson({
    level: 'core', key: 'c2', id: 'yj-numbers', title: 'Numbers Inside the Four Characters', pillar: 'Patterns', file: 'yj-numbers.md', t: 'blue',
    tag: 'Many idioms are built on <b>numbers</b>. Small numbers mean “one” or “a few”, big ones mean “all” or “many” — and some numbers are real odds.',
    moral: 'Small numbers mean few, big numbers mean many — and 十中八九 really is 8–9 out of 10',
    code: [
      '# Numbers in idioms',
      'one / two / three = few, a single thing',
      'ten / hundred / thousand / ten thousand = all, many',
      '',
      '# Five to know',
      '三日坊主 = gives up after three days',
      '七転八起 = fall seven, rise eight',
      '一長一短 = pros and cons',
      '十中八九 = eight or nine out of ten',
      '千差万別 = endless variety',
      '',
      '# How sure?',
      '百発百中 100% · 十中八九 about 85% · 半信半疑 50/50',
      '',
      '# Same idea as a proverb',
      '七転八起 ↔ 七転び八起き (proverb form)'
    ],
    cast: [['Ren', 'student', 'blue', 'R', 0], ['Mika', 'his sister', 'purple', 'M', 1]],
    steps: [
      { at: ['# Numbers in idioms', 'one / two / three = few, a single thing', 'ten / hundred / thousand / ten thousand = all, many'], head: ['数字の四字熟語', 'すうじのよじじゅくご', 'sūji no yojijukugo', 'idioms with numbers'],
        say: 'Numbers are everywhere in idioms. <b>Small</b> numbers (一 二 三) point at one or a few; <b>big</b> ones (十 百 千 万) mean all or countless.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'one', t: 'blue', big: '一', n: 'a single thing: <b>一石二鳥</b>' },
          { h: 'three', t: 'blue', big: '三', n: 'only a few: <b>三日坊主</b>' },
          { h: 'hundred', t: 'purple', big: '百', n: 'every time: <b>百発百中</b>' },
          { h: 'thousand · ten thousand', t: 'purple', big: '千 · 万', n: 'countless: <b>千差万別</b>' }] } },
      { at: ['三日坊主 = gives up after three days'], head: ['三日坊主', 'みっかぼうず', 'mikka bōzu', 'a three-day monk'],
        say: '<b>三日坊主</b>: a monk who quits after three days. It describes a person who starts a habit with energy and soon drops it.',
        v: 'yoji', d: { y: TYJ_Y('mikkabouzu'), pairs: ['three days', 'monk'], t: 'blue',
          ex: ['日記を始めたけど、三日坊主で終わった。', 'にっきをはじめたけど、みっかぼうずでおわった。', 'nikki o hajimeta kedo, mikka bōzu de owatta.', 'I started a diary, but gave up within days.'] } },
      { at: ['七転八起 = fall seven, rise eight', '七転八起 ↔ 七転び八起き (proverb form)'], head: ['七転八起', 'しちてんはっき', 'shichiten hakki', 'fall seven, rise eight'],
        say: 'Fall seven times, stand up <b>eight</b>: always one more rise than falls. The proverb form 七転び八起き says the same thing.',
        v: 'yoji', d: { y: TYJ_Y('shichiten'), pairs: ['seven falls', 'eight rises'], t: 'green',
          ex: ['七転び八起きの気持ちで、もう一度挑戦する。', 'ななころびやおきのきもちで、もういちどちょうせんする。', 'nanakorobi yaoki no kimochi de, mō ichido chōsen suru.', 'I’ll try again in a fall-seven-rise-eight spirit.'] } },
      { at: ['# How sure?', '百発百中 100% · 十中八九 about 85% · 半信半疑 50/50', '十中八九 = eight or nine out of ten'], head: ['どのくらい確か？', 'どのくらいたしか？', 'dono kurai tashika?', 'how sure?'],
        say: 'Some numbers are real odds. <b>十中八九</b> is eight or nine out of ten; <b>百発百中</b> is a hundred hits from a hundred shots; <b>半信半疑</b> is 50/50.',
        v: 'meter', d: { left: '0% unsure', right: '100% certain', items: [
          [SURE[2][1], SURE[2][0], 'half believe, half doubt', 'amber'],
          [SURE[1][1], SURE[1][0], '8–9 out of 10', 'blue'],
          [SURE[0][1], SURE[0][0], '100 shots, 100 hits', 'green']],
          note: '十中八九、明日は雨だ。 — <b>Almost certainly</b> it will rain tomorrow.' } },
      { at: ['一長一短 = pros and cons'], head: ['一長一短', 'いっちょういったん', 'itchō ittan', 'pros and cons'],
        say: '<b>一長一短</b>: one strength, one weakness. Perfect for comparing options without picking a side.',
        v: 'yoji', d: { y: TYJ_Y('itchoittan'), pairs: ['one strength', 'one weakness'], t: 'amber',
          ex: ['電車もバスも一長一短がある。', 'でんしゃもバスもいっちょういったんがある。', 'densha mo basu mo itchō ittan ga aru.', 'Both the train and the bus have their pros and cons.'] } },
      { at: ['千差万別 = endless variety', 'ten / hundred / thousand / ten thousand = all, many'], head: ['大きい数', 'おおきいかず', 'ōkii kazu', 'big numbers'],
        say: 'Big numbers make <b>“countless”</b>. 千差万別 is a thousand differences; 二束三文 is the opposite end: so cheap it is nearly worthless.',
        v: 'rows', d: { cols: ['idiom', 'numbers', 'meaning'], ct: ['purple', 'blue', 'gray'], w: '200px 170px 1fr', rows: [
          [['千差万別', 'sensa banbetsu'], ['1000 · 10000', 'countless'], ['endless variety', 'no two the same']],
          [['百発百中', 'hyappatsu hyakuchū'], ['100 · 100', 'every time'], ['never misses', 'always right']],
          [['四苦八苦', 'shiku hakku'], ['4 · 8', 'many troubles'], ['struggling hard', 'with something difficult']],
          [['二束三文', 'nisoku sanmon'], ['2 · 3', 'very little'], ['dirt cheap', 'almost worthless']]] } },
      { at: ['三日坊主 = gives up after three days', '七転八起 = fall seven, rise eight'], head: ['兄と妹', 'あにといもうと', 'ani to imōto', 'brother and sister'],
        say: 'Ren’s sister teases him about his new running habit. Notice how <b>三日坊主</b> works as a noun with だ.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['今日も走らないの？', 'きょうもはしらないの？', 'kyō mo hashiranai no?', 'Not running today either?']],
          [0, ['うん…今日は寒いから。', 'うん…きょうはさむいから。', 'un… kyō wa samui kara.', 'Well… it’s cold today.'], 'sad'],
          [1, ['また三日坊主だね。', 'またみっかぼうずだね。', 'mata mikka bōzu da ne.', 'A three-day monk again, then.']],
          [0, ['いや、七転八起だよ。明日から走る！', 'いや、しちてんはっきだよ。あしたからはしる！', 'iya, shichiten hakki da yo. ashita kara hashiru!', 'No — fall seven, rise eight. I’ll run from tomorrow!'], 'hap']] } },
      { at: ['# Five to know'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: which number idiom fits each gap?',
        v: 'gap', d: { t: 'blue', items: [
          ['ダイエットはいつも', '三日坊主', 'で終わる。', '…いつも＿＿でおわる。', '…itsumo ___ de owaru.', 'My diets always end within days.'],
          ['この空なら、', '十中八九', '雨になる。', 'このそらなら、＿＿あめになる。', 'kono sora nara, ___ ame ni naru.', 'With a sky like this, it will almost certainly rain.'],
          ['どの案にも', '一長一短', 'がある。', 'どのあんにも＿＿がある。', 'dono an ni mo ___ ga aru.', 'Every plan has its pros and cons.']] } }
    ]
  }));

  /* ======================= 3. Body-part idioms ======================= */
  S.push(lesson({
    level: 'core', key: 'c3', id: 'yj-body-idioms', title: 'Body-Part Idioms (慣用句)', pillar: 'Idioms', file: 'yj-body-idioms.md', t: 'green',
    tag: '<b>慣用句</b> use everyday words with an extra meaning. The body is the richest source: a “wide face”, “painful ears”, a “light mouth”.',
    moral: 'Body idioms: the literal words are simple, but learn the whole phrase and its meaning',
    code: [
      '# 慣用句 = everyday words, extra meaning',
      'The words are easy; the meaning is fixed',
      '',
      '# Head and face',
      '顔が広い = knows a lot of people',
      '頭が固い = stubborn, not flexible',
      '鼻が高い = proud',
      '',
      '# Eyes, ears, mouth',
      '目がない = can’t resist',
      '耳が痛い = (advice) hits home',
      '口が軽い = can’t keep a secret',
      '口が堅い = keeps secrets',
      '',
      '# Hands and feet',
      '手を貸す = lend a hand',
      '手が足りない = short of hands (staff)',
      '足を運ぶ = go somewhere in person',
      '',
      '# Use the whole phrase',
      'Keep the particle: 顔が広い (not 顔を広い)'
    ],
    cast: [['Sato', 'team leader', 'purple', 'S', 0], ['Aya', 'new hire', 'green', 'A', 1]],
    steps: [
      { at: ['# 慣用句 = everyday words, extra meaning', 'The words are easy; the meaning is fixed', '顔が広い = knows a lot of people'], head: ['慣用句', 'かんようく', 'kan’yōku', 'idioms'],
        say: 'A <b>慣用句</b> uses simple words. 顔が広い is literally “the face is wide”, but it means <b>knows a lot of people</b>.',
        v: 'flow', d: { fh: 'literal', from: ['顔が広い', 'かおがひろい', 'kao ga hiroi', 'the face is wide'], via: ['慣用句', 'fixed meaning'],
          th: 'real meaning', to: ['知り合いが多い', 'しりあいがおおい', 'shiriai ga ōi', 'knows a lot of people'], t: 'green',
          note: 'You cannot guess it word by word: learn the <b>whole phrase</b>.' } },
      { at: ['# Head and face', '顔が広い = knows a lot of people', '頭が固い = stubborn, not flexible', '鼻が高い = proud'], head: ['頭と顔', 'あたまとかお', 'atama to kao', 'head and face'],
        say: 'Around the head: a <b>wide face</b> knows many people, a <b>hard head</b> will not change its mind, a <b>high nose</b> is proud.',
        v: 'body', d: { parts: [
          ['kao', '顔が広い', 'kao ga hiroi', 'knows a lot of people'],
          ['atama', '頭が固い', 'atama ga katai', 'stubborn, inflexible'],
          ['hana', '鼻が高い', 'hana ga takai', 'proud (of someone)']] } },
      { at: ['# Eyes, ears, mouth', '目がない = can’t resist', '耳が痛い = (advice) hits home'], head: ['目と耳', 'めとみみ', 'me to mimi', 'eyes and ears'],
        say: '<b>目がない</b> (“has no eyes”) means you cannot resist something. <b>耳が痛い</b> (“ears hurt”) is how criticism feels when it is true.',
        v: 'body', d: { on: 3, parts: [
          ['kao', '顔が広い', 'kao ga hiroi', 'knows a lot of people'],
          ['atama', '頭が固い', 'atama ga katai', 'stubborn, inflexible'],
          ['hana', '鼻が高い', 'hana ga takai', 'proud (of someone)'],
          ['mimi', '耳が痛い', 'mimi ga itai', 'the advice hits home'],
          ['me', '目がない', 'me ga nai', 'can’t resist (sweets…)']],
          note: '甘いものに<b>目がない</b>。 — I can’t resist sweet things.' } },
      { at: ['口が軽い = can’t keep a secret', '口が堅い = keeps secrets'], head: ['口', 'くち', 'kuchi', 'mouth'],
        say: 'The mouth comes in two weights: a <b>light</b> mouth spills secrets, a <b>hard</b> mouth keeps them.',
        v: 'rows', d: { cols: ['idiom', 'literal', 'meaning'], ct: ['green', 'gray', 'blue'], w: '210px 200px 1fr', rows: [
          [['口が軽い', 'kuchi ga karui'], 'the mouth is light', ['can’t keep a secret', 'a warning about someone']],
          [['口が堅い', 'kuchi ga katai'], 'the mouth is hard', ['keeps secrets well', 'a compliment']],
          [['口が悪い', 'kuchi ga warui'], 'the mouth is bad', ['blunt, sharp-tongued', 'often half joking']]],
          note: '彼は口が堅いから、話しても大丈夫。 — He <b>keeps secrets</b>, so it is safe to tell him.' } },
      { at: ['# Hands and feet', '手を貸す = lend a hand', '手が足りない = short of hands (staff)', '足を運ぶ = go somewhere in person'], head: ['手と足', 'てとあし', 'te to ashi', 'hands and feet'],
        say: 'Hands mean <b>help</b> and <b>workers</b>; feet mean <b>going in person</b>. These three are common at work.',
        v: 'body', d: { on: 2, parts: [
          ['te', '手を貸す', 'te o kasu', 'lend a hand'],
          ['te', '手が足りない', 'te ga tarinai', 'short of staff'],
          ['ashi', '足を運ぶ', 'ashi o hakobu', 'go in person'],
          ['kao', '顔が広い', 'kao ga hiroi', 'knows a lot of people']],
          note: '何度も<b>足を運んで</b>、お客様の話を聞いた。 — I visited many times to hear the customer out.' } },
      { at: ['# Use the whole phrase', 'Keep the particle: 顔が広い (not 顔を広い)'], head: ['助詞もセットで', 'じょしもセットで', 'joshi mo setto de', 'the particle is part of it'],
        say: 'The particle is part of the idiom. Change が to を, or swap in a synonym, and the idiom <b>breaks</b>.',
        v: 'pairs', d: { items: [
          [['顔を広い', 'かおをひろい', 'kao o hiroi', 'wrong particle'], ['顔が広い', 'かおがひろい', 'kao ga hiroi', 'knows many people'], 'The idiom is fixed as <b>が</b>.'],
          [['手を渡す', 'てをわたす', 'te o watasu', 'hand over a hand?'], ['手を貸す', 'てをかす', 'te o kasu', 'lend a hand'], 'Only <b>貸す</b> (lend) makes the idiom.']] } },
      { at: ['手が足りない = short of hands (staff)', '手を貸す = lend a hand', '顔が広い = knows a lot of people'], head: ['職場で', 'しょくばで', 'shokuba de', 'at work'],
        say: 'Three body idioms in one short exchange at a fictional office.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['今週は手が足りないんだ。', 'こんしゅうはてがたりないんだ。', 'konshū wa te ga tarinai n da.', 'We’re short-handed this week.'], 'sad'],
          [1, ['私でよければ、手を貸します。', 'わたしでよければ、てをかします。', 'watashi de yokereba, te o kashimasu.', 'If I can help, I’ll lend a hand.']],
          [0, ['助かる！あと、誰か通訳を知らない？', 'たすかる！あと、だれかつうやくをしらない？', 'tasukaru! ato, dareka tsūyaku o shiranai?', 'Great! Also, do you know an interpreter?'], 'hap'],
          [1, ['田中さんに聞きましょう。顔が広いですから。', 'たなかさんにききましょう。かおがひろいですから。', 'Tanaka-san ni kikimashō. kao ga hiroi desu kara.', 'Let’s ask Tanaka: she knows everyone.']]] } },
      { at: ['# Eyes, ears, mouth', '# Hands and feet'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: complete each idiom with the right body part.',
        v: 'gap', d: { items: [
          ['部長の話は', '耳', 'が痛かった。', 'ぶちょうのはなしは＿＿がいたかった。', 'buchō no hanashi wa ___ ga itakatta.', 'What the manager said hit home.'],
          ['父はチョコレートに', '目', 'がない。', 'ちちはチョコレートに＿＿がない。', 'chichi wa chokorēto ni ___ ga nai.', 'My father can’t resist chocolate.'],
          ['彼女は', '口', 'が堅いので、安心して相談できる。', 'かのじょは＿＿がかたいので…', 'kanojo wa ___ ga katai node…', 'She keeps secrets, so you can talk to her safely.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'yj-what-is': {
      facts: [['四字熟語 yojijukugo', 'A set phrase of four kanji with a fixed meaning: 一石二鳥'], ['慣用句 kan’yōku', 'An idiom made of ordinary words: 顔が広い'],
        ['ことわざ kotowaza', 'A proverb, usually a short sentence: 急がば回れ'], ['2 + 2', 'Most four-kanji idioms split into two pairs of two kanji'],
        ['On-reading', 'Most use the Chinese-style on-readings of their kanji']],
      pitfalls: ['Translating the literal picture (“two birds”) instead of the real meaning.', 'Thinking every four-kanji word is an idiom: 東京大学 is just a name.',
        'Using a stiff idiom in a casual chat where a plain word sounds more natural.'],
      uses: ['Everyday talk: 一石二鳥だね。', 'Signs, calligraphy and New Year goals.', 'News headlines and speeches, where four kanji save space.'],
      interview: [{ q: 'How do you work out an unknown four-kanji idiom?', a: 'Read the kanji, split them 2 + 2, picture the literal meaning, then check a dictionary for the real meaning and an example.' },
        { q: 'What is the difference between 四字熟語 and 慣用句?', a: '四字熟語 are four kanji used as one word; 慣用句 are phrases of normal words (often with a particle) whose meaning is fixed, like 顔が広い.' }]
    },
    'yj-numbers': {
      facts: [['三日坊主', 'Gives up a habit quickly'], ['七転八起', 'Fall seven times, get up eight'], ['十中八九', 'Eight or nine out of ten: almost certainly'],
        ['百発百中', 'A hundred hits from a hundred shots: never misses'], ['千差万別', 'Countless differences']],
      pitfalls: ['Taking big numbers literally: 千差万別 is not exactly 1000 kinds.', 'Reading 十中八九 as じゅうちゅうはちきゅう; it is じっちゅうはっく.',
        'Using 三日坊主 to someone’s face at work: it is teasing, fine among friends only.'],
      uses: ['Talking about habits and New Year resolutions (三日坊主).', 'Estimating odds in conversation (十中八九).', 'Comparing options (一長一短).'],
      interview: [{ q: 'What does 十中八九 tell the listener?', a: 'That you are almost sure: about eight or nine chances out of ten.' },
        { q: 'Why does 七転八起 have eight rises and only seven falls?', a: 'It stresses that you always get up one more time than you fall.' }]
    },
    'yj-body-idioms': {
      facts: [['顔が広い', 'Knows a lot of people'], ['耳が痛い', 'Criticism hits home'], ['目がない', 'Can’t resist something'],
        ['口が堅い / 口が軽い', 'Keeps secrets / spills secrets'], ['手を貸す', 'Lend a hand'], ['足を運ぶ', 'Go somewhere in person']],
      pitfalls: ['Changing the particle (顔を広い ✗).', 'Swapping a synonym (手を渡す for 手を貸す).', 'Saying 鼻が高い about yourself too often: it can sound boastful.'],
      uses: ['Asking for help: 手を貸してもらえますか。', 'Praising a colleague: 田中さんは顔が広い。', 'Sales and service: 何度も足を運ぶ.'],
      interview: [{ q: 'What does 耳が痛い mean?', a: 'That what someone said is uncomfortable to hear because it is true about you.' },
        { q: 'Is 口が堅い a compliment?', a: 'Yes. It means the person keeps secrets and can be trusted.' }]
    }
  });

  /* lets the lesson data above say TYJ_Y('key') for a shared, checked idiom */
  function TYJ_Y(k) { if (!Y[k]) fail('shared idiom', 'missing ' + k); return Y[k]; }
})();
