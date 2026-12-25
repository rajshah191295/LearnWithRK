/* Japanese Conversation Scenes track: the shared stage engine (window.TCONV, used by every level file) +
 * the Foundations lessons (level 'core'): the restaurant, shops and the convenience store, the station.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their full
 * text (`at`), so the Japanese copy translates both the same way, and throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a Hepburn romaji reading and an English meaning. Every sentence and dialogue is
 * original, written for this track. People, companies, shops, stations and figures are fictional examples.
 * CSS: core.css (every class and id starts with tconversati-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('conversation-scenes ' + where + ': ' + what); };
  var seen = [];
  /* s = [japanese, romaji, english] */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length !== 3) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v) { if (typeof v !== 'string' || !v) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    seen.push(s);
    return s;
  };
  var J = function (s) {
    return '<span class="tconversati-jp">' + s[0] + '</span><span class="tconversati-ro">' + s[1] + '</span>' +
      '<span class="tconversati-en">' + s[2] + '</span>';
  };
  /* 2800 -> '2,800円' */
  var yen = function (n) {
    if (typeof n !== 'number' || !isFinite(n)) fail('yen', 'not a number ' + n);
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '円';
  };
  /* finder: at('full line a', 'full line b') -> index (or array of indexes) of each note line */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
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
  var note = function (n, ms) { return n ? '<div class="tconversati-note tconversati-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };

  /* a person: head, body, eyes, three mouths (ok / happy / sad), a tie for staff in uniform */
  var FIG = '<svg class="tconversati-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tconversati-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="tconversati-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="tconversati-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tconversati-eye" cx="27" cy="18.5" r="1.8"/><circle class="tconversati-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tconversati-mo tconversati-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tconversati-mo tconversati-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tconversati-mo tconversati-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* cast entry: [name, role, tone, uniform (0/1), side (0 left / 1 right)] */
  var person = function (c, mood, cls) {
    return '<div class="tconversati-who ' + (cls || '') + ' ' + c[2] + (c[3] ? ' tconversati-mgr' : '') + (mood ? ' tconversati-' + mood : '') + '">' + FIG +
      '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tconversati-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tconversati-on' : ' tconversati-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tconversati-cd tconversati-pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="tconversati-h">' + c.h + '</div>' : '') + (c.big ? '<b class="tconversati-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tconversati-nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="tconversati-flow">' +
      '<div class="card gray tconversati-fb">' + (d.fh ? '<div class="tconversati-h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="tconversati-via ' + t + ' tconversati-pop"' + D(350) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tconversati-fb tconversati-to tconversati-pop"' + D(900) + '>' + (d.th ? '<div class="tconversati-h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      (d.chips ? '<div class="tconversati-chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' tconversati-pop"' + D(1400 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1500 + (d.chips ? d.chips.length * 200 : 0));
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (!d.rows.length || d.rows.length > 5) fail(w, 'rows: 1-5 rows');
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="tconversati-grid" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tconversati-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="tconversati-c ' + (ct[j] || 'gray') + ' tconversati-pop' + (d.on === k ? ' tconversati-on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };
  /* talk: { lines: [[who, S, mood]], fresh: how many of the last lines are new } ; cast from the lesson */
  V.talk = function (d, w, L) {
    var n = d.lines.length, f = d.fresh === undefined ? 1 : d.fresh;
    if (!n || n > 4) fail(w, 'talk: 1-4 lines');
    return '<div class="tconversati-talk">' + d.lines.map(function (ln, k) {
      var c = L.cast[ln[0]];
      if (!c) fail(w, 'talk: no cast member ' + ln[0]);
      checkS(ln[1], w);
      var side = c[4] === undefined ? ln[0] % 2 : c[4], isNew = k >= n - f;
      return '<div class="tconversati-tl tconversati-s' + side + (isNew ? ' tconversati-pop' : '') + '"' + D(isNew ? (k - (n - f)) * 900 + 150 : 0) + '>' +
        person(c, ln[2]) + '<div class="tconversati-bub ' + c[2] + '">' + J(ln[1]) + '</div></div>';
    }).join('') + '</div>' + note(d.note, f * 900 + 300);
  };
  /* pairs: { items: [[wrong S, right S, why]] } */
  V.pairs = function (d, w) {
    if (!d.items.length || d.items.length > 3) fail(w, 'pairs: 1-3 items');
    return d.items.map(function (p, k) {
      checkS(p[0], w); checkS(p[1], w);
      return '<div class="tconversati-pair"><div class="tconversati-li tconversati-no tconversati-pop"' + D(k * 1300) + '>✗ ' + J(p[0]) + '</div>' +
        '<div class="tconversati-li tconversati-yes tconversati-pop"' + D(k * 1300 + 700) + '>✓ ' + J(p[1]) + '</div>' +
        '<div class="tconversati-why tconversati-pop"' + D(k * 1300 + 900) + '>' + p[2] + '</div></div>';
    }).join('');
  };
  /* gap: { items: [[before, answer, after, romaji with ___, english]], t } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    if (!d.items.length || d.items.length > 3) fail(w, 'gap: 1-3 items');
    return d.items.map(function (q, k) {
      if (q.length !== 5 || q.some(function (v, j) { return typeof v !== 'string' || (!v && j !== 0 && j !== 2); })) fail(w, 'gap item');
      return '<div class="tconversati-li tconversati-q tconversati-pop"' + D(k * 150) + '><span class="tconversati-jp">' + q[0] +
        '<i class="tconversati-gap ' + t + '"><span class="tconversati-fill"' + D(1000 + k * 800) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        '<span class="tconversati-ro">' + q[3] + '</span><span class="tconversati-en">' + q[4] + '</span></div>';
    }).join('') + note(d.note, 1200 + d.items.length * 800);
  };
  /* board: a sign, menu, form or ticket with marked parts + callouts.
     { title, lines: [[segment]], keys: { key: [label, tone, text] }, on: [keys], note }; segment = 'text' or ['text', key] */
  V.board = function (d, w) {
    var on = d.on || [];
    if (on.length > 4) fail(w, 'board: at most 4 callouts');
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'board: no key ' + k); });
    return '<div class="tconversati-bwrap"><div class="tconversati-board' + (d.small ? ' tconversati-bsm' : '') + '"><div class="tconversati-bt">' + d.title + '</div>' +
      d.lines.map(function (ln) {
        return '<div class="tconversati-bl">' + ln.map(function (sg) {
          if (typeof sg === 'string') return sg;
          if (!d.keys[sg[1]]) fail(w, 'board: no key ' + sg[1]);
          return '<span class="tconversati-mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' tconversati-on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="tconversati-calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="tconversati-call ' + c[1] + ' tconversati-pop"' + D(300 + j * 350) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 350);
  };
  /* path: a procedure as boxes in a row; a person walks from box `from` to box `on`.
     { items: [[japanese, romaji, english, tone]], on, from, who: cast index, s: S (optional card), note } */
  V.path = function (d, w, L) {
    var n = d.items.length;
    if (n < 3 || n > 6) fail(w, 'path: 3-6 boxes');
    if (!(d.on >= 0 && d.on < n)) fail(w, 'path: on');
    var gap = 16, bw = (760 - gap * (n - 1)) / n;
    var cx = function (k) { return k * (bw + gap) + bw / 2; };
    var from = d.from === undefined ? d.on : d.from;
    var c = L.cast[d.who || 0];
    if (!c) fail(w, 'path: no cast member');
    if (d.s) checkS(d.s, w);
    return '<div class="tconversati-path">' + d.items.map(function (it, k) {
      if (it.length < 3) fail(w, 'path item');
      var st = k < d.on ? ' tconversati-done' : k === d.on ? ' tconversati-on' : '';
      return '<div class="tconversati-pb ' + (it[3] || 'blue') + st + '" style="left:' + (k * (bw + gap)) + 'px;width:' + bw + 'px">' +
        '<i>' + (k + 1) + '</i><b>' + it[0] + '</b><small>' + it[1] + '</small><span>' + it[2] + '</span></div>' +
        (k < n - 1 ? '<div class="tconversati-pa" style="left:' + ((k + 1) * (bw + gap) - gap) + 'px;width:' + gap + 'px"></div>' : '');
    }).join('') +
      '<div class="tconversati-walk tconversati-fly" style="left:' + cx(d.on) + 'px;--dx:' + (cx(from) - cx(d.on)) + 'px;--d:200ms">' + person(c, d.mood) + '</div>' +
      '</div>' + (d.s ? '<div class="card ' + (d.items[d.on][3] || 'blue') + ' tconversati-ps tconversati-pop"' + D(1100) + '>' + J(d.s) + '</div>' : '') +
      note(d.note, 1500);
  };
  /* bill: a receipt; amounts are numbers (formatted as yen) or strings.
     { title, rows: [[label, amount, tone]], total: [label, amount], side: { h, s: S, chips, t }, note } */
  V.bill = function (d, w) {
    var r = d.rows || [];
    if (r.length > 6) fail(w, 'bill: at most 6 rows');
    var amt = function (v) { return typeof v === 'number' ? yen(v) : v; };
    var sd = d.side || {};
    if (sd.s) checkS(sd.s, w);
    return '<div class="tconversati-billw"><div class="tconversati-bill"><div class="tconversati-bt">' + d.title + '</div>' +
      r.map(function (x, k) {
        return '<div class="tconversati-br ' + (x[2] || '') + ' tconversati-pop"' + D(200 + k * 300) + '><span>' + x[0] + '</span><b>' + amt(x[1]) + '</b></div>';
      }).join('') +
      (d.total ? '<div class="tconversati-bsum tconversati-pop"' + D(300 + r.length * 300) + '><span>' + d.total[0] + '</span><b>' + amt(d.total[1]) + '</b></div>' : '') +
      '</div><div class="tconversati-bside">' +
      (sd.h ? '<div class="tconversati-h tconversati-pop"' + D(500 + r.length * 300) + '>' + sd.h + '</div>' : '') +
      (sd.s ? '<div class="card ' + (sd.t || 'blue') + ' tconversati-bs tconversati-pop"' + D(700 + r.length * 300) + '>' + J(sd.s) + '</div>' : '') +
      (sd.chips ? '<div class="tconversati-chips tconversati-left">' + sd.chips.map(function (c, k) {
        return '<span class="chip ' + (sd.t || 'blue') + ' tconversati-pop"' + D(900 + r.length * 300 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') +
      (d.note ? '<div class="tconversati-note tconversati-left tconversati-pop"' + D(1100 + r.length * 300) + '>' + d.note + '</div>' : '') +
      '</div></div>';
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], cast, moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var P = 'tconversati-' + cfg.key, w = cfg.id;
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
      html: I(P + '-hd', 50, 12, '', { w: 700, cls: 'tconversati-strip purple hidden' }) +
        I(P + '-mn', 20, 66, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TCONV = { lesson: lesson, J: J, checkS: checkS, fail: fail, yen: yen, seen: seen };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Ordering at a restaurant ======================= */
  /* menu (tax included) and the order; the bill is computed from them */
  var RS_MENU = [['醤油ラーメン', 'shōyu rāmen', 900], ['味噌ラーメン', 'miso rāmen', 950], ['餃子', 'gyōza', 400],
    ['ライス', 'raisu', 200], ['生ビール', 'nama bīru', 550]];
  var rsPrice = function (name) {
    for (var k = 0; k < RS_MENU.length; k++) if (RS_MENU[k][0] === name) return RS_MENU[k][2];
    return fail('cs-restaurant', 'no menu item ' + name);
  };
  var RS_ORDER = ['醤油ラーメン', '味噌ラーメン', '餃子', '生ビール'];
  var RS_TOTAL = RS_ORDER.reduce(function (s, n) { return s + rsPrice(n); }, 0);
  if (RS_TOTAL !== 2800) fail('cs-restaurant', 'bill drifted: ' + RS_TOTAL);
  var rsCode = [
    '# At a restaurant · レストランで',
    'Staff: いらっしゃいませ。何名様ですか。',
    'You: 二人です。 (hitori · futari · sannin)',
    'Staff: こちらへどうぞ。 = this way, please',
    '',
    '# Ordering',
    'すみません！ = to call staff (or press the bell)',
    '〜をください = please give me ~',
    '〜にします = I’ll have ~ (when choosing)',
    'おすすめは何ですか = what do you recommend?',
    '',
    '# Counting dishes and drinks',
    '一つ 二つ 三つ 四つ (hitotsu … yottsu)',
    '',
    '# Menus and prices',
    '税込 = tax included · 大盛り = large portion',
    '',
    '# Paying',
    'お会計お願いします = the bill, please',
    'Pay at the register (レジ) by the door',
    'カードは使えますか = can I pay by card?',
    'ごちそうさまでした = thanks for the meal'
  ];
  S.push(lesson({
    level: 'core', key: 'c1', id: 'cs-restaurant', title: 'Ordering at a Restaurant', pillar: 'Restaurant', file: 'cs-restaurant.md',
    tag: 'From the door to the register: say <b>how many people</b>, <b>order</b> with 〜をください, count dishes, and ask for <b>the bill</b>.',
    moral: 'How many → order with をください → お会計お願いします → ごちそうさまでした',
    code: rsCode,
    cast: [['Sam', 'you', 'blue'], ['Staff', 'restaurant', 'green', 1]],
    steps: [
      { at: ['# At a restaurant · レストランで', 'Staff: いらっしゃいませ。何名様ですか。', 'You: 二人です。 (hitori · futari · sannin)', 'Staff: こちらへどうぞ。 = this way, please'],
        head: ['入店', 'nyūten', 'walking in'],
        say: 'Staff greet you with <b>いらっしゃいませ</b> (no reply needed) and ask <b>何名様ですか</b>: how many people? Answer with the number.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['いらっしゃいませ！何名様ですか。', 'irasshaimase! nanmei-sama desu ka.', 'Welcome! How many in your party?']],
          [0, ['二人です。', 'futari desu.', 'Two.']],
          [1, ['こちらへどうぞ。', 'kochira e dōzo.', 'This way, please.'], 'hap']] } },
      { at: ['You: 二人です。 (hitori · futari · sannin)'], head: ['人の数え方', 'hito no kazoekata', 'counting people'],
        say: 'People are counted with <b>人</b>. One and two are irregular: <b>一人 hitori</b>, <b>二人 futari</b>; from three it is regular: 三人 sannin.',
        v: 'cards', d: { cols: 4, items: [
          { h: '1 person', t: 'red', big: '一人', s: ['一人です。', 'hitori desu.', 'Just me.'], n: 'irregular' },
          { h: '2 people', t: 'red', big: '二人', s: ['二人です。', 'futari desu.', 'Two of us.'], n: 'irregular' },
          { h: '3 people', t: 'blue', big: '三人', s: ['三人です。', 'sannin desu.', 'Three of us.'], n: 'number + nin' },
          { h: '4 people', t: 'blue', big: '四人', s: ['四人です。', 'yonin desu.', 'Four of us.'], n: 'yo-nin, not shi-nin' }],
          note: 'Staff say the polite <b>何名様</b> (nanmei-sama); you simply answer <b>〜人です</b>.' } },
      { at: ['# Menus and prices', '税込 = tax included · 大盛り = large portion'], head: ['メニュー', 'menyū', 'the menu'],
        say: 'Menus in Japan must show the <b>tax-included</b> price (税込), so the number you see is what you pay. Extras such as <b>大盛り</b> cost a little more.',
        v: 'board', d: { title: 'ラーメン みどり屋 · メニュー',
          lines: RS_MENU.map(function (m) { return [m[0] + '　', [m[2] + '円', 'tax']]; }).concat([[['大盛り +100円', 'big']]]),
          keys: { tax: ['税込 zeikomi', 'blue', 'Prices include tax: what you see is what you pay.'],
            big: ['大盛り ōmori', 'amber', 'A large portion, here for 100 yen more.'] },
          on: ['tax', 'big'] } },
      { at: ['# Ordering', 'すみません！ = to call staff (or press the bell)', '〜をください = please give me ~'], head: ['注文', 'chūmon', 'ordering'],
        say: 'Call the staff with <b>すみません！</b> (many tables have a bell instead). Then name the dish + number + <b>ください</b>. Staff repeat the order back to check.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません！', 'sumimasen!', 'Excuse me!']],
          [1, ['はい、ご注文をどうぞ。', 'hai, go-chūmon o dōzo.', 'Yes, go ahead and order.']],
          [0, ['醤油ラーメンを一つと餃子を一つください。', 'shōyu rāmen o hitotsu to gyōza o hitotsu kudasai.', 'One soy-sauce ramen and one gyoza, please.']],
          [1, ['醤油ラーメンお一つ、餃子お一つですね。', 'shōyu rāmen o-hitotsu, gyōza o-hitotsu desu ne.', 'One soy ramen, one gyoza, right?']]] } },
      { at: ['# Counting dishes and drinks', '一つ 二つ 三つ 四つ (hitotsu … yottsu)'], head: ['物の数え方', 'mono no kazoekata', 'counting things'],
        say: 'Dishes and drinks can all be counted with the general counter <b>〜つ</b>. Put it after the item: <b>ビールを二つ</b>.',
        v: 'cards', d: { cols: 4, items: [
          { h: '1', t: 'green', big: '一つ', s: ['餃子を一つ', 'gyōza o hitotsu', 'one gyoza'] },
          { h: '2', t: 'green', big: '二つ', s: ['ビールを二つ', 'bīru o futatsu', 'two beers'] },
          { h: '3', t: 'green', big: '三つ', s: ['ライスを三つ', 'raisu o mittsu', 'three rice'] },
          { h: '4', t: 'green', big: '四つ', s: ['コーラを四つ', 'kōra o yottsu', 'four colas'] }],
          note: 'Order: <b>item を number ください</b>. Join two items with <b>と</b>.' } },
      { at: ['〜をください = please give me ~', '〜にします = I’ll have ~ (when choosing)', 'おすすめは何ですか = what do you recommend?'], head: ['注文の言い方', 'chūmon no iikata', 'ways to order'],
        say: 'Three ways to order. <b>〜をください</b> is the basic one; <b>〜にします</b> means “I’ll go with ~” after choosing; <b>〜をお願いします</b> is a little softer.',
        v: 'rows', d: { cols: ['pattern', 'example', 'when'], ct: ['purple', 'blue', 'gray'], w: '170px 1fr 220px', rows: [
          [['〜をください', 'o kudasai'], ['餃子をください。', 'gyōza o kudasai.'], ['the basic request', 'always fine']],
          [['〜にします', 'ni shimasu'], ['味噌ラーメンにします。', 'miso rāmen ni shimasu.'], ['after choosing', 'I’ll go with ~']],
          [['〜をお願いします', 'o onegai shimasu'], ['生ビールをお願いします。', 'nama bīru o onegai shimasu.'], ['a little softer', 'good everywhere']]],
          note: 'Stuck? Point at the menu and say <b>これをください</b> (this one, please).' } },
      { at: ['おすすめは何ですか = what do you recommend?', '〜にします = I’ll have ~ (when choosing)'], head: ['おすすめ', 'osusume', 'the recommendation'],
        say: 'Not sure what to get? Ask <b>おすすめは何ですか</b>. Then choose with <b>それにします</b>: “I’ll have that.”',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['おすすめは何ですか。', 'osusume wa nan desu ka.', 'What do you recommend?']],
          [1, ['味噌ラーメンが人気ですよ。', 'miso rāmen ga ninki desu yo.', 'The miso ramen is popular.'], 'hap'],
          [0, ['じゃあ、それにします。生ビールも一つください。', 'jā, sore ni shimasu. nama bīru mo hitotsu kudasai.', 'Then I’ll have that. And one draft beer, too.']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'Certainly.']]] } },
      { at: ['# Paying', 'お会計お願いします = the bill, please', 'Pay at the register (レジ) by the door'], head: ['お会計', 'o-kaikei', 'the bill'],
        say: 'The bill adds up the four items: <b>2,800円</b>, tax included. In most casual places you take the slip to the <b>register</b> by the door.',
        v: 'bill', d: { title: 'お会計 · 2名',
          rows: RS_ORDER.map(function (n) { return [n, rsPrice(n)]; }), total: ['合計（税込）', RS_TOTAL],
          side: { h: 'at the register · レジで', t: 'blue', s: ['お会計お願いします。', 'o-kaikei onegai shimasu.', 'The bill, please.'],
            chips: ['レジ = register', '伝票 = order slip'] },
          note: 'No tipping in Japan: the price on the bill is the full price.' } },
      { at: ['カードは使えますか = can I pay by card?', 'ごちそうさまでした = thanks for the meal'], head: ['支払いと帰り', 'shiharai to kaeri', 'paying and leaving'], wait: 5200,
        say: 'Check the payment before you hand it over: <b>カードは使えますか</b>. On your way out, <b>ごちそうさまでした</b> thanks the staff for the meal.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, [yen(RS_TOTAL) + 'でございます。', 'nisen happyaku-en de gozaimasu.', 'That will be 2,800 yen.']],
          [0, ['カードは使えますか。', 'kādo wa tsukaemasu ka.', 'Can I pay by card?']],
          [1, ['はい、使えます。', 'hai, tsukaemasu.', 'Yes, you can.']],
          [0, ['ごちそうさまでした。', 'gochisōsama deshita.', 'Thank you for the meal.'], 'hap']] } }
    ]
  }));

  /* ======================= 2. Shops and the convenience store ======================= */
  var SH_PRICE = 3300;
  var shCode = [
    '# In a shop · お店で',
    'いらっしゃいませ = welcome (no reply needed)',
    '見ているだけです = I’m just looking',
    'これはいくらですか = how much is this?',
    '〜はありますか = do you have ~?',
    '',
    '# これ・それ・あれ',
    'これ = near me · それ = near you',
    'あれ = over there · どれ = which one?',
    '',
    '# Size and colour',
    'もう少し大きいのはありますか = a bigger one?',
    'ほかの色はありますか = other colours?',
    '試着してもいいですか = may I try it on?',
    '',
    '# At the convenience store register',
    '袋はご利用ですか = do you need a bag?',
    '温めますか = shall I heat it up?',
    'ポイントカードはお持ちですか = point card?',
    '',
    '# Clear short answers',
    'はい、お願いします = yes, please',
    'いいえ、大丈夫です = no, thank you'
  ];
  S.push(lesson({
    level: 'core', key: 'c2', id: 'cs-shopping', title: 'Shops and the Convenience Store', pillar: 'Shopping', file: 'cs-shopping.md',
    tag: 'Ask the price, point with <b>これ・それ・あれ</b>, ask for another size, and answer the four quick questions at a <b>convenience store</b> register.',
    moral: 'Point with これ・それ・あれ; answer with はい、お願いします or いいえ、大丈夫です',
    code: shCode,
    cast: [['Sam', 'you', 'blue'], ['Staff', 'shop', 'amber', 1]],
    steps: [
      { at: ['# In a shop · お店で', 'いらっしゃいませ = welcome (no reply needed)', '見ているだけです = I’m just looking'], head: ['お店に入る', 'omise ni hairu', 'entering a shop'],
        say: 'Staff call out <b>いらっしゃいませ</b>: a welcome, not a question. If someone offers help and you are only browsing, say <b>見ているだけです</b>.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['いらっしゃいませ。何かお探しですか。', 'irasshaimase. nani ka o-sagashi desu ka.', 'Welcome. Are you looking for something?']],
          [0, ['いえ、見ているだけです。', 'ie, mite iru dake desu.', 'No, I’m just looking.']],
          [1, ['どうぞ、ごゆっくり。', 'dōzo, goyukkuri.', 'Please take your time.'], 'hap']] } },
      { at: ['# これ・それ・あれ', 'これ = near me · それ = near you', 'あれ = over there · どれ = which one?'], head: ['これ・それ・あれ', 'kore · sore · are', 'this · that · that over there'],
        say: 'Japanese points by <b>distance</b>: これ near the speaker, それ near the listener, あれ far from both, and どれ asks “which one?”.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'near me', t: 'blue', big: 'これ', s: ['これはいくらですか。', 'kore wa ikura desu ka.', 'How much is this?'] },
          { h: 'near you', t: 'green', big: 'それ', s: ['それを見せてください。', 'sore o misete kudasai.', 'Please show me that.'] },
          { h: 'over there', t: 'amber', big: 'あれ', s: ['あれは何ですか。', 'are wa nan desu ka.', 'What is that over there?'] },
          { h: 'which?', t: 'purple', big: 'どれ', s: ['どれがいいですか。', 'dore ga ii desu ka.', 'Which one is good?'] }],
          note: 'The shop assistant uses the same words from <b>their</b> side: your これ is their それ.' } },
      { at: ['これはいくらですか = how much is this?', '〜はありますか = do you have ~?'], head: ['値段を聞く', 'nedan o kiku', 'asking the price'],
        say: 'Hold the item and ask <b>これはいくらですか</b>. To buy, say <b>これをください</b>. To ask for something you cannot see, use <b>〜はありますか</b>.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、これはいくらですか。', 'sumimasen, kore wa ikura desu ka.', 'Excuse me, how much is this?']],
          [1, ['そちらは' + yen(SH_PRICE) + 'です。', 'sochira wa sanzen sanbyaku-en desu.', 'That one is 3,300 yen.']],
          [0, ['じゃあ、これをください。黒いのはありますか。', 'jā, kore o kudasai. kuroi no wa arimasu ka.', 'I’ll take it then. Do you have a black one?']],
          [1, ['はい、ございます。', 'hai, gozaimasu.', 'Yes, we do.'], 'hap']] } },
      { at: ['# Size and colour', 'もう少し大きいのはありますか = a bigger one?', 'ほかの色はありますか = other colours?', '試着してもいいですか = may I try it on?'], head: ['サイズと色', 'saizu to iro', 'size and colour'],
        say: 'After an adjective, <b>の</b> stands for “one”: 大きいの = a bigger one. <b>〜てもいいですか</b> asks permission, as in trying clothes on.',
        v: 'rows', d: { cols: ['you want', 'say', 'meaning'], ct: ['gray', 'blue', 'green'], w: '170px 1fr 220px', rows: [
          ['bigger', ['もう少し大きいのはありますか。', 'mō sukoshi ōkii no wa arimasu ka.'], 'a bit bigger one?'],
          ['smaller', ['もう少し小さいのはありますか。', 'mō sukoshi chiisai no wa arimasu ka.'], 'a bit smaller one?'],
          ['another colour', ['ほかの色はありますか。', 'hoka no iro wa arimasu ka.'], 'other colours?'],
          ['try it on', ['試着してもいいですか。', 'shichaku shite mo ii desu ka.'], 'may I try it on?']],
          note: 'Clothes sizes are often S · M · L, said <b>エス・エム・エル</b>.' } },
      { at: ['# At the convenience store register', '袋はご利用ですか = do you need a bag?', '温めますか = shall I heat it up?', 'ポイントカードはお持ちですか = point card?'], head: ['コンビニのレジ', 'konbini no reji', 'the convenience store register'],
        say: 'At a convenience store register the same few questions come every time, in much the same order. Learn them once and every visit is easy.',
        v: 'path', d: { who: 0, on: 1, from: 0, items: [
          ['商品を置く', 'shōhin o oku', 'put items down', 'gray'], ['ポイントカード', 'pointo kādo', 'point card?', 'blue'],
          ['温め', 'atatame', 'heat it up?', 'amber'], ['袋', 'fukuro', 'a bag?', 'green'], ['支払い', 'shiharai', 'pay', 'purple']],
          s: ['ポイントカードはお持ちですか。', 'pointo kādo wa o-mochi desu ka.', 'Do you have a point card?'] } },
      { at: ['温めますか = shall I heat it up?', '袋はご利用ですか = do you need a bag?', '# Clear short answers', 'はい、お願いします = yes, please', 'いいえ、大丈夫です = no, thank you'], head: ['答え方', 'kotaekata', 'answering'],
        say: 'Answer with two set phrases: <b>はい、お願いします</b> (yes, please) and <b>いいえ、大丈夫です</b> (no, thank you). Plastic bags cost a small fee in Japan, so the bag question is common.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['お弁当は温めますか。', 'o-bentō wa atatamemasu ka.', 'Shall I heat up the bento?']],
          [0, ['はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.']],
          [1, ['袋はご利用ですか。', 'fukuro wa go-riyō desu ka.', 'Do you need a bag?']],
          [0, ['いいえ、大丈夫です。', 'iie, daijōbu desu.', 'No, thank you.'], 'hap']] } },
      { at: ['ポイントカードはお持ちですか = point card?'], head: ['支払い', 'shiharai', 'paying'],
        say: 'Last comes payment. Staff often ask how you will pay; name it with <b>〜で</b>: カードで, 現金で, or a phone app.',
        v: 'path', d: { who: 0, on: 4, from: 1, items: [
          ['商品を置く', 'shōhin o oku', 'put items down', 'gray'], ['ポイントカード', 'pointo kādo', 'point card?', 'blue'],
          ['温め', 'atatame', 'heat it up?', 'amber'], ['袋', 'fukuro', 'a bag?', 'green'], ['支払い', 'shiharai', 'pay', 'purple']],
          s: ['カードでお願いします。', 'kādo de onegai shimasu.', 'By card, please.'], note: '現金で = in cash · 〜で = by means of ~' } },
      { at: ['いいえ、大丈夫です = no, thank you', 'もう少し大きいのはありますか = a bigger one?', 'あれ = over there · どれ = which one?'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5200,
        say: 'Three slips learners make: an unclear <b>大丈夫</b>, a missing <b>の</b> after an adjective, and これ for something far away.',
        v: 'pairs', d: { items: [
          [['大丈夫です。', 'daijōbu desu.', '“Fine.” (yes or no?)'], ['いいえ、大丈夫です。', 'iie, daijōbu desu.', 'No, thank you.'], '大丈夫 alone can sound like yes <b>or</b> no: start with <b>いいえ</b> to be clear.'],
          [['赤いはありますか。', 'akai wa arimasu ka.', '(missing word)'], ['赤いのはありますか。', 'akai no wa arimasu ka.', 'Do you have a red one?'], 'An adjective cannot stand alone as a thing: add <b>の</b> (“one”).'],
          [['これはいくらですか。', 'kore wa ikura desu ka.', '(about a bag high on the wall)'], ['あれはいくらですか。', 'are wa ikura desu ka.', 'How much is that one over there?'], 'Far from you and the staff: <b>あれ</b>.']] } },
      { at: ['これはいくらですか = how much is this?', '袋はご利用ですか = do you need a bag?', 'もう少し大きいのはありますか = a bigger one?'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['これは', 'いくら', 'ですか。', 'kore wa ___ desu ka.', 'How much is this?'],
          ['袋はご', '利用', 'ですか。', 'fukuro wa go-___ desu ka.', 'Do you need a bag?'],
          ['もう少し大きい', 'の', 'はありますか。', 'mō sukoshi ōkii ___ wa arimasu ka.', 'Do you have a slightly bigger one?']] } }
    ]
  }));

  /* ======================= 3. At the station ======================= */
  /* a fictional line: departure board rows [time, type, destination, platform] */
  var ST_DEP = [['10:02', '各駅停車', '港中央', '1'], ['10:05', '快速', '港中央', '2'], ['10:09', '各駅停車', '北山', '3'], ['10:15', '特急', '北山', '4']];
  if (ST_DEP.filter(function (r) { return r[2] === '港中央'; }).length !== 2) fail('cs-station', 'board data');
  var stCode = [
    '# At the station · 駅で',
    '切符 = ticket · ICカード = IC card',
    '改札 = ticket gate · 〜番線 = platform no.',
    '乗り換え = transfer · 出口 = exit',
    '',
    '# Asking the way',
    '〜に行きたいんですが = I’d like to go to ~',
    '〜行きは何番線ですか = which platform for ~?',
    'この電車は〜に止まりますか = does it stop at ~?',
    'どこで乗り換えますか = where do I change?',
    '',
    '# Train types (fewest stops last)',
    '各駅停車 / 普通 = stops at every station',
    '快速 = rapid · 急行 = express',
    '特急 = limited express (often extra fee)',
    '',
    '# Announcements',
    'まもなく = shortly · 参ります = is arriving',
    '黄色い線の内側 = behind the yellow line'
  ];
  var stPath = [['ICカード', 'IC kādo', 'tap or charge', 'blue'], ['改札', 'kaisatsu', 'ticket gate', 'purple'], ['ホーム', 'hōmu', 'platform', 'amber'],
    ['乗り換え', 'norikae', 'transfer', 'green'], ['出口', 'deguchi', 'exit', 'gray']];
  S.push(lesson({
    level: 'core', key: 'c3', id: 'cs-station', title: 'At the Station', pillar: 'Station', file: 'cs-station.md',
    tag: 'Find the right <b>platform</b>, read a departure board, tell <b>train types</b> apart and catch the key words of an announcement.',
    moral: 'Ask 〜に行きたいんですが; check the platform (番線) and the train type before you board',
    code: stCode,
    cast: [['Sam', 'you', 'blue'], ['Staff', 'station', 'purple', 1]],
    steps: [
      { at: ['# At the station · 駅で', '切符 = ticket · ICカード = IC card', '改札 = ticket gate · 〜番線 = platform no.', '乗り換え = transfer · 出口 = exit'], head: ['駅のことば', 'eki no kotoba', 'station words'],
        say: 'Four words get you through any station: <b>切符</b> or an <b>ICカード</b> to ride, the <b>改札</b> gate, and the platform number <b>〜番線</b>.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'ticket', t: 'blue', big: '切符', s: ['切符を買います。', 'kippu o kaimasu.', 'I buy a ticket.'] },
          { h: 'IC card', t: 'green', big: 'ICカード', s: ['ICカードをチャージします。', 'IC kādo o chāji shimasu.', 'I top up my IC card.'] },
          { h: 'ticket gate', t: 'purple', big: '改札', s: ['改札を通ります。', 'kaisatsu o tōrimasu.', 'I go through the gate.'] },
          { h: 'platform', t: 'amber', big: '3番線', s: ['3番線です。', 'sanbansen desu.', 'It’s platform 3.'] }] } },
      { at: ['切符 = ticket · ICカード = IC card', '改札 = ticket gate · 〜番線 = platform no.', '乗り換え = transfer · 出口 = exit'], head: ['駅の流れ', 'eki no nagare', 'a trip through the station'],
        say: 'A trip has five stages: tap your card at the <b>gate</b>, find the <b>platform</b>, ride, maybe <b>transfer</b>, and leave by the right <b>exit</b>.',
        v: 'path', d: { who: 0, on: 2, from: 0, items: stPath, s: ['ホームはどこですか。', 'hōmu wa doko desu ka.', 'Where is the platform?'] } },
      { at: ['# Asking the way', '〜に行きたいんですが = I’d like to go to ~', '〜行きは何番線ですか = which platform for ~?', 'この電車は〜に止まりますか = does it stop at ~?'], head: ['道を聞く', 'michi o kiku', 'asking the way'],
        say: 'Open with <b>〜に行きたいんですが</b>: the soft ending んですが invites help. Then ask the platform, and check the train stops where you need.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、港中央に行きたいんですが。', 'sumimasen, Minato-chūō ni ikitai n desu ga.', 'Excuse me, I’d like to go to Minato-Chuo.']],
          [1, ['港中央行きは2番線です。', 'Minato-chūō-yuki wa nibansen desu.', 'Trains for Minato-Chuo leave from platform 2.']],
          [0, ['快速は桜台に止まりますか。', 'kaisoku wa Sakuradai ni tomarimasu ka.', 'Does the rapid train stop at Sakuradai?']],
          [1, ['いいえ、各駅停車に乗ってください。', 'iie, kakuekiteisha ni notte kudasai.', 'No, please take the local train.']]] } },
      { at: ['〜行きは何番線ですか = which platform for ~?'], head: ['発車案内', 'hassha annai', 'the departure board'],
        say: 'A departure board lists <b>time</b>, <b>train type</b>, <b>destination</b> (〜行き) and <b>platform</b>. Two trains go to 港中央: a local and a rapid.',
        v: 'board', d: { title: 'みどり線 · 発車案内',
          lines: ST_DEP.map(function (r) {
            return [[r[0], 'time'], '　', [r[1], 'type'], '　', [r[2] + '行き', r[2] === '港中央' ? 'dest' : 'other'], '　', [r[3] + '番線', 'plat']];
          }),
          keys: { time: ['時刻 jikoku', 'gray', 'departure time'], type: ['種別 shubetsu', 'amber', 'train type: local, rapid, limited express'],
            dest: ['〜行き -yuki', 'blue', 'bound for: 港中央行き = for Minato-Chuo'], other: ['〜行き', 'gray', 'another destination'],
            plat: ['番線 bansen', 'purple', 'the platform to go to'] },
          on: ['type', 'dest', 'plat'], small: true } },
      { at: ['# Train types (fewest stops last)', '各駅停車 / 普通 = stops at every station', '快速 = rapid · 急行 = express', '特急 = limited express (often extra fee)'], head: ['電車の種類', 'densha no shurui', 'train types'],
        say: 'Faster trains skip stations. <b>各駅停車</b> stops everywhere; <b>快速</b> and <b>急行</b> skip some; <b>特急</b> skips most and often needs an extra ticket.',
        v: 'rows', d: { cols: ['type', 'stops', 'extra fee?'], ct: ['purple', 'blue', 'gray'], w: '1fr 1fr 170px', rows: [
          [['各駅停車 · 普通', 'kakuekiteisha · futsū'], ['every station', 'slowest, never wrong'], 'no'],
          [['快速', 'kaisoku'], ['skips some', 'rapid'], 'usually no'],
          [['急行', 'kyūkō'], ['skips more', 'express'], 'usually no'],
          [['特急', 'tokkyū'], ['main stations only', 'limited express'], ['often yes', 'check the line']]],
          note: 'The names and stops differ by railway company: always check the line map.' } },
      { at: ['どこで乗り換えますか = where do I change?', '乗り換え = transfer · 出口 = exit'], head: ['乗り換え', 'norikae', 'transfers'],
        say: 'For a transfer ask <b>どこで乗り換えますか</b>. Staff answer with <b>〜で〜に乗り換えてください</b>: change at ~ to ~.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['青葉公園まで、どこで乗り換えますか。', 'Aoba-kōen made, doko de norikaemasu ka.', 'Where do I change for Aoba-Koen?']],
          [1, ['緑町で地下鉄に乗り換えてください。', 'Midorichō de chikatetsu ni norikaete kudasai.', 'Change to the subway at Midoricho.']],
          [0, ['地下鉄は何番線ですか。', 'chikatetsu wa nanbansen desu ka.', 'Which platform is the subway?']],
          [1, ['5番線です。', 'gobansen desu.', 'Platform 5.'], 'hap']] } },
      { at: ['# Announcements', 'まもなく = shortly · 参ります = is arriving', '黄色い線の内側 = behind the yellow line'], head: ['アナウンス', 'anaunsu', 'announcements'],
        say: 'Announcements are fast but follow a pattern. Catch four parts: <b>まもなく</b>, the <b>platform</b>, the <b>train type + destination</b>, and the safety line.',
        v: 'board', d: { title: 'ホームのアナウンス',
          lines: [[['まもなく', 'soon'], '、', ['2番線', 'plat'], 'に'], [['快速 港中央行き', 'train'], 'が参ります。'], [['黄色い線の内側', 'line'], 'まで'], ['お下がりください。']],
          keys: { soon: ['まもなく mamonaku', 'red', 'shortly: the train is about to arrive'], plat: ['2番線 nibansen', 'purple', 'on platform 2'],
            train: ['快速 港中央行き', 'blue', 'the rapid train for Minato-Chuo'], line: ['黄色い線の内側', 'amber', 'please stand behind the yellow line'] },
          on: ['soon', 'plat', 'train', 'line'] } },
      { at: ['〜に行きたいんですが = I’d like to go to ~', 'この電車は〜に止まりますか = does it stop at ~?'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5200,
        say: 'Station staff help everyone all day: a soft opening and a full question get you a clear answer faster.',
        v: 'pairs', d: { items: [
          [['港中央、何番線？', 'Minato-chūō, nanbansen?', '(very blunt)'], ['港中央に行きたいんですが、何番線ですか。', 'Minato-chūō ni ikitai n desu ga, nanbansen desu ka.', 'I’d like to go to Minato-Chuo; which platform?'], 'With staff, use です・ます and open with <b>〜んですが</b>.'],
          [['この電車、桜台？', 'kono densha, Sakuradai?', '(unclear: goes to? stops at?)'], ['この電車は桜台に止まりますか。', 'kono densha wa Sakuradai ni tomarimasu ka.', 'Does this train stop at Sakuradai?'], '<b>止まりますか</b> checks the stop, the key worry with rapid trains.'],
          [['出口はどこ？', 'deguchi wa doko?', '(which one? stations have many)'], ['東口はどちらですか。', 'higashiguchi wa dochira desu ka.', 'Which way is the east exit?'], 'Big stations have several exits: name it (<b>東口</b> east, <b>西口</b> west).']] } },
      { at: ['〜行きは何番線ですか = which platform for ~?', 'どこで乗り換えますか = where do I change?', 'まもなく = shortly · 参ります = is arriving'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['港中央行きは何', '番線', 'ですか。', 'Minato-chūō-yuki wa nan ___ desu ka.', 'Which platform for Minato-Chuo?'],
          ['緑町で地下鉄に', '乗り換えて', 'ください。', 'Midorichō de chikatetsu ni ___ kudasai.', 'Please change to the subway at Midoricho.'],
          ['', 'まもなく', '、2番線に電車が参ります。', '___, nibansen ni densha ga mairimasu.', 'A train is arriving shortly on platform 2.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cs-restaurant': {
      facts: [['いらっしゃいませ', 'Shop welcome; customers do not reply'], ['何名様', 'Polite “how many people”; answer 〜人です'],
        ['税込 / 税抜', 'Tax included / before tax; shops must show the tax-included total'], ['お会計 / お勘定', 'The bill; お勘定 is more old-fashioned'],
        ['ごちそうさまでした', 'Said after eating, also to staff as you leave']],
      pitfalls: ['Saying 二人 as “ni-nin”: one and two people are irregular (hitori, futari).', 'Leaving a tip: tipping is not part of Japanese restaurant culture and can confuse staff.',
        'Waiting at the table for the bill in a casual place: often you take the slip to the register yourself.'],
      uses: ['Ordering in ramen shops, family restaurants and izakaya.', 'Ticket-machine shops: choose and pay first, then hand the ticket to staff.'],
      interview: [{ q: 'How do you order two of something politely?', a: 'Item + を + 二つ + ください or お願いします: 餃子を二つお願いします.' },
        { q: 'What is the difference between 〜をください and 〜にします?', a: 'をください is a request; にします announces your choice after deciding, “I’ll go with ~”.' }]
    },
    'cs-shopping': {
      facts: [['これ・それ・あれ・どれ', 'Near me · near you · far from both · which'], ['〜の (one)', 'Replaces a noun after an adjective: 大きいの = a big one'],
        ['〜てもいいですか', 'Asks permission: 試着してもいいですか'], ['レジ袋', 'Plastic bags have carried a charge in Japan since 2020']],
      pitfalls: ['A bare 大丈夫です: it can mean yes or no; start with はい or いいえ.', 'Replying to いらっしゃいませ: a nod or nothing is normal.',
        'Mixing up これ and それ when the staff member is holding the item: it is near them, so それ.'],
      uses: ['Clothes shops, electronics stores, drugstores and convenience stores.', 'Asking for a size or colour that is not on the shelf.'],
      interview: [{ q: 'How do you decline a bag at a convenience store?', a: 'いいえ、大丈夫です (or 袋はいりません). A clear いいえ first avoids confusion.' }]
    },
    'cs-station': {
      facts: [['〜番線', 'Platform number: 2番線 = platform 2'], ['〜行き', 'Bound for: 港中央行き = for Minato-Chuo'],
        ['各駅停車 / 快速 / 急行 / 特急', 'Every stop → fewer stops; 特急 often needs an extra ticket'], ['ICカード', 'Rechargeable card for trains, buses and many shops']],
      pitfalls: ['Boarding a rapid train that skips your station: check 止まりますか first.', 'Taking any exit at a big station: exits can be far apart, so check 東口・西口 or the exit number.',
        'Assuming train type names mean the same thing on every railway: they differ by company.'],
      uses: ['Commuting, going to a client office, finding transfers in a hurry.', 'Understanding platform announcements when the screen is hard to read.'],
      interview: [{ q: 'How do you ask which platform a train leaves from?', a: '〜行きは何番線ですか, or open softly: 〜に行きたいんですが、何番線ですか.' }]
    }
  });
})();
