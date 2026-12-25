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
      (y.lit ? '<div class="card gray ' + PX + 'ym ' + PX + 'pop"' + D(2300) + '><div class="' + PX + 'h">文字どおりの絵</div>' + y.lit + '</div>' : '') +
      '<div class="card ' + t + ' ' + PX + 'ym ' + PX + 'on ' + PX + 'pop"' + D(2800) + '><div class="' + PX + 'h">本当の意味</div>' + y.mean + '</div>' +
      (d.markNote ? '<div class="card amber ' + PX + 'ym ' + PX + 'pop"' + D(3200) + '><div class="' + PX + 'h">注意</div>' + d.markNote + '</div>' : '') +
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
    issekinicho: { k: '一石二鳥', r: ['いっ', 'せき', 'に', 'ちょう'], ro: 'isseki nichō', lit: '一つの石で、二羽の鳥', mean: '一つの行動で<b>二つの良い結果を得る</b>こと' },
    juunintoiro: { k: '十人十色', r: ['じゅう', 'にん', 'と', 'いろ'], ro: 'jūnin toiro', lit: '十人いれば、十の色', mean: '好みや考えは<b>人それぞれ</b>' },
    ichigoichie: { k: '一期一会', r: ['いち', 'ご', 'いち', 'え'], ro: 'ichigo ichie', lit: '一生に、一度の出会い', mean: '<b>この出会いを大切に</b>：二度とないかもしれない' },
    mikkabouzu: { k: '三日坊主', r: ['みっ', 'か', 'ぼう', 'ず'], ro: 'mikka bōzu', lit: '三日でやめる坊主', mean: '<b>新しい習慣をすぐやめてしまう</b>人' },
    shichiten: { k: '七転八起', r: ['しち', 'てん', 'はっ', 'き'], ro: 'shichiten hakki', lit: '七回転んで、八回起きる', mean: '失敗するたびに<b>何度でも起き上がる</b>' },
    itchoittan: { k: '一長一短', r: ['いっ', 'ちょう', 'いっ', 'たん'], ro: 'itchō ittan', lit: '一つの長所、一つの短所', mean: 'どの選択肢にも<b>良い点と悪い点</b>がある' },
    jitchuu: { k: '十中八九', r: ['じっ', 'ちゅう', 'はっ', 'く'], ro: 'jitchū hakku', lit: '十のうち八か九', mean: '<b>ほぼ確実に</b>' },
    hanshin: { k: '半信半疑', r: ['はん', 'しん', 'はん', 'ぎ'], ro: 'hanshin hangi', lit: '半分信じ、半分疑う', mean: '<b>信じていいかわからない</b>' },
    isshou: { k: '一生懸命', r: ['いっ', 'しょう', 'けん', 'めい'], ro: 'isshō kenmei', lit: '命をかけて', mean: '<b>全力で</b>' }
  };
  Object.keys(Y).forEach(function (k) { checkY(Y[k], 'shared idiom ' + k); });
  window.TYJ = { lesson: lesson, J: J, checkS: checkS, checkY: checkY, fail: fail, Y: Y };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. What is a yojijukugo? ======================= */
  S.push(lesson({
    level: 'core', key: 'c1', id: 'yj-what-is', title: '四字熟語とは？', pillar: '基本', file: 'yj-what-is.md',
    tag: '<b>四字熟語</b>は一つの考えを四つの漢字にまとめたものです。四枚のタイルを読み、2＋2に分け、絵から意味へたどる方法を学びます。',
    moral: 'タイルを読み、2＋2に分け、絵から意味へ跳ぶ',
    code: [
      '# 三種類の決まった言い方',
      '四字熟語 yojijukugo = 四つの漢字の熟語',
      '慣用句 kan’yōku = 慣用句（決まった別の意味を持つ言葉）',
      'ことわざ kotowaza = ことわざ（短い格言）',
      '',
      '# 読み方',
      '1. 四つの漢字を読む（主に音読み）',
      '2. 2＋2に分ける',
      '3. 文字どおりの意味を絵にする',
      '4. 本当の意味へ跳ぶ',
      '',
      '# 最初の三つ',
      '一石二鳥 = 一つのことで二つの得',
      '十人十色 = 人それぞれ',
      '一期一会 = 一度きりの出会いを大切に',
      '',
      '# 文の中で',
      '多くは名詞のように使う：一石二鳥です。'
    ],
    cast: [['ユイ', '会社員', 'blue', 'Y', 0], ['トム', '同僚', 'green', 'T', 1]],
    steps: [
      { at: ['# 三種類の決まった言い方', '四字熟語 yojijukugo = 四つの漢字の熟語', '慣用句 kan’yōku = 慣用句（決まった別の意味を持つ言葉）', 'ことわざ kotowaza = ことわざ（短い格言）'], head: ['決まった言い方', 'きまったいいかた', 'kimatta iikata', '決まった言い方'],
        say: '日本語には三種類の決まった言い方があります。<b>四字熟語</b>（四つの漢字）、<b>慣用句</b>（「顔が広い」のような言い回し）、<b>ことわざ</b>です。',
        v: 'cards', d: { items: [
          { h: '四字熟語', t: 'purple', big: '四字熟語', n: '四つの漢字、一つの考え：<b>一石二鳥</b>' },
          { h: '慣用句', t: 'blue', big: '慣用句', n: '普通の言葉に、別の意味：<b>顔が広い</b>' },
          { h: 'ことわざ', t: 'green', big: 'ことわざ', n: '短い格言：<b>急がば回れ</b>' }],
          note: 'このトラックでは三つすべてを扱い、中心は<b>四字熟語</b>です。' } },
      { at: ['1. 四つの漢字を読む（主に音読み）'], head: ['四字熟語', 'よじじゅくご', 'yojijukugo', '四字の熟語'],
        say: 'この言葉自体が四字熟語です。<b>四</b>＝よっつ、<b>字</b>＝文字、<b>熟語</b>＝組み合わせた言葉。',
        v: 'yoji', d: { y: { k: '四字熟語', r: ['よ', 'じ', 'じゅく', 'ご'], ro: 'yojijukugo', mean: '決まった意味を持つ<b>四つの漢字の言い方</b>' },
          pairs: ['四つの文字', '組み合わせた言葉'], t: 'blue' } },
      { at: ['1. 四つの漢字を読む（主に音読み）', '2. 2＋2に分ける', '3. 文字どおりの意味を絵にする', '一石二鳥 = 一つのことで二つの得'], head: ['一石二鳥', 'いっせきにちょう', 'isseki nichō', '一石で二羽'],
        say: 'タイルを読み、<b>2＋2に分けます</b>。一石「一つの石」、二鳥「二羽の鳥」。一回投げて二羽に当たる絵です。',
        v: 'yoji', d: { y: TYJ_Y('issekinicho'), pairs: ['一つの石', '二羽の鳥'] } },
      { at: ['4. 本当の意味へ跳ぶ', '一石二鳥 = 一つのことで二つの得'], head: ['絵から意味へ', 'えからいみへ', 'e kara imi e', '絵から意味へ'],
        say: '誰も石を投げてはいません。本当の意味は<b>一つの行動で二つの得</b>。英語の慣用句ととても近い表現です。',
        v: 'flow', d: { fh: '文字どおりの絵', from: ['石を一つ投げて、鳥を二羽とる', 'いしをひとつなげて、とりをにわとる', 'ishi o hitotsu nagete, tori o niwa toru', '石を一つ投げて、鳥を二羽とる'],
          via: ['→', '意味'], th: '本当の意味', to: ['一つのことで、二つの得', 'ひとつのことで、ふたつのとく', 'hitotsu no koto de, futatsu no toku', '一つの行動で、二つの得'], t: 'purple',
          chips: ['自転車通勤 = 運動＋節約'] } },
      { at: ['十人十色 = 人それぞれ'], head: ['十人十色', 'じゅうにんといろ', 'jūnin toiro', '十人いれば、十の色'],
        say: '<b>十人十色</b>：十人いれば十の色。好みや意見が違って、それでいいときに使います。',
        v: 'yoji', d: { y: TYJ_Y('juunintoiro'), pairs: ['十人', '十の色'], t: 'green',
          ex: ['好きなラーメンの味は十人十色だ。', 'すきなラーメンのあじはじゅうにんといろだ。', 'suki na rāmen no aji wa jūnin toiro da.', '好きなラーメンは人によって違う。'] } },
      { at: ['一期一会 = 一度きりの出会いを大切に'], head: ['一期一会', 'いちごいちえ', 'ichigo ichie', '一度きりの出会い'],
        say: '<b>一期一会</b>は茶道から来た言葉です。どの出会いも二度とないものとして大切にすること。看板や湯のみ、送別のカードでも見かけます。',
        v: 'yoji', d: { y: TYJ_Y('ichigoichie'), pairs: ['一生', '一度の出会い'], t: 'amber',
          ex: ['旅先での出会いは一期一会だ。', 'たびさきでのであいはいちごいちえだ。', 'tabisaki de no deai wa ichigo ichie da.', '旅先で出会う人とは、一度きりの出会いだ。'] } },
      { at: ['# 文の中で', '多くは名詞のように使う：一石二鳥です。'], head: ['会話で使う', 'かいわでつかう', 'kaiwa de tsukau', '会話で使う'],
        say: '多くの四字熟語は<b>名詞</b>のように働きます。「です」や「だ」をつけるだけ。ここではユイさんが新しい習慣を説明します。',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['最近、自転車で会社に来てるね。', 'さいきん、じてんしゃでかいしゃにきてるね。', 'saikin, jitensha de kaisha ni kiteru ne.', '最近、自転車で通勤しているね。']],
          [0, ['うん。運動になるし、電車代も浮くんだ。', 'うん。うんどうになるし、でんしゃだいもうくんだ。', 'un. undō ni naru shi, denshadai mo uku n da.', 'うん。運動になるし、電車代も浮く。']],
          [1, ['へえ、一石二鳥だね。', 'へえ、いっせきにちょうだね。', 'hē, isseki nichō da ne.', 'へえ、一石二鳥だね。'], 'hap'],
          [0, ['そうなの。雨の日以外はね。', 'そうなの。あめのひいがいはね。', 'sō na no. ame no hi igai wa ne.', 'そうなの。雨の日以外はね。']]] } },
      { at: ['# 最初の三つ', '一石二鳥 = 一つのことで二つの得', '十人十色 = 人それぞれ', '一期一会 = 一度きりの出会いを大切に'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：それぞれの文に合う熟語を選び、答えが落ちてきたら確かめましょう。',
        v: 'gap', d: { items: [
          ['駅まで歩けば運動にもなるし、お金も使わない。', '一石二鳥', 'だ。', 'えきまであるけば…＿＿だ。', 'eki made arukeba… ___ da.', '駅まで歩けば運動になってお金もかからない：一石二鳥。'],
          ['旅行の楽しみ方は', '十人十色', 'だ。', 'りょこうのたのしみかたは＿＿だ。', 'ryokō no tanoshimikata wa ___ da.', '旅行の楽しみ方は人それぞれ。'],
          ['この出会いも', '一期一会', 'だと思って大切にしたい。', 'このであいも＿＿だとおもって…', 'kono deai mo ___ da to omotte…', 'この出会いを一度きりのものとして大切にしたい。']] } }
    ]
  }));

  /* ======================= 2. Numbers inside idioms ======================= */
  /* how sure? [idiom, percent placed on the scale] — 十中八九 = 8 or 9 out of 10 */
  var SURE = [['百発百中', 100], ['十中八九', 85], ['半信半疑', 50]];
  if ((8 + 9) / 2 / 10 * 100 !== SURE[1][1]) fail('yj-numbers', '十中八九 should sit at 85%');
  if (SURE[2][1] !== 100 / 2) fail('yj-numbers', '半信半疑 should sit at 50%');
  S.push(lesson({
    level: 'core', key: 'c2', id: 'yj-numbers', title: '数字の入った四字熟語', pillar: 'パターン', file: 'yj-numbers.md', t: 'blue',
    tag: '多くの熟語は<b>数字</b>でできています。小さい数は「一つ」や「少し」、大きい数は「すべて」や「たくさん」。そして本当の確率を表す数字もあります。',
    moral: '小さい数は少し、大きい数はたくさん。十中八九は本当に十のうち八か九',
    code: [
      '# 熟語の中の数字',
      '一・二・三 = 少し、一つのもの',
      '十・百・千・万 = すべて、たくさん',
      '',
      '# 覚えたい五つ',
      '三日坊主 = 三日でやめる',
      '七転八起 = 七回転んで八回起きる',
      '一長一短 = 良い点と悪い点',
      '十中八九 = 十のうち八か九',
      '千差万別 = 限りなくさまざま',
      '',
      '# どのくらい確か？',
      '百発百中 100% · 十中八九 約85% · 半信半疑 五分五分',
      '',
      '# ことわざと同じ考え',
      '七転八起 ↔ 七転び八起き（ことわざの形）'
    ],
    cast: [['レン', '学生', 'blue', 'R', 0], ['ミカ', '妹', 'purple', 'M', 1]],
    steps: [
      { at: ['# 熟語の中の数字', '一・二・三 = 少し、一つのもの', '十・百・千・万 = すべて、たくさん'], head: ['数字の四字熟語', 'すうじのよじじゅくご', 'sūji no yojijukugo', '数字の熟語'],
        say: '熟語には数字がたくさん出てきます。<b>小さい</b>数（一 二 三）は一つや少しを、<b>大きい</b>数（十 百 千 万）はすべてや数えきれないことを表します。',
        v: 'cards', d: { cols: 4, items: [
          { h: '一', t: 'blue', big: '一', n: '一つのもの：<b>一石二鳥</b>' },
          { h: '三', t: 'blue', big: '三', n: 'ほんの少し：<b>三日坊主</b>' },
          { h: '百', t: 'purple', big: '百', n: '毎回：<b>百発百中</b>' },
          { h: '千 · 万', t: 'purple', big: '千 · 万', n: '数えきれない：<b>千差万別</b>' }] } },
      { at: ['三日坊主 = 三日でやめる'], head: ['三日坊主', 'みっかぼうず', 'mikka bōzu', '三日でやめる坊主'],
        say: '<b>三日坊主</b>：三日でやめてしまうお坊さん。張り切って習慣を始めても、すぐにやめてしまう人のことです。',
        v: 'yoji', d: { y: TYJ_Y('mikkabouzu'), pairs: ['三日', '坊主'], t: 'blue',
          ex: ['日記を始めたけど、三日坊主で終わった。', 'にっきをはじめたけど、みっかぼうずでおわった。', 'nikki o hajimeta kedo, mikka bōzu de owatta.', '日記を始めたけど、すぐにやめてしまった。'] } },
      { at: ['七転八起 = 七回転んで八回起きる', '七転八起 ↔ 七転び八起き（ことわざの形）'], head: ['七転八起', 'しちてんはっき', 'shichiten hakki', '七回転んで八回起きる'],
        say: '七回転んでも<b>八回</b>立ち上がる：起きる回数がいつも一回多い。ことわざの「七転び八起き」も同じ意味です。',
        v: 'yoji', d: { y: TYJ_Y('shichiten'), pairs: ['七回転ぶ', '八回起きる'], t: 'green',
          ex: ['七転び八起きの気持ちで、もう一度挑戦する。', 'ななころびやおきのきもちで、もういちどちょうせんする。', 'nanakorobi yaoki no kimochi de, mō ichido chōsen suru.', '七転び八起きの気持ちで、もう一度挑戦する。'] } },
      { at: ['# どのくらい確か？', '百発百中 100% · 十中八九 約85% · 半信半疑 五分五分', '十中八九 = 十のうち八か九'], head: ['どのくらい確か？', 'どのくらいたしか？', 'dono kurai tashika?', 'どのくらい確か？'],
        say: '本当の確率を表す数字もあります。<b>十中八九</b>は十のうち八か九、<b>百発百中</b>は百発撃って百発当たる、<b>半信半疑</b>は五分五分です。',
        v: 'meter', d: { left: '0% 不確か', right: '100% 確実', items: [
          [SURE[2][1], SURE[2][0], '半分信じ、半分疑う', 'amber'],
          [SURE[1][1], SURE[1][0], '十のうち八〜九', 'blue'],
          [SURE[0][1], SURE[0][0], '百発で百中', 'green']],
          note: '十中八九、明日は雨だ。 — <b>ほぼ確実に</b>明日は雨が降る。' } },
      { at: ['一長一短 = 良い点と悪い点'], head: ['一長一短', 'いっちょういったん', 'itchō ittan', '良い点と悪い点'],
        say: '<b>一長一短</b>：一つの長所と一つの短所。どちらかに決めずに選択肢を比べるときにぴったりです。',
        v: 'yoji', d: { y: TYJ_Y('itchoittan'), pairs: ['一つの長所', '一つの短所'], t: 'amber',
          ex: ['電車もバスも一長一短がある。', 'でんしゃもバスもいっちょういったんがある。', 'densha mo basu mo itchō ittan ga aru.', '電車にもバスにも良い点と悪い点がある。'] } },
      { at: ['千差万別 = 限りなくさまざま', '十・百・千・万 = すべて、たくさん'], head: ['大きい数', 'おおきいかず', 'ōkii kazu', '大きい数'],
        say: '大きい数は<b>「数えきれない」</b>を表します。千差万別は千の違い。反対側の二束三文は、安すぎてほとんど価値がないことです。',
        v: 'rows', d: { cols: ['慣用句', '数字', '意味'], ct: ['purple', 'blue', 'gray'], w: '200px 170px 1fr', rows: [
          [['千差万別', 'sensa banbetsu'], ['1000 · 10000', '数えきれない'], ['限りなくさまざま', '同じものは二つとない']],
          [['百発百中', 'hyappatsu hyakuchū'], ['100 · 100', '毎回'], ['決して外さない', 'いつも当たる']],
          [['四苦八苦', 'shiku hakku'], ['4 · 8', 'たくさんの苦労'], ['とても苦労する', '難しいことに対して']],
          [['二束三文', 'nisoku sanmon'], ['2 · 3', 'ごくわずか'], ['とても安い', 'ほとんど価値がない']]] } },
      { at: ['三日坊主 = 三日でやめる', '七転八起 = 七回転んで八回起きる'], head: ['兄と妹', 'あにといもうと', 'ani to imōto', '兄と妹'],
        say: 'レンさんの妹が、新しいランニングの習慣をからかいます。<b>三日坊主</b>が「だ」のつく名詞として働いている点に注目しましょう。',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['今日も走らないの？', 'きょうもはしらないの？', 'kyō mo hashiranai no?', '今日も走らないの？']],
          [0, ['うん…今日は寒いから。', 'うん…きょうはさむいから。', 'un… kyō wa samui kara.', 'うん…今日は寒いから。'], 'sad'],
          [1, ['また三日坊主だね。', 'またみっかぼうずだね。', 'mata mikka bōzu da ne.', 'また三日坊主だね。']],
          [0, ['いや、七転八起だよ。明日から走る！', 'いや、しちてんはっきだよ。あしたからはしる！', 'iya, shichiten hakki da yo. ashita kara hashiru!', 'いや、七転八起だよ。明日から走る！'], 'hap']] } },
      { at: ['# 覚えたい五つ'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：それぞれの空欄に合う数字の熟語は？',
        v: 'gap', d: { t: 'blue', items: [
          ['ダイエットはいつも', '三日坊主', 'で終わる。', '…いつも＿＿でおわる。', '…itsumo ___ de owaru.', '私のダイエットはいつもすぐ終わる。'],
          ['この空なら、', '十中八九', '雨になる。', 'このそらなら、＿＿あめになる。', 'kono sora nara, ___ ame ni naru.', 'この空なら、ほぼ確実に雨になる。'],
          ['どの案にも', '一長一短', 'がある。', 'どのあんにも＿＿がある。', 'dono an ni mo ___ ga aru.', 'どの案にも良い点と悪い点がある。']] } }
    ]
  }));

  /* ======================= 3. Body-part idioms ======================= */
  S.push(lesson({
    level: 'core', key: 'c3', id: 'yj-body-idioms', title: '体の慣用句（慣用句）', pillar: '慣用句', file: 'yj-body-idioms.md', t: 'green',
    tag: '<b>慣用句</b>は普通の言葉に別の意味を持たせた言い方です。いちばん多いのは体の言葉：「顔が広い」「耳が痛い」「口が軽い」など。',
    moral: '体の慣用句：言葉は簡単でも、言い回し全体と意味をセットで覚える',
    code: [
      '# 慣用句 = 普通の言葉、別の意味',
      '言葉は簡単、意味は決まっている',
      '',
      '# 頭と顔',
      '顔が広い = 知り合いが多い',
      '頭が固い = 頑固、融通がきかない',
      '鼻が高い = 誇らしい',
      '',
      '# 目・耳・口',
      '目がない = がまんできないほど好き',
      '耳が痛い = （忠告が）身にしみる',
      '口が軽い = 秘密を守れない',
      '口が堅い = 秘密を守る',
      '',
      '# 手と足',
      '手を貸す = 手伝う',
      '手が足りない = 人手が足りない',
      '足を運ぶ = 自分で出向く',
      '',
      '# 言い回し全体で使う',
      '助詞もそのまま：顔が広い（顔を広い、ではない）'
    ],
    cast: [['佐藤さん', 'チームリーダー', 'purple', 'S', 0], ['アヤ', '新入社員', 'green', 'A', 1]],
    steps: [
      { at: ['# 慣用句 = 普通の言葉、別の意味', '言葉は簡単、意味は決まっている', '顔が広い = 知り合いが多い'], head: ['慣用句', 'かんようく', 'kan’yōku', '慣用句'],
        say: '<b>慣用句</b>は簡単な言葉を使います。「顔が広い」は文字どおりなら顔の面積ですが、意味は<b>知り合いが多い</b>です。',
        v: 'flow', d: { fh: '文字どおり', from: ['顔が広い', 'かおがひろい', 'kao ga hiroi', '顔の面積が広い'], via: ['慣用句', '決まった意味'],
          th: '本当の意味', to: ['知り合いが多い', 'しりあいがおおい', 'shiriai ga ōi', '知り合いが多い'], t: 'green',
          note: '一語ずつでは推測できません。<b>言い回し全体</b>で覚えましょう。' } },
      { at: ['# 頭と顔', '顔が広い = 知り合いが多い', '頭が固い = 頑固、融通がきかない', '鼻が高い = 誇らしい'], head: ['頭と顔', 'あたまとかお', 'atama to kao', '頭と顔'],
        say: '頭のまわり：<b>顔が広い</b>人は知り合いが多く、<b>頭が固い</b>人は考えを変えず、<b>鼻が高い</b>人は誇らしく思っています。',
        v: 'body', d: { parts: [
          ['kao', '顔が広い', 'kao ga hiroi', '知り合いが多い'],
          ['atama', '頭が固い', 'atama ga katai', '頑固、融通がきかない'],
          ['hana', '鼻が高い', 'hana ga takai', '（誰かを）誇らしく思う']] } },
      { at: ['# 目・耳・口', '目がない = がまんできないほど好き', '耳が痛い = （忠告が）身にしみる'], head: ['目と耳', 'めとみみ', 'me to mimi', '目と耳'],
        say: '<b>目がない</b>は、好きすぎてがまんできないこと。<b>耳が痛い</b>は、本当のことを言われて聞くのがつらい気持ちです。',
        v: 'body', d: { on: 3, parts: [
          ['kao', '顔が広い', 'kao ga hiroi', '知り合いが多い'],
          ['atama', '頭が固い', 'atama ga katai', '頑固、融通がきかない'],
          ['hana', '鼻が高い', 'hana ga takai', '（誰かを）誇らしく思う'],
          ['mimi', '耳が痛い', 'mimi ga itai', '忠告が身にしみる'],
          ['me', '目がない', 'me ga nai', 'がまんできない（甘いもの…）']],
          note: '甘いものに<b>目がない</b>。 — 甘いものが好きでがまんできない。' } },
      { at: ['口が軽い = 秘密を守れない', '口が堅い = 秘密を守る'], head: ['口', 'くち', 'kuchi', '口'],
        say: '口には二つの重さがあります。<b>軽い</b>口は秘密をもらし、<b>堅い</b>口は秘密を守ります。',
        v: 'rows', d: { cols: ['慣用句', '文字どおり', '意味'], ct: ['green', 'gray', 'blue'], w: '210px 200px 1fr', rows: [
          [['口が軽い', 'kuchi ga karui'], '口が軽い（文字どおり）', ['秘密を守れない', '人への注意として']],
          [['口が堅い', 'kuchi ga katai'], '口が堅い（文字どおり）', ['秘密をよく守る', 'ほめ言葉']],
          [['口が悪い', 'kuchi ga warui'], '口が悪い（文字どおり）', ['言い方がきつい、毒舌', '半分冗談のことが多い']]],
          note: '彼は口が堅いから、話しても大丈夫。 — 彼は<b>秘密を守る</b>ので、話しても安心。' } },
      { at: ['# 手と足', '手を貸す = 手伝う', '手が足りない = 人手が足りない', '足を運ぶ = 自分で出向く'], head: ['手と足', 'てとあし', 'te to ashi', '手と足'],
        say: '手は<b>手伝い</b>や<b>働き手</b>、足は<b>自分で出向くこと</b>を表します。この三つは仕事でよく使います。',
        v: 'body', d: { on: 2, parts: [
          ['te', '手を貸す', 'te o kasu', '手伝う'],
          ['te', '手が足りない', 'te ga tarinai', '人手が足りない'],
          ['ashi', '足を運ぶ', 'ashi o hakobu', '自分で出向く'],
          ['kao', '顔が広い', 'kao ga hiroi', '知り合いが多い']],
          note: '何度も<b>足を運んで</b>、お客様の話を聞いた。 — 何度も訪問して、お客様の話をじっくり聞いた。' } },
      { at: ['# 言い回し全体で使う', '助詞もそのまま：顔が広い（顔を広い、ではない）'], head: ['助詞もセットで', 'じょしもセットで', 'joshi mo setto de', '助詞もセット'],
        say: '助詞も慣用句の一部です。「が」を「を」に変えたり、似た言葉に入れかえたりすると、慣用句は<b>こわれます</b>。',
        v: 'pairs', d: { items: [
          [['顔を広い', 'かおをひろい', 'kao o hiroi', '助詞の間違い'], ['顔が広い', 'かおがひろい', 'kao ga hiroi', '知り合いが多い'], '正しくは<b>が</b>で固定。'],
          [['手を渡す', 'てをわたす', 'te o watasu', '手を手渡す？'], ['手を貸す', 'てをかす', 'te o kasu', '手伝う'], '<b>貸す</b>でなければ慣用句になりません。']] } },
      { at: ['手が足りない = 人手が足りない', '手を貸す = 手伝う', '顔が広い = 知り合いが多い'], head: ['職場で', 'しょくばで', 'shokuba de', '職場で'],
        say: '架空のオフィスでの短いやりとりに、体の慣用句が三つ。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['今週は手が足りないんだ。', 'こんしゅうはてがたりないんだ。', 'konshū wa te ga tarinai n da.', '今週は人手が足りない。'], 'sad'],
          [1, ['私でよければ、手を貸します。', 'わたしでよければ、てをかします。', 'watashi de yokereba, te o kashimasu.', '私でよければ手伝います。']],
          [0, ['助かる！あと、誰か通訳を知らない？', 'たすかる！あと、だれかつうやくをしらない？', 'tasukaru! ato, dareka tsūyaku o shiranai?', '助かる！ところで、通訳を知らない？'], 'hap'],
          [1, ['田中さんに聞きましょう。顔が広いですから。', 'たなかさんにききましょう。かおがひろいですから。', 'Tanaka-san ni kikimashō. kao ga hiroi desu kara.', '田中さんに聞きましょう。知り合いが多いから。']]] } },
      { at: ['# 目・耳・口', '# 手と足'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：正しい体の部分を入れて慣用句を完成させましょう。',
        v: 'gap', d: { items: [
          ['部長の話は', '耳', 'が痛かった。', 'ぶちょうのはなしは＿＿がいたかった。', 'buchō no hanashi wa ___ ga itakatta.', '部長の話は身にしみた。'],
          ['父はチョコレートに', '目', 'がない。', 'ちちはチョコレートに＿＿がない。', 'chichi wa chokorēto ni ___ ga nai.', '父はチョコレートが好きでがまんできない。'],
          ['彼女は', '口', 'が堅いので、安心して相談できる。', 'かのじょは＿＿がかたいので…', 'kanojo wa ___ ga katai node…', '彼女は秘密を守るので、安心して相談できる。']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'yj-what-is': {
      facts: [['四字熟語 yojijukugo', '決まった意味を持つ四つの漢字の言い方：一石二鳥'], ['慣用句 kan’yōku', '普通の言葉でできた慣用句：顔が広い'],
        ['ことわざ kotowaza', 'ことわざ、ふつうは短い文：急がば回れ'], ['2 + 2', 'ほとんどの四字熟語は、二字ずつ二組に分けられる'],
        ['音読み', 'ほとんどは漢字の音読み（中国由来の読み）を使う']],
      pitfalls: ['本当の意味ではなく、文字どおりの絵（「二羽の鳥」）を訳してしまう。', '四つの漢字の言葉はすべて慣用的な熟語だと思う：「東京大学」はただの名前。',
        '普通の言葉のほうが自然なカジュアルな会話で、硬い熟語を使う。'],
      uses: ['日常会話：一石二鳥だね。', '看板、書道、新年の目標。', '四字で場所を節約できるニュースの見出しやスピーチ。'],
      interview: [{ q: '知らない四字熟語の意味はどう考える？', a: '漢字を読み、2＋2に分け、文字どおりの意味を絵にし、辞書で本当の意味と例文を確かめます。' },
        { q: '四字熟語と慣用句の違いは？', a: '四字熟語は一語として使う四つの漢字です。慣用句は普通の言葉（多くは助詞つき）でできていて、「顔が広い」のように意味が決まっている言い回しです。' }]
    },
    'yj-numbers': {
      facts: [['三日坊主', '習慣をすぐやめてしまう'], ['七転八起', '七回転んで八回起きる'], ['十中八九', '十のうち八か九：ほぼ確実'],
        ['百発百中', '百発撃って百発当たる：決して外さない'], ['千差万別', '数えきれない違い']],
      pitfalls: ['大きい数を文字どおりにとる：千差万別はちょうど千種類ではない。', '十中八九を「じゅうちゅうはちきゅう」と読む。正しくは「じっちゅうはっく」。',
        '職場で面と向かって三日坊主と言う：からかいの言葉なので、友だち同士だけで。'],
      uses: ['習慣や新年の抱負の話（三日坊主）。', '会話で見込みを言う（十中八九）。', '選択肢を比べる（一長一短）。'],
      interview: [{ q: '十中八九は聞き手に何を伝える？', a: 'ほぼ確実だということ。十のうち八か九の見込みです。' },
        { q: '七転八起は、なぜ起きるのが八回で転ぶのが七回？', a: '転んだ回数より、いつも一回多く起き上がることを強調しているからです。' }]
    },
    'yj-body-idioms': {
      facts: [['顔が広い', '知り合いが多い'], ['耳が痛い', '忠告が身にしみる'], ['目がない', '好きでがまんできない'],
        ['口が堅い / 口が軽い', '秘密を守る／秘密をもらす'], ['手を貸す', '手伝う'], ['足を運ぶ', '自分で出向く']],
      pitfalls: ['助詞を変える（顔を広い ✗）。', '似た言葉に入れかえる（手を貸す → 手を渡す）。', '自分のことで「鼻が高い」を言いすぎる：自慢に聞こえることがある。'],
      uses: ['手伝いを頼む：手を貸してもらえますか。', '同僚をほめる：田中さんは顔が広い。', '営業やサービス：何度も足を運ぶ。'],
      interview: [{ q: '「耳が痛い」の意味は？', a: '言われたことが自分に当てはまる本当のことなので、聞いていてつらいという意味です。' },
        { q: '「口が堅い」はほめ言葉？', a: 'はい。秘密を守る、信頼できる人という意味です。' }]
    }
  });

  /* lets the lesson data above say TYJ_Y('key') for a shared, checked idiom */
  function TYJ_Y(k) { if (!Y[k]) fail('shared idiom', 'missing ' + k); return Y[k]; }
})();
