/* Japanese Email & Chat Writing track: Foundations lessons (level 'core'), plus the track's shared stage kit
 * (window.TJPEC: mail window, chat window, formality meter, flow chips, line builder), used by every level file.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by its text with a
 * finder, and every finder key is Japanese followed by " ·", so the Japanese copy keeps it.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tjpemailcha- (CSS: core.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'tjpemailcha-';
  var TONES = 'gray blue green red amber purple';

  /* ===================== shared kit ===================== */
  var K = window.TJPEC = { I: I, P: P, TONES: TONES };
  K.tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  K.chars = function (s) { return Array.from(s).length; };
  /* fmt('text {0} more {1}', a, b): one translatable sentence with slots, so Japanese can reorder them */
  K.fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return String(args[+i + 1]); }); };
  /* finder(lines, name)('key a', 'key b') -> index (or array of indexes) of the first line containing each key */
  K.finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jp-email-chat ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` among `all` (arrays or space-separated strings) */
  K.paint = function (a, all, on) {
    var list = typeof all === 'string' ? all.split(/\s+/) : all;
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = list.filter(function (k) { return k && !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  K.moral = function (id, text, x, w) { return I(id, x || 0, 398, '<span>' + text + '</span>', { w: w || 800, cls: 'moral hidden' }); };
  /* a phrase: Japanese, reading, English */
  K.jp = function (j, r, e) {
    return '<span class="' + P + 'j">' + j + '</span>' + (r ? '<span class="' + P + 'ro">' + r + '</span>' : '') + (e ? '<span class="' + P + 'en">' + e + '</span>' : '');
  };
  /* dates: weekday from the calendar, so it can never be wrong */
  K.wd = function (y, m, d) { return '日月火水木金土'.charAt(new Date(y, m - 1, d).getDay()); };
  K.jd = function (y, m, d) { return m + '月' + d + '日（' + K.wd(y, m, d) + '）'; };
  K.side = function (id, x, y, w, h) { return I(id, x, y, '', { w: w, h: h, cls: 'card ' + P + 'side gray hidden' }); };
  K.sideSet = function (a, id, title, html, t) { a.text(id, '<div class="hd">' + title + '</div>' + html); K.tone(a, id, t || 'gray'); };
  K.li = function (html, cls) { return '<div class="' + P + 'li ' + (cls || '') + '">' + html + '</div>'; };

  /* ---- mail window: title bar, To, Subject, body rows ---- */
  K.mail = function (id, x, y, w, h) {
    return I(id, x, y,
      '<div class="' + P + 'mtop"><i></i><i></i><i></i><b id="' + id + '-ttl"></b></div>' +
      '<div class="' + P + 'mh"><span class="' + P + 'ml">To</span><span class="' + P + 'mv" id="' + id + '-to"></span></div>' +
      '<div class="' + P + 'mh"><span class="' + P + 'ml">Subject</span><span class="' + P + 'mv ' + P + 'msj" id="' + id + '-sj"></span></div>' +
      '<div class="' + P + 'mb" id="' + id + '-b"></div>', { w: w, h: h, cls: P + 'mail hidden' });
  };
  /* row: { t: tag, tt: tone, j: Japanese, e: gloss (shown when s is on/bad/good), s: state, n: right-hand number } or { gap: 1 } */
  K.mrow = function (r) {
    if (r.gap) return '<div class="' + P + 'gap"></div>';
    var gl = r.e && /^(on|bad|good)$/.test(r.s || '') ? '<small>' + r.e + '</small>' : '';
    return '<div class="' + P + 'mr' + (r.s ? ' ' + P + r.s : '') + '">' +
      '<span class="' + P + 'tg ' + (r.t ? (r.tt || 'gray') : P + 'none') + '">' + (r.t || '') + '</span>' +
      '<span class="' + P + 'mj">' + r.j + gl + '</span>' + (r.n != null ? '<i class="' + P + 'mn">' + r.n + '</i>' : '') + '</div>';
  };
  K.mailSet = function (a, id, st) {
    a.text(id + '-ttl', st.ttl || '');
    a.text(id + '-to', st.to || '');
    a.text(id + '-sj', st.sj || '');
    a.text(id + '-b', (st.rows || []).map(K.mrow).join(''));
  };

  /* ---- chat window: channel bar + messages ---- */
  K.chat = function (id, x, y, w, h) {
    return I(id, x, y, '<div class="' + P + 'ctop"><b id="' + id + '-ch"></b><small id="' + id + '-sub"></small></div>' +
      '<div class="' + P + 'cb" id="' + id + '-b"></div>', { w: w, h: h, cls: P + 'chat hidden' });
  };
  /* msg: { who, av (one character), c (tone), tm, h (html), r: [reactions], th: thread note, s: state } */
  K.cmsg = function (m) {
    return '<div class="' + P + 'cm' + (m.s ? ' ' + P + m.s : '') + '"><span class="' + P + 'av ' + (m.c || 'gray') + '">' + m.av + '</span>' +
      '<div class="' + P + 'cx"><div class="' + P + 'cn"><b>' + m.who + '</b><small>' + (m.tm || '') + '</small></div>' +
      '<div class="' + P + 'ct">' + m.h + '</div>' +
      ((m.r && m.r.length) ? '<div class="' + P + 'rx">' + m.r.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '') +
      (m.th ? '<div class="' + P + 'th">' + m.th + '</div>' : '') + '</div></div>';
  };
  K.chatSet = function (a, id, st) {
    a.text(id + '-ch', st.ch || '');
    a.text(id + '-sub', st.sub || '');
    a.text(id + '-b', (st.msgs || []).map(K.cmsg).join(''));
  };

  /* ---- formality meter: four zones and a marker ---- */
  K.meter = function (id, x, y, w) {
    return I(id, x, y, '<div class="' + P + 'mz"><span>Casual</span><span>Polite</span><span>Formal</span><span>Very formal</span></div>' +
      '<div class="' + P + 'mtr"><div class="' + P + 'mf" id="' + id + '-f"></div><div class="' + P + 'mk" id="' + id + '-k"></div></div>',
      { w: w, cls: P + 'meter hidden' });
  };
  K.meterSet = function (a, id, pct) {
    if (!(pct >= 0 && pct <= 100)) throw new Error('jp-email-chat: meter value');
    a.css(id + '-f', 'width', pct + '%'); a.css(id + '-k', 'left', pct + '%');
  };

  /* ---- flow chips: labels joined by arrows; flowSet marks done / current ---- */
  K.flow = function (id, x, y, w, labels) {
    return I(id, x, y, labels.map(function (l, k) {
      return '<span class="' + P + 'fc" id="' + id + '-' + k + '"><b>' + (k + 1) + '</b>' + l + '</span>';
    }).join('<span class="' + P + 'fa">→</span>'), { w: w, cls: P + 'flow hidden' });
  };
  K.flowSet = function (a, id, n, k) {
    for (var j = 0; j < n; j++) {
      a.rm(id + '-' + j, P + 'on ' + P + 'done');
      if (j < k) a.add(id + '-' + j, P + 'done');
      if (j === k) a.add(id + '-' + j, P + 'on');
    }
  };

  /* ---- line builder: pieces with a caption under each, and a verdict ---- */
  K.line = function (id, x, y, w) {
    return I(id, x, y, '<div class="' + P + 'lp" id="' + id + '-p"></div><div class="' + P + 'lv" id="' + id + '-v"></div>', { w: w, cls: P + 'line hidden' });
  };
  /* pieces: [[text, caption, tone, bad?]]; verdict: [ok?, html] or null */
  K.lineSet = function (a, id, pieces, verdict) {
    a.text(id + '-p', pieces.map(function (p) {
      return '<span class="' + P + 'pc ' + (p[2] || 'gray') + (p[3] ? ' ' + P + 'bad' : '') + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></span>';
    }).join(''));
    a.text(id + '-v', verdict ? '<span class="' + P + (verdict[0] ? 'ok' : 'ng') + '">' + (verdict[0] ? '✓' : '✗') + '</span>' + verdict[1] : '');
  };

  var paint = K.paint, jp = K.jp, tone = K.tone;
  var S = [];

  /* ======================= 1. Anatomy of a business email ======================= */
  var A = P + 'an-';
  var anCode = [
    '# Six blocks, top to bottom',
    '宛名 · addressee: company, department, name + 様',
    '挨拶 · opening: いつもお世話になっております',
    '名乗り · who you are: company, then your name',
    '本文 · the purpose first, then the details',
    '結び · closing: よろしくお願いいたします',
    '署名 · signature: company, team, name, contact',
    '',
    '# Layout',
    '改行 · a line break every 30–35 characters',
    '空行 · a blank line between blocks',
    '字下げ · no indent at the start of a paragraph',
    '',
    '# Compared with English email',
    '英文 · “Hi Ken,” and straight to the point',
    '型 · Japanese readers expect the frame',
    '省略 · without it, the mail reads cold or rushed'
  ];
  var anAt = K.finder(anCode, 'anatomy');
  /* the six blocks: Japanese name, English, tone */
  var AN_B = [['宛名', 'Addressee', 'blue'], ['挨拶', 'Opening', 'green'], ['名乗り', 'Who you are', 'purple'],
    ['本文', 'Body', 'amber'], ['結び', 'Closing', 'green'], ['署名', 'Signature', 'gray']];
  AN_B.forEach(function (b) { anAt(b[0] + ' ·'); });
  /* body rows: block, Japanese, gloss */
  var AN_R = [
    [0, 'あおぞらフーズ株式会社', 'Aozora Foods Co., Ltd.'],
    [0, '営業部　高橋様', 'Sales Department, Takahashi-sama'],
    [1, 'いつもお世話になっております。', 'Thank you for your continued support. (a set phrase)'],
    [2, 'クモワークスのマーティンです。', 'This is Martin from Kumo Works.'],
    [3, '導入スケジュールの件でご連絡いたしました。', 'I am writing about the rollout schedule.'],
    [3, '修正版を添付いたしますので、ご確認ください。', 'The revised version is attached; please take a look.'],
    [4, 'ご不明な点がございましたら、お知らせください。', 'If anything is unclear, please let me know.'],
    [4, '引き続きよろしくお願いいたします。', 'I look forward to continuing to work with you.'],
    [5, 'クモワークス株式会社　開発部　レオ・マーティン', 'Kumo Works, Development, Leo Martin']
  ];
  var AN_LEN = AN_R.map(function (r) { return K.chars(r[1]); });
  var AN_LONG = Math.max.apply(null, AN_LEN);
  var AN_LIMIT = 35;
  if (AN_R.length !== 9 || AN_LONG !== 23 || AN_LONG > AN_LIMIT) throw new Error('anatomy: line data');
  var AN_ALL = [A + 'mail', A + 'map', A + 'side', A + 'en', A + 'moral'];
  /* rows of blocks <= upto are shown; block `on` is highlighted; counts adds the character numbers */
  var anMail = function (a, upto, on, counts) {
    var rows = [], last = -1;
    AN_R.forEach(function (r, j) {
      if (r[0] > upto) return;
      if (last >= 0 && r[0] !== last) rows.push({ gap: 1 });
      last = r[0];
      rows.push({ t: AN_B[r[0]][0], tt: AN_B[r[0]][2], j: r[1], e: r[2], s: r[0] === on ? 'on' : (counts ? '' : (on >= 0 ? 'done' : '')), n: counts ? AN_LEN[j] : null });
    });
    K.mailSet(a, A + 'mail', { ttl: 'New message', to: 'takahashi@aozora-foods.example', sj: '導入スケジュール修正版のご送付', rows: rows });
    AN_B.forEach(function (b, k) {
      a.rm(A + 'k' + k, P + 'on ' + P + 'done');
      if (k === on) a.add(A + 'k' + k, P + 'on'); else if (k <= upto) a.add(A + 'k' + k, P + 'done');
    });
  };
  var anBlock = function (k, say, side, wait) {
    return { line: anAt(AN_B[k][0] + ' ·'), say: say, run: function (a) {
      anMail(a, k, k, false);
      K.sideSet(a, A + 'side', side[0], side[1], AN_B[k][2]);
      paint(a, AN_ALL, A + 'mail ' + A + 'map ' + A + 'side');
    }, wait: wait || 4000 };
  };
  S.push({
    level: 'core', id: 'jec-email-anatomy', title: 'Anatomy of a Japanese Business Email', pillar: 'Email', file: 'anatomy.md',
    tag: 'Every Japanese business email has <b>six blocks</b> in a fixed order. Learn the frame once and every email gets easier.',
    code: anCode.join('\n'),
    html: K.mail(A + 'mail', 16, 12, 500, 378) +
      I(A + 'map', 536, 12, '<div class="hd">The six blocks</div>' + AN_B.map(function (b, k) {
        return '<div class="' + P + 'blk ' + b[2] + '" id="' + A + 'k' + k + '"><b>' + (k + 1) + '</b><span>' + b[0] + '</span><small>' + b[1] + '</small></div>';
      }).join(''), { w: 248, cls: 'card gray hidden' }) +
      K.side(A + 'side', 536, 262, 248, 128) +
      I(A + 'en', 536, 12, '', { w: 248, cls: 'card blue hidden' }) +
      K.moral(A + 'moral', 'Same message, six blocks: in Japanese the frame is part of the message'),
    steps: [
      { line: 0, say: 'A Japanese business email follows <b>six blocks</b>, always in the same order. Let us build a real-looking one, block by block.', run: function (a) {
        anMail(a, -1, -1, false);
        K.sideSet(a, A + 'side', 'The situation', K.li('Leo (Kumo Works) sends a revised schedule to a regular client, Takahashi-sama.'), 'gray');
        paint(a, AN_ALL, A + 'mail ' + A + 'map ' + A + 'side');
      }, wait: 3800 },
      anBlock(0, 'It opens with the <b>addressee</b>: the company’s full name, the department, then the name with <b>様</b> (sama). There is no “Dear”.',
        ['宛名 atena', K.li('Company → department → name + 様. Lesson 2 covers titles, 御中 and 各位.')]),
      anBlock(1, 'Next, a set <b>opening</b>. いつもお世話になっております (itsumo osewa ni natte orimasu) marks an ongoing relationship; it is not literal thanks.',
        ['挨拶 aisatsu', K.li('First contact: 初めてご連絡いたします。') + K.li('Inside the company: お疲れ様です。')]),
      anBlock(2, 'Then you <b>name yourself</b>: company first, then your family name. The reader knows who is writing before reading why.',
        ['名乗り nanori', K.li('〇〇の△△です。 or, more formal, 〇〇の△△でございます。')]),
      anBlock(3, 'The <b>body</b> starts with the purpose in one line (〜の件でご連絡いたしました), then the details. The purpose never waits until the end.',
        ['本文 honbun', K.li('Purpose line first, then details, attachments and requests.')]),
      anBlock(4, 'The <b>closing</b> invites questions and ends with よろしくお願いいたします, which does the work of both “Best regards” and “Thanks in advance”.',
        ['結び musubi', K.li('Almost every business email ends with よろしくお願いいたします。')]),
      anBlock(5, 'Last, the <b>signature</b>: company, team and name, with contact details. Set it up once in your mail app.',
        ['署名 shomei', K.li('Company · team · name · phone · email. Many add a line of ― above it.')]),
      { line: anAt('改行 ·', '空行 ·', '字下げ ·'), say: 'Lines stay <b>short</b>: here the longest is ' + AN_LONG + ' characters, under the usual ' + AN_LIMIT + '. Blank lines separate the blocks, and there is no indent.', run: function (a) {
        anMail(a, 5, -1, true);
        K.sideSet(a, A + 'side', 'Layout check', K.li('Longest line: <b>' + AN_LONG + '</b> characters') + K.li('Blank lines: <b>' + (AN_B.length - 1) + '</b>, one between blocks'), 'amber');
        paint(a, AN_ALL, A + 'mail ' + A + 'map ' + A + 'side');
      }, wait: 4200 },
      { line: anAt('英文 ·', '型 ·', '省略 ·'), say: 'An English email might say just “Hi, attached is the new schedule.” In Japanese, the <b>frame</b> is expected; without it the mail reads cold.', run: function (a) {
        anMail(a, 5, -1, false);
        a.text(A + 'en', '<div class="hd">The English version</div>' + K.li('<i>Hi Takahashi-san,</i><br><i>Attached is the revised schedule. Let me know if you have questions.</i><br><i>Leo</i>') +
          K.li('Fine in English. Translated word for word, it skips blocks 2, 3 and 5.', P + 'warn'));
        paint(a, AN_ALL, A + 'mail ' + A + 'en ' + A + 'moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Addressing: 様, 御中, 各位 ======================= */
  var D = P + 'ad-';
  var adCode = [
    '# The addressee line',
    '順番 · company → department → title → name → 様',
    '社名 · the official name; 株式会社 before or after',
    '略称 · never shorten 株式会社 to (株)',
    '',
    '# One honorific only',
    '様 · for a person: 部長　高橋様',
    '二重 · avoid 高橋部長様 (title + 様)',
    '御中 · for an organization: 総務部　御中',
    '併用 · never 御中 and 様 together',
    '各位 · for a group: 関係者各位',
    '重複 · 各位 already respects: no 皆様各位',
    '',
    '# Inside your company',
    '社内 · the title is the honorific: 森課長',
    '同僚 · colleagues: 田中さん',
    'CC · name people in CC: （CC：田中）'
  ];
  var adAt = K.finder(adCode, 'addressing');
  var PC = { co: ['あおぞらフーズ株式会社', 'Company', 'blue'], dept: ['営業部', 'Department', 'green'], ga: ['総務部', 'Department', 'green'],
    ttl: ['部長', 'Title', 'gray'], name: ['高橋', 'Name', 'amber'], sama: ['様', 'Honorific', 'purple'], onchu: ['御中', 'For an organization', 'purple'],
    group: ['プロジェクト関係者', 'A group', 'amber'], kakui: ['各位', 'For a group', 'purple'], mori: ['森', 'Name', 'amber'], kacho: ['課長', 'Title = honorific', 'purple'],
    dev: ['開発部', 'Department', 'green'] };
  var bad = function (p) { return p.concat([1]); };
  /* the rules table: who, form, example */
  var AD_R = [
    ['A person outside', '様', '営業部　部長　高橋様'],
    ['An organization', '御中', 'あおぞらフーズ株式会社　総務部　御中'],
    ['A group of people', '各位', 'プロジェクト関係者各位'],
    ['Inside your company', '課長 / さん', '森課長 · 田中さん']
  ];
  if (AD_R.length !== 4) throw new Error('addressing: rules data');
  var AD_ALL = [D + 'line', D + 'rules', D + 'note', D + 'moral'];
  var adRules = function (a, upto, on) {
    AD_R.forEach(function (r, k) {
      a.rm(D + 'r' + k, P + 'on hidden');
      if (k > upto) a.add(D + 'r' + k, 'hidden');
      if (k === on) a.add(D + 'r' + k, P + 'on');
    });
  };
  var adStep = function (line, say, pieces, verdict, rules, note, wait) {
    return { line: line, say: say, run: function (a) {
      K.lineSet(a, D + 'line', pieces, verdict);
      adRules(a, rules[0], rules[1]);
      if (note) K.sideSet(a, D + 'note', note[0], note[1], note[2]);
      paint(a, AD_ALL, D + 'line ' + D + 'rules' + (note ? ' ' + D + 'note' : ''));
    }, wait: wait || 4000 };
  };
  S.push({
    level: 'core', id: 'jec-addressing', title: 'Addressing People: 様, 御中 and 各位', pillar: 'Email', file: 'addressing.md',
    tag: 'The first line of the email decides the first impression. Build it from pieces and use <b>one honorific only</b>.',
    code: adCode.join('\n'),
    html: K.line(D + 'line', 20, 14, 760) +
      I(D + 'rules', 20, 168, '<div class="hd">Who are you writing to?</div><div class="' + P + 'rt">' + AD_R.map(function (r, k) {
        return '<div class="' + P + 'rr hidden" id="' + D + 'r' + k + '"><span>' + r[0] + '</span><b>' + r[1] + '</b><em>' + r[2] + '</em></div>';
      }).join('') + '</div>', { w: 470, cls: 'card gray hidden' }) +
      K.side(D + 'note', 510, 168, 270, 210) +
      K.moral(D + 'moral', 'Person → 様 · organization → 御中 · group → 各位 · never two at once'),
    steps: [
      adStep(adAt('順番 ·'), 'The <b>宛名</b> (atena) line is built from pieces in a fixed order: company, department, title, name, then one honorific.',
        [['?', 'Company', 'gray'], ['?', 'Department', 'gray'], ['?', 'Title', 'gray'], ['?', 'Name', 'gray'], ['?', 'Honorific', 'gray']], null, [-1, -1],
        ['The pieces', K.li('Big to small: the company first, the person last.')], 3600),
      adStep(adAt('社名 ·', '略称 ·'), 'Start with the company’s <b>official name</b>. 株式会社 may come before or after the name, so copy it exactly, and never shorten it to (株).',
        [PC.co], [true, 'Copied from their signature, not typed from memory'], [-1, -1],
        ['株式会社', K.li('株式会社あおぞら → before') + K.li('あおぞらフーズ株式会社 → after') + K.li('(株) is fine in a table, not in the 宛名.', P + 'warn')]),
      adStep(adAt('様 ·'), 'Add the department, the title, the name and <b>様</b>. The title goes <b>before</b> the name: 部長　高橋様.',
        [PC.co, PC.dept, PC.ttl, PC.name, PC.sama], [true, 'One honorific: 様'], [0, 0],
        ['様 sama', K.li('The safe honorific for anyone outside your company, in email and on paper.')]),
      adStep(adAt('二重 ·'), 'A title like 部長 already shows respect, so many readers see <b>高橋部長様</b> as doubled. Put the title before the name instead.',
        [PC.co, PC.dept, PC.name, bad(PC.ttl), bad(PC.sama)], [false, 'Title + 様 = double honorific'], [0, 0],
        ['Fix', K.li('✗ 高橋部長様', P + 'no') + K.li('✓ 部長　高橋様', P + 'yes')]),
      adStep(adAt('御中 ·'), 'Writing to a company or a department, with no person named? Use <b>御中</b> (onchū) after the organization.',
        [PC.co, PC.ga, PC.onchu], [true, 'Organization → 御中'], [1, 1],
        ['御中 onchū', K.li('Used when you do not know who will read it: an enquiry desk, a team inbox.')]),
      adStep(adAt('併用 ·'), '御中 is for an organization and 様 is for a person, so they <b>never</b> appear together. Once you know the name, drop 御中.',
        [PC.ga, bad(PC.onchu), PC.name, bad(PC.sama)], [false, '御中 + 様 in one line'], [1, 1],
        ['Fix', K.li('✗ 総務部御中　高橋様', P + 'no') + K.li('✓ 総務部　高橋様', P + 'yes')]),
      adStep(adAt('各位 ·', '重複 ·'), 'For a group, use <b>各位</b> (kakui), “to each of you”. It already includes respect, so 皆様各位 is doubled.',
        [PC.group, PC.kakui], [true, 'Group → 各位'], [2, 2],
        ['各位 kakui', K.li('✓ 関係者各位 · 営業部各位', P + 'yes') + K.li('✗ 皆様各位 · 各位様', P + 'no')]),
      adStep(adAt('社内 ·', '同僚 ·', 'CC ·'), 'Inside your company it is lighter: the <b>title</b> works as the honorific (森課長), peers get さん, and people in CC are named.',
        [PC.dev, PC.mori, PC.kacho], [true, 'Inside: title or さん, no 様'], [3, 3],
        ['社内メール', K.li('森課長') + K.li('（CC：田中）') + K.li('お疲れ様です。開発部のマーティンです。')]),
      { line: adAt('様 ·', '御中 ·', '各位 ·'), say: 'One question picks the honorific: <b>who</b> is the reader? A person, an organization, a group, or a colleague.', run: function (a) {
        K.lineSet(a, D + 'line', [PC.co, PC.dept, PC.ttl, PC.name, PC.sama], [true, 'Ready to send']);
        adRules(a, 3, -1);
        paint(a, AD_ALL, D + 'line ' + D + 'rules ' + D + 'moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Email or chat? Matching the register ======================= */
  var R = P + 'rg-';
  var rgCode = [
    '# One request, five versions',
    '社外メール · client email: ご確認いただけますでしょうか',
    '他部署 · other team: ご確認をお願いいたします',
    '上司チャット · chat to your manager: 確認をお願いできますか',
    '同僚 · teammate: 見てもらえますか',
    '親しい · close peer only: 見てもらえる？',
    '',
    '# What chat drops',
    '省く · no 宛名 block, no signature, no long closing',
    '',
    '# What chat keeps',
    '残す · お疲れ様です, です・ます to seniors',
    '要件 · the clear ask and the time',
    '',
    '# Mismatch',
    'ずれ · too formal in chat feels distant',
    '失礼 · too casual in email feels rude'
  ];
  var rgAt = K.finder(rgCode, 'register');
  /* versions: channel, note key, Japanese, reading, English, formality 0-100, tone */
  var RG_V = [
    ['Email · client', '社外メール ·', '資料をご確認いただけますでしょうか。', 'shiryō o go-kakunin itadakemasu deshō ka', 'Could you possibly check the document?', 90, 'purple'],
    ['Email · other team', '他部署 ·', '資料のご確認をお願いいたします。', 'shiryō no go-kakunin o onegai itashimasu', 'I would like to ask you to check the document.', 72, 'blue'],
    ['Chat · your manager', '上司チャット ·', '資料の確認をお願いできますか？', 'shiryō no kakunin o onegai dekimasu ka', 'Could I ask you to check the document?', 55, 'green'],
    ['Chat · a teammate', '同僚 ·', '資料、見てもらえますか？', 'shiryō, mite moraemasu ka', 'Can you take a look at the document?', 38, 'amber'],
    ['Chat · a close peer', '親しい ·', '資料見てもらえる？', 'shiryō mite moraeru', 'Can you look at the doc?', 15, 'gray']
  ];
  RG_V.forEach(function (v) { rgAt(v[1]); });
  for (var rk = 1; rk < RG_V.length; rk++) if (RG_V[rk][5] >= RG_V[rk - 1][5]) throw new Error('register: formality must fall');
  var RG_LANES = RG_V.map(function (v, k) { return R + 'l' + k; });
  var RG_ALL = RG_LANES.concat([R + 'chat', R + 'side', R + 'm0', R + 'm1', R + 'moral']);
  var rgLanes = function (a, upto, on) {
    RG_V.forEach(function (v, k) {
      a.rm(R + 'l' + k, P + 'on ' + P + 'dim');
      if (on >= 0 && k !== on) a.add(R + 'l' + k, P + 'dim');
      if (k === on) a.add(R + 'l' + k, P + 'on');
      a.css(R + 'f' + k, 'width', (k <= upto ? v[5] : 0) + '%');
    });
    return RG_LANES.slice(0, upto + 1).join(' ');
  };
  var rgLane = function (k, say) {
    return { line: rgAt(RG_V[k][1]), say: say, run: function (a) {
      paint(a, RG_ALL, rgLanes(a, k, k));
    }, wait: 3800 };
  };
  var RG_MSG = { who: 'レオ・マーティン', av: 'レ', c: 'blue', tm: '14:02',
    h: 'お疲れ様です。<br>明日の定例の資料、確認をお願いできますか？<br>15時までに見ていただけると助かります。' };
  S.push({
    level: 'core', id: 'jec-chat-register', title: 'Email or Chat? Matching the Register', pillar: 'Chat', file: 'register.md',
    tag: 'The same request changes shape with the <b>channel</b> and the <b>person</b>. Here is one message in five registers.',
    code: rgCode.join('\n'),
    html: RG_V.map(function (v, k) {
      return I(R + 'l' + k, 20, 12 + k * 74, '<span class="' + P + 'lc ' + v[6] + '">' + v[0] + '</span>' +
        '<span class="' + P + 'lm">' + jp(v[2], v[3], v[4]) + '</span>' +
        '<span class="' + P + 'lb"><i class="' + v[6] + '" id="' + R + 'f' + k + '"></i></span>', { w: 760, cls: P + 'lane hidden' });
    }).join('') +
      K.chat(R + 'chat', 20, 20, 440, 250) +
      K.side(R + 'side', 480, 20, 300, 250) +
      I(R + 'm0', 20, 40, '', { w: 370, cls: 'card red hidden' }) +
      I(R + 'm1', 410, 40, '', { w: 370, cls: 'card red hidden' }) +
      K.moral(R + 'moral', 'Match the channel and the person: the full frame for email, short and polite for chat'),
    steps: [
      { line: 0, say: 'You need someone to <b>check a document</b>. Who they are and where you write decide the words. The bar on the right shows how formal each version is.', run: function (a) {
        paint(a, RG_ALL, rgLanes(a, -1, -1));
      }, wait: 3600 },
      rgLane(0, 'To a <b>client</b> by email: いただけますでしょうか is one of the softest ways to ask. Very formal, and right for outside the company.'),
      rgLane(1, 'To <b>another team</b> by email: お願いいたします is polite and direct. Still keigo, a little less distance.'),
      rgLane(2, 'To <b>your manager</b> in chat: shorter, still です・ます. お願いできますか asks rather than tells.'),
      rgLane(3, 'To a <b>teammate</b> in chat: 見てもらえますか, friendly but still polite. This is the everyday register in many teams.'),
      rgLane(4, 'To a <b>close peer</b> only: plain form, 見てもらえる？ Fine between friends; with anyone senior it sounds careless.'),
      { line: rgAt('省く ·'), say: 'Chat <b>drops</b> the email frame: no 宛名 block, no 名乗り, no signature. The channel already shows who you are.', run: function (a) {
        K.chatSet(a, R + 'chat', { ch: '#dev-team', sub: '8 members', msgs: [RG_MSG] });
        K.sideSet(a, R + 'side', 'Dropped in chat', K.li('✗ 宛名 · ✗ 名乗り · ✗ 署名', P + 'no') + K.li('✗ long closing lines', P + 'no'), 'red');
        paint(a, RG_ALL, R + 'chat ' + R + 'side');
      }, wait: 4000 },
      { line: rgAt('残す ·', '要件 ·'), say: 'Chat <b>keeps</b> what matters: お疲れ様です to open, です・ます with seniors, and a clear ask with a <b>time</b> (15時までに).', run: function (a) {
        K.chatSet(a, R + 'chat', { ch: '#dev-team', sub: '8 members', msgs: [RG_MSG] });
        K.sideSet(a, R + 'side', 'Kept in chat', K.li('✓ お疲れ様です', P + 'yes') + K.li('✓ です・ます to seniors', P + 'yes') + K.li('✓ the ask + 15時までに', P + 'yes'), 'green');
        paint(a, RG_ALL, R + 'chat ' + R + 'side');
      }, wait: 4000 },
      { line: rgAt('ずれ ·', '失礼 ·'), say: 'A <b>mismatch</b> shows quickly: client-level keigo in a team chat feels distant, and chat style in a client email feels rude.', run: function (a) {
        a.text(R + 'm0', '<div class="hd">Too formal · team chat</div>' + K.li(jp('ご確認いただけますでしょうか。何卒よろしくお願い申し上げます。', '', 'Reads like a letter to a client: distant.')));
        a.text(R + 'm1', '<div class="hd">Too casual · client email</div>' + K.li(jp('資料見てもらえる？', '', 'Plain form to a client: rude.')));
        paint(a, RG_ALL, R + 'm0 ' + R + 'm1');
        a.flash(R + 'm0 ' + R + 'm1', 'shake');
      }, wait: 4000 },
      { line: rgAt('社外メール ·', '親しい ·'), say: 'So before you write, ask two things: <b>where</b> (email or chat) and <b>to whom</b> (outside, senior, peer). Then pick the line.', run: function (a) {
        paint(a, RG_ALL, rgLanes(a, 4, -1).split(' ').slice(0, 4).join(' ') + ' ' + R + 'moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-email-anatomy': {
      facts: [
        ['宛名 atena', 'the addressee lines at the top: company, department, name + 様'],
        ['お世話になっております osewa ni natte orimasu', 'the standard opening to people outside the company; it signals an ongoing relationship'],
        ['名乗り nanori', 'naming yourself after the opening: company first, then your family name'],
        ['よろしくお願いいたします yoroshiku onegai itashimasu', 'the standard closing; it asks for continued goodwill and cooperation'],
        ['署名 shomei', 'the signature block: company, team, name, phone, email']
      ],
      pitfalls: [
        'Starting with the details and putting the purpose at the end.',
        'Writing “Dear Takahashi-sama”: Japanese emails start with the company and name, no greeting word.',
        'Very long lines that the reader must scroll sideways, or one block of text with no blank lines.',
        'Forgetting your own name: the reader should not have to read the signature to know who wrote.'
      ],
      uses: [
        'Every first email to a Japanese client, partner or supplier.',
        'Internal email to another department, with お疲れ様です as the opening.',
        'A template in your mail app, so the frame is ready and you write only the body.'
      ],
      interview: [
        { q: 'Why does a Japanese email repeat the company name and your name when the sender address already shows them?', a: 'The frame is expected politeness and helps the reader file the mail: the addressee and the self-introduction make clear who is talking to whom, even when the mail is forwarded or printed.' },
        { q: 'What goes in the first line of the body?', a: 'The purpose, for example 〜の件でご連絡いたしました, so the reader knows why you wrote before reading the details.' }
      ]
    },
    'jec-addressing': {
      facts: [
        ['様 sama', 'the honorific for a person outside your company'],
        ['御中 onchū', 'used after a company or department name when no person is named'],
        ['各位 kakui', '“to each of you”: for a group; it already includes respect'],
        ['前株・後株 maekabu / atokabu', 'whether 株式会社 comes before or after the company name; copy the official form'],
        ['役職 yakushoku', 'a job title such as 部長 or 課長; inside the company it works as an honorific']
      ],
      pitfalls: [
        'Writing 高橋部長様: many readers see title + 様 as a double honorific.',
        'Using 御中 and 様 together.',
        'Shortening 株式会社 to (株) in the addressee line.',
        'Adding 様 to your own colleagues when writing to a client: your side gets no honorific.'
      ],
      uses: [
        'The first line of every external email and of printed letters and envelopes.',
        'Emails to a shared inbox such as a support desk (御中).',
        'Announcements to a project team or a whole department (各位).'
      ],
      interview: [
        { q: 'You know only the department, not the person. How do you address the email?', a: 'Company name, department name, then 御中, for example あおぞらフーズ株式会社　総務部　御中.' },
        { q: 'Why not write 皆様各位?', a: '各位 already means “each of you” with respect, so adding 皆様 repeats it. Use 関係者各位 or 皆様 alone.' }
      ]
    },
    'jec-chat-register': {
      facts: [
        ['お疲れ様です otsukaresama desu', 'the usual opening of internal messages and chat posts; not used with clients'],
        ['〜ていただけますでしょうか', 'a very soft request; right for clients, heavy in a team chat'],
        ['〜てもらえますか', 'a friendly polite request between teammates'],
        ['敬体・常体 keitai / jōtai', 'です・ます style and plain style; plain style is for close peers'],
        ['レジスター register', 'the level of formality a situation needs']
      ],
      pitfalls: [
        'Copying the full email frame into chat: it reads as stiff and slow.',
        'Using plain form with a senior because chat “feels casual”.',
        'Writing to a client in a shared chat channel in the same tone as your teammates.',
        'Ignoring your team’s own rules: some teams agree to skip お疲れ様です in chat.'
      ],
      uses: [
        'Choosing between email and Slack or Teams for a request.',
        'Shared channels with clients (for example Slack Connect), where the client register still applies.',
        'Rewriting one message for different readers.'
      ],
      interview: [
        { q: 'When would you move a conversation from chat to email?', a: 'When it is formal or needs a record: quotes, contracts, decisions, apologies to clients, or anything people outside the team must see.' },
        { q: 'Is plain form ever fine at work?', a: 'Yes, between close peers who use it with each other. With seniors, clients or people you do not know well, keep です・ます.' }
      ]
    }
  });
})();
