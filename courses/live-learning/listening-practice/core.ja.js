/* Japanese Listening Practice track: the shared stage engine (window.TLP, used by every level file) + the
 * Foundations lessons (level 'core'): three listening passes, slow vs natural speed, numbers, aizuchi and fillers.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel holding the script; each step finds its note
 * lines by their text (Japanese text is never translated, so the Japanese copy finds the same lines).
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a reading (kana and/or Hepburn romaji) and an English meaning.
 * Every dialogue and example is original, written for this track. Not JLPT material.
 * The "Slow / Natural" buttons read the step's lines aloud with the browser's own Japanese voice
 * (speechSynthesis, rate 0.7 or 1.0) when one is installed; the lesson works without them.
 * People, companies and figures are fictional examples.
 * CSS: core.css (every class and id starts with tlisteningp-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var X = 'tlisteningp-';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('listening-practice ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (when the Japanese is already kana) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length !== 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k !== 1)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  /* morae (beats) of a kana string: small ゃゅょぁぃぅぇぉ join the kana before them; っ ん ー count as one beat */
  var SMALL = 'ゃゅょぁぃぅぇぉャュョァィゥェォ';
  var KANA = /[\u3041-\u3096\u30a1-\u30fa\u30fc]/;
  var beats = function (kana) {
    var out = [];
    for (var k = 0; k < kana.length; k++) {
      var ch = kana.charAt(k);
      if (!KANA.test(ch)) continue;
      if (SMALL.indexOf(ch) >= 0 && out.length) out[out.length - 1] += ch;
      else out.push(ch);
    }
    return out;
  };
  var mora = function (kana) { return beats(kana).length; };
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  /* wrap each mark (a substring of the Japanese) in a highlight */
  var marked = function (jp, marks, where) {
    if (!marks || !marks.length) return jp;
    var r = marks.map(function (m) {
      var at = jp.indexOf(m);
      if (at < 0) fail(where, 'mark not in line: ' + m);
      return [at, at + m.length];
    }).sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    r.forEach(function (x) {
      if (x[0] < pos) fail(where, 'marks overlap in ' + jp);
      out += jp.slice(pos, x[0]) + '<span class="' + X + 'mk">' + jp.slice(x[0], x[1]) + '</span>';
      pos = x[1];
    });
    return out + jp.slice(pos);
  };
  var J = function (s, o) {
    o = o || {};
    var ka = o.kana !== false && s[1] && s[1] !== s[0] ? '<span class="' + X + 'ka">' + s[1] + '</span>' : '';
    var ro = s[2] && o.ro !== false ? '<span class="' + X + 'ro">' + s[2] + '</span>' : '';
    return '<span class="' + X + 'jp">' + marked(s[0], o.marks, o.w || 'J') + '</span>' +
      (ka || ro ? '<span class="' + X + 'rd">' + ka + ro + '</span>' : '') +
      (s[3] && o.en !== false ? '<span class="' + X + 'en">' + s[3] + '</span>' : '');
  };
  /* finder: at('text a', 'text b') -> indexes of the first note line containing each text (or a line number) */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var t = arguments[k], hit = -1;
        if (typeof t === 'number') hit = t < lines.length ? t : -1;
        else for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(t) !== -1) { hit = j; break; }
        if (hit < 0) fail(name, 'note line not found: ' + t);
        out.push(hit);
      }
      return out;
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
  var note = function (n, ms) { return n ? '<div class="' + X + 'note ' + X + 'pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };
  /* a tiny waveform: bar heights come from a fixed hash, so the same line always draws the same wave */
  var waveBars = function (n, seed, w, h) {
    var out = '', x = 0, step = w / n;
    for (var k = 0; k < n; k++) {
      var v = Math.abs(Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
      var bh = Math.max(3, Math.round((0.25 + 0.75 * v) * h));
      out += '<rect x="' + x.toFixed(1) + '" y="' + ((h - bh) / 2).toFixed(1) + '" width="' + Math.max(1.5, step * 0.6).toFixed(1) + '" height="' + bh + '" rx="1"/>';
      x += step;
    }
    return out;
  };

  /* a person: head, body, eyes, three mouths (ok / happy / unsure), a tie for managers */
  var FIG = '<svg class="' + X + 'svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="' + X + 'bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="' + X + 'tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="' + X + 'hd" cx="32" cy="20" r="14"/>' +
    '<circle class="' + X + 'eye" cx="27" cy="18.5" r="1.8"/><circle class="' + X + 'eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="' + X + 'mo ' + X + 'mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="' + X + 'mo ' + X + 'mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="' + X + 'mo ' + X + 'mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* a speaker (for announcements): a loudspeaker icon */
  var SPK = '<svg class="' + X + 'svg" viewBox="0 0 64 64" aria-hidden="true"><path class="' + X + 'hd" d="M10 24 H22 L36 12 V52 L22 40 H10 Z"/>' +
    '<path class="' + X + 'wv" d="M44 22 Q50 32 44 42 M50 16 Q60 32 50 48"/></svg>';
  /* cast entry: [name, role, tone, kind (0 person / 1 manager / 2 loudspeaker), side (0 left / 1 right)] */
  var person = function (c, mood) {
    return '<div class="' + X + 'who ' + c[2] + (c[3] === 1 ? ' ' + X + 'mgr' : '') + (mood ? ' ' + X + mood : '') + '">' + (c[3] === 2 ? SPK : FIG) +
      '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="' + X + 'cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' ' + X + 'on' : ' ' + X + 'dim';
      return '<div class="card ' + (c.t || 'gray') + ' ' + X + 'cd ' + X + 'pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="' + X + 'h">' + c.h + '</div>' : '') + (c.big ? '<b class="' + X + 'big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s, { w: w }) : '') + (c.n ? '<div class="' + X + 'nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="' + X + 'flow">' +
      '<div class="card gray ' + X + 'fb">' + (d.fh ? '<div class="' + X + 'h">' + d.fh + '</div>' : '') + J(d.from, { w: w, marks: d.fm }) + '</div>' +
      '<div class="' + X + 'via ' + t + ' ' + X + 'pop"' + D(350) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' ' + X + 'fb ' + X + 'to ' + X + 'pop"' + D(900) + '>' + (d.th ? '<div class="' + X + 'h">' + d.th + '</div>' : '') + J(d.to, { w: w, marks: d.tm }) + '</div></div>' +
      (d.chips ? '<div class="' + X + 'chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' ' + X + 'pop"' + D(1400 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1500 + (d.chips ? d.chips.length * 200 : 0));
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="' + X + 'grid' + (d.rows.length > 4 ? ' ' + X + 'tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="' + X + 'th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="' + X + 'c ' + (ct[j] || 'gray') + ' ' + X + 'pop' + (d.on === k ? ' ' + X + 'on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };
  /* talk: { lines: [[who, S, mood, marks]], fresh: how many of the last lines are new, hide: true (script hidden), note }
     With the script hidden, a bubble shows only a waveform and the words a listener caught (the marks). */
  V.talk = function (d, w, L) {
    var n = d.lines.length, f = d.fresh === undefined ? 1 : d.fresh;
    if (n > 4) fail(w, 'talk: at most 4 lines');
    return '<div class="' + X + 'talk' + (d.hide ? ' ' + X + 'hidden-script' : '') + '">' + d.lines.map(function (ln, k) {
      var c = L.cast[ln[0]];
      if (!c) fail(w, 'talk: no cast member ' + ln[0]);
      checkS(ln[1], w);
      var side = c[4] === undefined ? ln[0] % 2 : c[4], isNew = k >= n - f;
      var body;
      if (d.hide) {
        var m = mora(ln[1][1] || ln[1][0]);
        body = '<svg class="' + X + 'mini" viewBox="0 0 ' + (m * 7) + ' 26" style="width:' + Math.min(300, m * 7) + 'px" aria-hidden="true">' + waveBars(m, k + 1, m * 7, 26) + '</svg>' +
          (ln[3] && ln[3].length ? '<span class="' + X + 'caught">' + ln[3].map(function (t) {
            if (ln[1][0].indexOf(t) < 0) fail(w, 'caught word not in line: ' + t);
            return '<span class="chip ' + c[2] + '">' + t + '</span>';
          }).join('') + '</span>' : '');
      } else body = J(ln[1], { kana: false, marks: ln[3], w: w });
      return '<div class="' + X + 'tl ' + X + 's' + side + (isNew ? ' ' + X + 'pop' : '') + '"' + D(isNew ? (k - (n - f)) * 900 + 150 : 0) + '>' +
        person(c, ln[2]) + '<div class="' + X + 'bub ' + c[2] + '">' + body + '</div></div>';
    }).join('') + '</div>' + note(d.note, f * 900 + 300);
  };
  /* wave: { segs: [[S, label, tone]], played: segments the playhead has passed (default all), caught: [[seg, text, tone]], note }
     Segment widths follow their beat (mora) count, so a long line takes more room. */
  V.wave = function (d, w) {
    var W = 740, H = 70;
    var ms = d.segs.map(function (sg) { checkS(sg[0], w); return mora(sg[0][1] || sg[0][0]); });
    var total = ms.reduce(function (a, b) { return a + b; }, 0), gap = 10;
    var px = (W - gap * (ms.length - 1)) / total, x = 0, xs = [];
    var bars = d.segs.map(function (sg, k) {
      var sw = ms[k] * px; xs.push([x, sw]);
      var g = '<g class="' + (sg[2] || 'blue') + '" transform="translate(' + x.toFixed(1) + ',0)">' + waveBars(Math.max(4, Math.round(sw / 6)), k + 3, sw, H) + '</g>';
      x += sw + gap;
      return g;
    }).join('');
    var played = d.played === undefined ? ms.length : d.played;
    var headX = played >= ms.length ? W : played <= 0 ? 0 : xs[played][0] - gap / 2;
    var labels = d.segs.map(function (sg, k) {
      return '<div class="' + X + 'wl ' + (sg[2] || 'blue') + '" style="left:' + xs[k][0].toFixed(1) + 'px;width:' + xs[k][1].toFixed(1) + 'px">' + sg[1] + '</div>';
    }).join('');
    var caught = (d.caught || []).map(function (c, j) {
      if (!d.segs[c[0]]) fail(w, 'wave: no segment ' + c[0]);
      if (d.segs[c[0]][0][0].indexOf(c[1]) < 0) fail(w, 'wave: caught word not in segment: ' + c[1]);
      var cx = xs[c[0]][0] + xs[c[0]][1] / 2;
      return '<div class="' + X + 'cw ' + X + 'pop" style="left:' + cx.toFixed(1) + 'px;top:' + (j % 2 ? 44 : 4) + 'px;--d:' + (500 + c[0] * 700) + 'ms"><span class="chip ' + (c[2] || 'amber') + '">' + c[1] + '</span></div>';
    }).join('');
    return '<div class="' + X + 'wave">' + (d.pass ? '<div class="' + X + 'pass">' + d.pass + '</div>' : '') +
      '<div class="' + X + 'wlabels">' + labels + '</div>' +
      '<svg class="' + X + 'wsvg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + bars + '</svg>' +
      '<div class="' + X + 'head" style="--x:' + headX.toFixed(1) + 'px"></div>' +
      '<div class="' + X + 'cws">' + caught + '</div></div>' + note(d.note, 600 + ms.length * 700);
  };
  /* speed: { rows: [{ label, kana, rate (beats per second), secs ('0.0', checked), offset (beats of delay), t }], pps: px per second, note }
     One block per beat; blocks appear in real time at the row's rate. */
  V.speed = function (d, w) {
    var pps = d.pps || 150;
    return '<div class="' + X + 'speed">' + d.rows.map(function (r) {
      var b = beats(r.kana), secs = b.length / r.rate;
      if (secs.toFixed(1) !== r.secs) fail(w, 'speed: ' + r.kana + ' takes ' + secs.toFixed(2) + ' s, data says ' + r.secs);
      var bw = pps / r.rate, off = (r.offset || 0) * bw;
      if (off + b.length * bw > 600) fail(w, 'speed: row too long for the stage');
      return '<div class="' + X + 'sr ' + (r.t || 'blue') + '"><div class="' + X + 'sl"><b>' + r.label + '</b><small>' + r.rate + ' 拍/秒 · ' + r.secs + ' s</small></div>' +
        '<div class="' + X + 'st">' + (off ? '<span class="' + X + 'off" style="width:' + off.toFixed(1) + 'px"></span>' : '') + b.map(function (ch, k) {
          return '<span class="' + X + 'bt ' + X + 'pop" style="width:' + (bw - 3).toFixed(1) + 'px;--d:' + Math.round((k + (r.offset || 0)) * 1000 / r.rate) + 'ms">' + ch + '</span>';
        }).join('') + '</div></div>';
    }).join('') + '</div>' + note(d.note, 1500);
  };
  /* memo: { title, fields: [[label, value, tone]], filled: how many are written (default all), fresh: newly written, note } */
  V.memo = function (d, w) {
    var n = d.fields.length, f = d.filled === undefined ? n : d.filled, fr = d.fresh === undefined ? 1 : d.fresh;
    return '<div class="' + X + 'memo">' + (d.title ? '<div class="' + X + 'mt">' + d.title + '</div>' : '') + d.fields.map(function (fl, k) {
      var done = k < f, isNew = done && k >= f - fr;
      return '<div class="' + X + 'mf' + (done ? ' ' + (fl[2] || 'green') : '') + '"><span class="' + X + 'ml">' + fl[0] + '</span>' +
        (done ? '<span class="' + X + 'mv' + (isNew ? ' ' + X + 'write' : '') + '"' + D(isNew ? 400 + (k - (f - fr)) * 500 : 0) + '>' + fl[1] + '</span>' : '<span class="' + X + 'mv ' + X + 'blank">……</span>') + '</div>';
    }).join('') + '</div>' + note(d.note, 800 + fr * 500);
  };
  /* gap: { items: [[before, answer, after, kana with ＿＿, romaji with ___, english]], t, note } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    return d.items.map(function (q, k) {
      if (q.length !== 6 || q.some(function (v, j) { return typeof v !== 'string' || (!v && j !== 0 && j !== 2); })) fail(w, 'gap item');
      return '<div class="' + X + 'q ' + X + 'pop"' + D(k * 150) + '><span class="' + X + 'jp">' + q[0] +
        '<i class="' + X + 'gap ' + t + '"><span class="' + X + 'fill"' + D(1000 + k * 800) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        '<span class="' + X + 'rd"><span class="' + X + 'ka">' + q[3] + '</span><span class="' + X + 'ro">' + q[4] + '</span></span>' +
        '<span class="' + X + 'en">' + q[5] + '</span></div>';
    }).join('') + note(d.note, 1200 + d.items.length * 800);
  };
  /* sort: { tokens: [[japanese, keep 1/0, gloss]], keep: label, skip: label, note }
     The line is split into pieces; content goes to the "keep" tray, fillers to the "let go" tray. */
  V.sort = function (d, w) {
    var keep = [], skip = [];
    var top = d.tokens.map(function (t, k) {
      if (t.length !== 3) fail(w, 'sort token');
      (t[1] ? keep : skip).push([t, k]);
      return '<span class="' + X + 'tok ' + (t[1] ? 'blue' : 'gray ' + X + 'drop') + ' ' + X + 'pop"' + D(k * 160) + '><b>' + t[0] + '</b><small>' + t[2] + '</small></span>';
    }).join('');
    var tray = function (list, t, label, base) {
      return '<div class="' + X + 'tray ' + t + '"><div class="' + X + 'h">' + label + ' · ' + list.length + '</div>' + list.map(function (p, j) {
        return '<span class="chip ' + t + ' ' + X + 'pop"' + D(base + j * 220) + '>' + p[0][0] + '</span>';
      }).join('') + '</div>';
    };
    return '<div class="' + X + 'line">' + top + '</div><div class="' + X + 'trays">' +
      tray(keep, 'green', d.keep, d.tokens.length * 160 + 300) + tray(skip, 'red', d.skip, d.tokens.length * 160 + 300 + keep.length * 220) + '</div>' +
      note(d.note, d.tokens.length * 380 + 500);
  };
  /* track: { items: [[big, small, tone, crossed 1/0]], note } — candidate answers in the order you hear them */
  V.track = function (d, w) {
    return '<div class="' + X + 'trk">' + d.items.map(function (it, k) {
      return (k ? '<span class="' + X + 'arr ' + X + 'pop"' + D(k * 700 - 250) + '>→</span>' : '') +
        '<div class="' + X + 'tb ' + it[2] + (it[3] ? ' ' + X + 'x' : '') + ' ' + X + 'pop"' + D(k * 700) + '><b>' + it[0] + '</b><small>' + it[1] + '</small></div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 700 + 200);
  };
  /* bars: { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD', bars: [[label, from, to, tone, weeks (checked)]], ticks: [[date, label]], note } */
  var day = function (s, w) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) fail(w, 'bad date ' + s);
    return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5;
  };
  V.bars = function (d, w) {
    var a = day(d.start, w), z = day(d.end, w), span = z - a + 1;
    var pct = function (s) { return ((day(s, w) - a) / span * 100).toFixed(2); };
    return '<div class="' + X + 'gantt" style="height:' + (44 + d.bars.length * 54) + 'px">' + (d.ticks || []).map(function (t) {
      return '<div class="' + X + 'gt" style="left:' + pct(t[0]) + '%"><span>' + t[1] + '</span></div>';
    }).join('') + d.bars.map(function (b, k) {
      var len = day(b[2], w) - day(b[1], w) + 1;
      if (b[4] !== undefined && len !== b[4] * 7) fail(w, 'bars: ' + b[1] + '–' + b[2] + ' is ' + len + ' days, not ' + b[4] + ' weeks');
      return '<div class="' + X + 'gr" style="top:' + (34 + k * 54) + 'px"><div class="' + X + 'gb ' + b[3] + ' ' + X + 'grow" style="left:' + pct(b[1]) + '%;width:' +
        (len / span * 100).toFixed(2) + '%;--d:' + (300 + k * 600) + 'ms">' + b[0] + '</div></div>';
    }).join('') + '</div>' + note(d.note, 600 + d.bars.length * 600);
  };
  /* split: { l: { v, d }, r: { v, d }, lw: px width of the left part } */
  V.split = function (d, w, L) {
    if (!V[d.l.v] || !V[d.r.v]) fail(w, 'split: bad view');
    return '<div class="' + X + 'split" style="grid-template-columns:' + (d.lw || 470) + 'px 1fr"><div>' + V[d.l.v](d.l.d, w, L) + '</div><div>' + V[d.r.v](d.r.d, w, L) + '</div></div>';
  };

  /* Japanese lines of a step, for the read-aloud buttons */
  var spoken = function (v, d) {
    if (v === 'talk') return d.lines.map(function (ln) { return ln[1][0]; });
    if (v === 'split') return spoken(d.l.v, d.l.d).concat(spoken(d.r.v, d.r.d));
    return [];
  };
  var sayBtns = function (lines) {
    var t = esc(lines.join('　'));
    return '<button type="button" class="' + X + 'say" data-rate="0.7" data-say="' + t + '">▶ ゆっくり</button>' +
      '<button type="button" class="' + X + 'say" data-rate="1" data-say="' + t + '">▶ ふつう</button>';
  };
  if (!window.TLP_SAY) {
    window.TLP_SAY = 1;
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) document.documentElement.classList.add(X + 'nosay');
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.' + X + 'say') : null;
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      var ss = window.speechSynthesis;
      if (!ss || !window.SpeechSynthesisUtterance) return;
      ss.cancel();
      var u = new window.SpeechSynthesisUtterance(b.getAttribute('data-say'));
      u.lang = 'ja-JP';
      u.rate = parseFloat(b.getAttribute('data-rate')) || 1;
      var v = ss.getVoices().filter(function (x) { return /^ja/i.test(x.lang); })[0];
      if (v) u.voice = v;
      ss.speak(u);
    }, true);
  }

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], cast, moral, t,
            steps: [{ at: [note texts], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var P = X + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [P + '-hd', P + '-mn', P + '-ls', P + '-mo'];
    var L = { cast: cfg.cast || [] };
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w, L), last = k === cfg.steps.length - 1, head = J(st.head, { w: w });
      var lines = spoken(st.v, st.d), btns = lines.length ? sayBtns(lines) : '';
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4200,
        run: function (a) {
          a.text(P + '-hd', head);
          a.text(P + '-mn', html);
          a.text(P + '-ls', btns);
          a.rm(P + '-hd', TONES); a.add(P + '-hd', st.t || cfg.t || 'purple');
          paint(a, ALL, P + '-hd ' + P + '-mn' + (btns ? ' ' + P + '-ls' : '') + (last ? ' ' + P + '-mo' : ''));
        }
      };
    });
    return {
      level: cfg.level, id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.file, tag: cfg.tag,
      code: cfg.code.join('\n'),
      html: I(P + '-hd', 20, 12, '', { w: 566, cls: X + 'strip purple hidden' }) +
        I(P + '-ls', 598, 17, '', { w: 172, cls: X + 'listen hidden' }) +
        I(P + '-mn', 20, 70, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 398, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TLP = { lesson: lesson, J: J, checkS: checkS, fail: fail, mora: mora, beats: beats };

  /* ================================================================= */
  var S = [];
  var yen = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Three passes ======================= */
  (function () {
    var CLERK = ['店員', '店員', 'green', 0, 0], RINA = ['リナ', 'お客', 'blue', 0, 1];
    var PRICE = { melon: 250, coffee: 350 }, QTY = { melon: 2, coffee: 1 }, PAID = 1000;
    var TOTAL = PRICE.melon * QTY.melon + PRICE.coffee * QTY.coffee, CHANGE = PAID - TOTAL;
    if (TOTAL !== 850 || CHANGE !== 150) fail('three-passes', 'prices drifted');
    var L1 = ['いらっしゃいませ。店内でお召し上がりですか。', 'いらっしゃいませ。てんないでおめしあがりですか。', 'irasshaimase. tennai de omeshiagari desu ka.', 'Welcome. Will you eat here?'];
    var L2 = ['いえ、持ち帰りで。メロンパン二つと、コーヒー一つください。', 'いえ、もちかえりで。メロンパンふたつと、コーヒーひとつください。', 'ie, mochikaeri de. meronpan futatsu to, kōhī hitotsu kudasai.', 'No, to take away. Two melon buns and one coffee, please.'];
    var L3 = ['メロンパン二つとコーヒー一つで、八百五十円です。', 'メロンパンふたつとコーヒーひとつで、はっぴゃくごじゅうえんです。', 'meronpan futatsu to kōhī hitotsu de, happyaku gojū en desu.', 'Two melon buns and one coffee: 850 yen.'];
    var L4 = ['じゃあ、千円でお願いします。', 'じゃあ、せんえんでおねがいします。', 'jā, sen en de onegai shimasu.', 'Here is 1,000 yen, then.'];
    var L5 = ['百五十円のお返しです。ありがとうございました。', 'ひゃくごじゅうえんのおかえしです。ありがとうございました。', 'hyaku gojū en no okaeshi desu. arigatō gozaimashita.', 'Here is your change, 150 yen. Thank you.'];
    var memo = [['品物1', 'メロンパン × ' + QTY.melon], ['品物2', 'コーヒー × ' + QTY.coffee], ['合計', yen(TOTAL) + ' 円'], ['支払い', yen(PAID) + ' 円'], ['おつり', yen(CHANGE) + ' 円']];
    var WORDS = [['店内', ['てんない', 'tennai'], '店内で食べる'], ['お召し上がり', ['おめしあがり', 'omeshiagari'], '「食べる・飲む」の丁寧な言い方'], ['持ち帰り', ['もちかえり', 'mochikaeri'], '持ち帰り（テイクアウト）'], ['お返し', ['おかえし', 'okaeshi'], 'おつり（返すお金）']];
    var ANCHORS = ['いらっしゃいませ', '持ち帰り', '円'];
    var P1 = ['一回目：全体', 'いっかいめ：ぜんたい', 'ikkai-me: zentai', 'pass 1: the big picture'];
    var P2 = ['二回目：細かいところ', 'にかいめ：こまかいところ', 'nikai-me: komakai tokoro', 'pass 2: the details'];
    var P3 = ['三回目：スクリプト', 'さんかいめ：スクリプト', 'sankai-me: sukuriputo', 'pass 3: the script'];
    var segs = [[L1, '店員', 'green'], [L2, 'お客', 'blue'], [L3, '店員', 'green'], [L4, 'お客', 'blue'], [L5, '店員', 'green']];
    S.push(lesson({
      level: 'core', key: 'c1', id: 'three-passes', title: '3回聞く：大意・細部・スクリプト', pillar: '方法', file: 'three-passes.md',
      tag: '1つの短い録音を<b>3回</b>聞き、毎回ちがう仕事をします：大意、細部、そしてスクリプト。',
      moral: 'まず大意、次に細部、最後にスクリプト。短く3回聞くほうが、長く1回苦しむよりずっといい。',
      cast: [CLERK, RINA],
      code: [
        '# 3回聞く',
        '1回目：大意（どこ、だれ、なに？）',
        '2回目：細部（数字、名前、品物）',
        '3回目：スクリプト（読みながら聞き、抜けを見つける）',
        '',
        '# スクリプト · パン屋で',
        '店員: ' + L1[0],
        'リナ: ' + L2[0],
        '店員: ' + L3[0],
        'リナ: ' + L4[0],
        '店員: ' + L5[0],
        '',
        '# 数字を確かめる',
        PRICE.melon + ' 円 × ' + QTY.melon + ' + ' + PRICE.coffee + ' 円 = ' + TOTAL + ' 円',
        yen(PAID) + ' 円 − ' + TOTAL + ' 円 = ' + CHANGE + ' 円',
        '',
        '# 新しい言葉',
        '店内 (てんない) = 店で食べる · 持ち帰り (もちかえり) = テイクアウト',
        'お返し (おかえし) = おつり（返すお金）'
      ],
      steps: [
        { at: ['# 3回聞く', '1回目：大意（どこ、だれ、なに？）', '2回目：細部（数字、名前、品物）', '3回目：スクリプト（読みながら聞き、抜けを見つける）'],
          head: ['三回聞く', 'さんかいきく', 'sankai kiku', 'listen three times'],
          say: '同じ短い録音を<b>3回</b>再生し、毎回ちがう仕事をします：まず大意、次に細部、最後にスクリプト。',
          v: 'cards', d: { items: [
            { h: '1回目', big: '大意', t: 'blue', n: 'どこ？だれ？何が起きている？' },
            { h: '2回目', big: '細部', t: 'amber', n: '数字、名前、品物：書き取ります。' },
            { h: '3回目', big: 'スクリプト', t: 'green', n: '読みながら聞き、聞きのがした言葉にすべて印をつけます。' }],
            note: '同じ録音で<b>3つの別の仕事</b>。一度に全部を聞き取ろうとしないこと。' } },
        { at: ['1回目：大意（どこ、だれ、なに？）'], head: P1, t: 'blue',
          say: '1回目：スクリプトなし、一時停止なし。いくつかの<b>手がかりの言葉</b>をつかみ、そこから場面を推測します。',
          v: 'wave', d: { pass: '1回目 · スクリプトなし · ただ聞く', segs: segs, caught: [[0, ANCHORS[0], 'green'], [1, ANCHORS[1], 'blue'], [2, ANCHORS[2], 'amber']],
            note: '聞き取れた言葉：<b>いらっしゃいませ</b>（お店）、<b>持ち帰り</b>（テイクアウト）、<b>円</b>（支払い）。' } },
        { at: ['1回目：大意（どこ、だれ、なに？）'], head: P1, t: 'blue',
          say: '手がかりの言葉が3つあれば大意には十分です：<b>お客さんが食べ物を持ち帰りで買っている</b>。これで何を聞けばいいかがわかります。',
          v: 'cards', d: { items: [
            { h: 'どこ？', big: 'パン屋のカフェ', t: 'gray', n: 'いらっしゃいませ = お店のあいさつ' },
            { h: 'だれ？', big: '店員 + お客', t: 'gray', n: '1人が接客し、1人が注文。' },
            { h: '何？', big: '持ち帰りの注文', t: 'blue', n: '持ち帰り = テイクアウト' }], on: 2,
            note: ANCHORS.length + ' つの手がかりの言葉で、場面がはっきり見えます。' } },
        { at: ['2回目：細部（数字、名前、品物）', '店員: ' + L3[0]], head: P2, t: 'amber',
          say: '2回目：<b>細部</b>を聞き、聞こえたとおりに書き取ります：品物、数、値段。',
          v: 'split', d: { lw: 420,
            l: { v: 'talk', d: { hide: true, fresh: 2, lines: [[1, L2, '', ['メロンパン', '二つ', 'コーヒー', '一つ']], [0, L3, '', ['八百五十円']]] } },
            r: { v: 'memo', d: { title: '注文メモ', fields: memo, filled: 3, fresh: 3 } } } },
        { at: ['# 数字を確かめる', PRICE.melon + ' 円 × ' + QTY.melon + ' + ' + PRICE.coffee + ' 円 = ' + TOTAL + ' 円', yen(PAID) + ' 円 − ' + TOTAL + ' 円 = ' + CHANGE + ' 円'], head: P2, t: 'amber',
          say: '次に、数字どうしを<b>照らし合わせ</b>ます。合計が合わなければ、どれかを聞き間違えています。',
          v: 'split', d: { lw: 420,
            l: { v: 'talk', d: { hide: true, fresh: 2, lines: [[1, L4, '', ['千円']], [0, L5, '', ['百五十円']]] } },
            r: { v: 'memo', d: { title: '注文メモ', fields: memo, filled: 5, fresh: 2,
              note: '確認： ' + PRICE.melon + ' × ' + QTY.melon + ' + ' + PRICE.coffee + ' = <b>' + TOTAL + '</b>、そして ' + yen(PAID) + ' − ' + TOTAL + ' = <b>' + CHANGE + '</b>' } } } },
        { at: ['3回目：スクリプト（読みながら聞き、抜けを見つける）', '店員: ' + L1[0], 'リナ: ' + L2[0]], head: P3, t: 'green',
          say: '3回目：聞きながら<b>スクリプト</b>を読みます。印のついた言葉は、1回目で聞き取れなかった言葉です。',
          v: 'talk', d: { fresh: 2, lines: [[0, L1, '', ['店内', 'お召し上がり']], [1, L2, '', ['持ち帰り']]] } },
        { at: ['店員: ' + L3[0], 'リナ: ' + L4[0], '店員: ' + L5[0]], head: P3, t: 'green',
          say: '2回目の数字はすべてスクリプトにあります。<b>お返し</b>はおつりのこと。リストに加える価値のある言葉です。',
          v: 'talk', d: { fresh: 3, lines: [[0, L3, '', ['八百五十円']], [1, L4, '', ['千円']], [0, L5, 'hap', ['お返し']]] } },
        { at: ['# 新しい言葉', '店内 (てんない) = 店で食べる · 持ち帰り (もちかえり) = テイクアウト', 'お返し (おかえし) = おつり（返すお金）'],
          head: ['単語リスト', 'たんごリスト', 'tango risuto', 'word list'], t: 'green',
          say: '3回目から短い<b>単語リスト</b>を作りましょう。次からは、1回目でこれらの言葉が耳に飛び込んできます。',
          v: 'rows', d: { cols: ['単語', '読み方', '意味'], ct: ['purple', 'gray', 'blue'], w: '190px 230px 1fr', rows: WORDS } },
        { at: ['# 3回聞く', '1回目：大意（どこ、だれ、なに？）', '2回目：細部（数字、名前、品物）', '3回目：スクリプト（読みながら聞き、抜けを見つける）'],
          head: ['三回聞く', 'さんかいきく', 'sankai kiku', 'listen three times'],
          say: '1つの短い録音、3回の聞き取り、そして単語リスト。このトラックのすべての会話でこのサイクルを繰り返しましょう。',
          v: 'cards', d: { items: [
            { h: '1回目', big: ANCHORS.length + ' つの手がかり', t: 'blue', n: '場面：持ち帰りの注文。' },
            { h: '2回目', big: memo.length + ' つの細部', t: 'amber', n: '品物、合計、支払い、おつり。' },
            { h: '3回目', big: WORDS.length + ' つの新しい言葉', t: 'green', n: '単語リストへ。' }] } }
      ]
    }));
  })();

  /* ======================= 2. Slow vs natural speed ======================= */
  (function () {
    var HEAD = ['明日は会議があります。', 'あしたはかいぎがあります。', 'ashita wa kaigi ga arimasu.', 'There is a meeting tomorrow.'];
    var B = mora(HEAD[1]);
    if (B !== 12) fail('speed-shortcuts', 'beat count drifted: ' + B);
    var FULL = 'なにをしているのですか', SHORT = 'なにしてるんですか';
    if (mora(FULL) !== 11 || mora(SHORT) !== 9) fail('speed-shortcuts', 'beat counts drifted');
    var shortcut = function (from, to, via, chips, fm, tm, h) {
      return { v: 'flow', d: { from: from, to: to, via: via, chips: chips, fm: fm, tm: tm, fh: '元の形', th: h || '聞こえる形', t: 'amber' } };
    };
    var steps = [
      { at: ['# 拍 (はく)', 'ゆっくりの練習音声：1秒に約4拍', 'くだけた会話：1秒に約8拍まで'], head: HEAD, t: 'blue',
        say: '日本語は<b>拍</b>（モーラ）でリズムを刻みます。ゆっくりの練習音声は1秒に約4拍、くだけた会話はその約2倍になることがあります。',
        v: 'speed', d: { pps: 130, rows: [{ label: 'ゆっくり', kana: HEAD[1], rate: 4, secs: '3.0', t: 'blue' }, { label: '自然な速さ', kana: HEAD[1], rate: 8, secs: '1.5', t: 'amber' }],
          note: '同じ<b>' + B + ' 拍</b>で、時間は半分。（例：1秒に4拍と8拍）' } },
      { at: ['# 自然な速さで変わること', '1. 母音が聞こえにくくなる：します が「shimas」に聞こえる', '2. 短い形：見ています → 見てます', '3. 音がつながる：なのです → なんです'],
        head: ['自然な速さ', 'しぜんなはやさ', 'shizen na hayasa', 'natural speed'],
        say: '3つのことが起きます：<b>母音が聞こえにくく</b>なり、言葉が<b>短い形</b>になり、音が<b>つながり</b>ます。ゆっくりの音声では、この3つが隠れています。',
        v: 'cards', d: { items: [
          { h: '聞こえにくい母音', s: ['します', '', 'shimasu → shimas', '最後の u はほとんど聞こえない'], t: 'blue' },
          { h: '短い形', s: ['見てます', 'みてます', 'mitemasu', '見ています から'], t: 'amber' },
          { h: 'つながる音', s: ['なんです', '', 'nan desu', 'なのです から'], t: 'purple' }] } },
      shortcut(['今、テレビを見ています。', 'いま、テレビをみています。', 'ima, terebi o mite imasu.', 'I am watching TV now.'],
        ['今、テレビ見てる。', 'いま、テレビみてる。', 'ima, terebi miteru.', '同じ意味のくだけた言い方'], ['ている → てる', 'い が落ちる'], ['食べてる', 'してる', '待ってる'], ['見ています'], ['見てる']),
      shortcut(['もう帰らなければなりません。', 'もうかえらなければなりません。', 'mō kaeranakereba narimasen.', 'I have to go home now.'],
        ['もう帰らなきゃ。', 'もうかえらなきゃ。', 'mō kaeranakya.', '同じ意味のくだけた言い方'], ['なければ → なきゃ', '「〜しなければ」'], ['行かなきゃ', 'しなきゃ', '起きなきゃ'], ['帰らなければなりません'], ['帰らなきゃ']),
      shortcut(['ケーキを全部食べてしまいました。', 'ケーキをぜんぶたべてしまいました。', 'kēki o zenbu tabete shimaimashita.', 'I ate all the cake (oops).'],
        ['ケーキ全部食べちゃった。', 'ケーキぜんぶたべちゃった。', 'kēki zenbu tabechatta.', '同じ意味のくだけた言い方'], ['てしまう → ちゃう', 'でしまう → じゃう'], ['忘れちゃった', '飲んじゃった', '寝ちゃった'], ['食べてしまいました'], ['食べちゃった']),
      shortcut(['資料をコピーしておきます。', 'しりょうをコピーしておきます。', 'shiryō o kopī shite okimasu.', 'I will copy the documents (ahead of time).'],
        ['資料コピーしとくね。', 'しりょうコピーしとくね。', 'shiryō kopī shitoku ne.', '同じ意味のくだけた言い方'], ['ておく → とく', '「前もってする」'], ['買っとく', '言っとく', '読んどく'], ['しておきます'], ['しとく']),
      shortcut(['何をしているのですか。', 'なにをしているのですか。', 'nani o shite iru no desu ka.', 'What are you doing?'],
        ['何してるんですか。', 'なにしてるんですか。', 'nani shiteru n desu ka.', '同じ意味の、実際の話し方'], ['の → ん', 'を も落ちる'], ['行くんです', 'ないんです', 'どうしたんですか'], ['を', 'のです'], ['んです']),
      { at: ['# 元の形と短い形', FULL + ' (' + mora(FULL) + ' 拍) → ' + SHORT + ' (' + mora(SHORT) + ' 拍)'], head: ['何してるんですか。', 'なにしてるんですか。', 'nani shiteru n desu ka.', 'What are you doing?'], t: 'amber',
        say: 'まとめると：<b>自然な速さの短い形</b>は、ゆっくりの教科書版の半分の時間しかかかりません。実際に聞くのはこちらです。',
        v: 'speed', d: { pps: 130, rows: [
          { label: '元の形 · ゆっくり', kana: FULL, rate: 5, secs: '2.2', t: 'blue' },
          { label: '元の形 · 自然', kana: FULL, rate: 8, secs: '1.4', t: 'purple' },
          { label: '短い形 · 自然', kana: SHORT, rate: 8, secs: '1.1', t: 'amber' }],
          note: mora(FULL) + ' 拍が ' + mora(SHORT) + '拍になり、しかも<b>速く</b>なります。' } },
      { at: ['# 覚えたい5つの短い形', '〜ている → 〜てる', '〜なければ → 〜なきゃ', '〜てしまう → 〜ちゃう', '〜ておく → 〜とく', '〜のです → 〜んです'],
        head: ['縮約形', 'しゅくやくけい', 'shukuyaku-kei', 'short (contracted) forms'], t: 'amber',
        say: 'この5つの<b>短い形</b>を耳で覚えましょう。わかるようになれば、自然な会話が知らない言葉の連続に聞こえなくなります。',
        v: 'rows', d: { cols: ['元の形', '聞こえる形', '例'], ct: ['gray', 'amber', 'blue'], w: '1fr 1fr 1.3fr', rows: [
          ['〜ている', '〜てる', ['見てる', 'miteru']], ['〜なければ', '〜なきゃ', ['行かなきゃ', 'ikanakya']], ['〜てしまう', '〜ちゃう', ['忘れちゃう', 'wasurechau']],
          ['〜ておく', '〜とく', ['買っとく', 'kattoku']], ['〜のです', '〜んです', ['行くんです', 'iku n desu']]] } }
    ];
    var at3 = ['# 覚えたい5つの短い形', '〜ている → 〜てる', '〜なければ → 〜なきゃ', '〜てしまう → 〜ちゃう', '〜ておく → 〜とく', '〜のです → 〜んです'];
    var sayShort = [
      '<b>ている → てる</b>：い が落ちます。見ています は 見てます に、友だちとは ただの 見てる になります。',
      '<b>なければ → なきゃ</b>：「〜しなければ」が文末の2拍に縮みます。帰らなきゃ = 帰らないといけない。',
      '<b>てしまう → ちゃう</b>（でしまう → じゃう）：「全部してしまった」か「しまった」。食べちゃった = 全部食べてしまった。',
      '<b>ておく → とく</b>（でおく → どく）：前もって何かをする。コピーしとく = 先にコピーしておく。',
      '<b>の → ん</b>、そして を などの助詞は落ちます。何をしているのですか が 何してるんですか になります。'
    ];
    var headsShort = [['ている → てる', '', 'te iru → teru', 'is doing'], ['なければ → なきゃ', '', 'nakereba → nakya', 'have to'],
      ['てしまう → ちゃう', '', 'te shimau → chau', 'did it all · oops'], ['ておく → とく', '', 'te oku → toku', 'do it ahead'], ['のです → んです', '', 'no desu → n desu', 'explaining']];
    for (var k = 0; k < 5; k++) {
      steps[2 + k].at = [at3[1 + k]];
      steps[2 + k].say = sayShort[k];
      steps[2 + k].head = headsShort[k];
      steps[2 + k].t = 'amber';
    }
    S.push(lesson({
      level: 'core', key: 'c2', id: 'speed-shortcuts', title: 'ゆっくりと自然な速さ', pillar: '速さ', file: 'speed-shortcuts.md',
      tag: '自然な日本語はただ<b>速い</b>だけではありません。母音が聞こえにくくなり、言葉は<b>短い形</b>になり、音がつながります。',
      moral: '自然な速さはただ速いだけではない。音が落ち、つながる。短い形を耳で覚えよう。',
      code: [
        '# 拍 (はく)',
        HEAD[0] + ' = ' + B + ' 拍',
        'ゆっくりの練習音声：1秒に約4拍',
        'くだけた会話：1秒に約8拍まで',
        '',
        '# 自然な速さで変わること',
        '1. 母音が聞こえにくくなる：します が「shimas」に聞こえる',
        '2. 短い形：見ています → 見てます',
        '3. 音がつながる：なのです → なんです',
        '',
        '# 覚えたい5つの短い形',
        '〜ている → 〜てる',
        '〜なければ → 〜なきゃ',
        '〜てしまう → 〜ちゃう',
        '〜ておく → 〜とく',
        '〜のです → 〜んです',
        '',
        '# 元の形と短い形',
        FULL + ' (' + mora(FULL) + ' 拍) → ' + SHORT + ' (' + mora(SHORT) + ' 拍)'
      ],
      steps: steps
    }));
  })();

  /* ======================= 3. Numbers, times and prices ======================= */
  (function () {
    var KATO = ['加藤', 'お客様', 'purple', 1, 0], AMI = ['アミ', 'アシスタント', 'blue', 0, 1];
    var PARTS = [['一万', 'いちまん', 'ichiman', 1, 10000], ['二千', 'にせん', 'nisen', 2, 1000], ['八百', 'はっぴゃく', 'happyaku', 8, 100]];
    var PRICE = PARTS.reduce(function (s, p) { return s + p[3] * p[4]; }, 0);
    if (PRICE !== 12800) fail('numbers-times', 'price drifted');
    var A1 = ['打ち合わせは何日がよろしいですか。', 'うちあわせはなんにちがよろしいですか。', 'uchiawase wa nannichi ga yoroshii desu ka.', 'Which day suits you for the meeting?'];
    var K1 = ['八日の午後はいかがですか。', 'ようかのごごはいかがですか。', 'yōka no gogo wa ikaga desu ka.', 'How about the afternoon of the 8th?'];
    var A2 = ['四日ですね。', 'よっかですね。', 'yokka desu ne.', 'The 4th, then.'];
    var K2 = ['いえ、八日です。ようかです。', 'いえ、ようかです。ようかです。', 'ie, yōka desu. yōka desu.', 'No, the 8th. Yōka.'];
    var K3 = ['では、三時に…あ、すみません、四時半でもいいですか。', 'では、さんじに…あ、すみません、よじはんでもいいですか。', 'dewa, sanji ni… a, sumimasen, yoji-han demo ii desu ka.', 'Then at three… oh, sorry, could we make it 4:30?'];
    var A3 = ['はい、八日の四時半ですね。', 'はい、ようかのよじはんですね。', 'hai, yōka no yoji-han desu ne.', 'Yes, the 8th at 4:30.'];
    var NUM = ['数字', 'すうじ', 'sūji', 'numbers'];
    S.push(lesson({
      level: 'core', key: 'c3', id: 'numbers-times', title: '数字・時間・値段を聞き取る', pillar: '数字', file: 'numbers-times.md',
      tag: '数字は聞き間違いが起きやすいところです：<b>2つの読み方</b>、音の変化、<b>万</b>の単位、そして途中で気が変わる話し手。',
      moral: '数字は数字で書き、最後まで待つ。最後に言われた数字が正解です。',
      cast: [KATO, AMI],
      code: [
        '# 2つの読み方',
        '4 = よん / し · 7 = なな / しち · 9 = きゅう / く',
        '時刻：4時 よじ · 7時 しちじ · 9時 くじ',
        '',
        '# 似た音の日付',
        '4日 よっか（つまる音 っ）· 8日 ようか（のばす音）',
        '',
        '# 音の変化',
        '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく',
        '3,000 さんぜん · 8,000 はっせん',
        '',
        '# スクリプト · 電話で日にちを決める',
        'アミ: ' + A1[0], '加藤: ' + K1[0], 'アミ: ' + A2[0], '加藤: ' + K2[0],
        '加藤: ' + K3[0], 'アミ: ' + A3[0],
        '',
        '# 万 = 10,000',
        '一万二千八百円 = 12,800 円',
        '',
        '# 習慣',
        '言葉ではなく数字で書く · 数字を復唱する'
      ],
      steps: [
        { at: ['# 2つの読み方', '4 = よん / し · 7 = なな / しち · 9 = きゅう / く', '時刻：4時 よじ · 7時 しちじ · 9時 くじ'], head: NUM, t: 'blue',
          say: 'いくつかの数字には<b>2つの読み方</b>があり、時刻では決まった方を使います。4時 はいつも よじ、7時 は しちじ、9時 は くじ です。',
          v: 'rows', d: { cols: ['数字', '読み方', '時刻では'], ct: ['purple', 'gray', 'blue'], w: '130px 1fr 1fr', rows: [
            ['4', ['よん · し', 'yon · shi'], ['4時 = よじ', 'yo-ji']], ['7', ['なな · しち', 'nana · shichi'], ['7時 = しちじ', 'shichi-ji']],
            ['9', ['きゅう · く', 'kyū · ku'], ['9時 = くじ', 'ku-ji']], ['0', ['ゼロ · れい', 'zero · rei'], ['0時 = れいじ', 'rei-ji']]] } },
        { at: ['# 似た音の日付', '4日 よっか（つまる音 っ）· 8日 ようか（のばす音）'], head: ['よっか・ようか', '', 'yokka · yōka', 'the 4th · the 8th'], t: 'amber',
          say: '2つの日付は1つの音だけが違います：<b>よっか</b>（4日）はつまる音、<b>ようか</b>（8日）はのばす音です。',
          v: 'cards', d: { cols: 2, items: [
            { h: '月の4日', big: '4日', s: ['よっか', '', 'yokka', 'か の前に小さい っ'], t: 'blue' },
            { h: '月の8日', big: '8日', s: ['ようか', '', 'yōka', 'のばす「おう」、そして か'], t: 'amber' }],
            note: '<b>つまる音</b>か<b>のばす音</b>かを聞きましょう。違いはそれだけです。' } },
        { at: ['# 音の変化', '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく', '3,000 さんぜん · 8,000 はっせん'], head: ['音の変化', 'おとのへんか', 'oto no henka', 'sound changes'], t: 'purple',
          say: '百や千は、数字によって<b>音が変わります</b>。さんびゃく、ろっぴゃく、はっぴゃく、さんぜん、はっせん は言葉ごと覚えましょう。',
          v: 'rows', d: { cols: ['数字', '読み方', 'おつり'], ct: ['gray', 'purple', 'amber'], w: '140px 1fr 160px', rows: [
            ['300', ['三百', 'さんびゃく'], 'h → b'], ['600', ['六百', 'ろっぴゃく'], 'h → pp'], ['800', ['八百', 'はっぴゃく'], 'h → pp'],
            ['3,000', ['三千', 'さんぜん'], 's → z'], ['8,000', ['八千', 'はっせん'], 's → ss']] } },
        { at: ['アミ: ' + A1[0], '加藤: ' + K1[0]], head: ['日にちを決める', 'ひにちをきめる', 'hinichi o kimeru', 'setting a date'], t: 'blue',
          say: '電話で日にちを決めます。聞いた瞬間に<b>数字</b>で書きましょう：8日。',
          v: 'talk', d: { fresh: 2, lines: [[1, A1, '', ['何日']], [0, K1, '', ['八日']]] } },
        { at: ['アミ: ' + A2[0], '加藤: ' + K2[0]], head: ['日にちを決める', 'ひにちをきめる', 'hinichi o kimeru', 'setting a date'], t: 'blue',
          say: '聞き間違いはよくあることです。<b>日付を復唱</b>すれば相手が直してくれるので、間違った方を消します。',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { fresh: 2, lines: [[1, A2, 'sad', ['四日']], [0, K2, '', ['八日']]] } },
            r: { v: 'track', d: { items: [['4日', 'よっか · 聞き間違い', 'gray', 1], ['8日', 'ようか · 確認ずみ', 'green', 0]] } } } },
        { at: ['加藤: ' + K3[0], 'アミ: ' + A3[0]], head: ['時間', 'じかん', 'jikan', 'the time'], t: 'blue',
          say: '<b>最後</b>まで聞きましょう。話し手は途中で数字を変えることがあります。最後に言われた数字が正解です。',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { fresh: 2, lines: [[0, K3, '', ['三時', '四時半']], [1, A3, 'hap', ['四時半']]] } },
            r: { v: 'track', d: { items: [['3:00', 'さんじ · 最初', 'gray', 1], ['4:30', 'よじはん · 最後', 'green', 0]] } } } },
        { at: ['# 万 = 10,000', '一万二千八百円 = 12,800 円'], head: ['一万二千八百円', 'いちまんにせんはっぴゃくえん', 'ichiman nisen happyaku en', yen(PRICE) + ' yen'], t: 'purple',
          say: '日本語は<b>万</b>（10,000）で数えます。だから 12,800 は「1万、2千、8百」と聞こえ、「12千8百」とは言いません。',
          v: 'rows', d: { cols: ['聞こえた形', '読み方', '値'], ct: ['purple', 'gray', 'blue'], w: '180px 1fr 180px', on: PARTS.length,
            rows: PARTS.map(function (p) { return [p[0], [p[1], p[2]], yen(p[3] * p[4])]; }).concat([['合計', ['ごうけい', 'gōkei · 合計'], yen(PRICE) + ' 円']]) } },
        { at: ['# 習慣', '言葉ではなく数字で書く · 数字を復唱する'], head: ['書き取り', 'かきとり', 'kakitori', 'dictation'], t: 'green',
          say: '書き取り練習：文を聞いて、<b>数字</b>だけを数字で書きます。3つやってみましょう。',
          v: 'gap', d: { items: [
            ['会議は', '十時半', 'からです。', 'かいぎは＿＿からです。', 'kaigi wa ___ kara desu.', 'The meeting starts at 10:30.'],
            ['チケットは一枚', '三千円', 'です。', 'チケットはいちまい＿＿です。', 'chiketto wa ichimai ___ desu.', 'Tickets are 3,000 yen each.'],
            ['締め切りは', '七日', 'です。', 'しめきりは＿＿です。', 'shimekiri wa ___ desu.', 'The deadline is the 7th.']],
            note: '十時半 = 10:30 · 三千円 = 3,000 · 七日 (なのか) = 7日' } },
        { at: ['# 習慣', '言葉ではなく数字で書く · 数字を復唱する'], head: NUM, t: 'green',
          say: 'メモには<b>数字だけ</b>、しかもすべて確認ずみ：復唱した日付、変更後の時間、万で数えた値段。',
          v: 'memo', d: { title: '数字メモ', fields: [['日付', '8日 (ようか)'], ['時間', '4:30 (よじはん)'], ['値段', yen(PRICE) + ' 円'], ['締め切り', '7日 (なのか)']], filled: 4, fresh: 4 } }
      ]
    }));
  })();
  window.LL_MORE = (window.LL_MORE || []).concat(S);
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'three-passes': {
      facts: [['1回目 · 大意', 'スクリプトなし、一時停止なし：どこ、だれ、なに？'], ['2回目 · 細部', '自由に止めてよい。数字、名前、品物を書く'], ['3回目 · スクリプト', '読みながら聞き、聞きのがしに印をつける'],
        ['手がかりの言葉', '場面がわかる、はっきり聞こえる少しの言葉'], ['店内 / 持ち帰り', '店内で食べる / 持ち帰り'], ['お返し', 'おつり（返すお金）']],
      pitfalls: ['1回目からスクリプトを開く：聞く練習ではなく、読む練習になってしまう。', '1回目で何度も止めて、全体像を見失う。',
        '数字の確認を飛ばし、聞き間違えた値段に気づかない。'],
      uses: ['ポッドキャスト、ドラマ、ニュースの短い動画で毎日練習する。', '語学試験の聴解の準備。', '新しい同僚やお客様の声に慣れる。'],
      interview: [{ q: 'スクリプトつきの録音で、どのように聞く練習をしますか？', a: 'まずスクリプトなしで大意を聞き、次にメモを取りながら細部を聞き、そのあとでスクリプトを読んで聞きのがした言葉を見つけ、単語リストに加えます。' }]
    },
    'speed-shortcuts': {
      facts: [['拍（はく、モーラ）', '日本語のリズムの単位：か、ん、っ、ー はそれぞれ1拍'], ['聞こえにくい母音', '無声の音にはさまれた i と u は、よく聞こえなくなる：です →「des」'],
        ['〜てる', '〜ている の短い形'], ['〜なきゃ', '〜なければ の短い形（〜しなければ）'], ['〜ちゃう / 〜じゃう', '〜てしまう / 〜でしまう の短い形'], ['〜とく / 〜どく', '〜ておく / 〜でおく の短い形']],
      pitfalls: ['〜ちゃう を、〜てしまう ではなく新しい動詞だと思う。', 'ゆっくりの音声だけで練習し、自然な速さで固まってしまう。', '短い形を改まった文章やビジネスメールに使ってしまう。'],
      uses: ['友だち、ドラマ、アニメの会話についていく。', '同僚どうしの会話を理解する。', 'シャドーイング練習：自然な音声を1行ずつまねる。'],
      interview: [{ q: '教科書の音声のあと、自然な日本語が聞き取りにくいのはなぜですか？', a: '自然な会話は速く、短い形（てる、ちゃう、なきゃ）、聞こえにくい母音、省かれた助詞を使うので、言葉が教科書どおりの音に聞こえなくなるからです。' }]
    },
    'numbers-times': {
      facts: [['4時 · 7時 · 9時', 'よじ · しちじ · くじ'], ['4日 · 8日', 'よっか · ようか'], ['300 · 600 · 800', 'さんびゃく · ろっぴゃく · はっぴゃく'],
        ['3,000 · 8,000', 'さんぜん · はっせん'], ['万', '10,000: 12,800 = 1万2千8百'], ['七日', 'なのか：7日']],
      pitfalls: ['話し手が言い直したのに、最初の時間を書いてしまう。', '一万二千 を 12,000 ではなく 1,200 と聞いてしまう。', 'よっか（4日）と ようか（8日）を混同する。'],
      uses: ['電話で予約をする。', 'お店や駅で値段を聞き取る。', '会議で日付や締め切りを聞き取る。'],
      interview: [{ q: '日付を正しく聞き取れたか、どう確かめますか？', a: 'すぐに数字で書き、たとえば「八日ですね」と復唱します。聞き間違えていれば、相手がすぐに直してくれます。' }]
    }
  });
})();
