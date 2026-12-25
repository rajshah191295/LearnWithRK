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
      return '<div class="' + X + 'sr ' + (r.t || 'blue') + '"><div class="' + X + 'sl"><b>' + r.label + '</b><small>' + r.rate + ' beats/s · ' + r.secs + ' s</small></div>' +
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
    return '<button type="button" class="' + X + 'say" data-rate="0.7" data-say="' + t + '">▶ Slow</button>' +
      '<button type="button" class="' + X + 'say" data-rate="1" data-say="' + t + '">▶ Natural</button>';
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
    var CLERK = ['店員', 'Clerk', 'green', 0, 0], RINA = ['リナ', 'Customer', 'blue', 0, 1];
    var PRICE = { melon: 250, coffee: 350 }, QTY = { melon: 2, coffee: 1 }, PAID = 1000;
    var TOTAL = PRICE.melon * QTY.melon + PRICE.coffee * QTY.coffee, CHANGE = PAID - TOTAL;
    if (TOTAL !== 850 || CHANGE !== 150) fail('three-passes', 'prices drifted');
    var L1 = ['いらっしゃいませ。店内でお召し上がりですか。', 'いらっしゃいませ。てんないでおめしあがりですか。', 'irasshaimase. tennai de omeshiagari desu ka.', 'Welcome. Will you eat here?'];
    var L2 = ['いえ、持ち帰りで。メロンパン二つと、コーヒー一つください。', 'いえ、もちかえりで。メロンパンふたつと、コーヒーひとつください。', 'ie, mochikaeri de. meronpan futatsu to, kōhī hitotsu kudasai.', 'No, to take away. Two melon buns and one coffee, please.'];
    var L3 = ['メロンパン二つとコーヒー一つで、八百五十円です。', 'メロンパンふたつとコーヒーひとつで、はっぴゃくごじゅうえんです。', 'meronpan futatsu to kōhī hitotsu de, happyaku gojū en desu.', 'Two melon buns and one coffee: 850 yen.'];
    var L4 = ['じゃあ、千円でお願いします。', 'じゃあ、せんえんでおねがいします。', 'jā, sen en de onegai shimasu.', 'Here is 1,000 yen, then.'];
    var L5 = ['百五十円のお返しです。ありがとうございました。', 'ひゃくごじゅうえんのおかえしです。ありがとうございました。', 'hyaku gojū en no okaeshi desu. arigatō gozaimashita.', 'Here is your change, 150 yen. Thank you.'];
    var memo = [['Item 1', 'メロンパン × ' + QTY.melon], ['Item 2', 'コーヒー × ' + QTY.coffee], ['Total', yen(TOTAL) + ' 円'], ['Paid', yen(PAID) + ' 円'], ['Change', yen(CHANGE) + ' 円']];
    var WORDS = [['店内', ['てんない', 'tennai'], 'Eating in'], ['お召し上がり', ['おめしあがり', 'omeshiagari'], 'Polite “eat / drink”'], ['持ち帰り', ['もちかえり', 'mochikaeri'], 'Take-away (to go)'], ['お返し', ['おかえし', 'okaeshi'], 'Change (money back)']];
    var ANCHORS = ['いらっしゃいませ', '持ち帰り', '円'];
    var P1 = ['一回目：全体', 'いっかいめ：ぜんたい', 'ikkai-me: zentai', 'pass 1: the big picture'];
    var P2 = ['二回目：細かいところ', 'にかいめ：こまかいところ', 'nikai-me: komakai tokoro', 'pass 2: the details'];
    var P3 = ['三回目：スクリプト', 'さんかいめ：スクリプト', 'sankai-me: sukuriputo', 'pass 3: the script'];
    var segs = [[L1, 'Clerk', 'green'], [L2, 'Customer', 'blue'], [L3, 'Clerk', 'green'], [L4, 'Customer', 'blue'], [L5, 'Clerk', 'green']];
    S.push(lesson({
      level: 'core', key: 'c1', id: 'three-passes', title: 'Three Passes: Gist, Details, Script', pillar: 'Method', file: 'three-passes.md',
      tag: 'Listen to one short recording <b>three times</b>, with a new job each time: the gist, the details, then the script.',
      moral: 'Gist first, details second, script last: three short listens beat one long struggle.',
      cast: [CLERK, RINA],
      code: [
        '# Three passes · 3回聞く',
        'Pass 1: gist (where, who, what?)',
        'Pass 2: details (numbers, names, items)',
        'Pass 3: script (read along, find the gaps)',
        '',
        '# Script · パン屋で',
        '店員: ' + L1[0],
        'リナ: ' + L2[0],
        '店員: ' + L3[0],
        'リナ: ' + L4[0],
        '店員: ' + L5[0],
        '',
        '# Check the numbers',
        PRICE.melon + ' 円 × ' + QTY.melon + ' + ' + PRICE.coffee + ' 円 = ' + TOTAL + ' 円',
        yen(PAID) + ' 円 − ' + TOTAL + ' 円 = ' + CHANGE + ' 円',
        '',
        '# New words',
        '店内 (てんない) = eating in · 持ち帰り (もちかえり) = take-away',
        'お返し (おかえし) = change (money back)'
      ],
      steps: [
        { at: ['# Three passes · 3回聞く', 'Pass 1: gist (where, who, what?)', 'Pass 2: details (numbers, names, items)', 'Pass 3: script (read along, find the gaps)'],
          head: ['三回聞く', 'さんかいきく', 'sankai kiku', 'listen three times'],
          say: 'Play the same short recording <b>three times</b>, with a different job each time: the gist, then the details, then the script.',
          v: 'cards', d: { items: [
            { h: 'Pass 1', big: 'Gist', t: 'blue', n: 'Where? Who? What is happening?' },
            { h: 'Pass 2', big: 'Details', t: 'amber', n: 'Numbers, names, items: write them down.' },
            { h: 'Pass 3', big: 'Script', t: 'green', n: 'Read along and mark every word you missed.' }],
            note: 'Same recording, <b>three different jobs</b>. Do not try to catch everything at once.' } },
        { at: ['Pass 1: gist (where, who, what?)'], head: P1, t: 'blue',
          say: 'Pass 1: no script and no pausing. Catch a few <b>anchor words</b> and guess the scene from them.',
          v: 'wave', d: { pass: 'Pass 1 · script hidden · just listen', segs: segs, caught: [[0, ANCHORS[0], 'green'], [1, ANCHORS[1], 'blue'], [2, ANCHORS[2], 'amber']],
            note: 'Caught: <b>いらっしゃいませ</b> (a shop), <b>持ち帰り</b> (take-away), <b>円</b> (paying).' } },
        { at: ['Pass 1: gist (where, who, what?)'], head: P1, t: 'blue',
          say: 'Three anchor words are enough for the gist: <b>a customer is buying food to take away</b>. Now you know what to listen for.',
          v: 'cards', d: { items: [
            { h: 'Where?', big: 'A bakery café', t: 'gray', n: 'いらっしゃいませ = a shop greeting' },
            { h: 'Who?', big: 'Clerk + customer', t: 'gray', n: 'One serves, one orders.' },
            { h: 'What?', big: 'A take-away order', t: 'blue', n: '持ち帰り = take-away' }], on: 2,
            note: ANCHORS.length + ' anchor words, one clear picture.' } },
        { at: ['Pass 2: details (numbers, names, items)', '店員: ' + L3[0]], head: P2, t: 'amber',
          say: 'Pass 2: listen for <b>details</b> and write them down as you hear them: the items, the amounts, the price.',
          v: 'split', d: { lw: 420,
            l: { v: 'talk', d: { hide: true, fresh: 2, lines: [[1, L2, '', ['メロンパン', '二つ', 'コーヒー', '一つ']], [0, L3, '', ['八百五十円']]] } },
            r: { v: 'memo', d: { title: 'Order memo', fields: memo, filled: 3, fresh: 3 } } } },
        { at: ['# Check the numbers', PRICE.melon + ' 円 × ' + QTY.melon + ' + ' + PRICE.coffee + ' 円 = ' + TOTAL + ' 円', yen(PAID) + ' 円 − ' + TOTAL + ' 円 = ' + CHANGE + ' 円'], head: P2, t: 'amber',
          say: 'Then <b>check the numbers</b> against each other. If the sum does not work, you misheard one of them.',
          v: 'split', d: { lw: 420,
            l: { v: 'talk', d: { hide: true, fresh: 2, lines: [[1, L4, '', ['千円']], [0, L5, '', ['百五十円']]] } },
            r: { v: 'memo', d: { title: 'Order memo', fields: memo, filled: 5, fresh: 2,
              note: 'Check: ' + PRICE.melon + ' × ' + QTY.melon + ' + ' + PRICE.coffee + ' = <b>' + TOTAL + '</b>, and ' + yen(PAID) + ' − ' + TOTAL + ' = <b>' + CHANGE + '</b>' } } } },
        { at: ['Pass 3: script (read along, find the gaps)', '店員: ' + L1[0], 'リナ: ' + L2[0]], head: P3, t: 'green',
          say: 'Pass 3: read the <b>script</b> while you listen. The highlighted words are the ones Pass 1 did not catch.',
          v: 'talk', d: { fresh: 2, lines: [[0, L1, '', ['店内', 'お召し上がり']], [1, L2, '', ['持ち帰り']]] } },
        { at: ['店員: ' + L3[0], 'リナ: ' + L4[0], '店員: ' + L5[0]], head: P3, t: 'green',
          say: 'Every number from Pass 2 is in the script. <b>お返し</b> is the change: a word worth adding to your list.',
          v: 'talk', d: { fresh: 3, lines: [[0, L3, '', ['八百五十円']], [1, L4, '', ['千円']], [0, L5, 'hap', ['お返し']]] } },
        { at: ['# New words', '店内 (てんない) = eating in · 持ち帰り (もちかえり) = take-away', 'お返し (おかえし) = change (money back)'],
          head: ['単語リスト', 'たんごリスト', 'tango risuto', 'word list'], t: 'green',
          say: 'Keep a short <b>word list</b> from Pass 3. Next time, these words will jump out at you on Pass 1.',
          v: 'rows', d: { cols: ['Word', 'Reading', 'Meaning'], ct: ['purple', 'gray', 'blue'], w: '190px 230px 1fr', rows: WORDS } },
        { at: ['# Three passes · 3回聞く', 'Pass 1: gist (where, who, what?)', 'Pass 2: details (numbers, names, items)', 'Pass 3: script (read along, find the gaps)'],
          head: ['三回聞く', 'さんかいきく', 'sankai kiku', 'listen three times'],
          say: 'One short recording, three listens, and a word list. Repeat this loop with every dialogue in the track.',
          v: 'cards', d: { items: [
            { h: 'Pass 1', big: ANCHORS.length + ' anchors', t: 'blue', n: 'The scene: a take-away order.' },
            { h: 'Pass 2', big: memo.length + ' details', t: 'amber', n: 'Items, total, paid, change.' },
            { h: 'Pass 3', big: WORDS.length + ' new words', t: 'green', n: 'Into the word list.' }] } }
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
      return { v: 'flow', d: { from: from, to: to, via: via, chips: chips, fm: fm, tm: tm, fh: 'Full form', th: h || 'What you hear', t: 'amber' } };
    };
    var steps = [
      { at: ['# Beats · 拍 (はく)', 'Slow practice audio: about 4 beats a second', 'Relaxed talk: up to about 8 beats a second'], head: HEAD, t: 'blue',
        say: 'Japanese is timed in <b>beats</b> (morae). Slow practice audio runs at about 4 beats a second; relaxed talk can reach about twice that.',
        v: 'speed', d: { pps: 130, rows: [{ label: 'Slow', kana: HEAD[1], rate: 4, secs: '3.0', t: 'blue' }, { label: 'Natural', kana: HEAD[1], rate: 8, secs: '1.5', t: 'amber' }],
          note: 'Same <b>' + B + ' beats</b>, half the time. (Example rates: 4 and 8 beats a second.)' } },
      { at: ['# What changes at natural speed', '1. Quiet vowels: します sounds like “shimas”', '2. Short forms: 見ています → 見てます', '3. Merged sounds: なのです → なんです'],
        head: ['自然な速さ', 'しぜんなはやさ', 'shizen na hayasa', 'natural speed'],
        say: 'Three things happen: some <b>vowels go quiet</b>, words take <b>short forms</b>, and sounds <b>merge</b>. Slow audio hides all three.',
        v: 'cards', d: { items: [
          { h: 'Quiet vowels', s: ['します', '', 'shimasu → shimas', 'The last u is almost silent'], t: 'blue' },
          { h: 'Short forms', s: ['見てます', 'みてます', 'mitemasu', 'From 見ています'], t: 'amber' },
          { h: 'Merged sounds', s: ['なんです', '', 'nan desu', 'From なのです'], t: 'purple' }] } },
      shortcut(['今、テレビを見ています。', 'いま、テレビをみています。', 'ima, terebi o mite imasu.', 'I am watching TV now.'],
        ['今、テレビ見てる。', 'いま、テレビみてる。', 'ima, terebi miteru.', 'The same, in casual talk'], ['ている → てる', 'い drops'], ['食べてる', 'してる', '待ってる'], ['見ています'], ['見てる']),
      shortcut(['もう帰らなければなりません。', 'もうかえらなければなりません。', 'mō kaeranakereba narimasen.', 'I have to go home now.'],
        ['もう帰らなきゃ。', 'もうかえらなきゃ。', 'mō kaeranakya.', 'The same, in casual talk'], ['なければ → なきゃ', '“have to”'], ['行かなきゃ', 'しなきゃ', '起きなきゃ'], ['帰らなければなりません'], ['帰らなきゃ']),
      shortcut(['ケーキを全部食べてしまいました。', 'ケーキをぜんぶたべてしまいました。', 'kēki o zenbu tabete shimaimashita.', 'I ate all the cake (oops).'],
        ['ケーキ全部食べちゃった。', 'ケーキぜんぶたべちゃった。', 'kēki zenbu tabechatta.', 'The same, in casual talk'], ['てしまう → ちゃう', 'でしまう → じゃう'], ['忘れちゃった', '飲んじゃった', '寝ちゃった'], ['食べてしまいました'], ['食べちゃった']),
      shortcut(['資料をコピーしておきます。', 'しりょうをコピーしておきます。', 'shiryō o kopī shite okimasu.', 'I will copy the documents (ahead of time).'],
        ['資料コピーしとくね。', 'しりょうコピーしとくね。', 'shiryō kopī shitoku ne.', 'The same, in casual talk'], ['ておく → とく', '“do it ahead”'], ['買っとく', '言っとく', '読んどく'], ['しておきます'], ['しとく']),
      shortcut(['何をしているのですか。', 'なにをしているのですか。', 'nani o shite iru no desu ka.', 'What are you doing?'],
        ['何してるんですか。', 'なにしてるんですか。', 'nani shiteru n desu ka.', 'The same, as people really say it'], ['の → ん', 'を drops too'], ['行くんです', 'ないんです', 'どうしたんですか'], ['を', 'のです'], ['んです']),
      { at: ['# Full vs short', FULL + ' (' + mora(FULL) + ' beats) → ' + SHORT + ' (' + mora(SHORT) + ' beats)'], head: ['何してるんですか。', 'なにしてるんですか。', 'nani shiteru n desu ka.', 'What are you doing?'], t: 'amber',
        say: 'Put it together: the <b>short form at natural speed</b> takes half the time of the slow textbook version. That is the line you will really hear.',
        v: 'speed', d: { pps: 130, rows: [
          { label: 'Full · slow', kana: FULL, rate: 5, secs: '2.2', t: 'blue' },
          { label: 'Full · natural', kana: FULL, rate: 8, secs: '1.4', t: 'purple' },
          { label: 'Short · natural', kana: SHORT, rate: 8, secs: '1.1', t: 'amber' }],
          note: mora(FULL) + ' beats become ' + mora(SHORT) + ', and they come <b>faster</b>.' } },
      { at: ['# Five short forms to know', '〜ている → 〜てる', '〜なければ → 〜なきゃ', '〜てしまう → 〜ちゃう', '〜ておく → 〜とく', '〜のです → 〜んです'],
        head: ['縮約形', 'しゅくやくけい', 'shukuyaku-kei', 'short (contracted) forms'], t: 'amber',
        say: 'Learn these five <b>short forms</b> by ear. Once you know them, natural speech stops sounding like a string of new words.',
        v: 'rows', d: { cols: ['Full form', 'You hear', 'Example'], ct: ['gray', 'amber', 'blue'], w: '1fr 1fr 1.3fr', rows: [
          ['〜ている', '〜てる', ['見てる', 'miteru']], ['〜なければ', '〜なきゃ', ['行かなきゃ', 'ikanakya']], ['〜てしまう', '〜ちゃう', ['忘れちゃう', 'wasurechau']],
          ['〜ておく', '〜とく', ['買っとく', 'kattoku']], ['〜のです', '〜んです', ['行くんです', 'iku n desu']]] } }
    ];
    var at3 = ['# Five short forms to know', '〜ている → 〜てる', '〜なければ → 〜なきゃ', '〜てしまう → 〜ちゃう', '〜ておく → 〜とく', '〜のです → 〜んです'];
    var sayShort = [
      '<b>ている → てる</b>: the い drops. 見ています becomes 見てます, and with friends just 見てる.',
      '<b>なければ → なきゃ</b>: “have to” shrinks to two beats at the end. 帰らなきゃ = I have to go home.',
      '<b>てしまう → ちゃう</b> (でしまう → じゃう): “did it all” or “oops”. 食べちゃった = I ate it all.',
      '<b>ておく → とく</b> (でおく → どく): do something ahead of time. コピーしとく = I’ll copy it in advance.',
      '<b>の → ん</b>, and particles like を simply drop. 何をしているのですか becomes 何してるんですか.'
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
      level: 'core', key: 'c2', id: 'speed-shortcuts', title: 'Slow vs Natural Speed', pillar: 'Speed', file: 'speed-shortcuts.md',
      tag: 'Natural Japanese is not just <b>faster</b>: vowels go quiet, words take <b>short forms</b> and sounds merge.',
      moral: 'Natural speed is not only faster: sounds drop and merge. Learn the short forms by ear.',
      code: [
        '# Beats · 拍 (はく)',
        HEAD[0] + ' = ' + B + ' beats',
        'Slow practice audio: about 4 beats a second',
        'Relaxed talk: up to about 8 beats a second',
        '',
        '# What changes at natural speed',
        '1. Quiet vowels: します sounds like “shimas”',
        '2. Short forms: 見ています → 見てます',
        '3. Merged sounds: なのです → なんです',
        '',
        '# Five short forms to know',
        '〜ている → 〜てる',
        '〜なければ → 〜なきゃ',
        '〜てしまう → 〜ちゃう',
        '〜ておく → 〜とく',
        '〜のです → 〜んです',
        '',
        '# Full vs short',
        FULL + ' (' + mora(FULL) + ' beats) → ' + SHORT + ' (' + mora(SHORT) + ' beats)'
      ],
      steps: steps
    }));
  })();

  /* ======================= 3. Numbers, times and prices ======================= */
  (function () {
    var KATO = ['加藤', 'Client', 'purple', 1, 0], AMI = ['アミ', 'Assistant', 'blue', 0, 1];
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
      level: 'core', key: 'c3', id: 'numbers-times', title: 'Catching Numbers, Times and Prices', pillar: 'Numbers', file: 'numbers-times.md',
      tag: 'Numbers are where listening goes wrong: <b>two readings</b>, sound changes, the <b>万</b> unit, and speakers who change their mind.',
      moral: 'Write numbers as digits, and wait for the end: the last number said is the one that counts.',
      cast: [KATO, AMI],
      code: [
        '# Two readings',
        '4 = よん / し · 7 = なな / しち · 9 = きゅう / く',
        'Times: 4時 よじ · 7時 しちじ · 9時 くじ',
        '',
        '# Dates that sound alike',
        '4日 よっか (short stop っ) · 8日 ようか (long vowel)',
        '',
        '# Sound changes',
        '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく',
        '3,000 さんぜん · 8,000 はっせん',
        '',
        '# Script · 電話で日にちを決める',
        'アミ: ' + A1[0], '加藤: ' + K1[0], 'アミ: ' + A2[0], '加藤: ' + K2[0],
        '加藤: ' + K3[0], 'アミ: ' + A3[0],
        '',
        '# 万 = 10,000',
        '一万二千八百円 = 12,800 円',
        '',
        '# Habit',
        'Write digits, not words · repeat the number back'
      ],
      steps: [
        { at: ['# Two readings', '4 = よん / し · 7 = なな / しち · 9 = きゅう / く', 'Times: 4時 よじ · 7時 しちじ · 9時 くじ'], head: NUM, t: 'blue',
          say: 'Some numbers have <b>two readings</b>, and times pick a fixed one. 4時 is always よじ, 7時 is しちじ and 9時 is くじ.',
          v: 'rows', d: { cols: ['Number', 'Readings', 'In times'], ct: ['purple', 'gray', 'blue'], w: '130px 1fr 1fr', rows: [
            ['4', ['よん · し', 'yon · shi'], ['4時 = よじ', 'yo-ji']], ['7', ['なな · しち', 'nana · shichi'], ['7時 = しちじ', 'shichi-ji']],
            ['9', ['きゅう · く', 'kyū · ku'], ['9時 = くじ', 'ku-ji']], ['0', ['ゼロ · れい', 'zero · rei'], ['0時 = れいじ', 'rei-ji']]] } },
        { at: ['# Dates that sound alike', '4日 よっか (short stop っ) · 8日 ようか (long vowel)'], head: ['よっか・ようか', '', 'yokka · yōka', 'the 4th · the 8th'], t: 'amber',
          say: 'Two dates differ by one sound: <b>よっか</b> (the 4th) has a short stop, <b>ようか</b> (the 8th) a long vowel.',
          v: 'cards', d: { cols: 2, items: [
            { h: '4th of the month', big: '4日', s: ['よっか', '', 'yokka', 'A short stop (っ) before か'], t: 'blue' },
            { h: '8th of the month', big: '8日', s: ['ようか', '', 'yōka', 'A long ō, then か'], t: 'amber' }],
            note: 'Listen for the <b>stop</b> or the <b>stretch</b>: that is the whole difference.' } },
        { at: ['# Sound changes', '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく', '3,000 さんぜん · 8,000 はっせん'], head: ['音の変化', 'おとのへんか', 'oto no henka', 'sound changes'], t: 'purple',
          say: 'Hundreds and thousands <b>change sound</b> after some digits. Learn さんびゃく, ろっぴゃく, はっぴゃく, さんぜん and はっせん as whole words.',
          v: 'rows', d: { cols: ['Digits', 'Reading', 'Change'], ct: ['gray', 'purple', 'amber'], w: '140px 1fr 160px', rows: [
            ['300', ['三百', 'さんびゃく'], 'h → b'], ['600', ['六百', 'ろっぴゃく'], 'h → pp'], ['800', ['八百', 'はっぴゃく'], 'h → pp'],
            ['3,000', ['三千', 'さんぜん'], 's → z'], ['8,000', ['八千', 'はっせん'], 's → ss']] } },
        { at: ['アミ: ' + A1[0], '加藤: ' + K1[0]], head: ['日にちを決める', 'ひにちをきめる', 'hinichi o kimeru', 'setting a date'], t: 'blue',
          say: 'A date is set on the phone. Write the <b>digit</b> the moment you hear it: 8日.',
          v: 'talk', d: { fresh: 2, lines: [[1, A1, '', ['何日']], [0, K1, '', ['八日']]] } },
        { at: ['アミ: ' + A2[0], '加藤: ' + K2[0]], head: ['日にちを決める', 'ひにちをきめる', 'hinichi o kimeru', 'setting a date'], t: 'blue',
          say: 'Mishearing is normal. <b>Repeat the date back</b>: the other person corrects you, and you cross out the wrong one.',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { fresh: 2, lines: [[1, A2, 'sad', ['四日']], [0, K2, '', ['八日']]] } },
            r: { v: 'track', d: { items: [['4日', 'よっか · misheard', 'gray', 1], ['8日', 'ようか · confirmed', 'green', 0]] } } } },
        { at: ['加藤: ' + K3[0], 'アミ: ' + A3[0]], head: ['時間', 'じかん', 'jikan', 'the time'], t: 'blue',
          say: 'Listen to the <b>end</b>. A speaker may change a number halfway; the last one said is the one that counts.',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { fresh: 2, lines: [[0, K3, '', ['三時', '四時半']], [1, A3, 'hap', ['四時半']]] } },
            r: { v: 'track', d: { items: [['3:00', 'さんじ · first', 'gray', 1], ['4:30', 'よじはん · final', 'green', 0]] } } } },
        { at: ['# 万 = 10,000', '一万二千八百円 = 12,800 円'], head: ['一万二千八百円', 'いちまんにせんはっぴゃくえん', 'ichiman nisen happyaku en', yen(PRICE) + ' yen'], t: 'purple',
          say: 'Japanese counts in <b>万</b> (10,000). So 12,800 is heard as “one 万, two 千, eight 百”, not “twelve thousand eight hundred”.',
          v: 'rows', d: { cols: ['Heard', 'Reading', 'Value'], ct: ['purple', 'gray', 'blue'], w: '180px 1fr 180px', on: PARTS.length,
            rows: PARTS.map(function (p) { return [p[0], [p[1], p[2]], yen(p[3] * p[4])]; }).concat([['合計', ['ごうけい', 'gōkei · total'], yen(PRICE) + ' 円']]) } },
        { at: ['# Habit', 'Write digits, not words · repeat the number back'], head: ['書き取り', 'かきとり', 'kakitori', 'dictation'], t: 'green',
          say: 'Dictation drill: hear the sentence, write only the <b>number</b> as digits. Here are three to try.',
          v: 'gap', d: { items: [
            ['会議は', '十時半', 'からです。', 'かいぎは＿＿からです。', 'kaigi wa ___ kara desu.', 'The meeting starts at 10:30.'],
            ['チケットは一枚', '三千円', 'です。', 'チケットはいちまい＿＿です。', 'chiketto wa ichimai ___ desu.', 'Tickets are 3,000 yen each.'],
            ['締め切りは', '七日', 'です。', 'しめきりは＿＿です。', 'shimekiri wa ___ desu.', 'The deadline is the 7th.']],
            note: '十時半 = 10:30 · 三千円 = 3,000 · 七日 (なのか) = the 7th' } },
        { at: ['# Habit', 'Write digits, not words · repeat the number back'], head: NUM, t: 'green',
          say: 'Your memo holds <b>digits only</b>, each one checked: the date read back, the time after the change, the price in 万.',
          v: 'memo', d: { title: 'Numbers memo', fields: [['Date', '8日 (ようか)'], ['Time', '4:30 (よじはん)'], ['Price', yen(PRICE) + ' 円'], ['Deadline', '7日 (なのか)']], filled: 4, fresh: 4 } }
      ]
    }));
  })();
  window.LL_MORE = (window.LL_MORE || []).concat(S);
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'three-passes': {
      facts: [['Pass 1 · gist', 'No script, no pausing: where, who, what?'], ['Pass 2 · details', 'Pause freely; write numbers, names, items'], ['Pass 3 · script', 'Read along; mark what you missed'],
        ['Anchor words', 'A few clear words that reveal the scene'], ['店内 / 持ち帰り', 'Eating in / take-away'], ['お返し', 'Change (money given back)']],
      pitfalls: ['Opening the script on the first listen: you practise reading, not listening.', 'Pausing every second on Pass 1 and losing the big picture.',
        'Skipping the number check, so a misheard price goes unnoticed.'],
      uses: ['Daily practice with podcasts, dramas and news clips.', 'Preparing for listening sections of language tests.', 'Getting used to the voices of new colleagues or clients.'],
      interview: [{ q: 'How do you practise listening with a recording that has a transcript?', a: 'I listen once for the gist with no script, once more for details while taking notes, and only then read the transcript to find the words I missed and add them to a word list.' }]
    },
    'speed-shortcuts': {
      facts: [['拍 (beat, mora)', 'The timing unit of Japanese: か, ん, っ and ー each take one beat'], ['Quiet vowels', 'i and u between voiceless sounds often go silent: です → “des”'],
        ['〜てる', 'Short for 〜ている'], ['〜なきゃ', 'Short for 〜なければ (have to)'], ['〜ちゃう / 〜じゃう', 'Short for 〜てしまう / 〜でしまう'], ['〜とく / 〜どく', 'Short for 〜ておく / 〜でおく']],
      pitfalls: ['Hearing 〜ちゃう as a new verb instead of 〜てしまう.', 'Practising only with slow audio, then freezing at natural speed.', 'Copying short forms into formal writing or business email.'],
      uses: ['Following friends, dramas and anime.', 'Understanding colleagues talking among themselves.', 'Shadowing practice: copy natural audio line by line.'],
      interview: [{ q: 'Why is natural Japanese hard to follow after textbook audio?', a: 'Natural speech is faster and uses short forms (てる, ちゃう, なきゃ), quiet vowels and dropped particles, so the words no longer sound like their textbook versions.' }]
    },
    'numbers-times': {
      facts: [['4時 · 7時 · 9時', 'よじ · しちじ · くじ'], ['4日 · 8日', 'よっか · ようか'], ['300 · 600 · 800', 'さんびゃく · ろっぴゃく · はっぴゃく'],
        ['3,000 · 8,000', 'さんぜん · はっせん'], ['万', '10,000: 12,800 = 1万2千8百'], ['七日', 'なのか: the 7th']],
      pitfalls: ['Writing the first time said when the speaker corrects it.', 'Hearing 一万二千 as 1,200 instead of 12,000.', 'Mixing up よっか (4th) and ようか (8th).'],
      uses: ['Booking appointments on the phone.', 'Hearing prices in shops and at the station.', 'Catching dates and deadlines in meetings.'],
      interview: [{ q: 'How do you make sure you heard a date correctly?', a: 'I write it as digits at once and repeat it back, for example 「八日ですね」. If I misheard, the speaker corrects me straight away.' }]
    }
  });
})();
