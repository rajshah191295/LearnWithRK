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
    alex: ['アレックス', '青葉ロジスティクス', 'blue'],
    tamura: ['田村', '同僚', 'green'],
    mori: ['森', '部長 · 青葉', 'blue', 1],
    saeki: ['佐伯さん', '川瀬フーズ', 'purple'],
    okada: ['岡田さん', '佐伯さんの上司', 'purple', 1]
  };
  window.TKDD = { lesson: lesson, J: J, checkS: checkS, fail: fail, CAST: CAST };

  /* ================================================================= */
  var S = [];
  var C = CAST;

  /* ======================= 1. ウチ and ソト ======================= */
  S.push(lesson({
    level: 'core', key: 'c1', id: 'kdd-uchi-soto', title: 'ウチとソト:あなたはどちら側?', pillar: 'ウチ · ソト', file: 'uchi-soto.md',
    tag: '動詞を選ぶ前に、線を一本引きましょう:<b>ウチ</b>(自分側)と<b>ソト</b>(相手側)。敬意は線を越えて向けられ、線は聞き手によって動きます。',
    moral: 'まず線を引く:相手側を上げ、自分側は上司も含めて下げる',
    code: [
      '# ウチ・ソト · 敬語を決める線',
      'ウチ uchi: 自分、自分のチーム、自分の会社',
      'ソト soto: お客様、相手の会社',
      'ソト は尊敬語で上げ、ウチ は謙譲語で下げる',
      '',
      '# 上司について話す',
      '同僚に: 森部長はもうお帰りになりました',
      'お客様に: 森はただいま外出しております',
      '名前の後に役職をつけない、さん もつけない、謙譲語',
      '',
      '# 会社の呼び方',
      '弊社 heisha · 自分の会社(謙譲、話し言葉・書き言葉)',
      '御社 onsha · 相手の会社(話し言葉)',
      '貴社 kisha · 相手の会社(書き言葉)',
      '当社 tōsha · 自分の会社(中立、社内)',
      '',
      '# 線は動く',
      '社内では:上司は自分より上なので、上げる',
      'お客様に対しては:上司も ウチ に入る',
      '',
      '# まとめ',
      '- 誰が聞いているかを考え、線を引く'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# ウチ・ソト · 敬語を決める線', 'ウチ uchi: 自分、自分のチーム、自分の会社', 'ソト soto: お客様、相手の会社'],
        head: ['ウチとソト', 'うちとそと', 'uchi to soto', '内と外'],
        say: '敬語は一本の線から始まります。<b>ウチ</b>は自分側:自分、チーム、会社。<b>ソト</b>は相手側:お客様とその会社です。',
        v: 'zones', d: { left: ['ウチ · 自分側', [C.alex, C.tamura, C.mori]], right: ['ソト · 相手側', [C.saeki, C.okada]], mid: ['敬意 →'] } },
      { at: ['ソト は尊敬語で上げ、ウチ は謙譲語で下げる'], head: ['上げる・下げる', 'あげる・さげる', 'ageru · sageru', '上げる・下げる'],
        say: '敬意は同時に二方向に働きます。相手の動作を<b>上げ</b>(尊敬語)、自分側の動作を<b>下げ</b>ます(謙譲語)。',
        v: 'cards', d: { cols: 2, items: [
          { h: '相手の動作 ↑ 尊敬語', t: 'purple', s: ['佐伯様がいらっしゃいました。', '', 'Saeki-sama ga irasshaimashita.', '佐伯様が到着されました。'] },
          { h: '自分の動作 ↓ 謙譲語', t: 'amber', s: ['私が会議室にご案内いたします。', '', 'watashi ga kaigishitsu ni go-annai itashimasu.', '会議室へご案内します。'] }],
          note: '同じ場面で動詞が二つ:<b>いらっしゃる</b> は相手を上げ、<b>ご案内いたす</b> は自分を下げます。' } },
      { at: ['# 上司について話す', '同僚に: 森部長はもうお帰りになりました', '社内では:上司は自分より上なので、上げる'],
        head: ['社内で', 'しゃないで', 'shanai de', '社内で'],
        say: '同僚と話すとき、上司は自分より上なので、<b>役職</b>と<b>尊敬語</b>の動詞を使います。',
        v: 'zones', d: { left: ['ウチ · 自分と同僚', [C.alex, C.tamura]], right: ['自分より上 · 上司', [C.mori]], mid: ['上司を上げる →'], t: 'green',
          s: ['森部長はもうお帰りになりました。', '', 'Mori-buchō wa mō o-kaeri ni narimashita.', '森部長はもう帰宅されました。'] } },
      { at: ['お客様に: 森はただいま外出しております', 'お客様に対しては:上司も ウチ に入る', '名前の後に役職をつけない、さん もつけない、謙譲語'],
        head: ['社外に対して', 'しゃがいにたいして', 'shagai ni taishite', 'お客様に対して'],
        say: '今度はお客様が聞いています。線が動き、上司は<b>自分側</b>に入るので、役職を外し、<b>謙譲語</b>の動詞を使います。',
        v: 'zones', d: { left: ['ウチ · 自分側', [C.alex, C.mori]], right: ['ソト · お客様', [C.saeki]], mid: ['相手を上げる →', '← 自分を下げる'], t: 'amber',
          s: ['森はただいま外出しております。', '', 'Mori wa tadaima gaishutsu shite orimasu.', '森は今、外出中です。'],
          note: '同じ上司でも、聞き手が違えば線が動きます。' } },
      { at: ['名前の後に役職をつけない、さん もつけない、謙譲語'], head: ['名前の呼び方', 'なまえのよびかた', 'namae no yobikata', '人の呼び方'],
        say: '誰と話しているかで、人の呼び方が決まります。役職は敬意を表すので、自分の上司につけるのは社内だけです。',
        v: 'rows', d: { cols: ['聞き手', '言い方', '理由'], ct: ['gray', 'purple', 'gray'], w: '200px 230px 1fr', rows: [
          ['同僚', ['森部長', 'Mori-buchō'], '役職が上司を上げる'],
          ['お客様に、森について', ['部長の森', 'buchō no Mori'], '役職を先に、名前は呼び捨て'],
          ['お客様に、本人について', ['佐伯様', 'Saeki-sama'], '相手側には 様'],
          ['お客様に、その上司について', ['岡田部長', 'Okada-buchō'], '相手の役職で敬意は十分']] } },
      { at: ['# 会社の呼び方', '弊社 heisha · 自分の会社(謙譲、話し言葉・書き言葉)', '御社 onsha · 相手の会社(話し言葉)', '貴社 kisha · 相手の会社(書き言葉)', '当社 tōsha · 自分の会社(中立、社内)'],
        head: ['会社の呼び方', 'かいしゃのよびかた', 'kaisha no yobikata', '会社の呼び方'],
        say: '会社も同じ線に従います。<b>弊社</b>は自分の会社を下げ、<b>御社</b>(話し言葉)と<b>貴社</b>(書き言葉)は相手の会社を上げます。',
        v: 'rows', d: { cols: ['言葉', '意味', '使う場面'], ct: ['purple', 'gray', 'blue'], w: '200px 1fr 1fr', rows: [
          [['弊社', 'heisha'], '自分の会社(謙譲)', '話し言葉と書き言葉'],
          [['御社', 'onsha'], '相手の会社', '話し言葉'],
          [['貴社', 'kisha'], '相手の会社', '書き言葉'],
          [['当社', 'tōsha'], '自分の会社(中立)', '社内、お知らせ']] } },
      { at: ['お客様に: 森はただいま外出しております'], head: ['電話で', 'でんわで', 'denwa de', '電話で'],
        say: '両側を聞いてみましょう。お客様は <b>部長</b> と <b>いらっしゃる</b> で森を上げ、アレックスは呼び捨てと <b>おります</b> で森を下げています。',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['森部長はいらっしゃいますか。', '', 'Mori-buchō wa irasshaimasu ka.', '森部長はいますか。']],
          [0, ['申し訳ございません。森はただいま外出しております。', '', 'mōshiwake gozaimasen. Mori wa tadaima gaishutsu shite orimasu.', 'すみません、森は今、外出しています。']],
          [1, ['では、のちほどお電話いたします。', '', 'dewa, nochihodo o-denwa itashimasu.', 'では、あとでまた電話します。']]] } },
      { at: ['名前の後に役職をつけない、さん もつけない、謙譲語', '御社 onsha · 相手の会社(話し言葉)', '貴社 kisha · 相手の会社(書き言葉)'],
        head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: 'お客様に対して学習者がしがちな三つの間違い。どれも敬意を線の反対側に向けています。',
        v: 'pairs', d: { items: [
          [['森部長は外出していらっしゃいます。', '', 'Mori-buchō wa gaishutsu shite irasshaimasu.'], ['森は外出しております。', '', 'Mori wa gaishutsu shite orimasu.'], 'お客様に対しては、自分の上司の名前の後に<b>役職をつけず</b>、<b>尊敬語も使いません</b>。'],
          [['うちの会社では対応できません。', '', 'uchi no kaisha de wa taiō dekimasen.'], ['弊社では対応いたしかねます。', '', 'heisha de wa taiō itashikanemasu.'], 'お客様には うちの会社 ではなく <b>弊社</b> と言います。'],
          [['(メール) 御社のご提案を拝見しました。', '', 'onsha no go-teian o haiken shimashita.'], ['(メール) 貴社のご提案を拝見しました。', '', 'kisha no go-teian o haiken shimashita.'], '書き言葉では <b>貴社</b>、話し言葉では <b>御社</b>。']] } },
      { at: ['- 誰が聞いているかを考え、線を引く'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:お客様と話しています。自分側の立場で空欄を埋めましょう。',
        v: 'gap', d: { items: [
          ['', '弊社', 'の森がご説明いたします。', '＿＿のもりがごせつめいいたします。', '___ no Mori ga go-setsumei itashimasu.', '弊社の森が説明します。'],
          ['森はただいま外出して', 'おります', '。', 'もりはただいまがいしゅつして＿＿。', 'Mori wa tadaima gaishutsu shite ___.', '森は今、外出中です。'],
          ['', '御社', 'のご都合はいかがですか。', '＿＿のごつごうはいかがですか。', '___ no go-tsugō wa ikaga desu ka.', '御社はいつがご都合よろしいですか。']] } }
    ]
  }));

  /* ======================= 2. The politeness ladder ======================= */
  /* one request on five rungs: [sentence, rung label, tone] */
  var LAD = [
    [['見て。', '', 'mite.', '見て。(友だち)'], '1 · 友だち', 'gray'],
    [['見てください。', '', 'mite kudasai.', '見てください。'], '2 · 丁寧', 'blue'],
    [['見ていただけますか。', '', 'mite itadakemasu ka.', '見てもらえますか。'], '3 · 仕事の基本', 'green'],
    [['ご確認いただけますでしょうか。', '', 'go-kakunin itadakemasu deshō ka.', '確認していただけますか。'], '4 · お客様', 'amber'],
    [['ご確認いただけますと幸いです。', '', 'go-kakunin itadakemasu to saiwai desu.', '確認していただけるとありがたいです。'], '5 · メール、最もやわらか', 'purple']
  ];
  if (LAD.length !== 5) fail('kdd-politeness-ladder', 'five rungs');
  S.push(lesson({
    level: 'core', key: 'c2', id: 'kdd-politeness-ladder', title: '丁寧さのはしご', pillar: 'レベル', file: 'politeness-ladder.md',
    tag: '一つの依頼が 見て から ご確認いただけますと幸いです まで<b>5段</b>になります。何で一段上がるのか、どう正しい段を選ぶのかを見ていきます。',
    moral: 'お客様には一段上を。ただし小さな頼みに最上段は使わない',
    code: [
      '# 一つの依頼、5段',
      '1 見て。(友だち)',
      '2 見てください。(丁寧)',
      '3 見ていただけますか。(仕事の基本)',
      '4 ご確認いただけますでしょうか。(お客様)',
      '5 ご確認いただけますと幸いです。(メール、最もやわらか)',
      '',
      '# 一段上げるもの',
      '- 指示ではなく質問にする(〜か)',
      '- もらう系の動詞:くれる ではなく いただく',
      '- ご のつく漢語:ご確認、ご検討',
      '- 質問ではなく願いにする:〜と幸いです',
      '',
      '# 「〜します」にも同じはしご',
      'やる → やります → いたします',
      '行く → 行きます → 伺います',
      '',
      '# 段を決めるのは',
      '- 誰に:上下関係、ウチかソトか',
      '- どこで:チャット、会議、メール',
      '- 何を:小さな頼みか、大きなお願いか',
      '',
      '# まとめ',
      '- お客様には一段上へ。小さな頼みに最上段は使わない'
    ],
    steps: [
      { at: ['# 一つの依頼、5段', '1 見て。(友だち)', '2 見てください。(丁寧)', '3 見ていただけますか。(仕事の基本)', '4 ご確認いただけますでしょうか。(お客様)', '5 ご確認いただけますと幸いです。(メール、最もやわらか)'],
        head: ['丁寧さのはしご', 'ていねいさのはしご', 'teineisa no hashigo', '丁寧さのはしご'],
        say: '「これを見て」という同じ依頼を<b>5段</b>で。一段上がるごとに、距離と気づかいが増えます。',
        v: 'ladder', d: { items: LAD } },
      { at: ['2 見てください。(丁寧)'], head: ['ください', '', 'kudasai', '丁寧でも、指示のまま'],
        say: '<b>見てください</b> は丁寧ですが、指示です。同僚には問題ありませんが、お客様には直接的すぎます。',
        v: 'ladder', d: { items: LAD, on: 1, note: 'ください は指示。その上の段は<b>お願い</b>です。' } },
      { at: ['3 見ていただけますか。(仕事の基本)', '- 指示ではなく質問にする(〜か)', '- もらう系の動詞:くれる ではなく いただく'],
        head: ['いただけますか', '', 'itadakemasu ka', 'ご好意をいただけますか?'],
        say: '一段上げる二つの方法:か で<b>質問にし</b>、「ありがたく好意を受ける」<b>いただく</b> を使います。',
        v: 'flow', d: { from: LAD[1][0], fh: '2段目', via: ['+ いただく + か', 'ask · receive'], to: LAD[2][0], th: '3段目', t: 'green',
          chips: ['指示せず、お願いする', '謙譲の受ける動詞'] } },
      { at: ['4 ご確認いただけますでしょうか。(お客様)', '- ご のつく漢語:ご確認、ご検討'], head: ['ご確認', 'ごかくにん', 'go-kakunin', 'ご確認ください'],
        say: 'お客様には、普通の動詞を <b>ご</b> のつく漢語に替え、ます か を <b>ますでしょうか</b> にやわらげます。',
        v: 'flow', d: { from: LAD[2][0], fh: '3段目', via: ['ご + 名詞 · でしょうか', 'formal · softer'], to: LAD[3][0], th: '4段目', t: 'amber',
          chips: ['ご確認 = 確認(改まった言い方)', 'でしょうか で質問がやわらかくなる'] } },
      { at: ['5 ご確認いただけますと幸いです。(メール、最もやわらか)', '- 質問ではなく願いにする:〜と幸いです'], head: ['幸いです', 'さいわいです', 'saiwai desu', 'ありがたいです'],
        say: '最上段はもう質問すらしません。<b>〜と幸いです</b> は願いです。直接聞かないので相手に負担がなく、メールに最適です。',
        v: 'flow', d: { from: LAD[3][0], fh: '4段目', via: ['〜と幸いです', 'a wish, not a question'], to: LAD[4][0], th: '5段目', t: 'purple',
          chips: ['メールの結び', 'すぐ返事をする負担がない'] } },
      { at: ['# 「〜します」にも同じはしご', 'やる → やります → いたします', '行く → 行きます → 伺います'],
        head: ['自分の動作', 'じぶんのどうさ', 'jibun no dōsa', '自分の動作'],
        say: '自分の動作も同じように上がりますが、方向は謙虚さです:普通形、ます形、そして<b>謙譲語</b>。',
        v: 'rows', d: { cols: ['普通形', '丁寧形', '謙譲語(お客様に)'], ct: ['gray', 'blue', 'amber'], rows: [
          [['やる', 'yaru'], ['やります', 'yarimasu'], ['いたします', 'itashimasu']],
          [['行く', 'iku'], ['行きます', 'ikimasu'], ['伺います', 'ukagaimasu']],
          [['言う', 'iu'], ['言います', 'iimasu'], ['申します', 'mōshimasu']],
          [['もらう', 'morau'], ['もらいます', 'moraimasu'], ['いただきます', 'itadakimasu']]] } },
      { at: ['# 段を決めるのは', '- 誰に:上下関係、ウチかソトか', '- どこで:チャット、会議、メール', '- 何を:小さな頼みか、大きなお願いか'],
        head: ['はしごを選ぶ', 'はしごをえらぶ', 'hashigo o erabu', '段を選ぶ'],
        say: '誰に、どこで、何を、で段が決まります。同じ資料の確認でも、同僚、上司、お客様では言い方が違います。',
        v: 'cards', d: { items: [
          { h: '同僚 · チャット', t: 'blue', s: ['資料、見てもらえますか。', '', 'shiryō, mite moraemasu ka.', '資料を見てくれますか。'] },
          { h: '上司 · 対面', t: 'green', s: ['資料をご確認いただけますか。', '', 'shiryō o go-kakunin itadakemasu ka.', '資料を確認していただけますか。'] },
          { h: 'お客様 · メール', t: 'purple', s: ['資料をご確認いただけますと幸いです。', '', 'shiryō o go-kakunin itadakemasu to saiwai desu.', '資料を確認していただけるとありがたいです。'] }] } },
      { at: ['- お客様には一段上へ。小さな頼みに最上段は使わない'], head: ['高すぎ・低すぎ', 'たかすぎ・ひくすぎ', 'takasugi · hikusugi', '高すぎ、低すぎ'],
        say: 'どちらにずれても間違いです。低すぎると失礼に、小さな頼みに高すぎると冷たく、または冗談のように聞こえます。',
        v: 'pairs', d: { items: [
          [['(お客様に) 明日までに送ってください。', '', 'ashita made ni okutte kudasai.'], ['明日までにお送りいただけますでしょうか。', '', 'ashita made ni o-okuri itadakemasu deshō ka.'], 'ください は指示のまま。お客様には<b>お願い</b>しましょう。'],
          [['(同僚に) ペンを取っていただけますと幸いです。', '', 'pen o totte itadakemasu to saiwai desu.'], ['ペン、取ってもらえますか。', '', 'pen, totte moraemasu ka.'], 'ペンを取ってもらうのに最上段は<b>冷たく</b>、皮肉に聞こえます。']] } },
      { at: ['4 ご確認いただけますでしょうか。(お客様)', '5 ご確認いただけますと幸いです。(メール、最もやわらか)'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:それぞれの文をお客様向けの段に上げましょう。',
        v: 'gap', d: { items: [
          ['資料をご確認', 'いただけます', 'でしょうか。', 'しりょうをごかくにん＿＿でしょうか。', 'shiryō o go-kakunin ___ deshō ka.', '資料を確認していただけますか。'],
          ['ご検討いただけますと', '幸い', 'です。', 'ごけんとういただけますと＿＿です。', 'go-kentō itadakemasu to ___ desu.', '検討していただけるとありがたいです。'],
          ['明日、御社に', '伺います', '。', 'あした、おんしゃに＿＿。', 'ashita, onsha ni ___.', '明日、御社にうかがいます。']] } }
    ]
  }));

  /* ======================= 3. Everyday office set phrases ======================= */
  S.push(lesson({
    level: 'core', key: 'c3', id: 'kdd-office-phrases', title: '毎日耳にする決まり文句', pillar: '決まり文句', file: 'office-phrases.md',
    tag: '日本の職場は少数の<b>決まり文句</b>で回っています。ひとかたまりで覚え、どの場面でどれを使うかを覚えましょう。',
    moral: 'ひとかたまりで覚える。どれを使うかは場面が決める',
    code: [
      '# 挨拶 · 毎日の決まり文句',
      'お疲れ様です · 同僚に、朝以外',
      'お世話になっております · お客様への最初の一言',
      '失礼いたします · 入室、退室、電話を切るとき',
      '',
      '# 「わかりました」の言い方',
      '了解です · 同僚だけ',
      'わかりました · 中立',
      '承知しました · 上司やお客様に',
      'かしこまりました · お客様に、接客の口調',
      '',
      '# ちょっとした気づかい',
      '恐れ入りますが · すみませんが(改まった言い方)',
      'お手数ですが · お手間をかけますが',
      'お忙しいところ · お忙しい中',
      '',
      '# 退社するとき',
      'お先に失礼します · 先に帰ります',
      'お疲れ様でした · 返事:今日もお疲れさま',
      'ご苦労様 · 目上には使わない',
      '',
      '# まとめ',
      '- ひとかたまりで覚える。場面が言葉を決める'
    ],
    cast: [C.alex, C.tamura],
    steps: [
      { at: ['# 挨拶 · 毎日の決まり文句', 'お疲れ様です · 同僚に、朝以外', 'お世話になっております · お客様への最初の一言', '失礼いたします · 入室、退室、電話を切るとき'],
        head: ['決まり文句', 'きまりもんく', 'kimari monku', '決まり文句'],
        say: '一日に何十回も聞く三つの言葉。どれも訳す意味ではなく、<b>場面</b>に結びついています。',
        v: 'cards', d: { items: [
          { h: '同僚 · 朝以外', t: 'green', s: ['お疲れ様です。', 'おつかれさまです。', 'otsukaresama desu.', 'お仕事お疲れさまです。(あいさつ)'] },
          { h: 'お客様 · 最初の一言', t: 'purple', s: ['お世話になっております。', 'おせわになっております。', 'o-sewa ni natte orimasu.', 'いつもありがとうございます。'] },
          { h: '入室、電話、別れ際', t: 'blue', s: ['失礼いたします。', 'しつれいいたします。', 'shitsurei itashimasu.', '失礼します。/ さようなら。'] }] } },
      { at: ['お疲れ様です · 同僚に、朝以外'], head: ['廊下で', 'ろうかで', 'rōka de', '廊下で'],
        say: '午後に同僚とすれ違ったら、<b>お疲れ様です</b> が「こんにちは」の代わりになります。朝は おはようございます が先です。',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['あ、アレックスさん、お疲れ様です。', '', 'a, Arekkusu-san, otsukaresama desu.', 'あ、アレックスさん、お疲れさま。'], 'hap'],
          [0, ['お疲れ様です。午後の会議、よろしくお願いします。', '', 'otsukaresama desu. gogo no kaigi, yoroshiku onegai shimasu.', 'お疲れさまです。午後の会議、よろしく。'], 'hap']] } },
      { at: ['お世話になっております · お客様への最初の一言'], head: ['取引先と', 'とりひきさきと', 'torihikisaki to', 'お客様と'],
        say: 'お客様とは、初めて話すときでも、電話もメールも <b>お世話になっております</b> から始めます。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['お世話になっております。青葉ロジスティクスのアレックスでございます。', '', 'o-sewa ni natte orimasu. Aoba Rojisutikusu no Arekkusu de gozaimasu.', 'いつもありがとうございます。青葉ロジスティクスのアレックスです。']],
          [1, ['こちらこそ、お世話になっております。', '', 'kochira koso, o-sewa ni natte orimasu.', 'こちらこそ、ありがとうございます。']]] } },
      { at: ['# 「わかりました」の言い方', '了解です · 同僚だけ', 'わかりました · 中立', '承知しました · 上司やお客様に', 'かしこまりました · お客様に、接客の口調'],
        head: ['「わかりました」のはしご', '', 'wakarimashita no hashigo', '「わかりました」のはしご'],
        say: '「わかりました」にもはしごがあります。上司やお客様には <b>承知しました</b> が安全です。',
        v: 'ladder', d: { items: [
          [['了解です。', 'りょうかいです。', 'ryōkai desu.', '了解。'], '同僚だけ', 'gray'],
          [['わかりました。', '', 'wakarimashita.', 'わかりました。'], '中立', 'blue'],
          [['承知しました。', 'しょうちしました。', 'shōchi shimashita.', '承知しました。(謙譲)'], '上司 · お客様', 'green'],
          [['かしこまりました。', '', 'kashikomarimashita.', 'かしこまりました。(謙譲)'], 'お客様 · 接客', 'purple']], on: 2 } },
      { at: ['了解です · 同僚だけ', 'ご苦労様 · 目上には使わない'], head: ['目上の人に', 'めうえのひとに', 'meue no hito ni', '目上の人に'],
        say: '多くの人が<b>上から目線</b>と感じる二つの言葉。同僚だけにするか、使わないようにしましょう。',
        v: 'pairs', d: { items: [
          [['(上司に) 了解です!', '', 'ryōkai desu!'], ['承知しました。', '', 'shōchi shimashita.'], '了解 は目上には軽すぎると感じる人が多いです。<b>承知しました</b> なら安全です。'],
          [['(上司に) ご苦労様でした。', '', 'gokurōsama deshita.'], ['お疲れ様でした。', '', 'otsukaresama deshita.'], 'ご苦労様 は<b>目下に</b>言う言葉と広く感じられています。目上には使いません。']] } },
      { at: ['# ちょっとした気づかい', '恐れ入りますが · すみませんが(改まった言い方)', 'お手数ですが · お手間をかけますが', 'お忙しいところ · お忙しい中'],
        head: ['クッション言葉', 'くっしょんことば', 'kusshon kotoba', 'クッション言葉'],
        say: 'これらの短い前置きは、お願いやお礼の<b>クッション</b>になります。前に一つ置くだけで、文全体がやわらかく伝わります。',
        v: 'cards', d: { items: [
          { h: '恐れ入りますが', t: 'amber', s: ['恐れ入りますが、お名前を伺えますか。', '', 'osoreirimasu ga, o-namae o ukagaemasu ka.', 'すみませんが、お名前を教えていただけますか。'] },
          { h: 'お手数ですが', t: 'amber', s: ['お手数ですが、ご返信をお願いいたします。', '', 'o-tesū desu ga, go-henshin o onegai itashimasu.', 'お手間ですが、返信をお願いします。'] },
          { h: 'お忙しいところ', t: 'amber', s: ['お忙しいところ、ありがとうございます。', '', 'o-isogashii tokoro, arigatō gozaimasu.', 'お忙しい中、ありがとうございます。'] }] } },
      { at: ['# 退社するとき', 'お先に失礼します · 先に帰ります', 'お疲れ様でした · 返事:今日もお疲れさま'],
        head: ['退社のとき', 'たいしゃのとき', 'taisha no toki', '退社するとき'],
        say: 'まだ仕事をしている人がいるときに帰るなら <b>お先に失礼します</b>。返事は <b>お疲れ様でした</b> です。',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['では、お先に失礼します。', '', 'dewa, o-saki ni shitsurei shimasu.', 'では、お先に帰ります。']],
          [1, ['お疲れ様でした。また明日。', '', 'otsukaresama deshita. mata ashita.', '今日もお疲れさま。また明日。'], 'hap']] } },
      { at: ['- ひとかたまりで覚える。場面が言葉を決める'], head: ['場面と決まり文句', 'ばめんときまりもんく', 'bamen to kimari monku', '場面 → 決まり文句'],
        say: '全部を一枚に。左の列が場面で、決まり文句はそこから決まります。',
        v: 'rows', d: { cols: ['場面', '決まり文句'], ct: ['gray', 'purple'], w: '300px 1fr', rows: [
          ['同僚とすれ違う(午後)', ['お疲れ様です', 'otsukaresama desu']],
          ['お客様への電話やメールの書き出し', ['お世話になっております', 'o-sewa ni natte orimasu']],
          ['ノックして部屋に入る', ['失礼いたします', 'shitsurei itashimasu']],
          ['上司から仕事を受ける', ['承知しました', 'shōchi shimashita']],
          ['先に退社する', ['お先に失礼します', 'o-saki ni shitsurei shimasu']]] } },
      { at: ['- ひとかたまりで覚える。場面が言葉を決める'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:それぞれの場面の決まり文句を完成させましょう。',
        v: 'gap', d: { items: [
          ['いつもお世話に', 'なっております', '。', 'いつもおせわに＿＿。', 'itsumo o-sewa ni ___.', '(お客様に) いつもありがとうございます。'],
          ['(上司に) はい、', '承知しました', '。', 'はい、＿＿。', 'hai, ___.', 'はい、わかりました。'],
          ['お先に', '失礼します', '。', 'おさきに＿＿。', 'o-saki ni ___.', '先に帰ります。']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-uchi-soto': {
      facts: [['ウチ (uchi)', 'Your side: you, your team, your company, and toward outsiders your boss too'], ['ソト (soto)', 'The other side: clients, partners, customers'],
        ['弊社 / 御社 / 貴社', 'Our company (humble) / your company (spoken) / your company (written)'], ['部長の森', 'How you name your own boss to a client: title first, bare family name']],
      pitfalls: ['お客様の前で自分の上司を 森部長 や 森さん と呼ぶ。', 'お客様が聞いているのに、自分の同僚に尊敬語(いらっしゃる)を使う。', '書き言葉では 貴社 なのに、メールで 御社 と書く。'],
      uses: ['お客様から上司あてに電話がかかってきたとき。', 'お客様に自分のチームを紹介する会議。', '両社に触れるメール。'],
      interview: [{ q: 'お客様が上司の森さんを呼んでいます。外出中だとどう伝えますか?', a: '森はただいま外出しております。お客様に対しては上司も自分側なので、呼び捨てで役職をつけず、謙譲の おります を使います。' }]
    },
    'kdd-politeness-ladder': {
      facts: [['〜てください', 'Polite instruction; still tells rather than asks'], ['〜ていただけますか', 'Asks to receive a favour; the everyday work request'],
        ['〜ていただけますでしょうか', 'Softer question for clients and seniors'], ['〜と幸いです', 'A wish (“I would be grateful”); common in email']],
      pitfalls: ['お客様に、相手がする義務のないことを ください で頼む。', '同僚への小さな頼みに最上段を使う。', '一文の中で段を混ぜる。例:くだけた動詞に でしょうか。'],
      uses: ['お客様に見積書の確認をお願いする。', '上司に承認をお願いする。', 'メールのお願いを負担なく締めくくる。'],
      interview: [{ q: '送ってください をお客様へのメールにふさわしくしましょう。', a: 'お送りいただけますと幸いです。よりはっきり質問したいなら お送りいただけますでしょうか。' }]
    },
    'kdd-office-phrases': {
      facts: [['お疲れ様です', 'Greeting and thanks among colleagues'], ['お世話になっております', 'Standard opening with anyone outside your company'],
        ['承知しました', 'Humble “understood”, safe with seniors and clients'], ['お先に失礼します', 'Said when you leave before others']],
      pitfalls: ['上司に 了解です と答える。', '目上に ご苦労様でした と言う。', 'お客様へのメールで お世話になっております を省く。'],
      uses: ['お客様への電話とメールすべて。', '会議で仕事を引き受けるとき。', '丁寧に退社するとき。'],
      interview: [{ q: '上司に「報告書を17時までに送って」と頼まれました。どう答えますか?', a: '承知しました。17時までにお送りします。承知しました は安全な「わかりました」で、そのあと時間を確認します。' }]
    }
  });
})();
