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
      side = '<div class="tjlptn4-side" style="left:' + lo + 'px;width:' + (hi - lo) + 'px"><span>' + (d.sideLabel || 'ウチ（自分の側）') + '</span></div>';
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
    var nowL = d.nowLabel || '今';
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
    level: 'core', key: 'c1', id: 'n4-plain-forms', title: '普通形：辞書形・ない形・た形', pillar: '文法', file: 'n4-plain-forms.md',
    tag: 'N4 のすべての文型の土台になる 3 つの<b>普通形</b>――辞書形、<b>ない</b>形、<b>た</b>形――と、その音のルール。',
    moral: 'まずグループを見分ける：そうすれば ない と た は決まった音のルールで作れる',
    code: [
      '# 普通形',
      '辞書形 = 辞書にのっている形',
      'ない形 = 普通形の否定（〜しない）',
      'た形 = 普通形の過去（〜した）',
      '',
      '# 3 つの動詞グループ',
      'グループ1（う動詞）：書く 飲む 話す 待つ',
      'グループ2（る動詞）：食べる 見る 起きる',
      'グループ3（不規則）：する 来る',
      '- グループ2 に見えるがグループ1：帰る 入る 走る 知る',
      '',
      '# ない形',
      'G1：う段の音 → あ段の音 + ない  書く→書かない',
      '  う → わ: 買う→買わない',
      'G2：る を取って + ない  食べる→食べない',
      'G3: する→しない · 来る→来ない (こない)',
      '  ある → ない（あらない とは言わない）',
      '',
      '# た形（て形と同じ変化）',
      'う つ る → った  待つ→待った',
      'む ぶ ぬ → んだ  飲む→飲んだ',
      'く → いた · ぐ → いだ  書く→書いた',
      'す → した  話す→話した',
      'G2：る を取って + た  食べる→食べた',
      'G3: した · 来た (きた)',
      '  行く → 行った（ただ 1 つの例外）',
      '',
      '# 過去の否定',
      'ない → なかった  書かなかった'
    ],
    cast: [['メイ', 'friend', 'blue'], ['ケン', 'friend', 'green']],
    steps: [
      { at: ['# 普通形', '辞書形 = 辞書にのっている形', 'ない形 = 普通形の否定（〜しない）', 'た形 = 普通形の過去（〜した）'], head: ['普通形', 'ふつうけい', 'futsūkei', 'plain forms'],
        say: 'どの動詞にも<b>普通形</b>があります。辞書形、<b>ない</b>形（否定）、<b>た</b>形（過去）です。くだけた会話も N4 の文法のほとんども、これが土台です。',
        v: 'cards', d: { items: [
          { h: 'dictionary form', t: 'blue', s: ['書く', 'かく', 'kaku', '書く'] },
          { h: 'ない形', t: 'red', s: ['書かない', 'かかない', 'kakanai', '書かない'] },
          { h: 'た形', t: 'green', s: ['書いた', 'かいた', 'kaita', 'wrote'] }],
          note: '1 つの動詞に 3 つの普通形：<b>する</b>、<b>しない</b>、<b>した</b>。' } },
      { at: ['# 3 つの動詞グループ', 'グループ1（う動詞）：書く 飲む 話す 待つ', 'グループ2（る動詞）：食べる 見る 起きる', 'グループ3（不規則）：する 来る', '- グループ2 に見えるがグループ1：帰る 入る 走る 知る'], head: ['動詞のグループ', 'どうしのグループ', 'dōshi no gurūpu', 'verb groups'],
        say: 'まず動詞を<b>グループ</b>に分けます。グループ2 の動詞は -eru か -iru で終わりますが、<b>帰る</b>のようにグループ1 のものもあります。',
        v: 'rows', d: { cols: ['group', 'examples', 'clue'], ct: ['purple', 'blue', 'gray'], w: '170px 1fr 1fr', rows: [
          [['グループ1', 'u-verbs'], ['書く・飲む・話す・待つ', 'kaku · nomu · hanasu · matsu'], ['う段の音で終わる', '最後の音が変わる']],
          [['グループ2', 'ru-verbs'], ['食べる・見る・起きる', 'taberu · miru · okiru'], ['-eru / -iru + る', 'る を取るだけ']],
          [['グループ3', 'irregular'], ['する・来る', 'suru · kuru'], ['only two verbs', 'そのまま覚える']]],
          note: '注意：<b>帰る・入る・走る・知る</b>はグループ2 に見えますが、グループ1 です。' } },
      { at: ['# ない形', 'G1：う段の音 → あ段の音 + ない  書く→書かない', '  う → わ: 買う→買わない'], head: ['ない形 · グループ1', 'ないけい', 'nai-kei', 'ない形・グループ1'],
        say: 'グループ1：最後の音をう段から<b>あ段</b>に変えて ない をつけます。<b>う → わ</b>に注意：買う → 買わない。',
        v: 'rows', d: { cols: ['dictionary', 'u → a', 'ない形'], ct: ['gray', 'amber', 'red'], w: '1fr 150px 1fr', on: 4,
          rows: PF_NAI.map(function (r) { return [[r[0], r[1]], [r[2] + ' → ' + r[3], ''], [r[4], r[5]]]; }) } },
      { at: ['G2：る を取って + ない  食べる→食べない', 'G3: する→しない · 来る→来ない (こない)', '  ある → ない（あらない とは言わない）'], head: ['ない形 · グループ2と3', 'ないけい', 'nai-kei', 'ない形・グループ2と3'],
        say: 'グループ2 は る を取るだけです。する → しない、来る → <b>こない</b>。そして<b>ある</b>の普通形の否定は<b>ない</b>です。あらない とは言いません。',
        v: 'rows', d: { cols: ['verb', 'rule', 'ない形'], ct: ['gray', 'amber', 'red'], w: '1fr 170px 1fr', on: 4, rows: [
          [['食べる', 'taberu'], 'る を取る', ['食べない', 'tabenai']],
          [['見る', 'miru'], 'る を取る', ['見ない', 'minai']],
          [['する', 'suru'], 'irregular', ['しない', 'shinai']],
          [['来る', 'kuru'], 'irregular', ['来ない', 'konai']],
          [['ある', 'aru'], 'special', ['ない', 'nai']]] } },
      { at: ['# た形（て形と同じ変化）', 'う つ る → った  待つ→待った', 'む ぶ ぬ → んだ  飲む→飲んだ', 'く → いた · ぐ → いだ  書く→書いた', 'す → した  話す→話した'], head: ['た形 · グループ1', 'たけい', 'ta-kei', 'た形・グループ1'],
        say: 'グループ1 の た形は<b>最後の音</b>で決まります。て形と同じ変化なので、1 つ覚えれば両方わかります。',
        v: 'rows', d: { cols: ['ending', 'change', 'examples'], ct: ['gray', 'amber', 'green'], w: '150px 150px 1fr', rows: [
          [['う・つ・る', 'u · tsu · ru'], ['→ った', 'tta'], ['買った・待った・帰った', 'katta · matta · kaetta']],
          [['む・ぶ・ぬ', 'mu · bu · nu'], ['→ んだ', 'nda'], ['飲んだ・遊んだ・死んだ', 'nonda · asonda · shinda']],
          [['く・ぐ', 'ku · gu'], ['→ いた・いだ', 'ita · ida'], ['書いた・泳いだ', 'kaita · oyoida']],
          [['す', 'su'], ['→ した', 'shita'], ['話した・貸した', 'hanashita · kashita']]] } },
      { at: ['  行く → 行った（ただ 1 つの例外）', 'G2：る を取って + た  食べる→食べた', 'G3: した · 来た (きた)'], head: ['例外', 'れいがい', 'reigai', '例外'],
        say: '<b>行く</b>はグループ1 のただ 1 つの例外です：行った（行いた ではありません）。グループ2 は る を取って た、する → した、来る → <b>きた</b>。',
        v: 'flow', d: { from: ['行く', 'いく', 'iku', 'go'], via: ['った', 'いた ではない'], to: ['行った', 'いった', 'itta', 'went'], t: 'red',
          chips: ['食べる → 食べた', 'する → した', '来る → 来た (きた)'] } },
      { at: ['# 過去の否定', 'ない → なかった  書かなかった'], head: ['過去の否定', 'かこのひてい', 'kako no hitei', 'past negative'],
        say: '過去の否定は、ない を い形容詞のように変えます：<b>ない → なかった</b>。',
        v: 'flow', d: { from: ['書かない', 'かかない', 'kakanai', '書かない'], via: ['ない → なかった', 'nai → nakatta'], to: ['書かなかった', 'かかなかった', 'kakanakatta', '書かなかった'], t: 'purple',
          chips: ['食べなかった', 'しなかった', '来なかった (こなかった)', 'なかった (ある)'] } },
      { at: ['辞書形 = 辞書にのっている形', 'ない形 = 普通形の否定（〜しない）', 'た形 = 普通形の過去（〜した）'], head: ['友だちと話す', 'ともだちとはなす', 'tomodachi to hanasu', '友だちと話す'],
        say: '友だちどうしでは、普通形がそのまま文に<b>なります</b>：見た？ 見なかった。 行かない？ 行く！',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['昨日の映画、見た？', 'きのうのえいが、みた？', 'kinō no eiga, mita?', '昨日の映画、見た？']],
          [1, ['ううん、見なかった。宿題があったから。', 'ううん、みなかった。しゅくだいがあったから。', 'uun, minakatta. shukudai ga atta kara.', 'ううん、見なかった。宿題があったから。'], 'sad'],
          [0, ['じゃあ、土曜日に一緒に行かない？', 'じゃあ、どようびにいっしょにいかない？', 'jā, doyōbi ni issho ni ikanai?', 'じゃあ、土曜日に一緒に行かない？']],
          [1, ['いいね、行く！', 'いいね、いく！', 'ii ne, iku!', 'いいね、行く！'], 'hap']] } },
      { at: ['# ない形', '# た形（て形と同じ変化）', '  行く → 行った（ただ 1 つの例外）'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'やってみましょう：それぞれの動詞を正しい普通形にして、答えが出てきたら確かめます。',
        v: 'gap', d: { items: [
          ['昨日は一日中雨が', '降った', '。', 'きのうはいちにちじゅうあめが＿＿。', 'kinō wa ichinichijū ame ga ___.', '昨日は一日中雨が降った。（降る → 過去）'],
          ['私は朝ご飯を', '食べない', '。', 'わたしはあさごはんを＿＿。', 'watashi wa asagohan o ___.', '朝ご飯を食べない。（食べる → 否定）'],
          ['先月、大阪へ', '行った', '。', 'せんげつ、おおさかへ＿＿。', 'sengetsu, Ōsaka e ___.', '先月、大阪へ行った。（行く → 過去）']] } }
    ]
  }));

  /* ======================= 2. Casual vs polite ======================= */
  var CP_V = [['行きます', 'ikimasu', '行く', 'iku', 'go'], ['行きません', 'ikimasen', '行かない', 'ikanai', '行かない'],
    ['行きました', 'ikimashita', '行った', 'itta', 'went'], ['行きませんでした', 'ikimasen deshita', '行かなかった', 'ikanakatta', '行かなかった']];
  if (CP_V.length !== 4 || CP_V.some(function (r) { return r[0].indexOf('行きま') !== 0 || r[2].indexOf('行') !== 0; })) fail('n4-casual-polite', 'verb data');
  S.push(lesson({
    level: 'core', key: 'c2', id: 'n4-casual-polite', title: '丁寧な話し方とくだけた話し方', pillar: '会話', file: 'n4-casual-polite.md',
    tag: '同じ文を<b>丁寧</b>（です・ます）と<b>くだけた</b>（普通形）スタイルで。だれにどちらを使うか、くだけた質問の作り方。',
    moral: '職場では丁寧がふつう：相手がくだけたら、こちらもくだける',
    code: [
      '# 2 つのスタイル · 丁寧形と普通形',
      '丁寧：です / ます · 知らない人、お客さん、目上の人',
      'くだけた：普通形 · 友だち、家族、年下の人',
      '',
      '# 動詞',
      '行きます ↔ 行く',
      '行きません ↔ 行かない',
      '行きました ↔ 行った',
      '行きませんでした ↔ 行かなかった',
      '',
      '# 形容詞と名詞',
      '高いです ↔ 高い',
      '高くないです ↔ 高くない',
      '静かです ↔ 静か(だ)',
      '学生です ↔ 学生(だ)',
      '学生でした ↔ 学生だった',
      '',
      '# くだけた質問',
      'か を取って、語尾を上げる：行く？',
      'な形容詞 / 名詞：だ も取る：ひま？ 学生？',
      '',
      '# 丁寧な文の中の普通形',
      '雨が降ると思います · 見たことがあります',
      '',
      '# 選び方',
      '職場では丁寧が安全',
      '相手がくだけたら、こちらもくだける'
    ],
    cast: [['アオイ', 'office worker', 'blue', 0, 0], ['リン', 'アオイの友だち', 'green', 0, 1], ['森さん', 'アオイの上司', 'purple', 1, 1]],
    steps: [
      { at: ['# 2 つのスタイル · 丁寧形と普通形', '丁寧：です / ます · 知らない人、お客さん、目上の人', 'くだけた：普通形 · 友だち、家族、年下の人'], head: ['丁寧形と普通形', 'ていねいけいとふつうけい', 'teineikei to futsūkei', '丁寧なスタイルと普通のスタイル'],
        say: '日本語には毎日使う 2 つのスタイルがあります。<b>丁寧</b>（です・ます）と<b>くだけた</b>（普通形）は、同じことを違う距離感で言います。',
        v: 'cards', d: { items: [
          { h: '丁寧', t: 'blue', s: ['明日、会社に行きます。', 'あした、かいしゃにいきます。', 'ashita, kaisha ni ikimasu.', '明日、会社に行きます。'] },
          { h: '普通', t: 'green', s: ['明日、会社に行く。', 'あした、かいしゃにいく。', 'ashita, kaisha ni iku.', '同じ意味を友だちに言うとき。'] }],
          note: '内容は同じ――変わるのは話し手と聞き手の<b>距離</b>だけです。' } },
      { at: ['丁寧：です / ます · 知らない人、お客さん、目上の人', 'くだけた：普通形 · 友だち、家族、年下の人'], head: ['だれに？', '', 'dare ni?', 'だれに？'],
        say: '<b>丁寧</b>なスタイルは知らない人、お客さん、目上の人に。<b>くだけた</b>スタイルは友だち、家族、年下の人に使います。',
        v: 'cards', d: { items: [
          { h: 'manager', t: 'blue', big: '部長', n: '<b>丁寧</b> · です・ます' },
          { h: 'customer', t: 'blue', big: 'お客さん', n: '<b>丁寧</b> · です・ます' },
          { h: 'close friend', t: 'green', big: '友だち', n: '<b>くだけた</b> · 普通形' },
          { h: 'younger sister', t: 'green', big: '妹', n: '<b>くだけた</b> · 普通形' }] } },
      { at: ['# 動詞', '行きます ↔ 行く', '行きません ↔ 行かない', '行きました ↔ 行った', '行きませんでした ↔ 行かなかった'], head: ['動詞', 'どうし', 'dōshi', 'verbs'],
        say: '丁寧な動詞にはそれぞれ普通形のペアがあります：ます → 辞書形、ません → <b>ない</b>、ました → <b>た</b>、ませんでした → <b>なかった</b>。',
        v: 'rows', d: { cols: ['polite', 'casual', 'meaning'], ct: ['blue', 'green', 'gray'], w: '1fr 1fr 150px',
          rows: CP_V.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], r[4]]; }) } },
      { at: ['# 形容詞と名詞', '高いです ↔ 高い', '静かです ↔ 静か(だ)', '学生です ↔ 学生(だ)', '学生でした ↔ 学生だった'], head: ['形容詞と名詞', 'けいようしとめいし', 'keiyōshi to meishi', '形容詞と名詞'],
        say: 'い形容詞は です を取るだけです。な形容詞と名詞は、です が<b>だ</b>になり、くだけた会話では だ もよく省きます。',
        v: 'rows', d: { cols: ['polite', 'casual', 'meaning'], ct: ['blue', 'green', 'gray'], w: '1fr 1fr 170px', rows: [
          [['高いです', 'takai desu'], ['高い', 'takai'], 'expensive'],
          [['高くないです', 'takakunai desu'], ['高くない', 'takakunai'], '高くない'],
          [['静かです', 'shizuka desu'], ['静か(だ)', 'shizuka (da)'], 'quiet'],
          [['学生です', 'gakusei desu'], ['学生(だ)', 'gakusei (da)'], '学生だ'],
          [['学生でした', 'gakusei deshita'], ['学生だった', 'gakusei datta'], '学生だった']] } },
      { at: ['# くだけた質問', 'か を取って、語尾を上げる：行く？', 'な形容詞 / 名詞：だ も取る：ひま？ 学生？'], head: ['友だちに', 'ともだちに', 'tomodachi ni', '友だちに'],
        say: 'くだけた質問は<b>か</b>を取って語尾を上げます。名詞や な形容詞のあとでは<b>だ</b>も取ります：ひま？――ひまだ？ ではありません。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['週末、ひま？', 'しゅうまつ、ひま？', 'shūmatsu, hima?', '週末、ひま？']],
          [1, ['うん、ひま。どうして？', '', 'un, hima. dōshite?', 'うん、ひま。どうして？']],
          [0, ['カラオケ、行かない？', 'カラオケ、いかない？', 'karaoke, ikanai?', 'カラオケ、行かない？'], 'hap']] } },
      { at: ['丁寧：です / ます · 知らない人、お客さん、目上の人', '職場では丁寧が安全'], head: ['部長に', 'ぶちょうに', 'buchō ni', '上司に'],
        say: '同じ誘いを上司に：<b>お時間ありますか</b>と<b>〜ませんか</b>。同じ予定でも丁寧なスタイルです。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['森さん、週末はお時間ありますか。', 'もりさん、しゅうまつはおじかんありますか。', 'Mori-san, shūmatsu wa ojikan arimasu ka.', '森さん、週末はお時間ありますか。']],
          [2, ['ええ、ありますよ。どうしてですか。', '', 'ē, arimasu yo. dōshite desu ka.', 'ええ、ありますよ。どうしてですか。']],
          [0, ['チームでカラオケに行きませんか。', 'チームでカラオケにいきませんか。', 'chīmu de karaoke ni ikimasen ka.', 'チームでカラオケに行きませんか。']]] } },
      { at: ['# 丁寧な文の中の普通形', '雨が降ると思います · 見たことがあります'], head: ['文の中の普通形', 'ぶんのなかのふつうけい', 'bun no naka no futsūkei', '文の中の普通形'],
        say: '丁寧に話していても、と思います、ことがあります、つもりです の<b>前</b>の部分は普通形のままです。丁寧さは文の終わりだけに表れます。',
        v: 'flow', d: { from: ['雨が降る', 'あめがふる', 'ame ga furu', '雨が降る'], via: ['+ と思います', 'to omoimasu'], to: ['雨が降ると思います。', 'あめがふるとおもいます。', 'ame ga furu to omoimasu.', '雨が降ると思います。'], t: 'blue',
          chips: ['行ったことがあります', '見るつもりです', '来ないと思います'] } },
      { at: ['職場では丁寧が安全', 'な形容詞 / 名詞：だ も取る：ひま？ 学生？'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'よくある間違いは 2 つ：目上の人へのくだけた話し方と、くだけた質問に だ を残すことです。',
        v: 'pairs', d: { items: [
          [['部長、このお菓子、食べる？', 'ぶちょう、このおかし、たべる？', 'buchō, kono okashi, taberu?'], ['部長、このお菓子、食べますか。', 'ぶちょう、このおかし、たべますか。', 'buchō, kono okashi, tabemasu ka.'], '上司には<b>丁寧</b>なスタイルを使います。'],
          [['明日、ひまだ？', 'あした、ひまだ？', 'ashita, hima da?'], ['明日、ひま？', 'あした、ひま？', 'ashita, hima?'], 'くだけた質問では、名詞と な形容詞のあとの<b>だ</b>を取ります。']] } },
      { at: ['# 選び方', '相手がくだけたら、こちらもくだける'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'やってみましょう：聞いているのはだれでしょう？ スタイルを選びます。名詞の前の部分は普通形のままです。',
        v: 'gap', d: { items: [
          ['先生、明日も学校に', '来ます', 'か。', 'せんせい、あしたもがっこうに＿＿か。', 'sensei, ashita mo gakkō ni ___ ka.', '先生に：「明日も学校に来ますか。」'],
          ['昨日、何', 'した', '？', 'きのう、なに＿＿？', 'kinō, nani ___?', '友だちに：「昨日、何した？」'],
          ['お客様、こちらが', '新しい', 'モデルです。', 'おきゃくさま、こちらが＿＿モデルです。', 'okyakusama, kochira ga ___ moderu desu.', 'お客様に：「こちらが新しいモデルです。」']] } }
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
    level: 'core', key: 'c3', id: 'n4-potential', title: '可能形：「できる」を言う', pillar: '文法', file: 'n4-potential.md',
    tag: 'どんな動詞も「<b>できる</b>」に：え段 + る、られる、できる。そして を → が の変化。',
    moral: 'グループ1 → え段 + る · グループ2 → られる · する → できる',
    code: [
      '# 可能形 · 「〜できる」',
      'グループ1：u → e + る  書く → 書ける',
      '  話す → 話せる · 泳ぐ → 泳げる · 買う → 買える',
      'グループ2：る を取って + られる  食べる → 食べられる',
      '  見る → 見られる · 起きる → 起きられる',
      'グループ3：する → できる · 来る → 来られる (こられる)',
      '',
      '# 助詞の変化',
      'を → が  漢字を読む → 漢字が読める',
      '（を も聞きますが、標準は が です）',
      '',
      '# 可能動詞はグループ2 の動詞',
      '書ける → 書けない · 書けた · 書けます',
      '',
      '# ら抜き（くだけた形）',
      '見れる · 食べれる：話し言葉でよく使う',
      '書くときと試験では 見られる · 食べられる',
      '',
      '# 「できる」のほかの言い方',
      '動詞（辞書形）+ ことができる  · より改まった言い方',
      'N + ができる  · テニスができる'
    ],
    cast: [['原さん', 'interviewer', 'purple', 1, 0], ['レナ', 'applicant', 'blue', 0, 1]],
    steps: [
      { at: ['# 可能形 · 「〜できる」'], head: ['可能形', 'かのうけい', 'kanōkei', 'potential form'],
        say: '<b>可能形</b>は動詞を「〜できる」という意味にします。動詞のグループごとに作り方がちがいます。',
        v: 'cards', d: { items: [
          { h: 'グループ1', t: 'blue', s: ['漢字が読める', 'かんじがよめる', 'kanji ga yomeru', 'can read kanji'] },
          { h: 'グループ2', t: 'green', s: ['朝早く起きられる', 'あさはやくおきられる', 'asa hayaku okirareru', 'can get up early'] },
          { h: 'グループ3', t: 'purple', s: ['車の運転ができる', 'くるまのうんてんができる', 'kuruma no unten ga dekiru', '車の運転ができる'] }],
          note: '「できる」という 1 つの意味を、3 つの作り方で。' } },
      { at: ['グループ1：u → e + る  書く → 書ける', '  話す → 話せる · 泳ぐ → 泳げる · 買う → 買える'], head: ['グループ1', '', 'gurūpu ichi', 'グループ1'],
        say: 'グループ1：最後のう段の音を<b>え段</b>に変えて る をつけます。書く → 書<b>け</b>る。',
        v: 'flow', d: { from: ['書く', 'かく', 'kaku', 'write'], via: ['u → e + る', 'く → け'], to: ['書ける', 'かける', 'kakeru', 'can write'], t: 'blue',
          chips: PT_G1.map(function (p) { return p[0] + ' → ' + p[1]; }) } },
      { at: ['グループ2：る を取って + られる  食べる → 食べられる', '  見る → 見られる · 起きる → 起きられる'], head: ['グループ2', '', 'gurūpu ni', 'グループ2'],
        say: 'グループ2：る を取って<b>られる</b>をつけます。食べる → 食べ<b>られる</b>。',
        v: 'flow', d: { from: ['食べる', 'たべる', 'taberu', 'eat'], via: ['る を取って + られる', 'ru → rareru'], to: ['食べられる', 'たべられる', 'taberareru', 'can eat'], t: 'green',
          chips: ['見る → 見られる', '起きる → 起きられる', '寝る → 寝られる'] } },
      { at: ['グループ3：する → できる · 来る → 来られる (こられる)'], head: ['グループ3', '', 'gurūpu san', 'グループ3'],
        say: '<b>する → できる</b>。する動詞はすべて同じです：運転できる。来る → <b>こられる</b>。',
        v: 'rows', d: { cols: ['verb', 'potential', 'meaning'], ct: ['gray', 'purple', 'gray'], w: '1fr 1fr 160px', rows: [
          [['する', 'suru'], ['できる', 'dekiru'], 'can do'],
          [['来る', 'kuru'], ['来られる', 'korareru'], 'can come'],
          [['運転する', 'unten suru'], ['運転できる', 'unten dekiru'], 'can drive'],
          [['料理する', 'ryōri suru'], ['料理できる', 'ryōri dekiru'], 'can cook']] } },
      { at: ['# 助詞の変化', 'を → が  漢字を読む → 漢字が読める', '（を も聞きますが、標準は が です）'], head: ['を → が', '', 'o → ga', '助詞の変化'],
        say: '目的語の助詞はたいてい<b>を</b>から<b>が</b>に変わります：漢字<b>が</b>読める。を も聞きますが、試験では が が安全です。',
        v: 'flow', d: { from: ['漢字を読む', 'かんじをよむ', 'kanji o yomu', 'read kanji'], via: ['を → が', 'o → ga'], to: ['漢字が読める', 'かんじがよめる', 'kanji ga yomeru', 'can read kanji'], t: 'amber',
          chips: ['ピアノが弾ける', 'すしが食べられる', '日本語が話せる'] } },
      { at: ['# 可能動詞はグループ2 の動詞', '書ける → 書けない · 書けた · 書けます'], head: ['活用', 'かつよう', 'katsuyō', '活用'],
        say: '可能形はすべて る で終わり、<b>グループ2</b>の動詞と同じように活用します：書け<b>ない</b>、書け<b>た</b>、書け<b>ます</b>。',
        v: 'rows', d: { cols: ['form', '書ける', '食べられる'], ct: ['gray', 'blue', 'green'], w: '170px 1fr 1fr', rows: [
          ['negative', ['書けない', 'kakenai'], ['食べられない', 'taberarenai']],
          ['past', ['書けた', 'kaketa'], ['食べられた', 'taberareta']],
          ['polite', ['書けます', 'kakemasu'], ['食べられます', 'taberaremasu']],
          ['polite negative', ['書けません', 'kakemasen'], ['食べられません', 'taberaremasen']]] } },
      { at: ['# ら抜き（くだけた形）', '見れる · 食べれる：話し言葉でよく使う', '書くときと試験では 見られる · 食べられる'], head: ['ら抜き言葉', 'らぬきことば', 'ranuki kotoba', 'ら抜き言葉'],
        say: '話し言葉では ら を落とす人が多くいます：見れる、食べれる。この<b>ら抜き</b>の形はよく聞きますが、試験と書き言葉では<b>られる</b>が求められます。',
        v: 'cards', d: { items: [
          { h: '標準 · 試験と書き言葉', t: 'green', s: ['見られる', 'みられる', 'mirareru', 'can see'] },
          { h: 'ら抜き · 話し言葉', t: 'amber', s: ['見れる', 'みれる', 'mireru', '見られる（話し言葉）'] }],
          note: 'どちらも聞きます。書くときと試験では<b>られる</b>を使いましょう。' } },
      { at: ['# 「できる」のほかの言い方', '動詞（辞書形）+ ことができる  · より改まった言い方', 'N + ができる  · テニスができる'], head: ['ほかの言い方', 'ほかのいいかた', 'hoka no iikata', 'ほかの言い方'],
        say: 'ほかに 2 つの言い方：辞書形 + <b>ことができる</b>（より改まった言い方で、お知らせでよく使う）と、名詞 + <b>ができる</b>です。',
        v: 'cards', d: { items: [
          { h: 'potential form', t: 'blue', s: ['泳げる', 'およげる', 'oyogeru', 'can swim'] },
          { h: 'ことができる', t: 'purple', s: ['泳ぐことができる', 'およぐことができる', 'oyogu koto ga dekiru', '泳げる（より改まった言い方）'] },
          { h: '名詞 + ができる', t: 'green', s: ['水泳ができる', 'すいえいができる', 'suiei ga dekiru', '泳げる（スポーツとして）'] }] } },
      { at: ['グループ1：u → e + る  書く → 書ける', 'グループ3：する → できる · 来る → 来られる (こられる)'], head: ['面接で', 'めんせつで', 'mensetsu de', '面接で'], wait: 5200,
        say: '面接では可能形がたくさん出てきます：話せますか、来られますか――同じ動詞で答えます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['英語が話せますか。', 'えいごがはなせますか。', 'eigo ga hanasemasu ka.', '英語が話せますか。']],
          [1, ['はい、話せます。中国語も少し話せます。', 'はい、はなせます。ちゅうごくごもすこしはなせます。', 'hai, hanasemasu. chūgokugo mo sukoshi hanasemasu.', 'はい、話せます。中国語も少し話せます。']],
          [0, ['土曜日も来られますか。', 'どようびもこられますか。', 'doyōbi mo koraremasu ka.', '土曜日も来られますか。']],
          [1, ['はい、来られます。', 'はい、こられます。', 'hai, koraremasu.', 'はい、来られます。'], 'hap']] } }
    ]
  }));

  /* ======================= 4. 〜たことがある ======================= */
  var EX_R = [['乗る', 'noru', '乗った', 'notta'], ['読む', 'yomu', '読んだ', 'yonda'], ['着る', 'kiru', '着た', 'kita'], ['来る', 'kuru', '来た', 'kita']];
  EX_R.forEach(function (r) { if (r[0][0] !== r[2][0] || r[3].slice(-1) !== 'a') fail('n4-experience', 'た data ' + r[0]); });
  S.push(lesson({
    level: 'core', key: 'c4', id: 'n4-experience', title: '〜たことがある：〜したことがありますか？', pillar: '文法', file: 'n4-experience.md',
    tag: '<b>た形 + ことがある</b>は経験を表します。人生で少なくとも 1 回したことです。',
    moral: 'た形 + ことがある：これまでの人生のこと。決まった 1 日のことではない',
    code: [
      '# 経験',
      'V-た + ことがある = 〜したことがある（少なくとも 1 回）',
      'V-た + ことがない = 一度もしたことがない',
      '丁寧：ことがあります / ことがありません',
      '',
      '# 作り方',
      '行く → 行った → 行ったことがある',
      '食べる → 食べた → 食べたことがある',
      '',
      '# 聞き方と答え方',
      '〜たことがありますか',
      'はい、あります · いいえ、ありません',
      '一度も〜たことがない = 一度もない',
      '',
      '# 回数',
      '一度 · 二、三回 · 何度も + ある',
      '',
      '# 使わないとき',
      '決まった時（昨日、先週）：普通の過去 〜た を使う',
      'だれでも毎日すること',
      '',
      '# 比べる',
      'V-る + ことがある = ときどき〜する'
    ],
    cast: [['トム', 'new colleague', 'blue', 0, 0], ['上野さん', 'colleague', 'green', 0, 1]],
    steps: [
      { at: ['# 経験', 'V-た + ことがある = 〜したことがある（少なくとも 1 回）'], head: ['経験', 'けいけん', 'keiken', 'experience'],
        say: '〜<b>たことがある</b>は人生全体をふり返ります：いつか、少なくとも 1 回、それをしました。',
        v: 'time', d: { ticks: [[6, 'born'], [48, '3 年前']], now: 92, dots: [[48, 'green', '沖縄']], bars: [[48, 92, 'green', '今もあなたの経験の一部']],
          s: ['沖縄に行ったことがあります。', 'おきなわにいったことがあります。', 'Okinawa ni itta koto ga arimasu.', '沖縄に行ったことがあります。'], t: 'green' } },
      { at: ['# 作り方', '行く → 行った → 行ったことがある'], head: ['作り方', 'つくりかた', 'tsukurikata', '作り方'],
        say: '2 ステップで作ります：<b>た形</b>にして、<b>ことがある</b>をつけます。',
        v: 'flow', d: { from: ['行く', 'いく', 'iku', 'go'], via: ['た + ことがある', 'ta + koto ga aru'], to: ['行ったことがある', 'いったことがある', 'itta koto ga aru', 'have been'], t: 'green',
          chips: ['食べる → 食べたことがある', '見る → 見たことがある', 'する → したことがある'] } },
      { at: ['食べる → 食べた → 食べたことがある', 'V-た + ことがある = 〜したことがある（少なくとも 1 回）'], head: ['どの動詞でも', 'どのどうしでも', 'dono dōshi demo', 'any verb works'],
        say: 'どの動詞でも使えます。むずかしいのは<b>た形</b>だけで、正しく作れれば ことがある をつけるだけです。',
        v: 'rows', d: { cols: ['verb', 'た形', 'experience'], ct: ['gray', 'amber', 'green'], w: '150px 150px 1fr',
          rows: EX_R.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], [r[2] + 'ことがある', r[3] + ' koto ga aru']]; }) } },
      { at: ['V-た + ことがない = 一度もしたことがない', '一度も〜たことがない = 一度もない'], head: ['一度もない', 'いちどもない', 'ichido mo nai', 'never once'],
        say: 'したことがない？ <b>ことがない</b>（丁寧：ありません）を使います。「一度も」は<b>一度も</b>をつけます。',
        v: 'time', d: { ticks: [[6, 'born']], now: 92, dots: [], bars: [],
          s: ['富士山に一度も登ったことがありません。', 'ふじさんにいちどものぼったことがありません。', 'Fujisan ni ichido mo nobotta koto ga arimasen.', '富士山に一度も登ったことがありません。'], t: 'red',
          note: '線の上のどこにも点がありません：<b>ことがない</b>。' } },
      { at: ['# 聞き方と答え方', '〜たことがありますか', 'はい、あります · いいえ、ありません'], head: ['聞く・答える', 'きく・こたえる', 'kiku · kotaeru', '聞き方と答え方'],
        say: '<b>あります</b>か<b>ありません</b>だけで答えます。動詞をくり返す必要はありません。まだ は「まだしていない」を表します。',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['納豆を食べたことがありますか。', 'なっとうをたべたことがありますか。', 'nattō o tabeta koto ga arimasu ka.', '納豆を食べたことがありますか。']],
          [0, ['はい、一度あります。でも、ちょっと苦手です。', 'はい、いちどあります。でも、ちょっとにがてです。', 'hai, ichido arimasu. demo, chotto nigate desu.', 'はい、一度あります。でも、ちょっと苦手です。'], 'sad'],
          [1, ['じゃあ、着物を着たことは？', 'じゃあ、きものをきたことは？', 'jā, kimono o kita koto wa?', 'じゃあ、着物を着たことは？']],
          [0, ['いいえ、まだありません。', '', 'iie, mada arimasen.', 'いいえ、まだありません。']]] } },
      { at: ['# 回数', '一度 · 二、三回 · 何度も + ある'], head: ['何回？', 'なんかい？', 'nankai?', '何回？'],
        say: 'ある の前に回数を入れます：<b>一度</b>、<b>二、三回</b>、<b>何度も</b>。',
        v: 'cards', d: { items: [
          { h: 'once', t: 'blue', s: ['一度ある', 'いちどある', 'ichido aru', 'once'] },
          { h: '二、三回', t: 'green', s: ['二、三回ある', 'に、さんかいある', 'ni, sankai aru', 'two or three times'] },
          { h: 'many times', t: 'purple', s: ['何度もある', 'なんどもある', 'nando mo aru', 'many times'] }],
          note: '京都には何度も行ったことがあります。――京都には何回も行ったことがあります。' } },
      { at: ['# 使わないとき', '決まった時（昨日、先週）：普通の過去 〜た を使う', 'だれでも毎日すること'], head: ['使わないとき', 'つかわないとき', 'tsukawanai toki', '使わないとき'],
        say: '<b>昨日</b>のような決まった時や、だれでも毎日することには使いません。',
        v: 'pairs', d: { items: [
          [['昨日、すしを食べたことがある。', 'きのう、すしをたべたことがある。', 'kinō, sushi o tabeta koto ga aru.'], ['昨日、すしを食べた。', 'きのう、すしをたべた。', 'kinō, sushi o tabeta.'], '決まった時（<b>昨日</b>）→ 経験ではなく普通の過去。'],
          [['水を飲んだことがあります。', 'みずをのんだことがあります。', 'mizu o nonda koto ga arimasu.'], ['雪を見たことがあります。', 'ゆきをみたことがあります。', 'yuki o mita koto ga arimasu.'], '経験は話す価値のあることに使います。だれでも毎日することには使いません。']] } },
      { at: ['# 比べる', 'V-る + ことがある = ときどき〜する'], head: ['た？ る？', '', 'ta? ru?', 'どちらの動詞の形？'],
        say: '動詞の形に注意：<b>た</b> + ことがある = したことがある、<b>辞書形</b> + ことがある = ときどきする。',
        v: 'cards', d: { items: [
          { h: '〜たことがある · したことがある', t: 'green', s: ['電車で寝たことがある。', 'でんしゃでねたことがある。', 'densha de neta koto ga aru.', '電車で寝てしまったことがある。'] },
          { h: '〜ることがある · ときどき', t: 'amber', s: ['電車で寝ることがある。', 'でんしゃでねることがある。', 'densha de neru koto ga aru.', '電車でときどき寝てしまう。'] }] } },
      { at: ['V-た + ことがある = 〜したことがある（少なくとも 1 回）', 'V-た + ことがない = 一度もしたことがない'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'やってみましょう：ことがある の前の動詞を<b>た形</b>にします。',
        v: 'gap', d: { items: [
          ['私はまだパンダを', '見た', 'ことがありません。', 'わたしはまだパンダを＿＿ことがありません。', 'watashi wa mada panda o ___ koto ga arimasen.', 'パンダをまだ見たことがない。'],
          ['このゲーム、', 'やった', 'ことある？', 'このゲーム、＿＿ことある？', 'kono gēmu, ___ koto aru?', 'このゲーム、やったことある？（くだけた言い方）'],
          ['北海道には二回', '行った', 'ことがあります。', 'ほっかいどうにはにかい＿＿ことがあります。', 'Hokkaidō ni wa nikai ___ koto ga arimasu.', '北海道に二回行ったことがある。']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n4-plain-forms': {
      facts: [['辞書形 jishokei', '辞書形：書く、食べる、する'], ['ない形 naikei', '普通形の否定：書かない、食べない、しない'],
        ['た形 takei', '普通形の過去：書いた、食べた、した'], ['なかった', '普通形の過去の否定：書かなかった'], ['て形とのつながり', 'た と て は同じ音の変化：書いて / 書いた']],
      pitfalls: ['帰る、入る、走る、知る をグループ2 として扱う（帰ない ✗ → 帰らない ✓）。', '行く の過去を 行いた と書く。正しくは 行った。',
        'あらない と言う。ある の否定は ない です。', '来ない を きない と読む。正しくは こない。'],
      uses: ['友だちや家族とのくだけた会話。', '長い丁寧な文の中：〜と思います、〜ことがあります、〜つもりです。', '日記、メモ、ほとんどの書き言葉。'],
      interview: [{ q: '-eru で終わる動詞がグループ1 かグループ2 か、どうやって見分けますか。', a: '-eru / -iru の動詞はほとんどグループ2 ですが、グループ1 のものもあります（帰る、入る、走る、知る）。ない形を確かめましょう：帰らない ならグループ1 です。' },
        { q: 'なぜ た形 と て形 をいっしょに覚えるのですか。', a: 'まったく同じ音の変化（書いて / 書いた、飲んで / 飲んだ）なので、1 つのルールで両方がわかるからです。' }]
    },
    'n4-casual-polite': {
      facts: [['丁寧形 teineikei', '丁寧なスタイル：です / ます で終わる'], ['普通形 futsūkei', '普通（くだけた）スタイル：辞書形、ない形、た形'],
        ['だ', '名詞と な形容詞につく普通形の だ。くだけた会話ではよく省く'], ['くだけた質問', '普通形で語尾を上げる。か と だ は省く']],
      pitfalls: ['上司やお客さんが親しみやすいからといって、くだけた話し方をする。', 'くだけた会話で 学生？ ではなく 学生だ？ と聞く。',
        '文の中まで丁寧にする：行きますと思います ✗ → 行くと思います ✓。'],
      uses: ['職場、お店、よく知らない人には丁寧なスタイル。', '友だち、家族、グループチャットではくだけたスタイル。', '同僚に「普通に話そう」と言われたらスタイルを変える。'],
      interview: [{ q: '先輩がくだけた話し方をしてきました。自分も変えるべきですか。', a: '自動的には変えません。先輩は後輩にくだけて話し、後輩は丁寧なままのことがよくあります。相手にそう言われたら変えましょう。' }]
    },
    'n4-potential': {
      facts: [['可能形 kanōkei', '可能形：〜できる'], ['G1', 'u → e + る: 書ける, 話せる, 買える'], ['G2', 'る を取って + られる：食べられる'],
        ['G3', 'する → できる, 来る → 来られる'], ['ら抜き', '話し言葉の短い形：見れる、食べれる']],
      pitfalls: ['可能形がグループ2 の動詞になることを忘れる（書かない ではなく 書けない）。', 'する の可能形を「すられる」にする。正しくは できる。',
        '試験や改まった文章で ら抜き の形を書く。'],
      uses: ['面接：英語が話せます。', 'お店やサービス：カードが使えますか。', 'お知らせ：ここでは写真を撮ることができません。'],
      interview: [{ q: '泳げる と 泳ぐことができる のちがいは何ですか。', a: '意味は同じです。ことができる は長くて改まった言い方なので、お知らせや書き言葉でよく使います。' }]
    },
    'n4-experience': {
      facts: [['〜たことがある', 'したことがある（少なくとも 1 回）'], ['〜たことがない', '一度もしたことがない'], ['一度も〜ない', '一度も〜ない'],
        ['〜ることがある', 'ときどきする'], ['まだ', 'まだ〜ていない（否定の答えで）']],
      pitfalls: ['昨日 や 先週 のような決まった時といっしょに使う。', '経験を言いたいのに辞書形（行くことがある）を使う。',
        '毎日の行動を経験として話す。'],
      uses: ['同僚との雑談：日本の温泉に行ったことがありますか。', '面接：道具や仕事の経験。', '旅行や食べ物の話。'],
      interview: [{ q: '〜たことがありますか に短く答えるには？', a: 'はい、あります か いいえ、ありません。くわしく言うなら 一度、何度も、まだ をつけます。' }]
    }
  });
})();
