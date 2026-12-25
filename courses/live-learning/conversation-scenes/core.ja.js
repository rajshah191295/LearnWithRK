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
    '# レストランで · レストランで',
    '店員：いらっしゃいませ。何名様ですか。',
    'あなた：二人です。（hitori · futari · sannin）',
    '店員：こちらへどうぞ。 ＝ 席へ案内する',
    '',
    '# 注文する',
    'すみません！ ＝ 店員を呼ぶ（呼び出しボタンでも）',
    '〜をください ＝ 〜がほしい',
    '〜にします ＝ 選んで決めたとき',
    'おすすめは何ですか ＝ おすすめを聞く',
    '',
    '# 料理と飲み物の数え方',
    '一つ 二つ 三つ 四つ（hitotsu … yottsu）',
    '',
    '# メニューと値段',
    '税込 ＝ 税金を含む · 大盛り ＝ 量が多い',
    '',
    '# 支払い',
    'お会計お願いします ＝ 支払いをしたい',
    '入口近くのレジで払う',
    'カードは使えますか ＝ カード払いができるか',
    'ごちそうさまでした ＝ 食事のお礼'
  ];
  S.push(lesson({
    level: 'core', key: 'c1', id: 'cs-restaurant', title: 'レストランで注文する', pillar: 'レストラン', file: 'cs-restaurant.md',
    tag: '入口からレジまで：<b>人数</b>を伝え、〜をくださいで<b>注文</b>し、料理を数え、<b>お会計</b>を頼みます。',
    moral: '人数 → をくださいで注文 → お会計お願いします → ごちそうさまでした',
    code: rsCode,
    cast: [['Sam', 'あなた', 'blue'], ['店員', 'レストラン', 'green', 1]],
    steps: [
      { at: ['# レストランで · レストランで', '店員：いらっしゃいませ。何名様ですか。', 'あなた：二人です。（hitori · futari · sannin）', '店員：こちらへどうぞ。 ＝ 席へ案内する'],
        head: ['入店', 'nyūten', '入店'],
        say: '店員は<b>いらっしゃいませ</b>（返事は不要）とあいさつし、<b>何名様ですか</b>と人数を聞きます。数で答えましょう。',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['いらっしゃいませ！何名様ですか。', 'irasshaimase! nanmei-sama desu ka.', 'いらっしゃいませ！何名様ですか。']],
          [0, ['二人です。', 'futari desu.', '二人です。']],
          [1, ['こちらへどうぞ。', 'kochira e dōzo.', 'こちらへどうぞ。'], 'hap']] } },
      { at: ['あなた：二人です。（hitori · futari · sannin）'], head: ['人の数え方', 'hito no kazoekata', '人の数え方'],
        say: '人は<b>人</b>で数えます。一人と二人は特別な読み方：<b>一人 hitori</b>、<b>二人 futari</b>。三人からは規則的：三人 sannin。',
        v: 'cards', d: { cols: 4, items: [
          { h: '1人', t: 'red', big: '一人', s: ['一人です。', 'hitori desu.', '一人です。'], n: '特別な読み方' },
          { h: '2人', t: 'red', big: '二人', s: ['二人です。', 'futari desu.', '二人です。'], n: '特別な読み方' },
          { h: '3人', t: 'blue', big: '三人', s: ['三人です。', 'sannin desu.', '三人です。'], n: '数＋nin' },
          { h: '4人', t: 'blue', big: '四人', s: ['四人です。', 'yonin desu.', '四人です。'], n: 'yo-nin（shi-ninではない）' }],
          note: '店員は丁寧に<b>何名様</b>（nanmei-sama）と言います。答えは<b>〜人です</b>で十分です。' } },
      { at: ['# メニューと値段', '税込 ＝ 税金を含む · 大盛り ＝ 量が多い'], head: ['メニュー', 'menyū', 'メニュー'],
        say: '日本のメニューは<b>税込</b>価格の表示が必要なので、見た金額がそのまま支払額です。<b>大盛り</b>などは少し高くなります。',
        v: 'board', d: { title: 'ラーメン みどり屋 · メニュー',
          lines: RS_MENU.map(function (m) { return [m[0] + '　', [m[2] + '円', 'tax']]; }).concat([[['大盛り +100円', 'big']]]),
          keys: { tax: ['税込 zeikomi', 'blue', '税込価格：見た金額がそのまま支払額。'],
            big: ['大盛り ōmori', 'amber', '量が多い。ここでは100円増し。'] },
          on: ['tax', 'big'] } },
      { at: ['# 注文する', 'すみません！ ＝ 店員を呼ぶ（呼び出しボタンでも）', '〜をください ＝ 〜がほしい'], head: ['注文', 'chūmon', '注文'],
        say: '<b>すみません！</b>で店員を呼びます（呼び出しボタンがあるテーブルも多いです）。料理名＋数＋<b>ください</b>。店員は確認のため注文を繰り返します。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません！', 'sumimasen!', 'すみません！']],
          [1, ['はい、ご注文をどうぞ。', 'hai, go-chūmon o dōzo.', 'はい、ご注文をどうぞ。']],
          [0, ['醤油ラーメンを一つと餃子を一つください。', 'shōyu rāmen o hitotsu to gyōza o hitotsu kudasai.', '醤油ラーメンを一つと餃子を一つください。']],
          [1, ['醤油ラーメンお一つ、餃子お一つですね。', 'shōyu rāmen o-hitotsu, gyōza o-hitotsu desu ne.', '醤油ラーメンお一つ、餃子お一つですね。']]] } },
      { at: ['# 料理と飲み物の数え方', '一つ 二つ 三つ 四つ（hitotsu … yottsu）'], head: ['物の数え方', 'mono no kazoekata', '物の数え方'],
        say: '料理も飲み物も、一般的な助数詞<b>〜つ</b>で数えられます。品物のあとに置きます：<b>ビールを二つ</b>。',
        v: 'cards', d: { cols: 4, items: [
          { h: '1', t: 'green', big: '一つ', s: ['餃子を一つ', 'gyōza o hitotsu', '餃子一つ'] },
          { h: '2', t: 'green', big: '二つ', s: ['ビールを二つ', 'bīru o futatsu', 'ビール二つ'] },
          { h: '3', t: 'green', big: '三つ', s: ['ライスを三つ', 'raisu o mittsu', 'ライス三つ'] },
          { h: '4', t: 'green', big: '四つ', s: ['コーラを四つ', 'kōra o yottsu', 'コーラ四つ'] }],
          note: '注文の形：<b>品物 を 数 ください</b>。二つの品物は<b>と</b>でつなぎます。' } },
      { at: ['〜をください ＝ 〜がほしい', '〜にします ＝ 選んで決めたとき', 'おすすめは何ですか ＝ おすすめを聞く'], head: ['注文の言い方', 'chūmon no iikata', '注文の言い方'],
        say: '注文の言い方は三つ。<b>〜をください</b>が基本、<b>〜にします</b>は選んだあとの「〜にします」、<b>〜をお願いします</b>は少しやわらかい言い方です。',
        v: 'rows', d: { cols: ['言い方', '例', '場面'], ct: ['purple', 'blue', 'gray'], w: '170px 1fr 220px', rows: [
          [['〜をください', 'o kudasai'], ['餃子をください。', 'gyōza o kudasai.'], ['基本のお願い', 'いつでも使える']],
          [['〜にします', 'ni shimasu'], ['味噌ラーメンにします。', 'miso rāmen ni shimasu.'], ['選んだあと', '〜に決める']],
          [['〜をお願いします', 'o onegai shimasu'], ['生ビールをお願いします。', 'nama bīru o onegai shimasu.'], ['少しやわらかい', 'どこでも使える']]],
          note: '困ったら、メニューを指さして<b>これをください</b>と言いましょう。' } },
      { at: ['おすすめは何ですか ＝ おすすめを聞く', '〜にします ＝ 選んで決めたとき'], head: ['おすすめ', 'osusume', 'おすすめ'],
        say: '迷ったら<b>おすすめは何ですか</b>と聞きます。そして<b>それにします</b>で決めます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['おすすめは何ですか。', 'osusume wa nan desu ka.', 'おすすめは何ですか。']],
          [1, ['味噌ラーメンが人気ですよ。', 'miso rāmen ga ninki desu yo.', '味噌ラーメンが人気ですよ。'], 'hap'],
          [0, ['じゃあ、それにします。生ビールも一つください。', 'jā, sore ni shimasu. nama bīru mo hitotsu kudasai.', 'じゃあ、それにします。生ビールも一つください。']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'かしこまりました。']]] } },
      { at: ['# 支払い', 'お会計お願いします ＝ 支払いをしたい', '入口近くのレジで払う'], head: ['お会計', 'o-kaikei', 'お会計'],
        say: '四つの品物の合計は<b>2,800円</b>（税込）です。気軽な店では、たいてい伝票を入口近くの<b>レジ</b>に持っていきます。',
        v: 'bill', d: { title: 'お会計 · 2名',
          rows: RS_ORDER.map(function (n) { return [n, rsPrice(n)]; }), total: ['合計（税込）', RS_TOTAL],
          side: { h: 'レジで', t: 'blue', s: ['お会計お願いします。', 'o-kaikei onegai shimasu.', 'お会計お願いします。'],
            chips: ['レジ ＝ 会計をする場所', '伝票 ＝ 注文の紙'] },
          note: '日本にチップはありません。会計の金額がすべてです。' } },
      { at: ['カードは使えますか ＝ カード払いができるか', 'ごちそうさまでした ＝ 食事のお礼'], head: ['支払いと帰り', 'shiharai to kaeri', '支払いと帰り'], wait: 5200,
        say: '渡す前に支払い方法を確認します：<b>カードは使えますか</b>。帰るときは<b>ごちそうさまでした</b>で店員に食事のお礼を言います。',
        v: 'talk', d: { fresh: 4, lines: [
          [1, [yen(RS_TOTAL) + 'でございます。', 'nisen happyaku-en de gozaimasu.', '2,800円でございます。']],
          [0, ['カードは使えますか。', 'kādo wa tsukaemasu ka.', 'カードは使えますか。']],
          [1, ['はい、使えます。', 'hai, tsukaemasu.', 'はい、使えます。']],
          [0, ['ごちそうさまでした。', 'gochisōsama deshita.', 'ごちそうさまでした。'], 'hap']] } }
    ]
  }));

  /* ======================= 2. Shops and the convenience store ======================= */
  var SH_PRICE = 3300;
  var shCode = [
    '# お店で · お店で',
    'いらっしゃいませ ＝ 歓迎のあいさつ（返事は不要）',
    '見ているだけです ＝ 見ているだけ',
    'これはいくらですか ＝ 値段を聞く',
    '〜はありますか ＝ 在庫を聞く',
    '',
    '# これ・それ・あれ',
    'これ ＝ 自分の近く · それ ＝ 相手の近く',
    'あれ ＝ 遠く · どれ ＝ どの物か聞く',
    '',
    '# サイズと色',
    'もう少し大きいのはありますか ＝ 大きいサイズ',
    'ほかの色はありますか ＝ 色違い',
    '試着してもいいですか ＝ 試着の許可',
    '',
    '# コンビニのレジで',
    '袋はご利用ですか ＝ 袋がいるか',
    '温めますか ＝ 温めるか',
    'ポイントカードはお持ちですか ＝ ポイントカード',
    '',
    '# はっきり短く答える',
    'はい、お願いします ＝ はい',
    'いいえ、大丈夫です ＝ いいえ'
  ];
  S.push(lesson({
    level: 'core', key: 'c2', id: 'cs-shopping', title: 'お店とコンビニ', pillar: '買い物', file: 'cs-shopping.md',
    tag: '値段を聞き、<b>これ・それ・あれ</b>で指し、別のサイズを頼み、<b>コンビニ</b>のレジでよく聞かれる四つの質問に答えます。',
    moral: 'これ・それ・あれで指し、「はい、お願いします」か「いいえ、大丈夫です」で答える',
    code: shCode,
    cast: [['Sam', 'あなた', 'blue'], ['店員', '店', 'amber', 1]],
    steps: [
      { at: ['# お店で · お店で', 'いらっしゃいませ ＝ 歓迎のあいさつ（返事は不要）', '見ているだけです ＝ 見ているだけ'], head: ['お店に入る', 'omise ni hairu', 'お店に入る'],
        say: '店員は<b>いらっしゃいませ</b>と声をかけます。質問ではなく歓迎のあいさつです。見ているだけなら<b>見ているだけです</b>と言いましょう。',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['いらっしゃいませ。何かお探しですか。', 'irasshaimase. nani ka o-sagashi desu ka.', 'いらっしゃいませ。何かお探しですか。']],
          [0, ['いえ、見ているだけです。', 'ie, mite iru dake desu.', 'いえ、見ているだけです。']],
          [1, ['どうぞ、ごゆっくり。', 'dōzo, goyukkuri.', 'どうぞ、ごゆっくり。'], 'hap']] } },
      { at: ['# これ・それ・あれ', 'これ ＝ 自分の近く · それ ＝ 相手の近く', 'あれ ＝ 遠く · どれ ＝ どの物か聞く'], head: ['これ・それ・あれ', 'kore · sore · are', 'これ・それ・あれ'],
        say: '日本語は<b>距離</b>で指します。これは話し手の近く、それは聞き手の近く、あれは両方から遠い物、どれは「どの物？」と聞く言葉です。',
        v: 'cards', d: { cols: 4, items: [
          { h: '自分の近く', t: 'blue', big: 'これ', s: ['これはいくらですか。', 'kore wa ikura desu ka.', 'これはいくらですか。'] },
          { h: '相手の近く', t: 'green', big: 'それ', s: ['それを見せてください。', 'sore o misete kudasai.', 'それを見せてください。'] },
          { h: '遠く', t: 'amber', big: 'あれ', s: ['あれは何ですか。', 'are wa nan desu ka.', 'あれは何ですか。'] },
          { h: 'どれ？', t: 'purple', big: 'どれ', s: ['どれがいいですか。', 'dore ga ii desu ka.', 'どれがいいですか。'] }],
          note: '店員は<b>自分の</b>側から同じ言葉を使います。あなたの「これ」は店員の「それ」です。' } },
      { at: ['これはいくらですか ＝ 値段を聞く', '〜はありますか ＝ 在庫を聞く'], head: ['値段を聞く', 'nedan o kiku', '値段を聞く'],
        say: '品物を持って<b>これはいくらですか</b>と聞きます。買うときは<b>これをください</b>。見えない物は<b>〜はありますか</b>で聞きます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、これはいくらですか。', 'sumimasen, kore wa ikura desu ka.', 'すみません、これはいくらですか。']],
          [1, ['そちらは' + yen(SH_PRICE) + 'です。', 'sochira wa sanzen sanbyaku-en desu.', 'そちらは3,300円です。']],
          [0, ['じゃあ、これをください。黒いのはありますか。', 'jā, kore o kudasai. kuroi no wa arimasu ka.', 'じゃあ、これをください。黒いのはありますか。']],
          [1, ['はい、ございます。', 'hai, gozaimasu.', 'はい、ございます。'], 'hap']] } },
      { at: ['# サイズと色', 'もう少し大きいのはありますか ＝ 大きいサイズ', 'ほかの色はありますか ＝ 色違い', '試着してもいいですか ＝ 試着の許可'], head: ['サイズと色', 'saizu to iro', 'サイズと色'],
        say: '形容詞のあとの<b>の</b>は「物」の意味です：大きいの＝大きい物。<b>〜てもいいですか</b>は、試着などの許可を求めます。',
        v: 'rows', d: { cols: ['ほしい物', '言い方', '意味'], ct: ['gray', 'blue', 'green'], w: '170px 1fr 220px', rows: [
          ['大きい物', ['もう少し大きいのはありますか。', 'mō sukoshi ōkii no wa arimasu ka.'], 'もう少し大きい物は？'],
          ['小さい物', ['もう少し小さいのはありますか。', 'mō sukoshi chiisai no wa arimasu ka.'], 'もう少し小さい物は？'],
          ['色違い', ['ほかの色はありますか。', 'hoka no iro wa arimasu ka.'], 'ほかの色は？'],
          ['試着', ['試着してもいいですか。', 'shichaku shite mo ii desu ka.'], '試着していい？']],
          note: '服のサイズはS · M · Lが多く、<b>エス・エム・エル</b>と言います。' } },
      { at: ['# コンビニのレジで', '袋はご利用ですか ＝ 袋がいるか', '温めますか ＝ 温めるか', 'ポイントカードはお持ちですか ＝ ポイントカード'], head: ['コンビニのレジ', 'konbini no reji', 'コンビニのレジ'],
        say: 'コンビニのレジでは、毎回だいたい同じ順番で同じ質問をされます。一度覚えれば毎回かんたんです。',
        v: 'path', d: { who: 0, on: 1, from: 0, items: [
          ['商品を置く', 'shōhin o oku', '商品を置く', 'gray'], ['ポイントカード', 'pointo kādo', 'ポイントカードは？', 'blue'],
          ['温め', 'atatame', '温める？', 'amber'], ['袋', 'fukuro', '袋は？', 'green'], ['支払い', 'shiharai', '支払う', 'purple']],
          s: ['ポイントカードはお持ちですか。', 'pointo kādo wa o-mochi desu ka.', 'ポイントカードはお持ちですか。'] } },
      { at: ['温めますか ＝ 温めるか', '袋はご利用ですか ＝ 袋がいるか', '# はっきり短く答える', 'はい、お願いします ＝ はい', 'いいえ、大丈夫です ＝ いいえ'], head: ['答え方', 'kotaekata', '答え方'],
        say: '決まった二つの言い方で答えます：<b>はい、お願いします</b>と<b>いいえ、大丈夫です</b>。日本ではレジ袋が有料なので、袋の質問はよくあります。',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['お弁当は温めますか。', 'o-bentō wa atatamemasu ka.', 'お弁当は温めますか。']],
          [0, ['はい、お願いします。', 'hai, onegai shimasu.', 'はい、お願いします。']],
          [1, ['袋はご利用ですか。', 'fukuro wa go-riyō desu ka.', '袋はご利用ですか。']],
          [0, ['いいえ、大丈夫です。', 'iie, daijōbu desu.', 'いいえ、大丈夫です。'], 'hap']] } },
      { at: ['ポイントカードはお持ちですか ＝ ポイントカード'], head: ['支払い', 'shiharai', '支払い'],
        say: '最後は支払いです。支払い方法を聞かれたら<b>〜で</b>で答えます：カードで、現金で、スマホのアプリで。',
        v: 'path', d: { who: 0, on: 4, from: 1, items: [
          ['商品を置く', 'shōhin o oku', '商品を置く', 'gray'], ['ポイントカード', 'pointo kādo', 'ポイントカードは？', 'blue'],
          ['温め', 'atatame', '温める？', 'amber'], ['袋', 'fukuro', '袋は？', 'green'], ['支払い', 'shiharai', '支払う', 'purple']],
          s: ['カードでお願いします。', 'kādo de onegai shimasu.', 'カードでお願いします。'], note: '現金で ＝ お金で払う · 〜で ＝ 手段' } },
      { at: ['いいえ、大丈夫です ＝ いいえ', 'もう少し大きいのはありますか ＝ 大きいサイズ', 'あれ ＝ 遠く · どれ ＝ どの物か聞く'], head: ['よくある間違い', 'yoku aru machigai', 'よくある間違い'], wait: 5200,
        say: '学習者によくある三つのミス：あいまいな<b>大丈夫</b>、形容詞のあとの<b>の</b>の抜け、遠くの物に「これ」。',
        v: 'pairs', d: { items: [
          [['大丈夫です。', 'daijōbu desu.', '大丈夫です。'], ['いいえ、大丈夫です。', 'iie, daijōbu desu.', 'いいえ、大丈夫です。'], '「大丈夫」だけでは、はい<b>とも</b>いいえとも聞こえます。<b>いいえ</b>から始めるとはっきりします。'],
          [['赤いはありますか。', 'akai wa arimasu ka.', '赤いはありますか。'], ['赤いのはありますか。', 'akai no wa arimasu ka.', '赤いのはありますか。'], '形容詞だけでは物を表せません：<b>の</b>（物）を足します。'],
          [['これはいくらですか。', 'kore wa ikura desu ka.', 'これはいくらですか。'], ['あれはいくらですか。', 'are wa ikura desu ka.', 'あれはいくらですか。'], '自分からも店員からも遠い物：<b>あれ</b>。']] } },
      { at: ['これはいくらですか ＝ 値段を聞く', '袋はご利用ですか ＝ 袋がいるか', 'もう少し大きいのはありますか ＝ 大きいサイズ'], head: ['やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：空欄を埋めて、答えが入るのを見て確かめましょう。',
        v: 'gap', d: { items: [
          ['これは', 'いくら', 'ですか。', 'kore wa ___ desu ka.', 'これはいくらですか。'],
          ['袋はご', '利用', 'ですか。', 'fukuro wa go-___ desu ka.', '袋はご利用ですか。'],
          ['もう少し大きい', 'の', 'はありますか。', 'mō sukoshi ōkii ___ wa arimasu ka.', 'もう少し大きいのはありますか。']] } }
    ]
  }));

  /* ======================= 3. At the station ======================= */
  /* a fictional line: departure board rows [time, type, destination, platform] */
  var ST_DEP = [['10:02', '各駅停車', '港中央', '1'], ['10:05', '快速', '港中央', '2'], ['10:09', '各駅停車', '北山', '3'], ['10:15', '特急', '北山', '4']];
  if (ST_DEP.filter(function (r) { return r[2] === '港中央'; }).length !== 2) fail('cs-station', 'board data');
  var stCode = [
    '# 駅で · 駅で',
    '切符 ＝ 乗車券 · ICカード ＝ 交通系ICカード',
    '改札 ＝ 改札口 · 〜番線 ＝ ホームの番号',
    '乗り換え ＝ 別の線へ · 出口 ＝ 外へ出る所',
    '',
    '# 道を聞く',
    '〜に行きたいんですが ＝ 行き方を聞く',
    '〜行きは何番線ですか ＝ ホームを聞く',
    'この電車は〜に止まりますか ＝ 停車駅を聞く',
    'どこで乗り換えますか ＝ 乗り換えを聞く',
    '',
    '# 電車の種類（下ほど止まる駅が少ない）',
    '各駅停車 / 普通 ＝ すべての駅に止まる',
    '快速 ＝ 一部の駅を通過 · 急行 ＝ さらに通過',
    '特急 ＝ 主な駅だけ（追加料金が多い）',
    '',
    '# アナウンス',
    'まもなく ＝ もうすぐ · 参ります ＝ 来ます',
    '黄色い線の内側 ＝ 安全な位置'
  ];
  var stPath = [['ICカード', 'IC kādo', 'タッチかチャージ', 'blue'], ['改札', 'kaisatsu', '改札', 'purple'], ['ホーム', 'hōmu', 'ホーム', 'amber'],
    ['乗り換え', 'norikae', '乗り換え', 'green'], ['出口', 'deguchi', '出口', 'gray']];
  S.push(lesson({
    level: 'core', key: 'c3', id: 'cs-station', title: '駅で', pillar: '駅', file: 'cs-station.md',
    tag: '正しい<b>ホーム</b>を見つけ、発車案内を読み、<b>電車の種類</b>を見分け、アナウンスの大事な言葉を聞き取ります。',
    moral: '「〜に行きたいんですが」と聞き、乗る前に番線と電車の種類を確認する',
    code: stCode,
    cast: [['Sam', 'あなた', 'blue'], ['店員', '駅', 'purple', 1]],
    steps: [
      { at: ['# 駅で · 駅で', '切符 ＝ 乗車券 · ICカード ＝ 交通系ICカード', '改札 ＝ 改札口 · 〜番線 ＝ ホームの番号', '乗り換え ＝ 別の線へ · 出口 ＝ 外へ出る所'], head: ['駅のことば', 'eki no kotoba', '駅のことば'],
        say: '四つの言葉でどの駅も大丈夫：乗るための<b>切符</b>か<b>ICカード</b>、<b>改札</b>、ホームの番号<b>〜番線</b>。',
        v: 'cards', d: { cols: 4, items: [
          { h: '切符', t: 'blue', big: '切符', s: ['切符を買います。', 'kippu o kaimasu.', '切符を買います。'] },
          { h: 'ICカード', t: 'green', big: 'ICカード', s: ['ICカードをチャージします。', 'IC kādo o chāji shimasu.', 'ICカードをチャージします。'] },
          { h: '改札', t: 'purple', big: '改札', s: ['改札を通ります。', 'kaisatsu o tōrimasu.', '改札を通ります。'] },
          { h: 'ホーム', t: 'amber', big: '3番線', s: ['3番線です。', 'sanbansen desu.', '3番線です。'] }] } },
      { at: ['切符 ＝ 乗車券 · ICカード ＝ 交通系ICカード', '改札 ＝ 改札口 · 〜番線 ＝ ホームの番号', '乗り換え ＝ 別の線へ · 出口 ＝ 外へ出る所'], head: ['駅の流れ', 'eki no nagare', '駅の流れ'],
        say: '移動は五つの段階：<b>改札</b>でカードをタッチし、<b>ホーム</b>を探し、乗って、必要なら<b>乗り換え</b>、正しい<b>出口</b>から出ます。',
        v: 'path', d: { who: 0, on: 2, from: 0, items: stPath, s: ['ホームはどこですか。', 'hōmu wa doko desu ka.', 'ホームはどこですか。'] } },
      { at: ['# 道を聞く', '〜に行きたいんですが ＝ 行き方を聞く', '〜行きは何番線ですか ＝ ホームを聞く', 'この電車は〜に止まりますか ＝ 停車駅を聞く'], head: ['道を聞く', 'michi o kiku', '道を聞く'],
        say: '<b>〜に行きたいんですが</b>で始めます。やわらかい「んですが」が手助けを頼む合図です。次にホームを聞き、目的の駅に止まるか確認します。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、港中央に行きたいんですが。', 'sumimasen, Minato-chūō ni ikitai n desu ga.', 'すみません、港中央に行きたいんですが。']],
          [1, ['港中央行きは2番線です。', 'Minato-chūō-yuki wa nibansen desu.', '港中央行きは2番線です。']],
          [0, ['快速は桜台に止まりますか。', 'kaisoku wa Sakuradai ni tomarimasu ka.', '快速は桜台に止まりますか。']],
          [1, ['いいえ、各駅停車に乗ってください。', 'iie, kakuekiteisha ni notte kudasai.', 'いいえ、各駅停車に乗ってください。']]] } },
      { at: ['〜行きは何番線ですか ＝ ホームを聞く'], head: ['発車案内', 'hassha annai', '発車案内'],
        say: '発車案内には<b>時刻</b>、<b>種別</b>、<b>行き先</b>（〜行き）、<b>番線</b>が並びます。港中央行きは二本：各駅停車と快速です。',
        v: 'board', d: { title: 'みどり線 · 発車案内',
          lines: ST_DEP.map(function (r) {
            return [[r[0], 'time'], '　', [r[1], 'type'], '　', [r[2] + '行き', r[2] === '港中央' ? 'dest' : 'other'], '　', [r[3] + '番線', 'plat']];
          }),
          keys: { time: ['時刻 jikoku', 'gray', '発車時刻'], type: ['種別 shubetsu', 'amber', 'train type: local, rapid, limited express'],
            dest: ['〜行き -yuki', 'blue', '行き先：港中央行き'], other: ['〜行き', 'gray', '別の行き先'],
            plat: ['番線 bansen', 'purple', '行くホーム'] },
          on: ['type', 'dest', 'plat'], small: true } },
      { at: ['# 電車の種類（下ほど止まる駅が少ない）', '各駅停車 / 普通 ＝ すべての駅に止まる', '快速 ＝ 一部の駅を通過 · 急行 ＝ さらに通過', '特急 ＝ 主な駅だけ（追加料金が多い）'], head: ['電車の種類', 'densha no shurui', '電車の種類'],
        say: '速い電車ほど駅を通過します。<b>各駅停車</b>は全駅に、<b>快速</b>と<b>急行</b>は一部を通過、<b>特急</b>は多くを通過し、追加の切符が必要なことが多いです。',
        v: 'rows', d: { cols: ['type', '停車駅', '追加料金'], ct: ['purple', 'blue', 'gray'], w: '1fr 1fr 170px', rows: [
          [['各駅停車 · 普通', 'kakuekiteisha · futsū'], ['全駅', '一番遅いが間違いない'], '不要'],
          [['快速', 'kaisoku'], ['一部通過', '快速'], 'ふつうは不要'],
          [['急行', 'kyūkō'], ['さらに通過', '急行'], 'ふつうは不要'],
          [['特急', 'tokkyū'], ['主な駅だけ', '特急'], ['多くは必要', '路線で確認']]],
          note: '名前や停車駅は鉄道会社によって違います。必ず路線図で確認しましょう。' } },
      { at: ['どこで乗り換えますか ＝ 乗り換えを聞く', '乗り換え ＝ 別の線へ · 出口 ＝ 外へ出る所'], head: ['乗り換え', 'norikae', '乗り換え'],
        say: '乗り換えは<b>どこで乗り換えますか</b>と聞きます。答えは<b>〜で〜に乗り換えてください</b>：〜で〜へ乗り換え。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['青葉公園まで、どこで乗り換えますか。', 'Aoba-kōen made, doko de norikaemasu ka.', '青葉公園まで、どこで乗り換えますか。']],
          [1, ['緑町で地下鉄に乗り換えてください。', 'Midorichō de chikatetsu ni norikaete kudasai.', '緑町で地下鉄に乗り換えてください。']],
          [0, ['地下鉄は何番線ですか。', 'chikatetsu wa nanbansen desu ka.', '地下鉄は何番線ですか。']],
          [1, ['5番線です。', 'gobansen desu.', '5番線です。'], 'hap']] } },
      { at: ['# アナウンス', 'まもなく ＝ もうすぐ · 参ります ＝ 来ます', '黄色い線の内側 ＝ 安全な位置'], head: ['アナウンス', 'anaunsu', 'アナウンス'],
        say: 'アナウンスは速いですが、型があります。四つを聞き取りましょう：<b>まもなく</b>、<b>番線</b>、<b>種別＋行き先</b>、安全の線。',
        v: 'board', d: { title: 'ホームのアナウンス',
          lines: [[['まもなく', 'soon'], '、', ['2番線', 'plat'], 'に'], [['快速 港中央行き', 'train'], 'が参ります。'], [['黄色い線の内側', 'line'], 'まで'], ['お下がりください。']],
          keys: { soon: ['まもなく mamonaku', 'red', 'もうすぐ電車が来る'], plat: ['2番線 nibansen', 'purple', '2番線に'],
            train: ['快速 港中央行き', 'blue', '港中央行きの快速'], line: ['黄色い線の内側', 'amber', '黄色い線の内側に下がる'] },
          on: ['soon', 'plat', 'train', 'line'] } },
      { at: ['〜に行きたいんですが ＝ 行き方を聞く', 'この電車は〜に止まりますか ＝ 停車駅を聞く'], head: ['よくある間違い', 'yoku aru machigai', 'よくある間違い'], wait: 5200,
        say: '駅員は一日中みんなを助けています。やわらかい始め方ときちんとした質問で、早くはっきりした答えがもらえます。',
        v: 'pairs', d: { items: [
          [['港中央、何番線？', 'Minato-chūō, nanbansen?', '港中央、何番線？'], ['港中央に行きたいんですが、何番線ですか。', 'Minato-chūō ni ikitai n desu ga, nanbansen desu ka.', '港中央に行きたいんですが、何番線ですか。'], '駅員にはです・ますを使い、<b>〜んですが</b>で始めます。'],
          [['この電車、桜台？', 'kono densha, Sakuradai?', 'この電車、桜台？'], ['この電車は桜台に止まりますか。', 'kono densha wa Sakuradai ni tomarimasu ka.', 'この電車は桜台に止まりますか。'], '<b>止まりますか</b>で停車駅を確認します。快速で一番気をつける点です。'],
          [['出口はどこ？', 'deguchi wa doko?', '出口はどこ？'], ['東口はどちらですか。', 'higashiguchi wa dochira desu ka.', '東口はどちらですか。'], '大きな駅には出口がいくつもあります。名前で伝えましょう（<b>東口</b>、<b>西口</b>）。']] } },
      { at: ['〜行きは何番線ですか ＝ ホームを聞く', 'どこで乗り換えますか ＝ 乗り換えを聞く', 'まもなく ＝ もうすぐ · 参ります ＝ 来ます'], head: ['やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：空欄を埋めて、答えが入るのを見て確かめましょう。',
        v: 'gap', d: { items: [
          ['港中央行きは何', '番線', 'ですか。', 'Minato-chūō-yuki wa nan ___ desu ka.', '港中央行きは何番線ですか。'],
          ['緑町で地下鉄に', '乗り換えて', 'ください。', 'Midorichō de chikatetsu ni ___ kudasai.', '緑町で地下鉄に乗り換えてください。'],
          ['', 'まもなく', '、2番線に電車が参ります。', '___, nibansen ni densha ga mairimasu.', 'まもなく、2番線に電車が参ります。']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cs-restaurant': {
      facts: [['いらっしゃいませ', '店のあいさつ。客は返事をしない'], ['何名様', '丁寧な「何人」。答えは〜人です'],
        ['税込 / 税抜', '税込 / 税抜。店は税込の総額を表示する必要がある'], ['お会計 / お勘定', 'お会計。「お勘定」は少し古い言い方'],
        ['ごちそうさまでした', '食べ終わったあとに言う。帰るときに店員にも']],
      pitfalls: ['二人を「ni-nin」と読むこと。一人と二人は特別な読み方（hitori、futari）。', 'チップを置くこと。日本の飲食店にチップの習慣はなく、店員が困ることもある。',
        '気軽な店で会計をテーブルで待つこと。多くは自分で伝票をレジに持っていく。'],
      uses: ['ラーメン店、ファミレス、居酒屋での注文。', '食券の店：先に選んで払い、食券を店員に渡す。'],
      interview: [{ q: '丁寧に二つ注文するには？', a: '品物＋を＋二つ＋ください／お願いします：餃子を二つお願いします。' },
        { q: '〜をくださいと〜にしますの違いは？', a: 'をくださいはお願い。にしますは選んだあとに「〜に決めます」と伝える言い方。' }]
    },
    'cs-shopping': {
      facts: [['これ・それ・あれ・どれ', '自分の近く · 相手の近く · 両方から遠い · どれ'], ['〜の（物）', '形容詞のあとで名詞の代わりになる：大きいの＝大きい物'],
        ['〜てもいいですか', '許可を求める：試着してもいいですか'], ['レジ袋', '日本では2020年からレジ袋が有料']],
      pitfalls: ['「大丈夫です」だけ：はいにもいいえにも聞こえる。はい／いいえから始める。', 'いらっしゃいませに返事をすること：会釈か、何も言わないのがふつう。',
        '店員が品物を持っているのに「これ」と言うこと：相手の近くなので「それ」。'],
      uses: ['服屋、家電量販店、ドラッグストア、コンビニ。', '棚にないサイズや色を頼むとき。'],
      interview: [{ q: 'コンビニで袋を断るには？', a: 'いいえ、大丈夫です（または袋はいりません）。最初にはっきり「いいえ」と言うと誤解がない。' }]
    },
    'cs-station': {
      facts: [['〜番線', 'ホームの番号：2番線'], ['〜行き', '行き先：港中央行き'],
        ['各駅停車 / 快速 / 急行 / 特急', '全駅停車 → 停車駅が少ない。特急は追加の切符が必要なことが多い'], ['ICカード', '電車、バス、多くの店で使えるチャージ式カード']],
      pitfalls: ['自分の駅を通過する快速に乗ること：先に「止まりますか」と確認。', '大きな駅でどの出口からでも出ること：出口同士が離れていることもある。東口・西口や出口番号を確認。',
        '種別の名前がどの鉄道でも同じ意味だと思うこと：会社によって違う。'],
      uses: ['通勤、取引先への移動、急いで乗り換えを探すとき。', '画面が見にくいときにホームのアナウンスを聞き取る。'],
      interview: [{ q: '電車が何番線から出るか聞くには？', a: '〜行きは何番線ですか。やわらかく始めるなら：〜に行きたいんですが、何番線ですか。' }]
    }
  });
})();
