/* JLPT N4 (original) track: the shared stage engine (window.TJN4, used by every level file) + the
 * Foundations lessons (level 'core'): plain forms, casual vs polite, potential form, 〜たことがある.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their text
 * (the `at` list of a step holds full note lines, so the Japanese copy translates both the same way), and throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data, and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is always shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * Every example sentence is original, written for this track. Unofficial practice; not JLPT material.
 * People, companies and figures are fictional examples.
 * CSS: core.css (every class and id starts with tjlptn4-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('jlpt-n4 ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (shown only when it differs) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k !== 1)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="tjlptn4-ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="tjlptn4-ro">' + s[2] + '</span>' : '';
    return '<span class="tjlptn4-jp">' + s[0] + '</span>' + (ka || ro ? '<span class="tjlptn4-rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="tjlptn4-en">' + s[3] + '</span>' : '');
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
  var note = function (n, ms) { return n ? '<div class="tjlptn4-note tjlptn4-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };

  /* a person: head, body, eyes, three mouths (ok / happy / sad), a tie for managers */
  var FIG = '<svg class="tjlptn4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="tjlptn4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="tjlptn4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn4-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn4-mo tjlptn4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn4-mo tjlptn4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn4-mo tjlptn4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* cast entry: [name, role, tone, manager (0/1), side (0 left / 1 right)] */
  var person = function (c, mood, cls) {
    return '<div class="tjlptn4-who ' + (cls || '') + ' ' + c[2] + (c[3] ? ' tjlptn4-mgr' : '') + (mood ? ' tjlptn4-' + mood : '') + '">' + FIG +
      '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tjlptn4-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tjlptn4-on' : ' tjlptn4-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tjlptn4-cd tjlptn4-pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="tjlptn4-h">' + c.h + '</div>' : '') + (c.big ? '<b class="tjlptn4-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tjlptn4-nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="tjlptn4-flow">' +
      '<div class="card gray tjlptn4-fb">' + (d.fh ? '<div class="tjlptn4-h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="tjlptn4-via ' + t + ' tjlptn4-pop"' + D(350) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tjlptn4-fb tjlptn4-to tjlptn4-pop"' + D(900) + '>' + (d.th ? '<div class="tjlptn4-h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      (d.chips ? '<div class="tjlptn4-chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' tjlptn4-pop"' + D(1400 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1500 + (d.chips ? d.chips.length * 200 : 0));
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="tjlptn4-grid' + (d.rows.length > 5 ? ' tjlptn4-tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tjlptn4-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="tjlptn4-c ' + (ct[j] || 'gray') + ' tjlptn4-pop' + (d.on === k ? ' tjlptn4-on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };
  /* talk: { lines: [[who, S, mood]], fresh: how many of the last lines are new } ; cast from the lesson */
  V.talk = function (d, w, L) {
    var n = d.lines.length, f = d.fresh === undefined ? 1 : d.fresh;
    if (n > 4) fail(w, 'talk: at most 4 lines');
    return '<div class="tjlptn4-talk">' + d.lines.map(function (ln, k) {
      var c = L.cast[ln[0]];
      if (!c) fail(w, 'talk: no cast member ' + ln[0]);
      checkS(ln[1], w);
      var side = c[4] === undefined ? ln[0] % 2 : c[4], isNew = k >= n - f;
      return '<div class="tjlptn4-tl tjlptn4-s' + side + (isNew ? ' tjlptn4-pop' : '') + '"' + D(isNew ? (k - (n - f)) * 900 + 150 : 0) + '>' +
        person(c, ln[2]) + '<div class="tjlptn4-bub ' + c[2] + '">' + J(ln[1]) + '</div></div>';
    }).join('') + '</div>' + note(d.note, f * 900 + 300);
  };
  /* pairs: { items: [[wrong S, right S, why]] } */
  V.pairs = function (d, w) {
    return d.items.map(function (p, k) {
      checkS(p[0], w); checkS(p[1], w);
      return '<div class="tjlptn4-pair"><div class="tjlptn4-li tjlptn4-no tjlptn4-pop"' + D(k * 1300) + '>✗ ' + J(p[0]) + '</div>' +
        '<div class="tjlptn4-li tjlptn4-yes tjlptn4-pop"' + D(k * 1300 + 700) + '>✓ ' + J(p[1]) + '</div>' +
        '<div class="tjlptn4-why tjlptn4-pop"' + D(k * 1300 + 900) + '>' + p[2] + '</div></div>';
    }).join('');
  };
  /* gap: { items: [[before, answer, after, kana with ＿＿, romaji with ___, english]], t } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    return d.items.map(function (q, k) {
      if (q.length !== 6 || q.some(function (v, j) { return typeof v !== 'string' || (!v && j !== 0 && j !== 2); })) fail(w, 'gap item');
      return '<div class="tjlptn4-li tjlptn4-q tjlptn4-pop"' + D(k * 150) + '><span class="tjlptn4-jp">' + q[0] +
        '<i class="tjlptn4-gap ' + t + '"><span class="tjlptn4-fill"' + D(1000 + k * 800) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        '<span class="tjlptn4-rd"><span class="tjlptn4-ka">' + q[3] + '</span><span class="tjlptn4-ro">' + q[4] + '</span></span>' +
        '<span class="tjlptn4-en">' + q[5] + '</span></div>';
    }).join('');
  };
  /* give: { people: [cast], side: [indexes on my side], sideLabel, from, to, obj, verb: [big, small], t, s: S, dim: [indexes] }
     The object flies from the giver to the receiver along the arrow. */
  V.give = function (d, w) {
    var n = d.people.length;
    if (n < 2 || n > 3) fail(w, 'give: 2-3 people');
    if (!d.people[d.from] || !d.people[d.to] || d.from === d.to) fail(w, 'give: from / to');
    checkS(d.s, w);
    var X = n === 3 ? [110, 380, 650] : [170, 590];
    var t = d.t || 'amber', xf = X[d.from], xt = X[d.to], dir = xt > xf ? 1 : -1;
    var x1 = xf + dir * 46, x2 = xt - dir * 46, mid = (xf + xt) / 2;
    var side = '';
    if (d.side && d.side.length) {
      var lo = Math.min.apply(null, d.side.map(function (i) { return X[i]; })) - 100;
      var hi = Math.max.apply(null, d.side.map(function (i) { return X[i]; })) + 100;
      side = '<div class="tjlptn4-side" style="left:' + lo + 'px;width:' + (hi - lo) + 'px"><span>' + (d.sideLabel || 'my side · ウチ') + '</span></div>';
    }
    return '<div class="tjlptn4-give">' + side +
      '<svg class="tjlptn4-arw ' + t + ' tjlptn4-pop"' + D(300) + ' viewBox="0 0 760 180"><path d="M' + x1 + ' 74 Q' + mid + ' 44 ' + x2 + ' 74"/>' +
      '<polygon points="' + x2 + ',74 ' + (x2 - dir * 14) + ',63 ' + (x2 - dir * 15) + ',79"/></svg>' +
      d.people.map(function (c, k) {
        return '<div class="tjlptn4-gp' + (d.dim && d.dim.indexOf(k) >= 0 ? ' tjlptn4-dim' : '') + '" style="left:' + X[k] + 'px">' + person(c, k === d.to ? 'hap' : null, 'tjlptn4-big-fig') + '</div>';
      }).join('') +
      '<div class="tjlptn4-vb ' + t + ' tjlptn4-pop" style="left:' + mid + 'px;--d:500ms">' + d.verb[0] + (d.verb[1] ? '<small>' + d.verb[1] + '</small>' : '') + '</div>' +
      '<div class="tjlptn4-obj tjlptn4-fly" style="left:' + (x2 - dir * 44) + 'px;--dx:' + (x1 - x2 + dir * 88) + 'px;--d:700ms">' + d.obj + '</div>' +
      '</div><div class="card ' + t + ' tjlptn4-gs tjlptn4-pop"' + D(1600) + '>' + J(d.s) + '</div>' + note(d.note, 2000);
  };
  /* time: { ticks: [[pct, label]], now: pct, bars: [[from, to, tone, label]], dots: [[pct, tone, label]], s: S, note } */
  V.time = function (d, w) {
    checkS(d.s, w);
    var nowL = d.nowLabel || 'now · 今';
    return '<div class="tjlptn4-time"><div class="tjlptn4-rail"></div>' +
      (d.ticks || []).map(function (t) { return '<div class="tjlptn4-tick" style="left:' + t[0] + '%">' + t[1] + '</div>'; }).join('') +
      (d.now === undefined ? '' : '<div class="tjlptn4-now" style="left:' + d.now + '%"><span>' + nowL + '</span></div>') +
      (d.bars || []).map(function (b, k) {
        return '<div class="tjlptn4-bar ' + b[2] + ' tjlptn4-grow" style="left:' + b[0] + '%;width:' + (b[1] - b[0]) + '%;--d:' + (500 + k * 400) + 'ms">' + b[3] + '</div>';
      }).join('') +
      (d.dots || []).map(function (p, k) {
        return '<div class="tjlptn4-dot ' + p[1] + ' tjlptn4-pop" style="left:' + p[0] + '%;--d:' + (300 + k * 250) + 'ms"></div>' +
          (p[2] ? '<div class="tjlptn4-dl ' + p[1] + ' tjlptn4-pop" style="left:' + p[0] + '%;--d:' + (300 + k * 250) + 'ms">' + p[2] + '</div>' : '');
      }).join('') +
      '</div><div class="card ' + (d.t || 'blue') + ' tjlptn4-ts tjlptn4-pop"' + D(1300) + '>' + J(d.s) + '</div>' + note(d.note, 1800);
  };
  /* board: { title, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys] } */
  V.board = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'board: no key ' + k); });
    return '<div class="tjlptn4-bwrap"><div class="tjlptn4-board"><div class="tjlptn4-bt">' + d.title + '</div>' +
      d.lines.map(function (ln) {
        return '<div class="tjlptn4-bl">' + ln.map(function (sg) {
          if (!sg[1]) return sg[0];
          if (!d.keys[sg[1]]) fail(w, 'board: no key ' + sg[1]);
          return '<span class="tjlptn4-mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' tjlptn4-on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="tjlptn4-calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="tjlptn4-call ' + c[1] + ' tjlptn4-pop"' + D(300 + j * 350) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 350);
  };
  /* ladder: { items: [[S (jp, kana, romaji, en), label, tone]], on: index; the last item is drawn on top } */
  V.ladder = function (d, w) {
    var n = d.items.length;
    return '<div class="tjlptn4-lad">' + d.items.map(function (it, k) {
      checkS(it[0], w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tjlptn4-on' : ' tjlptn4-dim';
      return '<div class="tjlptn4-st ' + it[2] + st + ' tjlptn4-pop" style="margin-left:' + ((n - 1 - k) * 0 + k * 46) + 'px;--d:' + (k * 260) + 'ms">' +
        '<i>' + it[1] + '</i>' + J(it[0]) + '</div>';
    }).reverse().join('') + '</div>' + note(d.note, n * 260 + 300);
  };
  /* tiles: { h, t, count: [so far, total], k: [[kanji, on reading, kun reading]] } */
  V.tiles = function (d, w) {
    if (!d.k.length || d.k.length > 40) fail(w, 'tiles: 1-40 kanji');
    return '<div class="tjlptn4-th2 ' + (d.t || 'blue') + '"><div class="tjlptn4-h">' + d.h + '</div>' +
      (d.count ? '<div class="tjlptn4-cnt">' + d.countLabel + ' <b>' + d.count[0] + '</b> / ' + d.count[1] + '</div>' : '') + '</div>' +
      '<div class="tjlptn4-tiles">' + d.k.map(function (k, j) {
        if (k.length !== 3 || k[0].length !== 1) fail(w, 'tile ' + k[0]);
        return '<div class="tjlptn4-tile ' + (d.t || 'blue') + ' tjlptn4-pop"' + D(j * 45) + '><b>' + k[0] + '</b><span>' + k[1] + '</span><i>' + k[2] + '</i></div>';
      }).join('') + '</div>' + note(d.note, d.k.length * 45 + 300);
  };
  /* html: { html } — a ready-made block (used sparingly) */
  V.html = function (d) { return d.html; };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], cast, moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var P = 'tjlptn4-' + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [P + '-hd', P + '-mn', P + '-mo'];
    var L = { cast: cfg.cast || [] };
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w, L), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4200,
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
      html: I(P + '-hd', 70, 12, '', { w: 660, cls: 'tjlptn4-strip purple hidden' }) +
        I(P + '-mn', 20, 72, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 398, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TJN4 = { lesson: lesson, J: J, checkS: checkS, fail: fail };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Plain forms ======================= */
  /* Group 1 ない form: [dictionary, romaji, u-kana, a-kana, ない form, romaji] — checked below */
  var PF_NAI = [
    ['書く', 'kaku', 'く', 'か', '書かない', 'kakanai'],
    ['飲む', 'nomu', 'む', 'ま', '飲まない', 'nomanai'],
    ['話す', 'hanasu', 'す', 'さ', '話さない', 'hanasanai'],
    ['待つ', 'matsu', 'つ', 'た', '待たない', 'matanai'],
    ['買う', 'kau', 'う', 'わ', '買わない', 'kawanai']
  ];
  PF_NAI.forEach(function (r) {
    if (r[0].slice(-1) !== r[2] || r[0].slice(0, -1) + r[3] + 'ない' !== r[4]) fail('n4-plain-forms', 'ない data ' + r[0]);
  });
  S.push(lesson({
    level: 'core', key: 'c1', id: 'n4-plain-forms', title: 'Plain Forms: Dictionary, ない and た', pillar: 'Grammar', file: 'n4-plain-forms.md',
    tag: 'The three <b>plain forms</b> every N4 pattern is built on — dictionary, <b>ない</b> and <b>た</b> — and the sound rules behind them.',
    moral: 'Know the group first: then ない and た follow fixed sound rules',
    code: [
      '# Plain forms · 普通形',
      'dictionary form = the word as listed',
      'ない form = plain negative (do not)',
      'た form = plain past (did)',
      '',
      '# Three verb groups',
      'Group 1 (u-verbs): 書く 飲む 話す 待つ',
      'Group 2 (ru-verbs): 食べる 見る 起きる',
      'Group 3 (irregular): する 来る',
      '- Look like Group 2, are Group 1: 帰る 入る 走る 知る',
      '',
      '# ない form',
      'G1: u-sound → a-sound + ない  書く→書かない',
      '  う → わ: 買う→買わない',
      'G2: drop る + ない  食べる→食べない',
      'G3: する→しない · 来る→来ない (こない)',
      '  ある → ない (never あらない)',
      '',
      '# た form (same changes as the て form)',
      'う つ る → った  待つ→待った',
      'む ぶ ぬ → んだ  飲む→飲んだ',
      'く → いた · ぐ → いだ  書く→書いた',
      'す → した  話す→話した',
      'G2: drop る + た  食べる→食べた',
      'G3: した · 来た (きた)',
      '  行く → 行った (the one exception)',
      '',
      '# Past negative',
      'ない → なかった  書かなかった'
    ],
    cast: [['Mei', 'friend', 'blue'], ['Ken', 'friend', 'green']],
    steps: [
      { at: ['# Plain forms · 普通形', 'dictionary form = the word as listed', 'ない form = plain negative (do not)', 'た form = plain past (did)'], head: ['普通形', 'ふつうけい', 'futsūkei', 'plain forms'],
        say: 'Every verb has <b>plain forms</b>: the dictionary form, the <b>ない</b> form (not) and the <b>た</b> form (past). Casual speech and most N4 grammar are built on them.',
        v: 'cards', d: { items: [
          { h: 'dictionary form', t: 'blue', s: ['書く', 'かく', 'kaku', 'write · writes'] },
          { h: 'ない form', t: 'red', s: ['書かない', 'かかない', 'kakanai', 'don’t write'] },
          { h: 'た form', t: 'green', s: ['書いた', 'かいた', 'kaita', 'wrote'] }],
          note: 'One verb, three plain forms: <b>do</b>, <b>don’t</b> and <b>did</b>.' } },
      { at: ['# Three verb groups', 'Group 1 (u-verbs): 書く 飲む 話す 待つ', 'Group 2 (ru-verbs): 食べる 見る 起きる', 'Group 3 (irregular): する 来る', '- Look like Group 2, are Group 1: 帰る 入る 走る 知る'], head: ['動詞のグループ', 'どうしのグループ', 'dōshi no gurūpu', 'verb groups'],
        say: 'First sort the verb into its <b>group</b>. Group 2 verbs end in -eru or -iru, but some look-alikes such as <b>帰る</b> are Group 1.',
        v: 'rows', d: { cols: ['group', 'examples', 'clue'], ct: ['purple', 'blue', 'gray'], w: '170px 1fr 1fr', rows: [
          [['Group 1', 'u-verbs'], ['書く・飲む・話す・待つ', 'kaku · nomu · hanasu · matsu'], ['ends in an u-sound', 'the last sound changes']],
          [['Group 2', 'ru-verbs'], ['食べる・見る・起きる', 'taberu · miru · okiru'], ['-eru / -iru + る', 'る simply drops']],
          [['Group 3', 'irregular'], ['する・来る', 'suru · kuru'], ['only two verbs', 'learn them by heart']]],
          note: 'Trap: <b>帰る・入る・走る・知る</b> look like Group 2 but are Group 1.' } },
      { at: ['# ない form', 'G1: u-sound → a-sound + ない  書く→書かない', '  う → わ: 買う→買わない'], head: ['ない形 · グループ1', 'ないけい', 'nai-kei', 'ない form, Group 1'],
        say: 'Group 1: move the last sound from the u-row to the <b>a-row</b> and add ない. Watch <b>う → わ</b>: 買う → 買わない.',
        v: 'rows', d: { cols: ['dictionary', 'u → a', 'ない form'], ct: ['gray', 'amber', 'red'], w: '1fr 150px 1fr', on: 4,
          rows: PF_NAI.map(function (r) { return [[r[0], r[1]], [r[2] + ' → ' + r[3], ''], [r[4], r[5]]]; }) } },
      { at: ['G2: drop る + ない  食べる→食べない', 'G3: する→しない · 来る→来ない (こない)', '  ある → ない (never あらない)'], head: ['ない形 · グループ2と3', 'ないけい', 'nai-kei', 'ない form, Groups 2 and 3'],
        say: 'Group 2 just drops る. する → しない, 来る → <b>こない</b>. And <b>ある</b> becomes plain <b>ない</b> — never あらない.',
        v: 'rows', d: { cols: ['verb', 'rule', 'ない form'], ct: ['gray', 'amber', 'red'], w: '1fr 170px 1fr', on: 4, rows: [
          [['食べる', 'taberu'], 'drop る', ['食べない', 'tabenai']],
          [['見る', 'miru'], 'drop る', ['見ない', 'minai']],
          [['する', 'suru'], 'irregular', ['しない', 'shinai']],
          [['来る', 'kuru'], 'irregular', ['来ない', 'konai']],
          [['ある', 'aru'], 'special', ['ない', 'nai']]] } },
      { at: ['# た form (same changes as the て form)', 'う つ る → った  待つ→待った', 'む ぶ ぬ → んだ  飲む→飲んだ', 'く → いた · ぐ → いだ  書く→書いた', 'す → した  話す→話した'], head: ['た形 · グループ1', 'たけい', 'ta-kei', 'た form, Group 1'],
        say: 'Group 1 た forms follow the <b>ending sound</b>. They are the same changes as the て form, so learning one gives you both.',
        v: 'rows', d: { cols: ['ending', 'change', 'examples'], ct: ['gray', 'amber', 'green'], w: '150px 150px 1fr', rows: [
          [['う・つ・る', 'u · tsu · ru'], ['→ った', 'tta'], ['買った・待った・帰った', 'katta · matta · kaetta']],
          [['む・ぶ・ぬ', 'mu · bu · nu'], ['→ んだ', 'nda'], ['飲んだ・遊んだ・死んだ', 'nonda · asonda · shinda']],
          [['く・ぐ', 'ku · gu'], ['→ いた・いだ', 'ita · ida'], ['書いた・泳いだ', 'kaita · oyoida']],
          [['す', 'su'], ['→ した', 'shita'], ['話した・貸した', 'hanashita · kashita']]] } },
      { at: ['  行く → 行った (the one exception)', 'G2: drop る + た  食べる→食べた', 'G3: した · 来た (きた)'], head: ['例外', 'れいがい', 'reigai', 'the exception'],
        say: '<b>行く</b> is the one Group 1 exception: 行った, not 行いた. Group 2 drops る and adds た; する → した; 来る → <b>きた</b>.',
        v: 'flow', d: { from: ['行く', 'いく', 'iku', 'go'], via: ['った', 'not いた'], to: ['行った', 'いった', 'itta', 'went'], t: 'red',
          chips: ['食べる → 食べた', 'する → した', '来る → 来た (きた)'] } },
      { at: ['# Past negative', 'ない → なかった  書かなかった'], head: ['過去の否定', 'かこのひてい', 'kako no hitei', 'past negative'],
        say: 'For the past negative, treat ない like an い-adjective: <b>ない → なかった</b>.',
        v: 'flow', d: { from: ['書かない', 'かかない', 'kakanai', 'don’t write'], via: ['ない → なかった', 'nai → nakatta'], to: ['書かなかった', 'かかなかった', 'kakanakatta', 'didn’t write'], t: 'purple',
          chips: ['食べなかった', 'しなかった', '来なかった (こなかった)', 'なかった (ある)'] } },
      { at: ['dictionary form = the word as listed', 'ない form = plain negative (do not)', 'た form = plain past (did)'], head: ['友だちと話す', 'ともだちとはなす', 'tomodachi to hanasu', 'talking with a friend'],
        say: 'Between friends, these plain forms <b>are</b> the sentence: 見た？ 見なかった。 行かない？ 行く！',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['昨日の映画、見た？', 'きのうのえいが、みた？', 'kinō no eiga, mita?', 'Did you see the film yesterday?']],
          [1, ['ううん、見なかった。宿題があったから。', 'ううん、みなかった。しゅくだいがあったから。', 'uun, minakatta. shukudai ga atta kara.', 'No, I didn’t. I had homework.'], 'sad'],
          [0, ['じゃあ、土曜日に一緒に行かない？', 'じゃあ、どようびにいっしょにいかない？', 'jā, doyōbi ni issho ni ikanai?', 'Then why don’t we go together on Saturday?']],
          [1, ['いいね、行く！', 'いいね、いく！', 'ii ne, iku!', 'Sounds good, I’ll go!'], 'hap']] } },
      { at: ['# ない form', '# た form (same changes as the て form)', '  行く → 行った (the one exception)'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: put each verb in the right plain form, then check the answer as it drops in.',
        v: 'gap', d: { items: [
          ['昨日は一日中雨が', '降った', '。', 'きのうはいちにちじゅうあめが＿＿。', 'kinō wa ichinichijū ame ga ___.', 'It rained all day yesterday. (降る → past)'],
          ['私は朝ご飯を', '食べない', '。', 'わたしはあさごはんを＿＿。', 'watashi wa asagohan o ___.', 'I don’t eat breakfast. (食べる → negative)'],
          ['先月、大阪へ', '行った', '。', 'せんげつ、おおさかへ＿＿。', 'sengetsu, Ōsaka e ___.', 'I went to Osaka last month. (行く → past)']] } }
    ]
  }));

  /* ======================= 2. Casual vs polite ======================= */
  var CP_V = [['行きます', 'ikimasu', '行く', 'iku', 'go'], ['行きません', 'ikimasen', '行かない', 'ikanai', 'don’t go'],
    ['行きました', 'ikimashita', '行った', 'itta', 'went'], ['行きませんでした', 'ikimasen deshita', '行かなかった', 'ikanakatta', 'didn’t go']];
  if (CP_V.length !== 4 || CP_V.some(function (r) { return r[0].indexOf('行きま') !== 0 || r[2].indexOf('行') !== 0; })) fail('n4-casual-polite', 'verb data');
  S.push(lesson({
    level: 'core', key: 'c2', id: 'n4-casual-polite', title: 'Casual vs Polite Speech', pillar: 'Speaking', file: 'n4-casual-polite.md',
    tag: 'The same sentence in <b>polite</b> (です・ます) and <b>casual</b> (plain) style — who gets which, and how casual questions work.',
    moral: 'Polite at work by default: switch to casual only when the other person does',
    code: [
      '# Two styles · 丁寧形 and 普通形',
      'Polite: です / ます · strangers, customers, seniors',
      'Casual: plain forms · friends, family, younger people',
      '',
      '# Verbs',
      '行きます ↔ 行く',
      '行きません ↔ 行かない',
      '行きました ↔ 行った',
      '行きませんでした ↔ 行かなかった',
      '',
      '# Adjectives and nouns',
      '高いです ↔ 高い',
      '高くないです ↔ 高くない',
      '静かです ↔ 静か(だ)',
      '学生です ↔ 学生(だ)',
      '学生でした ↔ 学生だった',
      '',
      '# Casual questions',
      'Drop か, raise your voice: 行く？',
      'な-adj / noun: drop だ too: ひま？ 学生？',
      '',
      '# Plain forms inside polite sentences',
      '雨が降ると思います · 見たことがあります',
      '',
      '# Choosing',
      'Polite is the safe default at work',
      'Switch to casual only when the other person does'
    ],
    cast: [['Aoi', 'office worker', 'blue', 0, 0], ['Rin', 'Aoi’s friend', 'green', 0, 1], ['Mr Mori', 'Aoi’s manager', 'purple', 1, 1]],
    steps: [
      { at: ['# Two styles · 丁寧形 and 普通形', 'Polite: です / ます · strangers, customers, seniors', 'Casual: plain forms · friends, family, younger people'], head: ['丁寧形と普通形', 'ていねいけいとふつうけい', 'teineikei to futsūkei', 'polite and plain style'],
        say: 'Japanese has two everyday styles. <b>Polite</b> (です・ます) and <b>casual</b> (plain forms) say the same thing at a different distance.',
        v: 'cards', d: { items: [
          { h: 'polite · 丁寧', t: 'blue', s: ['明日、会社に行きます。', 'あした、かいしゃにいきます。', 'ashita, kaisha ni ikimasu.', 'I’ll go to the office tomorrow.'] },
          { h: 'casual · 普通', t: 'green', s: ['明日、会社に行く。', 'あした、かいしゃにいく。', 'ashita, kaisha ni iku.', 'The same meaning, said to a friend.'] }],
          note: 'Same facts — only the <b>distance</b> between speaker and listener changes.' } },
      { at: ['Polite: です / ます · strangers, customers, seniors', 'Casual: plain forms · friends, family, younger people'], head: ['だれに？', '', 'dare ni?', 'to whom?'],
        say: 'Use <b>polite</b> style with strangers, customers and seniors; <b>casual</b> style with friends, family and people younger than you.',
        v: 'cards', d: { items: [
          { h: 'manager', t: 'blue', big: '部長', n: '<b>polite</b> · です・ます' },
          { h: 'customer', t: 'blue', big: 'お客さん', n: '<b>polite</b> · です・ます' },
          { h: 'close friend', t: 'green', big: '友だち', n: '<b>casual</b> · plain forms' },
          { h: 'younger sister', t: 'green', big: '妹', n: '<b>casual</b> · plain forms' }] } },
      { at: ['# Verbs', '行きます ↔ 行く', '行きません ↔ 行かない', '行きました ↔ 行った', '行きませんでした ↔ 行かなかった'], head: ['動詞', 'どうし', 'dōshi', 'verbs'],
        say: 'Each polite verb has a plain partner: ます → dictionary form, ません → <b>ない</b>, ました → <b>た</b>, ませんでした → <b>なかった</b>.',
        v: 'rows', d: { cols: ['polite', 'casual', 'meaning'], ct: ['blue', 'green', 'gray'], w: '1fr 1fr 150px',
          rows: CP_V.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], r[4]]; }) } },
      { at: ['# Adjectives and nouns', '高いです ↔ 高い', '静かです ↔ 静か(だ)', '学生です ↔ 学生(だ)', '学生でした ↔ 学生だった'], head: ['形容詞と名詞', 'けいようしとめいし', 'keiyōshi to meishi', 'adjectives and nouns'],
        say: 'い-adjectives just drop です. For な-adjectives and nouns, です becomes <b>だ</b> — and in casual talk だ is often left out.',
        v: 'rows', d: { cols: ['polite', 'casual', 'meaning'], ct: ['blue', 'green', 'gray'], w: '1fr 1fr 170px', rows: [
          [['高いです', 'takai desu'], ['高い', 'takai'], 'expensive'],
          [['高くないです', 'takakunai desu'], ['高くない', 'takakunai'], 'not expensive'],
          [['静かです', 'shizuka desu'], ['静か(だ)', 'shizuka (da)'], 'quiet'],
          [['学生です', 'gakusei desu'], ['学生(だ)', 'gakusei (da)'], 'is a student'],
          [['学生でした', 'gakusei deshita'], ['学生だった', 'gakusei datta'], 'was a student']] } },
      { at: ['# Casual questions', 'Drop か, raise your voice: 行く？', 'な-adj / noun: drop だ too: ひま？ 学生？'], head: ['友だちに', 'ともだちに', 'tomodachi ni', 'to a friend'],
        say: 'Casual questions drop <b>か</b> and rise at the end. After nouns and な-adjectives, <b>だ</b> goes too: ひま？ — not ひまだ？',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['週末、ひま？', 'しゅうまつ、ひま？', 'shūmatsu, hima?', 'Free this weekend?']],
          [1, ['うん、ひま。どうして？', '', 'un, hima. dōshite?', 'Yeah, I’m free. Why?']],
          [0, ['カラオケ、行かない？', 'カラオケ、いかない？', 'karaoke, ikanai?', 'Want to go to karaoke?'], 'hap']] } },
      { at: ['Polite: です / ます · strangers, customers, seniors', 'Polite is the safe default at work'], head: ['部長に', 'ぶちょうに', 'buchō ni', 'to a manager'],
        say: 'The same invitation to a manager: <b>お時間ありますか</b> and <b>〜ませんか</b>. Same plan, polite style.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['森さん、週末はお時間ありますか。', 'もりさん、しゅうまつはおじかんありますか。', 'Mori-san, shūmatsu wa ojikan arimasu ka.', 'Mr Mori, do you have time this weekend?']],
          [2, ['ええ、ありますよ。どうしてですか。', '', 'ē, arimasu yo. dōshite desu ka.', 'Yes, I do. Why?']],
          [0, ['チームでカラオケに行きませんか。', 'チームでカラオケにいきませんか。', 'chīmu de karaoke ni ikimasen ka.', 'Would you like to go to karaoke with the team?']]] } },
      { at: ['# Plain forms inside polite sentences', '雨が降ると思います · 見たことがあります'], head: ['文の中の普通形', 'ぶんのなかのふつうけい', 'bun no naka no futsūkei', 'plain forms inside a sentence'],
        say: 'Even in polite speech, the part <b>before</b> と思います, ことがあります or つもりです stays plain. Only the end of the sentence shows politeness.',
        v: 'flow', d: { from: ['雨が降る', 'あめがふる', 'ame ga furu', 'it will rain'], via: ['+ と思います', 'to omoimasu'], to: ['雨が降ると思います。', 'あめがふるとおもいます。', 'ame ga furu to omoimasu.', 'I think it will rain.'], t: 'blue',
          chips: ['行ったことがあります', '見るつもりです', '来ないと思います'] } },
      { at: ['Polite is the safe default at work', 'な-adj / noun: drop だ too: ひま？ 学生？'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two common slips: casual style to a senior, and keeping だ in a casual question.',
        v: 'pairs', d: { items: [
          [['部長、このお菓子、食べる？', 'ぶちょう、このおかし、たべる？', 'buchō, kono okashi, taberu?'], ['部長、このお菓子、食べますか。', 'ぶちょう、このおかし、たべますか。', 'buchō, kono okashi, tabemasu ka.'], 'A manager gets the <b>polite</b> style.'],
          [['明日、ひまだ？', 'あした、ひまだ？', 'ashita, hima da?'], ['明日、ひま？', 'あした、ひま？', 'ashita, hima?'], 'Casual questions drop <b>だ</b> after nouns and な-adjectives.']] } },
      { at: ['# Choosing', 'Switch to casual only when the other person does'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: who is listening? Pick the style, and remember that the part before a noun stays plain.',
        v: 'gap', d: { items: [
          ['先生、明日も学校に', '来ます', 'か。', 'せんせい、あしたもがっこうに＿＿か。', 'sensei, ashita mo gakkō ni ___ ka.', 'To a teacher: “Are you coming to school tomorrow too?”'],
          ['昨日、何', 'した', '？', 'きのう、なに＿＿？', 'kinō, nani ___?', 'To a friend: “What did you do yesterday?”'],
          ['お客様、こちらが', '新しい', 'モデルです。', 'おきゃくさま、こちらが＿＿モデルです。', 'okyakusama, kochira ga ___ moderu desu.', 'To a customer: “This is the new model.”']] } }
    ]
  }));

  /* ======================= 3. Potential form ======================= */
  /* Group 1 potential: [dictionary, potential] — last kana moves from the u-row to the e-row, then る */
  var PT_U = 'うくぐすつぬぶむる', PT_E = 'えけげせてねべめれ';
  var PT_G1 = [['話す', '話せる'], ['泳ぐ', '泳げる'], ['待つ', '待てる'], ['買う', '買える'], ['帰る', '帰れる']];
  PT_G1.concat([['書く', '書ける']]).forEach(function (p) {
    var i = PT_U.indexOf(p[0].slice(-1));
    if (i < 0 || p[0].slice(0, -1) + PT_E[i] + 'る' !== p[1]) fail('n4-potential', 'group 1 data ' + p[0]);
  });
  S.push(lesson({
    level: 'core', key: 'c3', id: 'n4-potential', title: 'Potential Form: Saying “Can”', pillar: 'Grammar', file: 'n4-potential.md',
    tag: 'Turn any verb into “<b>can do</b>”: e-sound + る, られる and できる, plus the を → が switch.',
    moral: 'Group 1 → e-sound + る · Group 2 → られる · する → できる',
    code: [
      '# 可能形 · potential form = "can do"',
      'Group 1: u → e + る  書く → 書ける',
      '  話す → 話せる · 泳ぐ → 泳げる · 買う → 買える',
      'Group 2: drop る + られる  食べる → 食べられる',
      '  見る → 見られる · 起きる → 起きられる',
      'Group 3: する → できる · 来る → 来られる (こられる)',
      '',
      '# Particle switch',
      'を → が  漢字を読む → 漢字が読める',
      '(を is also heard; が is the standard choice)',
      '',
      '# Potential verbs are Group 2 verbs',
      '書ける → 書けない · 書けた · 書けます',
      '',
      '# ら抜き (casual)',
      '見れる · 食べれる: common in speech',
      'Use 見られる · 食べられる in writing and tests',
      '',
      '# Other ways to say "can"',
      'V (dictionary) + ことができる  · more formal',
      'N + ができる  · テニスができる'
    ],
    cast: [['Ms Hara', 'interviewer', 'purple', 1, 0], ['Lena', 'applicant', 'blue', 0, 1]],
    steps: [
      { at: ['# 可能形 · potential form = "can do"'], head: ['可能形', 'かのうけい', 'kanōkei', 'potential form'],
        say: 'The <b>potential form</b> turns a verb into “can do it”. Each verb group builds it in its own way.',
        v: 'cards', d: { items: [
          { h: 'Group 1', t: 'blue', s: ['漢字が読める', 'かんじがよめる', 'kanji ga yomeru', 'can read kanji'] },
          { h: 'Group 2', t: 'green', s: ['朝早く起きられる', 'あさはやくおきられる', 'asa hayaku okirareru', 'can get up early'] },
          { h: 'Group 3', t: 'purple', s: ['車の運転ができる', 'くるまのうんてんができる', 'kuruma no unten ga dekiru', 'can drive a car'] }],
          note: 'One idea — “can” — built three ways.' } },
      { at: ['Group 1: u → e + る  書く → 書ける', '  話す → 話せる · 泳ぐ → 泳げる · 買う → 買える'], head: ['グループ1', '', 'gurūpu ichi', 'Group 1'],
        say: 'Group 1: change the last u-sound to its <b>e-sound</b> and add る. 書く → 書<b>け</b>る.',
        v: 'flow', d: { from: ['書く', 'かく', 'kaku', 'write'], via: ['u → e + る', 'く → け'], to: ['書ける', 'かける', 'kakeru', 'can write'], t: 'blue',
          chips: PT_G1.map(function (p) { return p[0] + ' → ' + p[1]; }) } },
      { at: ['Group 2: drop る + られる  食べる → 食べられる', '  見る → 見られる · 起きる → 起きられる'], head: ['グループ2', '', 'gurūpu ni', 'Group 2'],
        say: 'Group 2: drop る and add <b>られる</b>. 食べる → 食べ<b>られる</b>.',
        v: 'flow', d: { from: ['食べる', 'たべる', 'taberu', 'eat'], via: ['drop る + られる', 'ru → rareru'], to: ['食べられる', 'たべられる', 'taberareru', 'can eat'], t: 'green',
          chips: ['見る → 見られる', '起きる → 起きられる', '寝る → 寝られる'] } },
      { at: ['Group 3: する → できる · 来る → 来られる (こられる)'], head: ['グループ3', '', 'gurūpu san', 'Group 3'],
        say: '<b>する → できる</b>, and every する-verb follows it: 運転できる. 来る → <b>こられる</b>.',
        v: 'rows', d: { cols: ['verb', 'potential', 'meaning'], ct: ['gray', 'purple', 'gray'], w: '1fr 1fr 160px', rows: [
          [['する', 'suru'], ['できる', 'dekiru'], 'can do'],
          [['来る', 'kuru'], ['来られる', 'korareru'], 'can come'],
          [['運転する', 'unten suru'], ['運転できる', 'unten dekiru'], 'can drive'],
          [['料理する', 'ryōri suru'], ['料理できる', 'ryōri dekiru'], 'can cook']] } },
      { at: ['# Particle switch', 'を → が  漢字を読む → 漢字が読める', '(を is also heard; が is the standard choice)'], head: ['を → が', '', 'o → ga', 'the particle switch'],
        say: 'The object usually switches from <b>を</b> to <b>が</b>: 漢字<b>が</b>読める. You will also hear を, but が is the safe choice in tests.',
        v: 'flow', d: { from: ['漢字を読む', 'かんじをよむ', 'kanji o yomu', 'read kanji'], via: ['を → が', 'o → ga'], to: ['漢字が読める', 'かんじがよめる', 'kanji ga yomeru', 'can read kanji'], t: 'amber',
          chips: ['ピアノが弾ける', 'すしが食べられる', '日本語が話せる'] } },
      { at: ['# Potential verbs are Group 2 verbs', '書ける → 書けない · 書けた · 書けます'], head: ['活用', 'かつよう', 'katsuyō', 'conjugating it'],
        say: 'Every potential form ends in る and behaves like a <b>Group 2</b> verb: 書け<b>ない</b>, 書け<b>た</b>, 書け<b>ます</b>.',
        v: 'rows', d: { cols: ['form', '書ける', '食べられる'], ct: ['gray', 'blue', 'green'], w: '170px 1fr 1fr', rows: [
          ['negative', ['書けない', 'kakenai'], ['食べられない', 'taberarenai']],
          ['past', ['書けた', 'kaketa'], ['食べられた', 'taberareta']],
          ['polite', ['書けます', 'kakemasu'], ['食べられます', 'taberaremasu']],
          ['polite negative', ['書けません', 'kakemasen'], ['食べられません', 'taberaremasen']]] } },
      { at: ['# ら抜き (casual)', '見れる · 食べれる: common in speech', 'Use 見られる · 食べられる in writing and tests'], head: ['ら抜き言葉', 'らぬきことば', 'ranuki kotoba', 'dropping the ら'],
        say: 'In speech many people drop the ら: 見れる, 食べれる. This <b>ら抜き</b> form is everywhere, but tests and writing expect <b>られる</b>.',
        v: 'cards', d: { items: [
          { h: 'standard · tests and writing', t: 'green', s: ['見られる', 'みられる', 'mirareru', 'can see'] },
          { h: 'ら抜き · casual speech', t: 'amber', s: ['見れる', 'みれる', 'mireru', 'can see (spoken)'] }],
          note: 'You will hear both. Write and answer tests with <b>られる</b>.' } },
      { at: ['# Other ways to say "can"', 'V (dictionary) + ことができる  · more formal', 'N + ができる  · テニスができる'], head: ['ほかの言い方', 'ほかのいいかた', 'hoka no iikata', 'other ways to say it'],
        say: 'Two more ways: dictionary form + <b>ことができる</b> (more formal, common in notices), and noun + <b>ができる</b>.',
        v: 'cards', d: { items: [
          { h: 'potential form', t: 'blue', s: ['泳げる', 'およげる', 'oyogeru', 'can swim'] },
          { h: 'ことができる', t: 'purple', s: ['泳ぐことができる', 'およぐことができる', 'oyogu koto ga dekiru', 'can swim (more formal)'] },
          { h: 'noun + ができる', t: 'green', s: ['水泳ができる', 'すいえいができる', 'suiei ga dekiru', 'can swim (as a sport)'] }] } },
      { at: ['Group 1: u → e + る  書く → 書ける', 'Group 3: する → できる · 来る → 来られる (こられる)'], head: ['面接で', 'めんせつで', 'mensetsu de', 'at a job interview'], wait: 5200,
        say: 'In a job interview the potential form is everywhere: 話せますか, 来られますか — answered with the same verb.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['英語が話せますか。', 'えいごがはなせますか。', 'eigo ga hanasemasu ka.', 'Can you speak English?']],
          [1, ['はい、話せます。中国語も少し話せます。', 'はい、はなせます。ちゅうごくごもすこしはなせます。', 'hai, hanasemasu. chūgokugo mo sukoshi hanasemasu.', 'Yes. I can speak a little Chinese too.']],
          [0, ['土曜日も来られますか。', 'どようびもこられますか。', 'doyōbi mo koraremasu ka.', 'Can you also come on Saturdays?']],
          [1, ['はい、来られます。', 'はい、こられます。', 'hai, koraremasu.', 'Yes, I can.'], 'hap']] } }
    ]
  }));

  /* ======================= 4. 〜たことがある ======================= */
  var EX_R = [['乗る', 'noru', '乗った', 'notta'], ['読む', 'yomu', '読んだ', 'yonda'], ['着る', 'kiru', '着た', 'kita'], ['来る', 'kuru', '来た', 'kita']];
  EX_R.forEach(function (r) { if (r[0][0] !== r[2][0] || r[3].slice(-1) !== 'a') fail('n4-experience', 'た data ' + r[0]); });
  S.push(lesson({
    level: 'core', key: 'c4', id: 'n4-experience', title: '〜たことがある: Have You Ever?', pillar: 'Grammar', file: 'n4-experience.md',
    tag: '<b>た form + ことがある</b> talks about experience — something you have done at least once in your life.',
    moral: 'た form + ことがある: your life so far, not one set day',
    code: [
      '# 経験 · experience',
      'V-た + ことがある = have done (at least once)',
      'V-た + ことがない = have never done',
      'Polite: ことがあります / ことがありません',
      '',
      '# Build it',
      '行く → 行った → 行ったことがある',
      '食べる → 食べた → 食べたことがある',
      '',
      '# Ask and answer',
      '〜たことがありますか',
      'はい、あります · いいえ、ありません',
      '一度も〜たことがない = never, not even once',
      '',
      '# How often',
      '一度 · 二、三回 · 何度も + ある',
      '',
      '# Not for',
      'A set time (昨日, 先週): use the plain past 〜た',
      'Everyday things everyone does',
      '',
      '# Compare',
      'V-る + ことがある = sometimes do'
    ],
    cast: [['Tom', 'new colleague', 'blue', 0, 0], ['Ms Ueno', 'colleague', 'green', 0, 1]],
    steps: [
      { at: ['# 経験 · experience', 'V-た + ことがある = have done (at least once)'], head: ['経験', 'けいけん', 'keiken', 'experience'],
        say: '〜<b>たことがある</b> looks back over your whole life: at least once, at some time, you did it.',
        v: 'time', d: { ticks: [[6, 'born'], [48, '3 years ago']], now: 92, dots: [[48, 'green', '沖縄 · Okinawa']], bars: [[48, 92, 'green', 'still part of your story']],
          s: ['沖縄に行ったことがあります。', 'おきなわにいったことがあります。', 'Okinawa ni itta koto ga arimasu.', 'I have been to Okinawa.'], t: 'green' } },
      { at: ['# Build it', '行く → 行った → 行ったことがある'], head: ['作り方', 'つくりかた', 'tsukurikata', 'how to build it'],
        say: 'Build it in two moves: make the <b>た form</b>, then add <b>ことがある</b>.',
        v: 'flow', d: { from: ['行く', 'いく', 'iku', 'go'], via: ['た + ことがある', 'ta + koto ga aru'], to: ['行ったことがある', 'いったことがある', 'itta koto ga aru', 'have been'], t: 'green',
          chips: ['食べる → 食べたことがある', '見る → 見たことがある', 'する → したことがある'] } },
      { at: ['食べる → 食べた → 食べたことがある', 'V-た + ことがある = have done (at least once)'], head: ['どの動詞でも', 'どのどうしでも', 'dono dōshi demo', 'any verb works'],
        say: 'Any verb works. The hard part is the <b>た form</b>; once it is right, ことがある is simply added.',
        v: 'rows', d: { cols: ['verb', 'た form', 'experience'], ct: ['gray', 'amber', 'green'], w: '150px 150px 1fr',
          rows: EX_R.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], [r[2] + 'ことがある', r[3] + ' koto ga aru']]; }) } },
      { at: ['V-た + ことがない = have never done', '一度も〜たことがない = never, not even once'], head: ['一度もない', 'いちどもない', 'ichido mo nai', 'never once'],
        say: 'Never done it? Use <b>ことがない</b> (polite: ありません). Add <b>一度も</b> for “not even once”.',
        v: 'time', d: { ticks: [[6, 'born']], now: 92, dots: [], bars: [],
          s: ['富士山に一度も登ったことがありません。', 'ふじさんにいちどものぼったことがありません。', 'Fujisan ni ichido mo nobotta koto ga arimasen.', 'I have never climbed Mt Fuji, not even once.'], t: 'red',
          note: 'No dot anywhere on the line: <b>ことがない</b>.' } },
      { at: ['# Ask and answer', '〜たことがありますか', 'はい、あります · いいえ、ありません'], head: ['聞く・答える', 'きく・こたえる', 'kiku · kotaeru', 'asking and answering'],
        say: 'Answer with just <b>あります</b> or <b>ありません</b>; there is no need to repeat the verb. まだ adds “not yet”.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['納豆を食べたことがありますか。', 'なっとうをたべたことがありますか。', 'nattō o tabeta koto ga arimasu ka.', 'Have you ever eaten natto?']],
          [0, ['はい、一度あります。でも、ちょっと苦手です。', 'はい、いちどあります。でも、ちょっとにがてです。', 'hai, ichido arimasu. demo, chotto nigate desu.', 'Yes, once. But I’m not a fan.'], 'sad'],
          [1, ['じゃあ、着物を着たことは？', 'じゃあ、きものをきたことは？', 'jā, kimono o kita koto wa?', 'And have you ever worn a kimono?']],
          [0, ['いいえ、まだありません。', '', 'iie, mada arimasen.', 'No, not yet.']]] } },
      { at: ['# How often', '一度 · 二、三回 · 何度も + ある'], head: ['何回？', 'なんかい？', 'nankai?', 'how many times?'],
        say: 'Put a count before ある: <b>一度</b>, <b>二、三回</b>, <b>何度も</b>.',
        v: 'cards', d: { items: [
          { h: 'once', t: 'blue', s: ['一度ある', 'いちどある', 'ichido aru', 'once'] },
          { h: 'a few times', t: 'green', s: ['二、三回ある', 'に、さんかいある', 'ni, sankai aru', 'two or three times'] },
          { h: 'many times', t: 'purple', s: ['何度もある', 'なんどもある', 'nando mo aru', 'many times'] }],
          note: '京都には何度も行ったことがあります。 — I have been to Kyoto many times.' } },
      { at: ['# Not for', 'A set time (昨日, 先週): use the plain past 〜た', 'Everyday things everyone does'], head: ['使わないとき', 'つかわないとき', 'tsukawanai toki', 'when not to use it'],
        say: 'Don’t use it with a set time such as <b>昨日</b>, or for things everyone does every day.',
        v: 'pairs', d: { items: [
          [['昨日、すしを食べたことがある。', 'きのう、すしをたべたことがある。', 'kinō, sushi o tabeta koto ga aru.'], ['昨日、すしを食べた。', 'きのう、すしをたべた。', 'kinō, sushi o tabeta.'], 'A set time (<b>昨日</b>) → the plain past, not experience.'],
          [['水を飲んだことがあります。', 'みずをのんだことがあります。', 'mizu o nonda koto ga arimasu.'], ['雪を見たことがあります。', 'ゆきをみたことがあります。', 'yuki o mita koto ga arimasu.'], 'Experience is for things worth telling, not what everyone does daily.']] } },
      { at: ['# Compare', 'V-る + ことがある = sometimes do'], head: ['た？ る？', '', 'ta? ru?', 'which verb form?'],
        say: 'Watch the verb form: <b>た</b> + ことがある = have done; <b>dictionary form</b> + ことがある = sometimes do.',
        v: 'cards', d: { items: [
          { h: '〜たことがある · have done', t: 'green', s: ['電車で寝たことがある。', 'でんしゃでねたことがある。', 'densha de neta koto ga aru.', 'I have fallen asleep on a train before.'] },
          { h: '〜ることがある · sometimes', t: 'amber', s: ['電車で寝ることがある。', 'でんしゃでねることがある。', 'densha de neru koto ga aru.', 'I sometimes fall asleep on the train.'] }] } },
      { at: ['V-た + ことがある = have done (at least once)', 'V-た + ことがない = have never done'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: put each verb in the <b>た form</b> before ことがある.',
        v: 'gap', d: { items: [
          ['私はまだパンダを', '見た', 'ことがありません。', 'わたしはまだパンダを＿＿ことがありません。', 'watashi wa mada panda o ___ koto ga arimasen.', 'I have never seen a panda yet.'],
          ['このゲーム、', 'やった', 'ことある？', 'このゲーム、＿＿ことある？', 'kono gēmu, ___ koto aru?', 'Have you ever played this game? (casual)'],
          ['北海道には二回', '行った', 'ことがあります。', 'ほっかいどうにはにかい＿＿ことがあります。', 'Hokkaidō ni wa nikai ___ koto ga arimasu.', 'I have been to Hokkaido twice.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n4-plain-forms': {
      facts: [['辞書形 jishokei', 'Dictionary form: 書く, 食べる, する'], ['ない形 naikei', 'Plain negative: 書かない, 食べない, しない'],
        ['た形 takei', 'Plain past: 書いた, 食べた, した'], ['なかった', 'Plain past negative: 書かなかった'], ['て form link', 'た and て share the same sound changes: 書いて / 書いた']],
      pitfalls: ['Treating 帰る, 入る, 走る or 知る as Group 2 (帰ない ✗ → 帰らない ✓).', 'Writing 行いた for 行く; the past is 行った.',
        'Saying あらない; the negative of ある is simply ない.', 'Reading 来ない as きない; it is こない.'],
      uses: ['Casual conversation with friends and family.', 'Inside longer polite sentences: 〜と思います, 〜ことがあります, 〜つもりです.', 'Diaries, notes and most written Japanese.'],
      interview: [{ q: 'How do you know whether a verb ending in -eru is Group 1 or Group 2?', a: 'Most -eru / -iru verbs are Group 2, but some are Group 1 (帰る, 入る, 走る, 知る). Check the ない form: 帰らない shows it is Group 1.' },
        { q: 'Why learn the た form together with the て form?', a: 'They use exactly the same sound changes (書いて / 書いた, 飲んで / 飲んだ), so one set of rules covers both.' }]
    },
    'n4-casual-polite': {
      facts: [['丁寧形 teineikei', 'Polite style: です / ます endings'], ['普通形 futsūkei', 'Plain (casual) style: dictionary, ない, た forms'],
        ['だ', 'Plain copula for nouns and な-adjectives; often dropped in casual talk'], ['Casual question', 'Plain form with rising tone; か and だ are dropped']],
      pitfalls: ['Using casual style with a manager or customer because they are friendly.', 'Asking 学生だ？ instead of 学生？ in casual speech.',
        'Making the inside of a sentence polite: 行きますと思います ✗ → 行くと思います ✓.'],
      uses: ['Polite style at work, in shops and with people you do not know well.', 'Casual style with friends, family and in group chats.', 'Switching style when a colleague suggests speaking casually.'],
      interview: [{ q: 'A senior colleague starts speaking casually to you. Should you switch too?', a: 'Not automatically. Seniors often speak casually to juniors while juniors stay polite; switch only if they suggest it.' }]
    },
    'n4-potential': {
      facts: [['可能形 kanōkei', 'Potential form: can do'], ['G1', 'u → e + る: 書ける, 話せる, 買える'], ['G2', 'drop る + られる: 食べられる'],
        ['G3', 'する → できる, 来る → 来られる'], ['ら抜き', 'Spoken short form: 見れる, 食べれる']],
      pitfalls: ['Forgetting that the result is a Group 2 verb (書けない, not 書かない).', 'Making the potential of する “すられる”; it is できる.',
        'Writing ら抜き forms in tests or formal writing.'],
      uses: ['Job interviews: 英語が話せます.', 'Shops and services: カードが使えますか.', 'Notices: ここでは写真を撮ることができません.'],
      interview: [{ q: 'What is the difference between 泳げる and 泳ぐことができる?', a: 'Same meaning; ことができる is longer and more formal, so it is common in notices and writing.' }]
    },
    'n4-experience': {
      facts: [['〜たことがある', 'Have done (at least once)'], ['〜たことがない', 'Have never done'], ['一度も〜ない', 'Never, not even once'],
        ['〜ることがある', 'Sometimes do'], ['まだ', 'Not yet, in a negative answer']],
      pitfalls: ['Using it with a set time like 昨日 or 先週.', 'Using the dictionary form (行くことがある) when you mean experience.',
        'Talking about everyday actions as experiences.'],
      uses: ['Small talk with colleagues: 日本の温泉に行ったことがありますか.', 'Interviews: experience with tools or jobs.', 'Travel and food conversations.'],
      interview: [{ q: 'How do you answer 〜たことがありますか briefly?', a: 'はい、あります or いいえ、ありません; add 一度, 何度も or まだ for detail.' }]
    }
  });
})();
