/* Kanji Builder track: Real-world lessons (level 'pro'): station and shop signs, a client email, a kanji plan
 * for working life. Adds four views to the engine from core.js (window.TKB): signs, doc (a text with marked
 * words and callouts), tiles (a kanji set) and words (a word grid). Every step paints its full end state.
 * The station, companies, people and email are fictional. Figures are computed from fixed data and checked.
 * CSS: core.css + realworld.css (every class and id starts with tkanjibuild-). */
(function () {
  'use strict';
  var T = window.TKB, lesson = T.lesson, fail = T.fail, D = T.D, P = T.P, note = T.note, J = T.J, checkS = T.checkS;
  var S = [];

  /* ---------- extra views ---------- */
  /* signs: { items: [{ s: S, st: plate | door | exit | shop }], note } */
  T.V.signs = function (d, w) {
    if (!d.items.length || d.items.length > 4) fail(w, 'signs: 1-4 items');
    return '<div class="' + P + 'sgs">' + d.items.map(function (it, k) {
      checkS(it.s, w);
      return '<div class="' + P + 'sg ' + P + 'sg-' + (it.st || 'plate') + ' ' + P + 'pop"' + D(k * 400) + '><b>' + it.s[0] + '</b></div>';
    }).join('') + '</div><div class="' + P + 'sgs ' + P + 'sgr">' + d.items.map(function (it, k) {
      return '<div class="' + P + 'sgt ' + P + 'pop"' + D(k * 400 + 300) + '>' + J(['' + it.s[1], '', it.s[2], it.s[3]]) + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 400 + 500);
  };

  /* doc: { title, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys], note } */
  T.V.doc = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'doc: no key ' + k); });
    return '<div class="' + P + 'dw"><div class="' + P + 'doc">' + (d.title ? '<div class="' + P + 'dt">' + d.title + '</div>' : '') +
      d.lines.map(function (ln) {
        return '<div class="' + P + 'dl">' + ln.map(function (sg) {
          if (!sg[1]) return sg[0];
          if (!d.keys[sg[1]]) fail(w, 'doc: no key ' + sg[1]);
          return '<span class="' + P + 'mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' ' + P + 'on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="' + P + 'calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="' + P + 'call ' + c[1] + ' ' + P + 'pop"' + D(300 + j * 350) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 350);
  };

  /* tiles: { h, count: text, k: [[kanji, reading]], t, note } */
  T.V.tiles = function (d, w) {
    if (!d.k.length || d.k.length > 33) fail(w, 'tiles: 1-33 kanji');
    return '<div class="' + P + 'tth ' + (d.t || 'blue') + '"><span>' + d.h + '</span><b>' + d.count + '</b></div>' +
      '<div class="' + P + 'tiles">' + d.k.map(function (k, j) {
        if (k.length !== 2 || k[0].length !== 1) fail(w, 'tile ' + k[0]);
        return '<div class="' + P + 'tile ' + (d.t || 'blue') + ' ' + P + 'pop"' + D(j * 45) + '><b>' + k[0] + '</b><span>' + k[1] + '</span></div>';
      }).join('') + '</div>' + note(d.note, d.k.length * 45 + 300);
  };

  /* words: { items: [S], cols, t, note } */
  T.V.words = function (d, w) {
    if (!d.items.length || d.items.length > 12) fail(w, 'words: 1-12 items');
    return '<div class="' + P + 'wds" style="--n:' + (d.cols || 4) + '">' + d.items.map(function (s, k) {
      checkS(s, w);
      return '<div class="card ' + (d.t || 'blue') + ' ' + P + 'wd ' + P + 'pop"' + D(k * 90) + '>' + J(s) + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 90 + 300);
  };

  /* ======================= 10. Station and shop signs ======================= */
  var SIGN_KANJI = [['出', 'で'], ['口', 'ぐち'], ['入', 'いり'], ['改', 'カイ'], ['札', 'サツ'], ['乗', 'の'], ['換', 'か'], ['北', 'きた'],
    ['南', 'みなみ'], ['東', 'ひがし'], ['西', 'にし'], ['営', 'エイ'], ['業', 'ギョウ'], ['中', 'チュウ'], ['準', 'ジュン'], ['備', 'ビ'],
    ['押', 'お'], ['引', 'ひ'], ['非', 'ヒ'], ['常', 'ジョウ'], ['禁', 'キン'], ['煙', 'エン']];
  var SIGN_WORDS = '出口 入口 改札 乗り換え 北口 南口 東口 西口 営業中 準備中 押 引 非常口 禁煙';
  /* every kanji in the sign words is in the tile set, and every tile is used */
  (function () {
    var used = {}, set = {};
    SIGN_KANJI.forEach(function (k) { if (set[k[0]]) fail('kb-signs', 'duplicate ' + k[0]); set[k[0]] = 1; });
    SIGN_WORDS.replace(/[\u4e00-\u9fff]/g, function (c) { if (!set[c]) fail('kb-signs', 'missing tile ' + c); used[c] = 1; return c; });
    if (Object.keys(used).length !== SIGN_KANJI.length || SIGN_KANJI.length !== 22) fail('kb-signs', 'tile count');
  })();
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'kb-signs', title: 'Reading Signs at a Station', pillar: 'Getting around', file: 'kb-signs.md',
    tag: 'Your first week in Japan: station and shop signs reuse a <b>small set of kanji</b>. Learn those 22 first and you can find your way.',
    moral: 'Learn the 22 sign kanji first: they get you through the station',
    code: [
      '# First week in Japan',
      'Signs reuse a small set of kanji',
      '',
      '# Ways in and out',
      '出口 exit · 入口 entrance',
      '改札 ticket gate · 乗り換え transfer',
      '',
      '# Directions',
      '北口 南口 東口 西口: north, south, east, west exits',
      '',
      '# Shops and doors',
      '営業中 open · 準備中 getting ready (closed)',
      '押 push · 引 pull',
      '',
      '# Safety',
      '非常口 emergency exit · 禁煙 no smoking',
      '',
      '# A message from a colleague',
      '西口の改札を出たところで待っています。',
      '',
      '# The sign kanji',
      '22 kanji cover every sign above'
    ],
    steps: [
      { at: ['# Ways in and out', '出口 exit · 入口 entrance'], head: ['出口と入口', 'でぐちといりぐち', 'deguchi to iriguchi', 'exit and entrance'],
        say: 'Priya, a new engineer from Bengaluru, steps off her first train in Japan. The two signs she needs most: <b>出口</b> (exit) and <b>入口</b> (entrance).',
        v: 'signs', d: { items: [{ s: ['出口', 'でぐち', 'deguchi', 'exit'], st: 'plate' }, { s: ['入口', 'いりぐち', 'iriguchi', 'entrance'], st: 'plate' }],
          note: 'Both end in <b>口</b> (mouth): an opening you go through.' } },
      { at: ['出口 exit · 入口 entrance'], head: ['出 + 口', 'で + ぐち', 'de + guchi', 'go out + opening'],
        say: 'Build it from parts: <b>出</b> (go out) + <b>口</b> (mouth, opening) = the opening you go out of. Note 口 is read <b>ぐち</b> here.',
        v: 'build', d: { parts: [['出', 'go out · で'], ['口', 'opening · ぐち']], result: ['出口', 'でぐち', 'deguchi', 'exit'], t: 'amber',
          hook: 'Our hook: 出 looks like <b>two mountains</b> stacked up; climb out over them to the exit.' } },
      { at: ['改札 ticket gate · 乗り換え transfer'], head: ['改札と乗り換え', 'かいさつとのりかえ', 'kaisatsu to norikae', 'ticket gate and transfer'],
        say: 'Inside the station: <b>改札</b> is the ticket gate where you tap your IC card, and <b>乗り換え</b> (also 乗換) points to a transfer.',
        v: 'signs', d: { items: [{ s: ['改札', 'かいさつ', 'kaisatsu', 'ticket gate'], st: 'plate' }, { s: ['乗り換え', 'のりかえ', 'norikae', 'transfer (change trains)'], st: 'plate' }],
          note: '乗る (ride) + 換える (change): <b>change what you ride</b>.' } },
      { at: ['# Directions', '北口 南口 東口 西口: north, south, east, west exits'], head: ['東西南北', 'とうざいなんぼく', 'tōzai nanboku', 'the four directions'],
        say: 'Big stations name their exits by direction. Meet someone at the wrong one and you may be a long walk apart.',
        v: 'signs', d: { items: [{ s: ['北口', 'きたぐち', 'kitaguchi', 'north exit'], st: 'plate' }, { s: ['南口', 'みなみぐち', 'minamiguchi', 'south exit'], st: 'plate' },
          { s: ['東口', 'ひがしぐち', 'higashiguchi', 'east exit'], st: 'plate' }, { s: ['西口', 'にしぐち', 'nishiguchi', 'west exit'], st: 'plate' }],
          note: '東 hook: the <b>sun</b> (日) rising behind a <b>tree</b> (木), in the east.' } },
      { at: ['# Shops and doors', '営業中 open · 準備中 getting ready (closed)', '押 push · 引 pull'], head: ['お店のドア', 'おみせのドア', 'omise no doa', 'a shop door'],
        say: 'At a café door: <b>営業中</b> means open, <b>準備中</b> means getting ready, so closed for now. On the door itself: <b>押</b> push, <b>引</b> pull.',
        v: 'signs', d: { items: [{ s: ['営業中', 'えいぎょうちゅう', 'eigyōchū', 'open'], st: 'shop' }, { s: ['準備中', 'じゅんびちゅう', 'junbichū', 'getting ready (closed)'], st: 'shop' },
          { s: ['押', 'おす', 'osu', 'push'], st: 'door' }, { s: ['引', 'ひく', 'hiku', 'pull'], st: 'door' }],
          note: '押 has 扌 (hand): you <b>push</b> with your hand. 引 is a bow being <b>pulled</b>.' } },
      { at: ['# Safety', '非常口 emergency exit · 禁煙 no smoking'], head: ['安全のサイン', 'あんぜんのサイン', 'anzen no sain', 'safety signs'],
        say: 'Two safety signs: <b>非常口</b>, the emergency exit (shown on green signs with a running figure), and <b>禁煙</b>, no smoking.',
        v: 'signs', d: { items: [{ s: ['非常口', 'ひじょうぐち', 'hijōguchi', 'emergency exit'], st: 'exit' }, { s: ['禁煙', 'きんえん', 'kin’en', 'no smoking'], st: 'door' }],
          note: '非常 = emergency (the negative-first compound you met earlier) + 口 = opening.' } },
      { at: ['# A message from a colleague', '西口の改札を出たところで待っています。'], head: ['同僚からのメッセージ', 'どうりょうからのメッセージ', 'dōryō kara no messēji', 'a message from a colleague'],
        say: 'Her colleague Kenta messages her. Two sign words tell her exactly where to go: <b>西口</b> and <b>改札</b>.',
        v: 'doc', d: { title: 'Kenta · 8:52', keys: {
          w: ['西口 · にしぐち', 'blue', 'the west exit'], g: ['改札 · かいさつ', 'amber', 'the ticket gate'], o: ['出たところ · でたところ', 'green', 'just after you go out'] },
          on: ['w', 'g', 'o'], lines: [[['西口', 'w'], ['の'], ['改札', 'g'], ['を'], ['出たところ', 'o'], ['で待っています。']]],
          note: '“I’m waiting just outside the <b>west exit</b> ticket gate.”' } },
      { at: ['# The sign kanji', '22 kanji cover every sign above'], head: ['サインの漢字22字', 'サインのかんじにじゅうにじ', 'sain no kanji nijūni-ji', 'the 22 sign kanji'],
        say: 'Every sign in this lesson uses just these <b>22 kanji</b>. They are a great first set for anyone arriving in Japan.',
        v: 'tiles', d: { h: 'Sign kanji', count: '22 kanji', t: 'green', k: SIGN_KANJI,
          note: 'The reading shown is the one used <b>in the sign words above</b>.' } }
    ]
  }));

  /* ======================= 11. A client email ======================= */
  var WORK_WORDS = [
    ['件名', 'けんめい', 'kenmei', 'subject line'], ['御中', 'おんちゅう', 'onchū', 'to (a company)'], ['様', 'さま', 'sama', 'Mr / Ms (a person)'],
    ['添付', 'てんぷ', 'tenpu', 'attachment'], ['確認', 'かくにん', 'kakunin', 'check, confirm'], ['資料', 'しりょう', 'shiryō', 'documents, materials'],
    ['見積書', 'みつもりしょ', 'mitsumorisho', 'quotation'], ['請求書', 'せいきゅうしょ', 'seikyūsho', 'invoice'], ['納期', 'のうき', 'nōki', 'delivery date'],
    ['会議', 'かいぎ', 'kaigi', 'meeting'], ['担当', 'たんとう', 'tantō', 'person in charge'], ['締切', 'しめきり', 'shimekiri', 'deadline']];
  if (WORK_WORDS.length !== 12) fail('kb-work-email', 'word count');
  var MAIL_KEYS = {
    sub: ['件名 · けんめい', 'purple', 'subject line'], sama: ['様 · さま', 'blue', 'polite title after a person’s name'],
    quote: ['見積書 · みつもりしょ', 'amber', 'the quotation (price offer)'], att: ['添付 · てんぷ', 'amber', 'attached: open the file'],
    due: ['納期 · のうき', 'red', 'delivery date: March 14'], chk: ['ご確認 · ごかくにん', 'green', 'please check it'],
    close: ['よろしくお願いいたします', 'gray', 'the standard polite close']
  };
  var MAIL = [
    [['件名', 'sub'], ['：お'], ['見積書', 'quote'], ['送付のご連絡']],
    [['株式会社ソラノワ　営業部']],
    [['山川'], ['様', 'sama']],
    [['いつもお世話になっております。ハナビ工業の佐藤です。']],
    [['ご依頼いただいた'], ['見積書', 'quote'], ['を'], ['添付', 'att'], ['いたします。']],
    [['納期', 'due'], ['は3月14日です。']],
    [['ご確認', 'chk'], ['のほど、'], ['よろしくお願いいたします', 'close'], ['。']]
  ];
  var mail = function (on, extra) { return { title: 'From: 佐藤 (ハナビ工業)', keys: MAIL_KEYS, lines: MAIL, on: on, note: extra }; };
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'kb-work-email', title: 'Kanji in a Client Email', pillar: 'Work email', file: 'kb-work-email.md',
    tag: 'Business email repeats the <b>same kanji words</b>. Read a short client email and pull out who, what and by when.',
    moral: 'Learn work kanji as whole words: subject, attachment, quotation, delivery date',
    code: [
      '# A client email',
      'Business email repeats the same kanji words',
      '',
      '# Header',
      '件名 subject · 様 to a person · 御中 to a company',
      'Never use 御中 and 様 together',
      '',
      '# Body',
      '見積書 quotation · 添付 attached',
      '納期 delivery date',
      '',
      '# Close',
      'ご確認のほど、よろしくお願いいたします',
      '',
      '# Twelve work words',
      '件名 御中 様 添付 確認 資料 見積書 請求書 納期 会議 担当 締切',
      '',
      '# Action',
      'Find who, what and by when'
    ],
    steps: [
      { at: ['# A client email', 'Business email repeats the same kanji words'], head: ['取引先からのメール', 'とりひきさきからのメール', 'torihikisaki kara no mēru', 'an email from a client'],
        say: 'Ana works in sales at Soranowa, a fictional design firm in Tokyo. An email arrives from a supplier. At first it looks like a wall of kanji.',
        v: 'doc', d: mail([], 'Seven lines. Only <b>six kanji words</b> carry the meaning.') },
      { at: ['# Header', '件名 subject · 様 to a person · 御中 to a company'], head: ['件名と様', 'けんめいとさま', 'kenmei to sama', 'subject and title'],
        say: 'Start with the header: <b>件名</b> is the subject line, and <b>様</b> after a name is the polite title, like Mr or Ms.',
        v: 'doc', d: mail(['sub', 'sama']) },
      { at: ['件名 subject · 様 to a person · 御中 to a company', 'Never use 御中 and 様 together'], head: ['御中と様', 'おんちゅうとさま', 'onchū to sama', 'company or person'],
        say: '<b>御中</b> goes after a company or department; <b>様</b> after a person. Use one or the other, never both.',
        v: 'pairs', d: { items: [
          [['株式会社ソラノワ 御中 山川様', '', '', 'company + 御中 + person + 様'], ['株式会社ソラノワ 営業部 山川様', '', '', 'company, department, then the person + 様'], 'Writing to a person? Drop 御中 and keep <b>様</b>.'],
          [['株式会社ソラノワ様', '', '', 'a company + 様 (unusual on an address)'], ['株式会社ソラノワ 御中', 'かぶしきがいしゃソラノワ おんちゅう', '', 'to the company'], 'Writing to the company in general? Use <b>御中</b>.']] } },
      { at: ['# Body', '見積書 quotation · 添付 attached'], head: ['見積書と添付', 'みつもりしょとてんぷ', 'mitsumorisho to tenpu', 'quotation and attachment'],
        say: 'The body: the <b>見積書</b> (quotation) you asked for is <b>添付</b> (attached). That tells Ana to open the file.',
        v: 'doc', d: mail(['quote', 'att'], '書 at the end means a <b>document</b>: 見積書, 請求書, 報告書.') },
      { at: ['納期 delivery date'], head: ['納期', 'のうき', 'nōki', 'delivery date'],
        say: '<b>納期</b> is the delivery date: 納 (deliver) + 期 (period). Here it is March 14, the date Ana must plan around.',
        v: 'doc', d: mail(['due'], '<b>納期</b> and <b>締切</b> (deadline) are dates to put in your calendar at once.') },
      { at: ['# Close', 'ご確認のほど、よろしくお願いいたします'], head: ['結びのことば', 'むすびのことば', 'musubi no kotoba', 'the closing line'],
        say: 'The close: <b>ご確認</b> asks her to check it, and <b>よろしくお願いいたします</b> is the standard polite ending.',
        v: 'doc', d: mail(['chk', 'close'], 'You will see this closing line in almost <b>every</b> work email.') },
      { at: ['# Twelve work words', '件名 御中 様 添付 確認 資料 見積書 請求書 納期 会議 担当 締切'], head: ['仕事の言葉12', 'しごとのことば12', 'shigoto no kotoba 12', 'twelve work words'],
        say: 'These <b>12 words</b> turn up in work email again and again. Learn them as whole words, with their readings.',
        v: 'words', d: { cols: 4, t: 'blue', items: WORK_WORDS } },
      { at: ['# Action', 'Find who, what and by when'], head: ['だれが・何を・いつまでに', 'だれが・なにを・いつまでに', '', 'who, what, by when'],
        say: 'Ana now has what she needs: <b>who</b> sent it, <b>what</b> to do and <b>by when</b>. Her reply can start with ご確認いたしました, “I have checked it”.',
        v: 'cards', d: { items: [
          { h: 'who', t: 'blue', big: '佐藤', n: 'Mr Sato at Hanabi Kogyo (fictional), the supplier.' },
          { h: 'what', t: 'amber', big: '見積書', n: 'Open the attached <b>quotation</b> and check it.' },
          { h: 'by when', t: 'red', big: '3月14日', n: 'The <b>delivery date</b>: plan the project around it.' }] } }
    ]
  }));

  /* ======================= 12. A kanji plan for working life ======================= */
  var JOYO = 2136;
  var PHASES = [['Daily life: signs, food, numbers', 300, 'green'], ['Work and the news', 700, 'blue'], ['The rest of the list', 1136, 'purple']];
  if (PHASES.reduce(function (n, p) { return n + p[1]; }, 0) !== JOYO) fail('kb-plan', 'phase data');
  /* pace: [new per day, study days a week]; weeks to finish = ceil(JOYO / per week); settled reviews = new x 5 */
  var PACE = [[10, 5], [15, 5], [25, 5]];
  var PACE_OUT = PACE.map(function (p) { return [p[0] * p[1], Math.ceil(JOYO / (p[0] * p[1])), p[0] * 5]; });
  if (PACE_OUT.map(function (r) { return r.join('/'); }).join(',') !== '50/43/50,75/29/75,125/18/125') fail('kb-plan', 'pace data');
  var PACE_ROWS = [
    [['10 a day', 'gentle'], '50', '43 weeks', '50 a day'],
    [['15 a day', 'steady'], '75', '29 weeks', '75 a day'],
    [['25 a day', 'intense'], '125', '18 weeks', '125 a day']];
  PACE_ROWS.forEach(function (r, k) {
    var o = PACE_OUT[k];
    var has = function (t, n) { return new RegExp('(^|\\D)' + n + '(\\D|$)').test(t); };
    if (r[1] !== String(o[0]) || !has(r[2], o[1]) || !has(r[3], o[2])) fail('kb-plan', 'pace labels');
  });
  /* unknown kanji on one page of a company notice (fictional learner) */
  var UNKNOWN = [['week 4', 24], ['week 12', 13], ['week 24', 5]];
  if (UNKNOWN.some(function (u, k) { return k && u[1] >= UNKNOWN[k - 1][1]; })) fail('kb-plan', 'unknown data');
  var UNKNOWN_LBL = ['24 unknown', '13 unknown', '5 unknown'];
  UNKNOWN_LBL.forEach(function (l, k) { if (l.replace(/\D/g, '') !== String(UNKNOWN[k][1])) fail('kb-plan', 'unknown labels'); });
  var PHASE_LBL = ['300 kanji', '700 kanji', '1,136 kanji'];
  PHASE_LBL.forEach(function (l, k) { if (l.replace(/\D/g, '') !== String(PHASES[k][1])) fail('kb-plan', 'phase labels'); });
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'kb-plan', title: 'A Kanji Plan for Working Life', pillar: 'Planning', file: 'kb-plan.md',
    tag: 'Leo, a software tester moving to Osaka, plans his kanji: <b>the goal</b>, <b>the order</b>, <b>the pace</b> and <b>how to measure</b> progress.',
    moral: 'A steady pace you keep beats a fast one you drop',
    code: [
      '# The goal',
      '常用漢字: 2,136 kanji for everyday writing (2010 list)',
      'The JLPT has no official kanji list: check the official site',
      '',
      '# Pick an order',
      'Daily life first, then your job, rare ones last',
      '',
      '# Pace',
      '15 new kanji a day, 5 days a week',
      '2,136 ÷ 75 a week ≈ 29 weeks',
      '',
      '# Your job’s words',
      '不具合 仕様 対応 修正',
      '',
      '# Typing at work',
      'Pick the right kanji from the input list',
      '',
      '# Measure',
      'Count unknown kanji on one real page'
    ],
    steps: [
      { at: ['# The goal', '常用漢字: 2,136 kanji for everyday writing (2010 list)', 'The JLPT has no official kanji list: check the official site'], head: ['常用漢字', 'じょうようかんじ', 'jōyō kanji', 'the everyday-use kanji'],
        say: 'The official <b>常用漢字</b> list, last revised in 2010, has <b>2,136</b> kanji for everyday writing. It is a sensible long-term goal.',
        v: 'cards', d: { items: [
          { h: '常用漢字 · 2010', t: 'purple', big: '2,136', n: 'The official list for <b>everyday</b> writing: newspapers, notices, forms.' },
          { h: 'JLPT', t: 'amber', big: 'no list', n: 'The JLPT has <b>no official kanji list</b>. Check the official JLPT site for what it tests.' },
          { h: 'Leo’s goal', t: 'green', big: 'work', n: 'Read work email and notices in <b>Osaka</b> without a dictionary.' }] } },
      { at: ['# Pick an order', 'Daily life first, then your job, rare ones last'], head: ['順番を決める', 'じゅんばんをきめる', 'junban o kimeru', 'pick an order'],
        say: 'Order matters more than speed. Leo splits the 2,136 into three phases: <b>daily life</b> first, then <b>work</b>, then the rest.',
        v: 'bars', d: { max: 1200, items: PHASES.map(function (p, k) { return [p[0], p[1], p[2], PHASE_LBL[k]]; }),
          note: 'Phase 1 pays off on <b>day one</b>: signs, menus, train stations.' } },
      { at: ['# Pace', '15 new kanji a day, 5 days a week', '2,136 ÷ 75 a week ≈ 29 weeks'], head: ['ペースを選ぶ', 'ペースをえらぶ', 'pēsu o erabu', 'choose a pace'],
        say: 'Three paces, with 5 study days a week. Faster finishes sooner, but the <b>review load</b> grows with it. Leo picks <b>15 a day</b>.',
        v: 'rows', d: { cols: ['new kanji', 'per week', 'to finish', 'settled reviews'], ct: ['blue', 'gray', 'green', 'amber'], w: '1.2fr 1fr 1fr 1.2fr', on: 1, rows: PACE_ROWS,
          note: 'Settled reviews = new a day × 5 reviews each (from the spaced review lesson).' } },
      { at: ['15 new kanji a day, 5 days a week'], head: ['一週間の予定', 'いっしゅうかんのよてい', 'isshūkan no yotei', 'a week’s plan'],
        say: 'A week that fits a full-time job: short weekday sessions, a catch-up day, and one day of <b>real reading</b>.',
        v: 'rows', d: { cols: ['day', 'what', 'time'], ct: ['purple', 'blue', 'gray'], w: '1fr 2.4fr 0.8fr', rows: [
          ['Mon–Fri', 'reviews first, then 15 new kanji with hooks', '25 min'],
          ['Saturday', 'catch up on missed reviews, no new kanji', '30 min'],
          ['Sunday', 'read one real page: a notice, a menu, a news story', '20 min']],
          note: 'Commute time on the train is perfect for reviews.' } },
      { at: ['# Your job’s words', '不具合 仕様 対応 修正'], head: ['仕事の言葉を先に', 'しごとのことばをさきに', 'shigoto no kotoba o saki ni', 'your job’s words first'],
        say: 'Leo moves the kanji of <b>his own job</b> forward. A tester sees these four words every day in bug reports.',
        v: 'words', d: { cols: 4, t: 'purple', items: [
          ['不具合', 'ふぐあい', 'fuguai', 'defect, bug'], ['仕様', 'しよう', 'shiyō', 'specification'],
          ['対応', 'たいおう', 'taiō', 'handling, response'], ['修正', 'しゅうせい', 'shūsei', 'fix, correction']],
          note: '不具合 uses the <b>negative-first</b> pattern: 不 (not) + 具合 (condition).' } },
      { at: ['# Typing at work', 'Pick the right kanji from the input list'], head: ['入力で選ぶ', 'にゅうりょくでえらぶ', 'nyūryoku de erabu', 'choosing when typing'],
        say: 'At work you mostly <b>type</b>. Type きかん and the input method offers several words: you must <b>recognise</b> the right one.',
        v: 'cards', d: { cols: 4, on: 0, items: [
          { h: 'きかん ①', t: 'green', big: '期間', n: '<b>period</b>: 契約期間 (contract period)' },
          { h: 'きかん ②', t: 'gray', big: '機関', n: 'organisation, engine' },
          { h: 'きかん ③', t: 'gray', big: '気管', n: 'windpipe' },
          { h: 'きかん ④', t: 'gray', big: '帰還', n: 'return (home)' }],
          note: 'Reading to recognise matters more at work than writing by hand.' } },
      { at: ['# Measure', 'Count unknown kanji on one real page'], head: ['進み具合を測る', 'すすみぐあいをはかる', 'susumi guai o hakaru', 'measure your progress'],
        say: 'Every few weeks, Leo takes one page of a real company notice and counts the kanji he <b>cannot read</b>. The number falls as he goes.',
        v: 'bars', d: { max: 30, items: UNKNOWN.map(function (u, k) { return [u[0], u[1], k === 2 ? 'green' : 'amber', UNKNOWN_LBL[k]]; }),
          note: 'One real page beats any test score for measuring <b>work-ready</b> reading.' } },
      { at: ['# Pace', '15 new kanji a day, 5 days a week'], head: ['続けること', 'つづけること', 'tsuzukeru koto', 'keep going'],
        say: 'The plan only works if it <b>survives</b> busy weeks. Pick a pace you can keep on your worst week, not your best.',
        v: 'cards', d: { items: [
          { h: 'order', t: 'green', big: 'life → work', n: 'Kanji you will <b>see this week</b> come first.' },
          { h: 'pace', t: 'blue', big: '15 / day', n: '29 weeks to the full list, with weekends light.' },
          { h: 'measure', t: 'amber', big: '1 page', n: 'Count unknown kanji on a real page each month.' }] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-signs': {
      facts: [['出口 · 入口', 'でぐち exit · いりぐち entrance'], ['改札 (かいさつ)', 'Ticket gate'], ['乗り換え (のりかえ)', 'Transfer, change trains'],
        ['営業中 · 準備中', 'Open · getting ready (closed)'], ['非常口 (ひじょうぐち)', 'Emergency exit: green signs with a running figure']],
      pitfalls: ['Arranging to meet “at the station” without naming the exit: 北口 and 南口 can be far apart.', 'Reading 準備中 as “open soon, come in”: it means not open yet.'],
      uses: ['Finding the right exit and transfer on your first days in Japan.', 'Knowing when a shop is open and which way a door opens.'],
      interview: [{ q: 'A colleague says 「東口の改札で」. Where do you go?', a: 'To the ticket gate (改札) at the east exit (東口) of the station.' }]
    },
    'kb-work-email': {
      facts: [['件名 (けんめい)', 'Subject line'], ['御中 / 様', 'To a company or department / to a person; never both'],
        ['見積書 · 請求書', 'Quotation · invoice'], ['納期 · 締切', 'Delivery date · deadline']],
      pitfalls: ['Writing 御中 and 様 together on one address.', 'Missing the 納期 because it sits in the middle of polite phrases.'],
      uses: ['Reading supplier and client emails quickly and acting on them.', 'Writing correct address lines in your own emails.'],
      interview: [{ q: 'An email says 「見積書を添付いたします。納期は3月14日です。」 What do you do?', a: 'Open the attached quotation, check it, and note March 14 as the delivery date.' }]
    },
    'kb-plan': {
      facts: [['常用漢字 (じょうようかんじ)', '2,136 kanji for everyday writing; list revised in 2010'], ['JLPT', 'No official kanji list; check the official site'],
        ['Pace example', '15 a day × 5 days = 75 a week → 29 weeks for 2,136'], ['Typing', 'At work you mostly recognise and choose kanji from the input list']],
      pitfalls: ['Starting at 30 new kanji a day and quitting in week five.', 'Learning rare kanji before the ones on your own signs and screens.'],
      uses: ['Planning kanji study around a full-time job.', 'Moving job-specific words (不具合, 仕様) to the front of the queue.'],
      interview: [{ q: 'How long to cover the 2,136 常用漢字 at 15 new kanji a day, 5 days a week?', a: '15 × 5 = 75 a week; 2,136 ÷ 75 = 28.5, so about 29 weeks, plus a daily review load of about 75.' }]
    }
  });
})();
