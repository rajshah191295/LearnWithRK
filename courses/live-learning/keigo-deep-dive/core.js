/* Keigo Deep Dive track: the shared stage engine (window.TKDD, used by every level file) + the Foundations
 * lessons (level 'core'): ウチ and ソト, the politeness ladder, everyday office set phrases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their full
 * text (so the Japanese copy translates both the same way), and throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data, and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Japanese is shown with a reading (Hepburn romaji with macrons; kana for headings) and an English meaning.
 * Every sentence, dialogue and email is original, written for this track.
 * People and companies (Aoba Logistics, Kawase Foods, Midorino Online) are fictional examples.
 * CSS: core.css (every class and id starts with tkeigodeepd-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('keigo-deep-dive ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (shown only when it differs) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k !== 1)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="tkeigodeepd-ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="tkeigodeepd-ro">' + s[2] + '</span>' : '';
    return '<span class="tkeigodeepd-jp">' + s[0] + '</span>' + (ka || ro ? '<span class="tkeigodeepd-rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="tkeigodeepd-en">' + s[3] + '</span>' : '');
  };
  /* finder: at('full line a', 'full line b') -> index (or array of indexes) of the note line equal to each text */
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
  var note = function (n, ms) { return n ? '<div class="tkeigodeepd-note tkeigodeepd-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };

  /* a person: head, body, eyes, three mouths (ok / happy / sad), a tie for managers */
  var FIG = '<svg class="tkeigodeepd-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tkeigodeepd-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="tkeigodeepd-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="tkeigodeepd-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tkeigodeepd-eye" cx="27" cy="18.5" r="1.8"/><circle class="tkeigodeepd-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tkeigodeepd-mo tkeigodeepd-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tkeigodeepd-mo tkeigodeepd-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tkeigodeepd-mo tkeigodeepd-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* cast entry: [name, role, tone, manager (0/1), side (0 left / 1 right)] */
  var person = function (c, mood, cls) {
    return '<div class="tkeigodeepd-who ' + (cls || '') + ' ' + c[2] + (c[3] ? ' tkeigodeepd-mgr' : '') + (mood ? ' tkeigodeepd-' + mood : '') + '">' + FIG +
      '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>';
  };

  /* ---------- views: each returns the HTML of the main area for one step ---------- */
  var V = {};
  /* cards: { items: [{ h, t, big, s, n, num }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tkeigodeepd-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tkeigodeepd-on' : ' tkeigodeepd-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tkeigodeepd-cd tkeigodeepd-pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="tkeigodeepd-h">' + (c.num ? '<span class="tkeigodeepd-num">' + c.num + '</span>' : '') + c.h + '</div>' : '') +
        (c.big ? '<b class="tkeigodeepd-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tkeigodeepd-nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="tkeigodeepd-flow">' +
      '<div class="card gray tkeigodeepd-fb">' + (d.fh ? '<div class="tkeigodeepd-h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="tkeigodeepd-via ' + t + ' tkeigodeepd-pop"' + D(350) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tkeigodeepd-fb tkeigodeepd-to tkeigodeepd-pop"' + D(900) + '>' + (d.th ? '<div class="tkeigodeepd-h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      (d.chips ? '<div class="tkeigodeepd-chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' tkeigodeepd-pop"' + D(1400 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1500 + (d.chips ? d.chips.length * 200 : 0));
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="tkeigodeepd-grid' + (d.rows.length > 4 ? ' tkeigodeepd-tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tkeigodeepd-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="tkeigodeepd-c ' + (ct[j] || 'gray') + ' tkeigodeepd-pop' + (d.on === k ? ' tkeigodeepd-on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };
  /* talk: { lines: [[who, S, mood]], fresh: how many of the last lines are new } ; cast from the lesson */
  V.talk = function (d, w, L) {
    var n = d.lines.length, f = d.fresh === undefined ? 1 : d.fresh;
    if (n > 4) fail(w, 'talk: at most 4 lines');
    return '<div class="tkeigodeepd-talk">' + d.lines.map(function (ln, k) {
      var c = L.cast[ln[0]];
      if (!c) fail(w, 'talk: no cast member ' + ln[0]);
      checkS(ln[1], w);
      var side = c[4] === undefined ? ln[0] % 2 : c[4], isNew = k >= n - f;
      return '<div class="tkeigodeepd-tl tkeigodeepd-s' + side + (isNew ? ' tkeigodeepd-pop' : '') + '"' + D(isNew ? (k - (n - f)) * 900 + 150 : 0) + '>' +
        person(c, ln[2]) + '<div class="tkeigodeepd-bub ' + c[2] + '">' + J(ln[1]) + '</div></div>';
    }).join('') + '</div>' + note(d.note, f * 900 + 300);
  };
  /* pairs: { items: [[wrong S, right S, why]] } */
  V.pairs = function (d, w) {
    if (d.items.length > 3) fail(w, 'pairs: at most 3');
    return d.items.map(function (p, k) {
      checkS(p[0], w); checkS(p[1], w);
      return '<div class="tkeigodeepd-pair"><div class="tkeigodeepd-li tkeigodeepd-no tkeigodeepd-pop"' + D(k * 1300) + '>✗ ' + J(p[0]) + '</div>' +
        '<div class="tkeigodeepd-li tkeigodeepd-yes tkeigodeepd-pop"' + D(k * 1300 + 700) + '>✓ ' + J(p[1]) + '</div>' +
        '<div class="tkeigodeepd-why tkeigodeepd-pop"' + D(k * 1300 + 900) + '>' + p[2] + '</div></div>';
    }).join('');
  };
  /* gap: { items: [[before, answer, after, kana with ＿＿, romaji with ___, english]], t } */
  V.gap = function (d, w) {
    var t = d.t || 'green';
    return d.items.map(function (q, k) {
      if (q.length !== 6 || q.some(function (v, j) { return typeof v !== 'string' || (!v && j !== 0 && j !== 2); })) fail(w, 'gap item');
      return '<div class="tkeigodeepd-li tkeigodeepd-q tkeigodeepd-pop"' + D(k * 150) + '><span class="tkeigodeepd-jp">' + q[0] +
        '<i class="tkeigodeepd-gap ' + t + '"><span class="tkeigodeepd-fill"' + D(1000 + k * 800) + '>' + q[1] + '</span></i>' + q[2] + '</span>' +
        '<span class="tkeigodeepd-rd"><span class="tkeigodeepd-ka">' + q[3] + '</span><span class="tkeigodeepd-ro">' + q[4] + '</span></span>' +
        '<span class="tkeigodeepd-en">' + q[5] + '</span></div>';
    }).join('');
  };
  /* board: { title, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys], mail: window label }
     With `mail` it is drawn as an email window; the callouts on the right explain the marked parts. */
  V.board = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'board: no key ' + k); });
    return '<div class="tkeigodeepd-bwrap' + (d.mail ? ' tkeigodeepd-wide' : '') + '"><div class="tkeigodeepd-board' + (d.mail ? ' tkeigodeepd-mail' : '') + '">' +
      (d.mail ? '<div class="tkeigodeepd-mbar"><i></i><i></i><i></i><span>' + d.mail + '</span></div>' : '') +
      '<div class="tkeigodeepd-bt">' + d.title + '</div>' +
      d.lines.map(function (ln) {
        return '<div class="tkeigodeepd-bl">' + ln.map(function (sg) {
          if (!sg[1]) return sg[0];
          if (!d.keys[sg[1]]) fail(w, 'board: no key ' + sg[1]);
          return '<span class="tkeigodeepd-mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' tkeigodeepd-on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="tkeigodeepd-calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="tkeigodeepd-call ' + c[1] + ' tkeigodeepd-pop"' + D(300 + j * 350) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 350);
  };
  /* ladder: { items: [[S, label, tone]] from the lowest rung up, on: index; the last item is drawn on top } */
  V.ladder = function (d, w) {
    var n = d.items.length;
    if (n > 5) fail(w, 'ladder: at most 5 rungs');
    return '<div class="tkeigodeepd-lad">' + d.items.map(function (it, k) {
      checkS(it[0], w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tkeigodeepd-on' : ' tkeigodeepd-dim';
      return '<div class="tkeigodeepd-st ' + it[2] + st + ' tkeigodeepd-pop" style="margin-left:' + (k * 40) + 'px;--d:' + (k * 260) + 'ms">' +
        '<i>' + it[1] + '</i>' + J(it[0]) + '</div>';
    }).reverse().join('') + '</div>' + note(d.note, n * 260 + 300);
  };
  /* zones: { left: [h, [cast]], right: [h, [cast]], mid: [labels], s: S, t } — ウチ on the left, ソト on the right */
  V.zones = function (d, w) {
    if (d.s) checkS(d.s, w);
    var zone = function (z, t, ms) {
      return '<div class="tkeigodeepd-zone ' + t + ' tkeigodeepd-pop"' + D(ms) + '><div class="tkeigodeepd-h">' + z[0] + '</div><div class="tkeigodeepd-ppl">' +
        z[1].map(function (c) { return person(c, null); }).join('') + '</div></div>';
    };
    return '<div class="tkeigodeepd-zones">' + zone(d.left, 'blue', 0) +
      '<div class="tkeigodeepd-mid">' + (d.mid || []).map(function (m, k) {
        return '<span class="' + (k ? 'amber' : 'purple') + ' tkeigodeepd-pop"' + D(500 + k * 300) + '>' + m + '</span>';
      }).join('') + '</div>' + zone(d.right, 'purple', 250) + '</div>' +
      (d.s ? '<div class="card ' + (d.t || 'blue') + ' tkeigodeepd-zs tkeigodeepd-pop"' + D(1200) + '>' + J(d.s) + '</div>' : '') + note(d.note, 1600);
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], cast, moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var lesson = function (cfg) {
    var P = 'tkeigodeepd-' + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [P + '-hd', P + '-mn', P + '-mo'];
    var L = { cast: cfg.cast || [] };
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var html = V[st.v](st.d, w, L), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || 4400,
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
      html: I(P + '-hd', 70, 12, '', { w: 660, cls: 'tkeigodeepd-strip purple hidden' }) +
        I(P + '-mn', 20, 72, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 398, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };

  /* ---------- the fictional cast (shared by every level) ---------- */
  var CAST = {
    alex: ['Alex', 'Aoba Logistics', 'blue'],
    tamura: ['Tamura', 'colleague', 'green'],
    mori: ['Mori', 'dept head · Aoba', 'blue', 1],
    saeki: ['Ms Saeki', 'Kawase Foods', 'purple'],
    okada: ['Mr Okada', 'her manager', 'purple', 1]
  };
  window.TKDD = { lesson: lesson, J: J, checkS: checkS, fail: fail, CAST: CAST };

  /* ================================================================= */
  var S = [];
  var C = CAST;

  /* ======================= 1. ウチ and ソト ======================= */
  S.push(lesson({
    level: 'core', key: 'c1', id: 'kdd-uchi-soto', title: 'Uchi and Soto: Whose Side Are You On?', pillar: 'Uchi · Soto', file: 'uchi-soto.md',
    tag: 'Before you pick a verb, draw one line: <b>ウチ</b> (your side) and <b>ソト</b> (their side). Respect goes across the line, and the line moves with the listener.',
    moral: 'Draw the line first: raise the other side, lower your own side, boss included',
    code: [
      '# ウチ・ソト · the line that decides keigo',
      'ウチ uchi: me, my team, my company',
      'ソト soto: the client, the other company',
      'Raise ソト with sonkeigo, lower ウチ with kenjōgo',
      '',
      '# Talking about your boss',
      'To a colleague: 森部長はもうお帰りになりました',
      'To a client: 森はただいま外出しております',
      'No title after the name, no さん, a humble verb',
      '',
      '# Company words',
      '弊社 heisha · our company (humble, spoken and written)',
      '御社 onsha · your company (spoken)',
      '貴社 kisha · your company (written)',
      '当社 tōsha · our company (neutral, in-house)',
      '',
      '# The line moves',
      'Inside the office: your boss is above you, so raise him',
      'Facing a client: your boss joins your ウチ',
      '',
      '# Takeaway',
      '- Ask who is listening, then draw the line'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# ウチ・ソト · the line that decides keigo', 'ウチ uchi: me, my team, my company', 'ソト soto: the client, the other company'],
        head: ['ウチとソト', 'うちとそと', 'uchi to soto', 'inside and outside'],
        say: 'Keigo starts with one line. <b>ウチ</b> is your side: you, your team, your company. <b>ソト</b> is the other side: the client and their company.',
        v: 'zones', d: { left: ['ウチ · my side', [C.alex, C.tamura, C.mori]], right: ['ソト · their side', [C.saeki, C.okada]], mid: ['respect →'] } },
      { at: ['Raise ソト with sonkeigo, lower ウチ with kenjōgo'], head: ['上げる・下げる', 'あげる・さげる', 'ageru · sageru', 'raise and lower'],
        say: 'Respect works in two directions at once: <b>raise</b> what they do (sonkeigo) and <b>lower</b> what your side does (kenjōgo).',
        v: 'cards', d: { cols: 2, items: [
          { h: 'their action ↑ sonkeigo', t: 'purple', s: ['佐伯様がいらっしゃいました。', '', 'Saeki-sama ga irasshaimashita.', 'Ms Saeki has arrived.'] },
          { h: 'my action ↓ kenjōgo', t: 'amber', s: ['私が会議室にご案内いたします。', '', 'watashi ga kaigishitsu ni go-annai itashimasu.', 'I will show you to the meeting room.'] }],
          note: 'Same scene, two verbs: <b>いらっしゃる</b> lifts her, <b>ご案内いたす</b> lowers me.' } },
      { at: ['# Talking about your boss', 'To a colleague: 森部長はもうお帰りになりました', 'Inside the office: your boss is above you, so raise him'],
        head: ['社内で', 'しゃないで', 'shanai de', 'inside the office'],
        say: 'Talking to a colleague, your boss is above you, so he gets his <b>title</b> and a <b>sonkeigo</b> verb.',
        v: 'zones', d: { left: ['ウチ · me and my colleague', [C.alex, C.tamura]], right: ['above me · the boss', [C.mori]], mid: ['raise him →'], t: 'green',
          s: ['森部長はもうお帰りになりました。', '', 'Mori-buchō wa mō o-kaeri ni narimashita.', 'Mr Mori (the department head) has already gone home.'] } },
      { at: ['To a client: 森はただいま外出しております', 'Facing a client: your boss joins your ウチ', 'No title after the name, no さん, a humble verb'],
        head: ['社外に対して', 'しゃがいにたいして', 'shagai ni taishite', 'facing a client'],
        say: 'Now a client is listening. The line moves: your boss joins <b>your side</b>, so he loses the title and gets a <b>humble</b> verb.',
        v: 'zones', d: { left: ['ウチ · my side', [C.alex, C.mori]], right: ['ソト · the client', [C.saeki]], mid: ['raise theirs →', '← lower mine'], t: 'amber',
          s: ['森はただいま外出しております。', '', 'Mori wa tadaima gaishutsu shite orimasu.', 'Mori is out of the office at the moment.'],
          note: 'Same boss, different listener: the line moved.' } },
      { at: ['No title after the name, no さん, a humble verb'], head: ['名前の呼び方', 'なまえのよびかた', 'namae no yobikata', 'how to name people'],
        say: 'Who you are talking to decides how you name people. Titles show respect, so your own boss gets one only inside.',
        v: 'rows', d: { cols: ['listener', 'you say', 'why'], ct: ['gray', 'purple', 'gray'], w: '200px 230px 1fr', rows: [
          ['a colleague', ['森部長', 'Mori-buchō'], 'the title raises him'],
          ['a client, about Mori', ['部長の森', 'buchō no Mori'], 'title first, bare name'],
          ['a client, about her', ['佐伯様', 'Saeki-sama'], '様 for the other side'],
          ['a client, about her boss', ['岡田部長', 'Okada-buchō'], 'their title is respect enough']] } },
      { at: ['# Company words', '弊社 heisha · our company (humble, spoken and written)', '御社 onsha · your company (spoken)', '貴社 kisha · your company (written)', '当社 tōsha · our company (neutral, in-house)'],
        head: ['会社の呼び方', 'かいしゃのよびかた', 'kaisha no yobikata', 'naming the companies'],
        say: 'Companies follow the same line. <b>弊社</b> lowers yours; <b>御社</b> (spoken) and <b>貴社</b> (written) raise theirs.',
        v: 'rows', d: { cols: ['word', 'means', 'where'], ct: ['purple', 'gray', 'blue'], w: '200px 1fr 1fr', rows: [
          [['弊社', 'heisha'], 'our company (humble)', 'speech and writing'],
          [['御社', 'onsha'], 'your company', 'speech'],
          [['貴社', 'kisha'], 'your company', 'writing'],
          [['当社', 'tōsha'], 'our company (neutral)', 'in-house, notices']] } },
      { at: ['To a client: 森はただいま外出しております'], head: ['電話で', 'でんわで', 'denwa de', 'on the phone'],
        say: 'Listen to both sides: the client raises Mori with <b>部長</b> and <b>いらっしゃる</b>; Alex lowers him with a bare name and <b>おります</b>.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['森部長はいらっしゃいますか。', '', 'Mori-buchō wa irasshaimasu ka.', 'Is Mr Mori in?']],
          [0, ['申し訳ございません。森はただいま外出しております。', '', 'mōshiwake gozaimasen. Mori wa tadaima gaishutsu shite orimasu.', 'I am sorry, Mori is out of the office right now.']],
          [1, ['では、のちほどお電話いたします。', '', 'dewa, nochihodo o-denwa itashimasu.', 'Then I will call again later.']]] } },
      { at: ['No title after the name, no さん, a humble verb', '御社 onsha · your company (spoken)', '貴社 kisha · your company (written)'],
        head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Three slips learners make with clients. Each one puts respect on the wrong side of the line.',
        v: 'pairs', d: { items: [
          [['森部長は外出していらっしゃいます。', '', 'Mori-buchō wa gaishutsu shite irasshaimasu.'], ['森は外出しております。', '', 'Mori wa gaishutsu shite orimasu.'], 'To a client, your own boss gets <b>no title</b> after the name and <b>no sonkeigo</b>.'],
          [['うちの会社では対応できません。', '', 'uchi no kaisha de wa taiō dekimasen.'], ['弊社では対応いたしかねます。', '', 'heisha de wa taiō itashikanemasu.'], 'With clients, say <b>弊社</b>, not うちの会社.'],
          [['(email) 御社のご提案を拝見しました。', '', 'onsha no go-teian o haiken shimashita.'], ['(email) 貴社のご提案を拝見しました。', '', 'kisha no go-teian o haiken shimashita.'], 'In writing, <b>貴社</b>; in speech, <b>御社</b>.']] } },
      { at: ['- Ask who is listening, then draw the line'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: you are talking to a client. Fill in each gap from your side of the line.',
        v: 'gap', d: { items: [
          ['', '弊社', 'の森がご説明いたします。', '＿＿のもりがごせつめいいたします。', '___ no Mori ga go-setsumei itashimasu.', 'Mori from our company will explain.'],
          ['森はただいま外出して', 'おります', '。', 'もりはただいまがいしゅつして＿＿。', 'Mori wa tadaima gaishutsu shite ___.', 'Mori is out at the moment.'],
          ['', '御社', 'のご都合はいかがですか。', '＿＿のごつごうはいかがですか。', '___ no go-tsugō wa ikaga desu ka.', 'What timing suits your company?']] } }
    ]
  }));

  /* ======================= 2. The politeness ladder ======================= */
  /* one request on five rungs: [sentence, rung label, tone] */
  var LAD = [
    [['見て。', '', 'mite.', 'Look. (friends)'], '1 · friends', 'gray'],
    [['見てください。', '', 'mite kudasai.', 'Please look.'], '2 · polite', 'blue'],
    [['見ていただけますか。', '', 'mite itadakemasu ka.', 'Could you look?'], '3 · work default', 'green'],
    [['ご確認いただけますでしょうか。', '', 'go-kakunin itadakemasu deshō ka.', 'Could you kindly check it?'], '4 · client', 'amber'],
    [['ご確認いただけますと幸いです。', '', 'go-kakunin itadakemasu to saiwai desu.', 'I would be grateful if you could check it.'], '5 · email, softest', 'purple']
  ];
  if (LAD.length !== 5) fail('kdd-politeness-ladder', 'five rungs');
  S.push(lesson({
    level: 'core', key: 'c2', id: 'kdd-politeness-ladder', title: 'The Politeness Ladder', pillar: 'Levels', file: 'politeness-ladder.md',
    tag: 'One request can sit on <b>five rungs</b>, from 見て to ご確認いただけますと幸いです. See what lifts a sentence one rung, and how to pick the right one.',
    moral: 'One rung higher with clients, but never the top rung for a tiny favour',
    code: [
      '# One request, five rungs',
      '1 見て。 (friends)',
      '2 見てください。 (polite)',
      '3 見ていただけますか。 (work default)',
      '4 ご確認いただけますでしょうか。 (client)',
      '5 ご確認いただけますと幸いです。 (email, softest)',
      '',
      '# What lifts it one rung',
      '- Asking instead of telling (〜か)',
      '- Receiving verbs: いただく instead of くれる',
      '- Kanji nouns with ご: ご確認, ご検討',
      '- A wish instead of a question: 〜と幸いです',
      '',
      '# The same ladder for "I will"',
      'やる → やります → いたします',
      '行く → 行きます → 伺います',
      '',
      '# Pick the rung by',
      '- Who: rank, and inside or outside',
      '- Where: chat, meeting, email',
      '- What: a small favour or a big ask',
      '',
      '# Takeaway',
      '- Climb one rung with clients; skip the top rung for tiny favours'
    ],
    steps: [
      { at: ['# One request, five rungs', '1 見て。 (friends)', '2 見てください。 (polite)', '3 見ていただけますか。 (work default)', '4 ご確認いただけますでしょうか。 (client)', '5 ご確認いただけますと幸いです。 (email, softest)'],
        head: ['丁寧さのはしご', 'ていねいさのはしご', 'teineisa no hashigo', 'the politeness ladder'],
        say: 'The same request, “please look at this”, on <b>five rungs</b>. Each rung up adds distance and care.',
        v: 'ladder', d: { items: LAD } },
      { at: ['2 見てください。 (polite)'], head: ['ください', '', 'kudasai', 'polite, but still an order'],
        say: '<b>見てください</b> is polite, but it is still an instruction. Fine for a teammate; too direct for a client.',
        v: 'ladder', d: { items: LAD, on: 1, note: 'ください tells; the rungs above it <b>ask</b>.' } },
      { at: ['3 見ていただけますか。 (work default)', '- Asking instead of telling (〜か)', '- Receiving verbs: いただく instead of くれる'],
        head: ['いただけますか', '', 'itadakemasu ka', 'could I receive the favour?'],
        say: 'Two moves lift it a rung: <b>ask</b> with か, and use <b>いただく</b>, “I humbly receive the favour”.',
        v: 'flow', d: { from: LAD[1][0], fh: 'rung 2', via: ['+ いただく + か', 'ask · receive'], to: LAD[2][0], th: 'rung 3', t: 'green',
          chips: ['ask, do not tell', 'humble receiving verb'] } },
      { at: ['4 ご確認いただけますでしょうか。 (client)', '- Kanji nouns with ご: ご確認, ご検討'], head: ['ご確認', 'ごかくにん', 'go-kakunin', 'kindly check'],
        say: 'For a client, swap the plain verb for a kanji noun with <b>ご</b>, and soften ます か to <b>ますでしょうか</b>.',
        v: 'flow', d: { from: LAD[2][0], fh: 'rung 3', via: ['ご + noun · でしょうか', 'formal · softer'], to: LAD[3][0], th: 'rung 4', t: 'amber',
          chips: ['ご確認 = check (formal)', 'でしょうか softens the question'] } },
      { at: ['5 ご確認いただけますと幸いです。 (email, softest)', '- A wish instead of a question: 〜と幸いです'], head: ['幸いです', 'さいわいです', 'saiwai desu', 'I would be grateful'],
        say: 'The top rung stops asking at all: <b>〜と幸いです</b> is a wish. No direct question, so no pressure: perfect for an email.',
        v: 'flow', d: { from: LAD[3][0], fh: 'rung 4', via: ['〜と幸いです', 'a wish, not a question'], to: LAD[4][0], th: 'rung 5', t: 'purple',
          chips: ['email closing', 'no pressure to reply at once'] } },
      { at: ['# The same ladder for "I will"', 'やる → やります → いたします', '行く → 行きます → 伺います'],
        head: ['自分の動作', 'じぶんのどうさ', 'jibun no dōsa', 'my own actions'],
        say: 'Your own actions climb the same way, but downwards in humility: plain, then ます, then a <b>humble</b> verb.',
        v: 'rows', d: { cols: ['plain', 'polite', 'humble (to a client)'], ct: ['gray', 'blue', 'amber'], rows: [
          [['やる', 'yaru'], ['やります', 'yarimasu'], ['いたします', 'itashimasu']],
          [['行く', 'iku'], ['行きます', 'ikimasu'], ['伺います', 'ukagaimasu']],
          [['言う', 'iu'], ['言います', 'iimasu'], ['申します', 'mōshimasu']],
          [['もらう', 'morau'], ['もらいます', 'moraimasu'], ['いただきます', 'itadakimasu']]] } },
      { at: ['# Pick the rung by', '- Who: rank, and inside or outside', '- Where: chat, meeting, email', '- What: a small favour or a big ask'],
        head: ['はしごを選ぶ', 'はしごをえらぶ', 'hashigo o erabu', 'picking the rung'],
        say: 'Who, where and what pick the rung. The same document check sounds different to a teammate, a boss and a client.',
        v: 'cards', d: { items: [
          { h: 'teammate · chat', t: 'blue', s: ['資料、見てもらえますか。', '', 'shiryō, mite moraemasu ka.', 'Could you look at the document?'] },
          { h: 'your boss · face to face', t: 'green', s: ['資料をご確認いただけますか。', '', 'shiryō o go-kakunin itadakemasu ka.', 'Could you check the document?'] },
          { h: 'client · email', t: 'purple', s: ['資料をご確認いただけますと幸いです。', '', 'shiryō o go-kakunin itadakemasu to saiwai desu.', 'I would be grateful if you could check the document.'] }] } },
      { at: ['- Climb one rung with clients; skip the top rung for tiny favours'], head: ['高すぎ・低すぎ', 'たかすぎ・ひくすぎ', 'takasugi · hikusugi', 'too high, too low'],
        say: 'Missing the rung either way is a slip. Too low sounds rude; too high for a tiny favour sounds cold, or like a joke.',
        v: 'pairs', d: { items: [
          [['(to a client) 明日までに送ってください。', '', 'ashita made ni okutte kudasai.'], ['明日までにお送りいただけますでしょうか。', '', 'ashita made ni o-okuri itadakemasu deshō ka.'], 'ください is still an order. To a client, <b>ask</b>.'],
          [['(to a teammate) ペンを取っていただけますと幸いです。', '', 'pen o totte itadakemasu to saiwai desu.'], ['ペン、取ってもらえますか。', '', 'pen, totte moraemasu ka.'], 'The top rung for passing a pen sounds <b>cold</b> or sarcastic.']] } },
      { at: ['4 ご確認いただけますでしょうか。 (client)', '5 ご確認いただけますと幸いです。 (email, softest)'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: lift each sentence to the client rungs.',
        v: 'gap', d: { items: [
          ['資料をご確認', 'いただけます', 'でしょうか。', 'しりょうをごかくにん＿＿でしょうか。', 'shiryō o go-kakunin ___ deshō ka.', 'Could you kindly check the document?'],
          ['ご検討いただけますと', '幸い', 'です。', 'ごけんとういただけますと＿＿です。', 'go-kentō itadakemasu to ___ desu.', 'I would be grateful if you could consider it.'],
          ['明日、御社に', '伺います', '。', 'あした、おんしゃに＿＿。', 'ashita, onsha ni ___.', 'I will visit your company tomorrow.']] } }
    ]
  }));

  /* ======================= 3. Everyday office set phrases ======================= */
  S.push(lesson({
    level: 'core', key: 'c3', id: 'kdd-office-phrases', title: 'Set Phrases You Hear Every Day', pillar: 'Phrases', file: 'office-phrases.md',
    tag: 'A Japanese office runs on a small set of <b>fixed phrases</b>. Learn them as blocks, and learn which moment calls for which block.',
    moral: 'Learn the blocks whole; the moment decides which block you use',
    code: [
      '# 挨拶 · the daily set phrases',
      'お疲れ様です · to colleagues, after the morning',
      'お世話になっております · opening line with clients',
      '失礼いたします · entering, leaving, hanging up',
      '',
      '# Saying "understood"',
      '了解です · to peers only',
      'わかりました · neutral',
      '承知しました · to a boss or a client',
      'かしこまりました · to a client, service tone',
      '',
      '# Small courtesies',
      '恐れ入りますが · excuse me, but (formal)',
      'お手数ですが · sorry to trouble you, but',
      'お忙しいところ · while you are busy',
      '',
      '# Leaving the office',
      'お先に失礼します · I am leaving before you',
      'お疲れ様でした · reply: thanks for your work today',
      'ご苦労様 · avoid toward seniors',
      '',
      '# Takeaway',
      '- Learn them as blocks; the moment picks the block'
    ],
    cast: [C.alex, C.tamura],
    steps: [
      { at: ['# 挨拶 · the daily set phrases', 'お疲れ様です · to colleagues, after the morning', 'お世話になっております · opening line with clients', '失礼いたします · entering, leaving, hanging up'],
        head: ['決まり文句', 'きまりもんく', 'kimari monku', 'set phrases'],
        say: 'Three blocks you will hear dozens of times a day. Each one belongs to a <b>moment</b>, not to a meaning you translate.',
        v: 'cards', d: { items: [
          { h: 'colleagues · after the morning', t: 'green', s: ['お疲れ様です。', 'おつかれさまです。', 'otsukaresama desu.', 'Thanks for your hard work. (a greeting)'] },
          { h: 'clients · first line', t: 'purple', s: ['お世話になっております。', 'おせわになっております。', 'o-sewa ni natte orimasu.', 'Thank you for your continued support.'] },
          { h: 'doors, calls, goodbyes', t: 'blue', s: ['失礼いたします。', 'しつれいいたします。', 'shitsurei itashimasu.', 'Excuse me. / Goodbye.'] }] } },
      { at: ['お疲れ様です · to colleagues, after the morning'], head: ['廊下で', 'ろうかで', 'rōka de', 'in the corridor'],
        say: 'Passing a colleague in the afternoon, <b>お疲れ様です</b> works as “hi”. In the morning, おはようございます comes first.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['あ、アレックスさん、お疲れ様です。', '', 'a, Arekkusu-san, otsukaresama desu.', 'Oh, Alex, hi. (thanks for your work)'], 'hap'],
          [0, ['お疲れ様です。午後の会議、よろしくお願いします。', '', 'otsukaresama desu. gogo no kaigi, yoroshiku onegai shimasu.', 'Hi. See you at the afternoon meeting.'], 'hap']] } },
      { at: ['お世話になっております · opening line with clients'], head: ['取引先と', 'とりひきさきと', 'torihikisaki to', 'with a client'],
        say: 'With a client, every call and email opens with <b>お世話になっております</b>, even the first time you speak to them.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['お世話になっております。青葉ロジスティクスのアレックスでございます。', '', 'o-sewa ni natte orimasu. Aoba Rojisutikusu no Arekkusu de gozaimasu.', 'Thank you for your support. This is Alex from Aoba Logistics.']],
          [1, ['こちらこそ、お世話になっております。', '', 'kochira koso, o-sewa ni natte orimasu.', 'And thank you for yours.']]] } },
      { at: ['# Saying "understood"', '了解です · to peers only', 'わかりました · neutral', '承知しました · to a boss or a client', 'かしこまりました · to a client, service tone'],
        head: ['「わかりました」のはしご', '', 'wakarimashita no hashigo', 'the ladder of “understood”'],
        say: '“Understood” has its own ladder. <b>承知しました</b> is the safe choice with a boss or a client.',
        v: 'ladder', d: { items: [
          [['了解です。', 'りょうかいです。', 'ryōkai desu.', 'Got it.'], 'peers only', 'gray'],
          [['わかりました。', '', 'wakarimashita.', 'I understand.'], 'neutral', 'blue'],
          [['承知しました。', 'しょうちしました。', 'shōchi shimashita.', 'Understood. (humble)'], 'boss · client', 'green'],
          [['かしこまりました。', '', 'kashikomarimashita.', 'Certainly. (humble)'], 'client · service', 'purple']], on: 2 } },
      { at: ['了解です · to peers only', 'ご苦労様 · avoid toward seniors'], head: ['目上の人に', 'めうえのひとに', 'meue no hito ni', 'to people above you'],
        say: 'Two phrases that many people hear as <b>top-down</b>. Keep them for peers, or drop them.',
        v: 'pairs', d: { items: [
          [['(to your boss) 了解です！', '', 'ryōkai desu!'], ['承知しました。', '', 'shōchi shimashita.'], 'Many people hear 了解 as too casual toward seniors; <b>承知しました</b> is safe.'],
          [['(to your boss) ご苦労様でした。', '', 'gokurōsama deshita.'], ['お疲れ様でした。', '', 'otsukaresama deshita.'], 'ご苦労様 is widely felt as said <b>downward</b>; avoid it toward seniors.']] } },
      { at: ['# Small courtesies', '恐れ入りますが · excuse me, but (formal)', 'お手数ですが · sorry to trouble you, but', 'お忙しいところ · while you are busy'],
        head: ['クッション言葉', 'くっしょんことば', 'kusshon kotoba', 'cushion phrases'],
        say: 'These short openers <b>cushion</b> a request or a thank-you. Put one in front, and the rest of the sentence lands softly.',
        v: 'cards', d: { items: [
          { h: '恐れ入りますが', t: 'amber', s: ['恐れ入りますが、お名前を伺えますか。', '', 'osoreirimasu ga, o-namae o ukagaemasu ka.', 'Excuse me, may I have your name?'] },
          { h: 'お手数ですが', t: 'amber', s: ['お手数ですが、ご返信をお願いいたします。', '', 'o-tesū desu ga, go-henshin o onegai itashimasu.', 'Sorry to trouble you, but please reply.'] },
          { h: 'お忙しいところ', t: 'amber', s: ['お忙しいところ、ありがとうございます。', '', 'o-isogashii tokoro, arigatō gozaimasu.', 'Thank you for your time while you are busy.'] }] } },
      { at: ['# Leaving the office', 'お先に失礼します · I am leaving before you', 'お疲れ様でした · reply: thanks for your work today'],
        head: ['退社のとき', 'たいしゃのとき', 'taisha no toki', 'leaving for the day'],
        say: 'Leaving while others still work? <b>お先に失礼します</b>. They answer <b>お疲れ様でした</b>.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['では、お先に失礼します。', '', 'dewa, o-saki ni shitsurei shimasu.', 'Well, I am heading off before you.']],
          [1, ['お疲れ様でした。また明日。', '', 'otsukaresama deshita. mata ashita.', 'Thanks for today. See you tomorrow.'], 'hap']] } },
      { at: ['- Learn them as blocks; the moment picks the block'], head: ['場面と決まり文句', 'ばめんときまりもんく', 'bamen to kimari monku', 'moment → phrase'],
        say: 'The whole set on one board. The left column is the moment; the phrase follows from it.',
        v: 'rows', d: { cols: ['moment', 'phrase'], ct: ['gray', 'purple'], w: '300px 1fr', rows: [
          ['pass a colleague (afternoon)', ['お疲れ様です', 'otsukaresama desu']],
          ['open a client call or email', ['お世話になっております', 'o-sewa ni natte orimasu']],
          ['knock and enter a room', ['失礼いたします', 'shitsurei itashimasu']],
          ['accept a task from your boss', ['承知しました', 'shōchi shimashita']],
          ['leave before others', ['お先に失礼します', 'o-saki ni shitsurei shimasu']]] } },
      { at: ['- Learn them as blocks; the moment picks the block'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: complete the block for each moment.',
        v: 'gap', d: { items: [
          ['いつもお世話に', 'なっております', '。', 'いつもおせわに＿＿。', 'itsumo o-sewa ni ___.', '(to a client) Thank you for your continued support.'],
          ['(to your boss) はい、', '承知しました', '。', 'はい、＿＿。', 'hai, ___.', 'Yes, understood.'],
          ['お先に', '失礼します', '。', 'おさきに＿＿。', 'o-saki ni ___.', 'I am leaving before you.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-uchi-soto': {
      facts: [['ウチ (uchi)', 'Your side: you, your team, your company, and toward outsiders your boss too'], ['ソト (soto)', 'The other side: clients, partners, customers'],
        ['弊社 / 御社 / 貴社', 'Our company (humble) / your company (spoken) / your company (written)'], ['部長の森', 'How you name your own boss to a client: title first, bare family name']],
      pitfalls: ['Calling your own boss 森部長 or 森さん in front of a client.', 'Using sonkeigo (いらっしゃる) for your own colleague when a client is listening.', 'Writing 御社 in an email, where 貴社 is the written form.'],
      uses: ['Phone calls where a client asks for your boss.', 'Meetings where you introduce your own team to a client.', 'Emails that mention both companies.'],
      interview: [{ q: 'A client asks for your manager, Mr Mori. How do you say he is out?', a: '森はただいま外出しております. Bare name, no title after it, and the humble おります, because to a client your manager is on your side.' }]
    },
    'kdd-politeness-ladder': {
      facts: [['〜てください', 'Polite instruction; still tells rather than asks'], ['〜ていただけますか', 'Asks to receive a favour; the everyday work request'],
        ['〜ていただけますでしょうか', 'Softer question for clients and seniors'], ['〜と幸いです', 'A wish (“I would be grateful”); common in email']],
      pitfalls: ['Using ください with clients for things they do not have to do.', 'Using the top rung for tiny favours among teammates.', 'Mixing rungs inside one sentence, e.g. a casual verb with でしょうか.'],
      uses: ['Asking a client to check a quote.', 'Asking your boss for approval.', 'Closing an email request without pressure.'],
      interview: [{ q: 'Make 送ってください suitable for a client email.', a: 'お送りいただけますと幸いです, or お送りいただけますでしょうか if you want a clearer question.' }]
    },
    'kdd-office-phrases': {
      facts: [['お疲れ様です', 'Greeting and thanks among colleagues'], ['お世話になっております', 'Standard opening with anyone outside your company'],
        ['承知しました', 'Humble “understood”, safe with seniors and clients'], ['お先に失礼します', 'Said when you leave before others']],
      pitfalls: ['Answering your boss with 了解です.', 'Saying ご苦労様でした to a senior.', 'Skipping お世話になっております at the start of a client email.'],
      uses: ['Every client call and email.', 'Accepting tasks in meetings.', 'Leaving the office politely.'],
      interview: [{ q: 'Your manager asks you to send a report by 5 pm. How do you reply?', a: '承知しました。17時までにお送りします. 承知しました is the safe “understood”, then confirm the time.' }]
    }
  });
})();
