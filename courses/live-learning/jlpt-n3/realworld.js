/* JLPT N3 (original practice) track — Real-world lessons (level 'pro'): a mock grammar set, a mock reading set,
 * and a 12-week N3 study plan.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state, so a deep link or fast-forward lands on the same picture as playback.
 * ALL questions, texts and plans are original, written for this site — not taken from textbooks or past JLPT
 * papers. This is unofficial practice: formats are described only in general terms. People and places are fictional.
 * Numbers on stage (fees, totals, scores) are computed from the fixed data below, with checks that throw if they drift.
 * CSS: realworld.css (prefix jn3-b-), plus the shared phrase / card / option styles in advanced.css. */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'jn3-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '円'; };

  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jlpt-n3 ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var X = function (a) {
    return {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), P + c); else a.rm(px(k), P + c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      later: function (ms, fn) { a.later(ms, fn); },
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
  };
  var jp = function (j, k, r, e) {
    return '<span class="jn3-b-jp">' + j + '</span>' + (k ? '<span class="jn3-b-kn">' + k + '</span>' : '') +
      (r ? '<span class="jn3-b-ro">' + r + '</span>' : '') + (e ? '<span class="jn3-b-en">' + e + '</span>' : '');
  };
  var strip = function (k, x, y, w) { return it(k, x, y, '', { w: w, cls: 'jn3-b-strip purple hidden' }); };

  var S = [];

  /* ======================= 1. Mock grammar set ======================= */
  var mgCode = [
    '# 文法 bunpō · a mock grammar set',
    'Original, unofficial practice · 8 items',
    '',
    '# Three formats (general terms)',
    'A Choose the form that fits ( )',
    'B Build the sentence: which word is ★?',
    'C Grammar in a passage: connectors',
    '',
    '# The items',
    '1 cause: おかげで vs せいで',
    '2 change: ようになった vs ことにした',
    '3 condition: なら for advice',
    '4 passive: 〜に足を踏まれた',
    '5 causative: 〜に掃除させた',
    '6 hearsay: 上がるそうだ vs 上がりそうだ',
    '7 ★ order: 〜ように言われて',
    '8 connector: しかし … そこで',
    '',
    '# After the set',
    'Log every miss by type, not by item',
    'Review the lesson for your top type'
  ];
  var mgAt = finder(mgCode, 'n3-mock-grammar');
  /* item: format (0 A / 1 B / 2 C), type key, question, options, answer index, full sentence + kana + romaji + English, why */
  var MG = [
    { f: 0, ty: 'cause', q: '友だちが駅まで車で送ってくれた（　）、電車に間に合った。', o: ['せいで', 'おかげで', 'くせに', 'ように'], a: 1,
      s: ['友だちが駅まで車で送ってくれたおかげで、電車に間に合った。', 'ともだちが えきまで くるまで おくって くれた おかげで、でんしゃに まにあった。',
        'tomodachi ga eki made kuruma de okutte kureta okage de, densha ni maniatta.', '“Thanks to my friend driving me to the station, I made the train.”'],
      why: 'A good result you are thankful for → <b>おかげで</b>. せいで blames; くせに criticises.' },
    { f: 0, ty: 'change', q: '毎日練習した結果、漢字が速く読める（　）。', o: ['ようにした', 'ことにした', 'ようになった', 'ことになった'], a: 2,
      s: ['毎日練習した結果、漢字が速く読めるようになった。', 'まいにち れんしゅう した けっか、かんじが はやく よめる ように なった。',
        'mainichi renshū shita kekka, kanji ga hayaku yomeru yō ni natta.', '“After practising every day, I became able to read kanji quickly.”'],
      why: 'Potential verb + <b>ようになる</b> = a change in ability. ことにする is a decision.' },
    { f: 0, ty: 'cond', q: '京都に（　）、秋がいちばんいいですよ。', o: ['行くと', '行くなら', '行ったら', '行けば'], a: 1,
      s: ['京都に行くなら、秋がいちばんいいですよ。', 'きょうとに いくなら、あきが いちばん いいですよ。', 'Kyōto ni iku nara, aki ga ichiban ii desu yo.', '“If you’re going to Kyoto, autumn is the best time.”'],
      why: 'Advice about a plan the other person has → <b>なら</b>. The advice applies <b>before</b> the trip.' },
    { f: 0, ty: 'voice', q: '電車の中で、知らない人に足を（　）。', o: ['踏んだ', '踏まれた', '踏ませた', '踏ませられた'], a: 1,
      s: ['電車の中で、知らない人に足を踏まれた。', 'でんしゃの なかで、しらない ひとに あしを ふまれた。', 'densha no naka de, shiranai hito ni ashi o fumareta.', '“On the train, a stranger stepped on my foot.”'],
      why: '人<b>に</b> + passive: it was done <b>to me</b>, and I was bothered.' },
    { f: 0, ty: 'voice', q: '先生は学生たちに教室を掃除（　）。', o: ['させた', 'された', 'させられた', 'してくれた'], a: 0,
      s: ['先生は学生たちに教室を掃除させた。', 'せんせいは がくせいたちに きょうしつを そうじ させた。', 'sensei wa gakusei-tachi ni kyōshitsu o sōji saseta.', '“The teacher had the students clean the classroom.”'],
      why: 'The teacher makes others do it → causative <b>させる</b>. させられた would need 学生たちは先生に….' },
    { f: 0, ty: 'hear', q: 'ニュースによると、来週から電車の料金が（　）。', o: ['上がりそうだ', '上がるそうだ', '上がるようにする', '上がることにする'], a: 1,
      s: ['ニュースによると、来週から電車の料金が上がるそうだ。', 'ニュースに よると、らいしゅうから でんしゃの りょうきんが あがる そうだ。',
        'nyūsu ni yoru to, raishū kara densha no ryōkin ga agaru sō da.', '“According to the news, train fares go up from next week.”'],
      why: '〜によると + plain form + <b>そうだ</b> = hearsay. 上がりそうだ = “looks like it will go up”.' },
    { f: 1, ty: 'order', q: '先生に ＿＿ ＿＿ ★ ＿＿ 、もう一度書き直した。', o: ['言われて', '直す', '作文を', 'ように'], a: 3, ord: [2, 1, 3, 0],
      s: ['先生に作文を直すように言われて、もう一度書き直した。', 'せんせいに さくぶんを なおす ように いわれて、もう いちど かきなおした。',
        'sensei ni sakubun o naosu yō ni iwarete, mō ichido kakinaoshita.', '“My teacher told me to fix my essay, so I rewrote it once more.”'],
      why: 'Build it first: 作文を → 直す → <b>ように</b> → 言われて. ★ is the 3rd slot.' },
    { f: 2, ty: 'conn', q: '私の町には、静かできれいな公園がある。（　）、夏休みになると子どもが多くて、ゆっくり本を読むことができない。そこで、最近は朝早く行くことにしている。',
      o: ['だから', 'しかし', 'たとえば', 'つまり'], a: 1,
      s: ['しかし、夏休みになると子どもが多くて、ゆっくり本を読むことができない。', 'しかし、なつやすみに なると こどもが おおくて、ゆっくり ほんを よむ ことが できない。',
        'shikashi, natsuyasumi ni naru to kodomo ga ōkute, yukkuri hon o yomu koto ga dekinai.', '“But in the summer holidays there are lots of children, so I can’t read in peace.”'],
      why: 'A nice park → a problem: a <b>turn</b> → しかし. Then そこで gives the writer’s fix.' }
  ];
  var MG_FMT = [['A', '問題 A · choose the form'], ['B', '問題 B · build the sentence (★)'], ['C', '問題 C · grammar in a passage']];
  var MG_TY = { cause: ['Cause & reason', 'review the lesson “Grammar: Cause & Reason”'], change: ['Change & decisions', 'review the lesson “Grammar: Change & Decisions”'],
    cond: ['Conditionals', 'review the lesson “Conditionals”'], voice: ['Passive & causative', 'review the lesson “Passive & Causative”'],
    hear: ['Hearsay & guessing', 'review the lesson “Hearsay & Guessing”'], order: ['Word order', 'build the whole sentence before you look for the ★'],
    conn: ['Connectors', 'review the signal words in “Reading Short Passages”'] };
  MG.forEach(function (m, k) {
    if (!(m.a >= 0 && m.a < m.o.length) || !MG_TY[m.ty]) throw new Error('n3-mock-grammar: item ' + (k + 1));
    if (m.ord && (m.ord[2] !== m.a || m.ord.map(function (i) { return m.o[i]; }).join('') !== '作文を直すように言われて')) throw new Error('n3-mock-grammar: star order');
  });
  /* an example learner's result: missed items 3 and 5 */
  var MG_MISS = [2, 4];
  var MG_SCORE = MG.length - MG_MISS.length;
  var MG_LOG = {};
  MG.forEach(function (m, k) { var t = MG_LOG[m.ty] || (MG_LOG[m.ty] = [0, 0]); t[0]++; if (MG_MISS.indexOf(k) >= 0) t[1]++; });
  var MG_TYK = Object.keys(MG_LOG);
  if (MG.length !== 8 || MG_SCORE !== 6 || sum(MG_TYK.map(function (t) { return MG_LOG[t][0]; })) !== 8 || MG_LOG.voice[0] !== 2) throw new Error('n3-mock-grammar: score data');
  var MG_LINE = ['1 cause', '2 change', '3 condition', '4 passive', '5 causative', '6 hearsay', '7 ★', '8 connector'];
  var MG_ALL = ['g-strip', 'g-trk', 'g-q', 'g-x', 'g-tip', 'g-ov', 'g-how', 'g-log', 'g-moral'];
  var mgTrack = function (x, cur) {
    range(MG.length).forEach(function (k) { x.on('g-t' + k, 'on', k < cur); x.on('g-t' + k, 'now', k === cur); });
  };
  var mgItem = function (x, k, shown) {
    var m = MG[k];
    x.t('g-strip', jp('文法 · 模擬問題', 'ぶんぽう · もぎ もんだい', 'bunpō · mogi mondai', 'grammar · a mock set — original, unofficial practice'));
    mgTrack(x, k);
    x.t('g-fmt', MG_FMT[m.f][1] + ' · item ' + (k + 1) + ' of ' + MG.length);
    x.t('g-qq', m.q.replace('★', '<em>★</em>'));
    x.t('g-opts', m.o.map(function (op, i) {
      return '<span class="jn3-b-gopt' + (shown ? (i === m.a ? ' jn3-b-ok' : ' jn3-b-no') : '') + '"><b>' + (i + 1) + '</b>' + op + '</span>';
    }).join(''));
    x.on('g-q', 'long', m.f === 2);
    x.t('g-x', '<div class="jn3-b-lab">Answer · ' + (m.a + 1) + ' ' + m.o[m.a] + '</div>' + jp(m.s[0], m.s[1], m.s[2], m.s[3]) + '<div class="jn3-b-note">' + m.why + '</div>');
    x.t('g-tip', 'Tests: <b>' + MG_TY[m.ty][0] + '</b> · missed it? ' + MG_TY[m.ty][1] + '.');
    x.paint(MG_ALL, 'g-strip g-trk g-q' + (shown ? ' g-x g-tip' : ''));
  };
  var mgStep = function (k, say) {
    return { line: mgAt(MG_LINE[k]), say: say, run: function (a) {
      var x = X(a);
      mgItem(x, k, false);
      x.later(1900, function () { mgItem(x, k, true); });
    }, wait: 5200 };
  };
  S.push({
    level: 'pro', id: 'n3-mock-grammar', title: 'Mock Grammar Set', pillar: 'Mock test', file: 'n3-mock-grammar.md',
    tag: 'Eight <b>original</b> practice items in three formats — pause on each, answer, then see the reading and the reason.',
    code: mgCode.join('\n'),
    html: strip('g-strip', 110, 10, 580) +
      it('g-trk', 24, 66, MG.map(function (m, k) {
        return '<span id="' + P + 'g-t' + k + '">' + (k + 1) + ' <small>' + MG_FMT[m.f][0] + '</small></span>';
      }).join(''), { w: 752, cls: 'jn3-b-trk hidden' }) +
      it('g-q', 24, 108, '<div id="' + P + 'g-fmt" class="jn3-b-lab"></div><div id="' + P + 'g-qq" class="jn3-b-gq"></div><div id="' + P + 'g-opts" class="jn3-b-gopts"></div>',
        { w: 470, cls: 'jn3-b-card blue hidden' }) +
      it('g-x', 510, 108, '', { w: 266, cls: 'jn3-b-card green hidden' }) +
      it('g-tip', 24, 352, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      it('g-ov', 24, 108, '<div class="hd">Three formats · described in general terms</div>' + MG_FMT.map(function (f, k) {
        var ex = ['雨が（　）そうだ。 → 1 降る 2 降り …', '＿＿ ＿＿ ★ ＿＿ → put four pieces in order', 'A short text with (　) blanks → connectors, endings'][k];
        return '<div class="jn3-b-row"><b>' + f[1] + '</b><span>' + ex + '</span></div>';
      }).join('') + '<div class="jn3-b-note">Unofficial practice in the general style. For the real format and timing, see the official JLPT website.</div>',
        { w: 470, cls: 'jn3-b-card purple hidden' }) +
      it('g-how', 510, 108, '<div class="jn3-b-lab">How to use this set</div>' +
        '<div class="jn3-b-step"><b>1</b>Press <kbd>Space</kbd> to pause on each item</div>' +
        '<div class="jn3-b-step"><b>2</b>Say or write your answer — and why</div>' +
        '<div class="jn3-b-step"><b>3</b>Play: check the reading and the reason</div>' +
        '<div class="jn3-b-step"><b>4</b>Log every miss by <em>type</em></div>', { w: 266, cls: 'jn3-b-card amber hidden' }) +
      it('g-log', 24, 108, '<div class="hd">Error log · an example result: ' + MG_SCORE + ' / ' + MG.length + ' (missed items ' + MG_MISS.map(function (k) { return k + 1; }).join(' and ') + ')</div>' +
        '<div class="jn3-b-log"><div class="jn3-b-lh"><span>type</span><span>items</span><span>missed</span><span>next step</span></div>' + MG_TYK.map(function (t) {
          var v = MG_LOG[t];
          return '<div class="jn3-b-lr' + (v[1] ? ' jn3-b-miss' : '') + '"><span>' + MG_TY[t][0] + '</span><span>' + v[0] + '</span><span>' + v[1] + '</span><span>' +
            (v[1] ? 'review + 5 new items' : '—') + '</span></div>';
        }).join('') + '</div>', { w: 752, cls: 'jn3-b-card amber hidden' }) +
      moral('g-moral', 'Answer first, then check the reason — and log misses by type'),
    steps: [
      { line: mgAt('# Three formats', 'A Choose', 'B Build', 'C Grammar in a passage'), say: 'An <b>original</b> mock set in three formats, described in general terms. Pause on each item, answer, then play to check.', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('文法 · 模擬問題', 'ぶんぽう · もぎ もんだい', 'bunpō · mogi mondai', 'grammar · a mock set — original, unofficial practice'));
        mgTrack(x, -1);
        x.paint(MG_ALL, 'g-strip g-trk g-ov g-how');
      }, wait: 4600 },
      mgStep(0, 'Item 1 · <b>cause</b>. The result is good and the speaker is grateful — which “because” fits?'),
      mgStep(1, 'Item 2 · <b>change</b>. 結果 (kekka, “as a result”) points to a change, not a decision.'),
      mgStep(2, 'Item 3 · <b>conditions</b>. Someone says they are going to Kyoto; you give advice.'),
      mgStep(3, 'Item 4 · <b>passive</b>. Who did it, and to whom? 人<b>に</b> marks the doer.'),
      mgStep(4, 'Item 5 · <b>causative</b>. The teacher is the subject and makes the students act.'),
      mgStep(5, 'Item 6 · <b>hearsay</b>. 〜によると names a source — look at the form before そうだ.'),
      mgStep(6, 'Item 7 · <b>build the sentence</b>. Make the whole sentence first, then find which piece sits on ★.'),
      mgStep(7, 'Item 8 · <b>grammar in a passage</b>. Read the sentence before and after the blank.'),
      { line: mgAt('# After the set', 'Log every miss', 'Review the lesson'), say: 'Say you scored <b>' + MG_SCORE + ' / ' + MG.length + '</b>. Log misses by <b>type</b>, not item: here, conditionals and passive/causative. Review those lessons first.', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('復習', 'ふくしゅう', 'fukushū', 'review — learn from every miss'));
        mgTrack(x, MG.length);
        x.paint(MG_ALL, 'g-strip g-trk g-log g-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 2. Mock reading set ======================= */
  var mrCode = [
    '# 読解 dokkai · a mock reading set',
    'Original, unofficial practice · 2 texts',
    '',
    '# Text types (general terms)',
    'short notes & notices · essays',
    'longer texts · information to search',
    '',
    '# Text A · a notice (what must I do?)',
    '1 Question first: who? what do they want?',
    '2 Scan for the rule: deadline, who to tell',
    '3 Watch “if not” lines: 〜場合',
    '',
    '# Text B · information search',
    '4 List the conditions before the table',
    '5 Cross out rows, one condition at a time',
    '6 Add the small print: fees, extras',
    '7 Wrong options = a condition you skipped',
    '',
    '# After the set',
    'Log misses: condition · word · time'
  ];
  var mrAt = finder(mrCode, 'n3-mock-reading');
  /* Text A — a notice from a café manager (fictional) */
  var MR_A = [
    ['来週の水曜日は、店の機械の点検があるため、', 0], ['午後2時に閉店します。', 1],
    ['水曜日の午後にシフトが入っている人は、', 0], ['木曜日か金曜日に変更できます。', 2],
    ['変更したい人は、', 0], ['今週の金曜日までに店長の大野に連絡してください。', 3],
    ['連絡がない場合、水曜日の午後はお休みになります。', 4]
  ];
  var MR_AQ = jp('水曜日の午後に働く予定だったカイさんは、木曜日に働きたい。カイさんはどうしなければならないか。', '', '',
    '“Kai was due to work on Wednesday afternoon and wants to work on Thursday instead. What must Kai do?”');
  var MR_AO = [['水曜日の午後2時までに店に行く。', 'go to the shop by 2 p.m. on Wednesday', 'not asked'],
    ['今週の金曜日までに大野さんに連絡する。', 'contact Ōno by this Friday', null],
    ['来週の木曜日に大野さんに連絡する。', 'contact Ōno next Thursday', 'too late'],
    ['何もしなくていい。', 'do nothing', 'then Wednesday is just off']];
  if (MR_AO.filter(function (o) { return o[2] === null; }).length !== 1 || MR_AO[1][2] !== null) throw new Error('n3-mock-reading: text A options');
  /* Text B — a community centre's cooking classes (fictional). start = hour, member / general fee */
  var MR_B = [
    { n: '和食の基本', r: 'washoku no kihon · basics', d: '火', we: false, t: '10:00–12:00', st: 10, m: 1500, g: 2000, x: '' },
    { n: 'パン作り', r: 'pan-zukuri · bread', d: '木', we: false, t: '19:00–21:00', st: 19, m: 2000, g: 2500, x: '' },
    { n: '親子でカレー', r: 'oyako de karē · family curry', d: '土', we: true, t: '10:00–12:00', st: 10, m: 1800, g: 2300, x: '子ども1人 +500円' },
    { n: '魚料理', r: 'sakana ryōri · fish', d: '日', we: true, t: '14:00–16:00', st: 14, m: 2200, g: 2700, x: '' }
  ];
  var MR_REG = 300;
  /* Rei: works until 19:30 on weekdays, wants a weekend afternoon class, alone, not a member, first time */
  var MR_WHY = MR_B.map(function (c) { return !c.we ? (c.st >= 19 ? 'Rei works till 19:30' : 'a weekday morning') : (c.st < 12 ? 'a morning class' : null); });
  var MR_FIT = MR_B.filter(function (c, k) { return MR_WHY[k] === null; });
  var MR_FEE = MR_FIT.length === 1 ? MR_FIT[0].g + MR_REG : -1;
  var MR_BO = [MR_FIT[0].m, MR_FIT[0].g, MR_FEE, MR_B[2].g + MR_REG];
  var MR_BA = 2;
  if (MR_FIT.length !== 1 || MR_FIT[0] !== MR_B[3] || MR_FEE !== 3000 || MR_BO.join(',') !== '2200,2700,3000,2600') throw new Error('n3-mock-reading: fee data');
  var MR_BTRAP = ['the member price', 'forgot the 300円 fee', null, 'the curry class (a morning class)'];
  var MR_COND = [['平日は夜7時半まで仕事', 'works till 19:30 on weekdays'], ['週末の午後', 'a weekend afternoon'], ['一人で', 'alone'], ['会員ではない', 'not a member'], ['初めて', 'first time']];
  var MR_ALL = ['m-strip', 'm-types', 'm-memo', 'm-tab', 'm-qa', 'm-qb', 'm-tip', 'm-tipa', 'm-tipw', 'm-log', 'm-moral'];
  var mrA = function (x, o) {
    x.t('m-strip', jp('読解 · 模擬問題', 'どっかい · もぎ もんだい', 'dokkai · mogi mondai', 'reading · a mock set — original, unofficial practice'));
    [1, 2, 3, 4].forEach(function (k) { x.on('m-a' + k, 'on', (o.mark || []).indexOf(k) >= 0); });
    x.on('m-qa', 'key', !!o.key);
    range(MR_AO.length).forEach(function (k) { x.on('m-ao' + k, 'ok', !!o.judge && MR_AO[k][2] === null); x.on('m-ao' + k, 'no', !!o.judge && MR_AO[k][2] !== null); });
    var tk = o.wide ? 'm-tipw' : 'm-tipa';
    x.t(tk, o.tip || '');
    x.paint(MR_ALL, 'm-strip m-memo m-qa' + (o.tip ? ' ' + tk : ''));
  };
  var mrB = function (x, o) {
    x.t('m-strip', jp('情報検索', 'じょうほう けんさく', 'jōhō kensaku', 'information search — conditions first, then the table'));
    range(MR_B.length).forEach(function (k) {
      var out = (o.cross || 0) > 0 && MR_WHY[k] !== null;
      x.on('m-b' + k, 'out', out);
      x.on('m-b' + k, 'fit', (o.cross || 0) > 0 && MR_WHY[k] === null);
      x.t('m-bw' + k, out ? '✗ ' + MR_WHY[k] : (o.cross && MR_WHY[k] === null ? '✓ fits' : ''));
    });
    x.on('m-tab', 'fee', !!o.fee);
    x.on('m-qb', 'ans', (o.cross || 0) > 0);
    range(MR_COND.length).forEach(function (k) { x.on('m-c' + k, 'on', (o.cond || 0) > k); });
    range(MR_BO.length).forEach(function (k) { x.on('m-bo' + k, 'ok', !!o.judge && k === MR_BA); x.on('m-bo' + k, 'no', !!o.judge && k !== MR_BA); });
    x.t('m-tip', o.tip || '');
    x.paint(MR_ALL, 'm-strip m-tab m-qb' + (o.tip ? ' m-tip' : ''));
  };
  S.push({
    level: 'pro', id: 'n3-mock-reading', title: 'Mock Reading Set', pillar: 'Mock test', file: 'n3-mock-reading.md',
    tag: 'Two <b>original</b> practice texts: a notice (“what must I do?”) and a class table where you search for the one option that fits <b>every</b> condition.',
    code: mrCode.join('\n'),
    html: strip('m-strip', 110, 10, 580) +
      it('m-types', 24, 62, '<div class="hd">Kinds of reading text · general terms</div>' +
        '<div class="jn3-b-row"><b>Short texts</b><span>notes, notices, emails · ask “what must I do?” or “what is the point?”</span></div>' +
        '<div class="jn3-b-row"><b>Essays</b><span>mid-length opinions · find the turn and the writer’s view</span></div>' +
        '<div class="jn3-b-row"><b>Longer texts</b><span>several questions · read the questions first, answer in order</span></div>' +
        '<div class="jn3-b-row"><b>Information search</b><span>tables, leaflets · list the conditions, then cross out rows</span></div>' +
        '<div class="jn3-b-note">Unofficial practice in the general style; see the official JLPT website for the real format.</div>', { w: 752, cls: 'jn3-b-card purple hidden' }) +
      it('m-memo', 24, 62, '<div class="jn3-b-doc"><div class="jn3-b-dh"><b>件名：来週のシフトについて</b><small>kenmei: raishū no shifuto ni tsuite · Re: next week’s shifts</small></div>' +
        '<p>アルバイトのみなさん</p><p>' + MR_A.map(function (s) {
          return s[1] ? '<span id="' + P + 'm-a' + s[1] + '" class="jn3-b-mk">' + s[0] + '</span>' : s[0];
        }).join('') + '</p><p class="jn3-b-sig">店長　大野</p></div>', { w: 440, cls: 'jn3-b-card hidden' }) +
      it('m-qa', 480, 62, '<div class="jn3-b-lab">問題 A</div>' + MR_AQ + '<div class="jn3-b-mini">' + MR_AO.map(function (op, k) {
        return '<div id="' + P + 'm-ao' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + op[0] + '</span><span class="jn3-b-en">' + op[1] + '</span>' +
          '<i>' + (op[2] ? '✗ ' + op[2] : '✓ the rule for changing') + '</i></span></div>';
      }).join('') + '</div>', { w: 296, cls: 'jn3-b-card blue jn3-b-opts hidden' }) +
      it('m-tab', 24, 62, '<div class="jn3-b-dh"><b>市民センター　春の料理教室</b><small>shimin sentā · haru no ryōri kyōshitsu · spring cooking classes</small></div>' +
        '<div class="jn3-b-ct"><div class="jn3-b-ch"><span>クラス</span><span>曜日・時間</span><span>会員</span><span>一般</span></div>' + MR_B.map(function (c, k) {
          return '<div id="' + P + 'm-b' + k + '" class="jn3-b-cr"><span><b>' + 'ABCD'.charAt(k) + ' ' + c.n + '</b><small>' + c.r + '</small><i id="' + P + 'm-bw' + k + '"></i></span><span>' + c.d + ' ' + c.t +
            (c.x ? '<small>' + c.x + '</small>' : '') + '</span><span>' + yen(c.m) + '</span><span class="jn3-b-gen">' + yen(c.g) + '</span></div>';
        }).join('') + '</div><div class="jn3-b-small">※ 料金に材料費を含みます。 <span class="jn3-b-reg">一般の方は、初回のみ登録料' + yen(MR_REG) + 'が必要です。</span>' +
        '<small>ryōkin ni zairyōhi o fukumimasu. ippan no kata wa, shokai nomi tōrokuryō ' + MR_REG + '-en ga hitsuyō desu. · Fees include ingredients; non-members pay a one-time ' + MR_REG + ' yen fee.</small></div>',
        { w: 504, cls: 'jn3-b-card hidden' }) +
      it('m-qb', 544, 62, '<div class="jn3-b-lab">問題 B · Rei’s conditions</div>' + MR_COND.map(function (c, k) {
        return '<span id="' + P + 'm-c' + k + '" class="jn3-b-cond">' + c[0] + ' <small>' + c[1] + '</small></span>';
      }).join('') + '<div class="jn3-b-qline">レイさんが払うのはいくらか。<small>“How much will Rei pay?”</small></div><div class="jn3-b-mini">' + MR_BO.map(function (v, k) {
        return '<div id="' + P + 'm-bo' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + yen(v) + '</span><i>' + (MR_BTRAP[k] ? '✗ ' + MR_BTRAP[k] : '✓ ' + yen(MR_FIT[0].g) + ' + ' + yen(MR_REG)) + '</i></span></div>';
      }).join('') + '</div>', { w: 232, cls: 'jn3-b-card blue jn3-b-opts hidden' }) +
      it('m-tip', 24, 384, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      it('m-tipw', 24, 318, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      it('m-tipa', 24, 292, '', { w: 440, cls: 'jn3-b-tip hidden' }) +
      it('m-log', 24, 230, '<div class="hd">After the set · log each miss by cause</div><div class="jn3-b-tags">' +
        '<span class="red">missed a condition<small>→ list conditions first</small></span><span class="amber">unknown word<small>→ add to your word list</small></span><span class="blue">ran out of time<small>→ time each text</small></span></div>',
        { w: 752, cls: 'jn3-b-card hidden' }) +
      moral('m-moral', 'Question first · list the conditions · cross out rows · add the small print'),
    steps: [
      { line: mrAt('# Text types', 'short notes', 'longer texts'), say: 'Reading uses several kinds of text. This mock set has two <b>original</b> ones: a notice, and a table to search. The method changes with the type.', run: function (a) {
        var x = X(a);
        x.t('m-strip', jp('読解 · 模擬問題', 'どっかい · もぎ もんだい', 'dokkai · mogi mondai', 'reading · a mock set — original, unofficial practice'));
        x.paint(MR_ALL, 'm-strip m-types');
      }, wait: 4400 },
      { line: mrAt('1 Question first'), say: 'Text A, a notice. Question first: <b>Kai</b> works Wednesday afternoon and wants <b>Thursday</b>. What must Kai do?', run: function (a) {
        mrA(X(a), { key: true, tip: 'Keywords from the question: <b>カイさん</b> · <b>水曜日の午後</b> · wants <b>木曜日</b> · どうしなければならないか (what must they do?)' });
      }, wait: 4200 },
      { line: mrAt('2 Scan for the rule'), say: 'Scan for the rule: closing at 2 on Wednesday, you <b>can</b> change to Thursday or Friday — but you must <b>tell Ōno by this Friday</b>.', run: function (a) {
        mrA(X(a), { key: true, mark: [1, 2, 3], wide: true, tip: jp('変更したい人は、今週の金曜日までに店長の大野に連絡してください。', 'へんこう したい ひとは、こんしゅうの きんようびまでに てんちょうの おおのに れんらく して ください。',
          'henkō shitai hito wa, konshū no kin’yōbi made ni tenchō no Ōno ni renraku shite kudasai.', '“Anyone who wants to change, please contact the manager, Ōno, by this Friday.”') });
      }, wait: 4600 },
      { line: mrAt('3 Watch “if not”'), say: '<b>連絡がない場合</b> — “if you don’t contact” — Wednesday is simply off. So doing nothing does <b>not</b> get Kai Thursday. Answer: <b>2</b>.', run: function (a) {
        mrA(X(a), { mark: [3, 4], judge: true, tip: '〜場合 (baai) = “in the case that”. 連絡がない場合、… お休みになります — no message → no shift.' });
      }, wait: 4600 },
      { line: mrAt('4 List the conditions'), say: 'Text B, information search. Before the table, list <b>Rei’s conditions</b>: works till 7:30 on weekdays, a weekend afternoon, alone, not a member, first time.', run: function (a) {
        mrB(X(a), { cond: 5, tip: '会社員のレイさんは、平日は夜7時半まで仕事がある。週末の午後のクラスに一人で参加したい。会員ではなく、このセンターの教室は初めてだ。' +
          '<small>“Rei works until 7:30 p.m. on weekdays, wants a weekend afternoon class alone, is not a member, and is new to the centre.”</small>' });
      }, wait: 4800 },
      { line: mrAt('5 Cross out rows'), say: 'Cross out rows one condition at a time: A is a weekday; B starts at 7 — Rei is still at work; C is a <b>morning</b> class. Only <b>D</b> fits.', run: function (a) {
        mrB(X(a), { cond: 5, cross: 1, tip: 'Crossed out: A (weekday) · B (19:00, Rei works till 19:30) · C (morning) → <b>D 魚料理</b>, Sunday 14:00.' });
      }, wait: 4600 },
      { line: mrAt('6 Add the small print'), say: 'Now the small print: Rei is not a member → <b>' + yen(MR_FIT[0].g) + '</b>, plus the one-time sign-up fee <b>' + yen(MR_REG) + '</b> = <b>' + yen(MR_FEE) + '</b>.', run: function (a) {
        mrB(X(a), { cond: 5, cross: 1, fee: true, tip: '一般 ' + yen(MR_FIT[0].g) + ' + 登録料 ' + yen(MR_REG) + ' = <b>' + yen(MR_FEE) + '</b> · the “子ども +500円” note is for class C only — a distractor.' });
      }, wait: 4600 },
      { line: mrAt('7 Wrong options'), say: 'Every wrong option comes from a <b>skipped condition</b>: the member price, the forgotten fee, or the morning class.', run: function (a) {
        mrB(X(a), { cond: 5, cross: 1, fee: true, judge: true, tip: 'Answer <b>3 · ' + yen(MR_FEE) + '</b>. When an option looks “almost right”, ask which condition it ignores.' });
      }, wait: 4400 },
      { line: mrAt('# After the set', 'Log misses'), say: 'After the set, log each miss by its <b>cause</b> — a missed condition, an unknown word, or time — and fix the cause, not just the item.', run: function (a) {
        var x = X(a);
        mrB(x, { cond: 5, cross: 1, fee: true, judge: true });
        x.paint(MR_ALL, 'm-strip m-types m-log m-moral');
        x.t('m-strip', jp('復習', 'ふくしゅう', 'fukushū', 'review — fix the cause of each miss'));
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. A 12-week N3 plan ======================= */
  var plCode = [
    '# A 12-week N3 plan (one example)',
    'Starting point: about N4 level',
    '',
    '# Week 0 · baseline',
    'One mock set → an error log by type',
    '',
    '# Four phases',
    'W1–4 土台 foundation · W5–8 伸ばす build',
    'W9–11 模試 mocks & fixes · W12 仕上げ taper',
    '',
    '# A day: 60 min × 6 days',
    'kanji 15 · words 15 · grammar 15 · read/listen 15',
    '',
    '# Weekly targets',
    'kanji 30 · learn them inside words',
    'words 100 · grammar 6, grouped by meaning',
    'reading & listening: 3 → 6 → 8 a week',
    '',
    '# Weeks 9–11',
    'A mock set every weekend · fix the top 2 types',
    '',
    '# Week 12',
    'Light review · sleep · test-day plan',
    'Missed a day? Don’t double up — continue'
  ];
  var plAt = finder(plCode, 'n3-plan');
  /* phases: [ja, kana, romaji, English, weeks, tone, targets per week] */
  var PL = [
    ['土台', 'どだい', 'dodai', 'foundation', 4, 'blue', { kanji: 30, vocab: 100, gram: 6, read: 3, listen: 3 }],
    ['伸ばす', 'のばす', 'nobasu', 'build', 4, 'green', { kanji: 30, vocab: 100, gram: 6, read: 6, listen: 6 }],
    ['模試', 'もし', 'moshi', 'mocks & fixes', 3, 'amber', { kanji: 20, vocab: 80, gram: 3, read: 8, listen: 8 }],
    ['仕上げ', 'しあげ', 'shiage', 'taper', 1, 'purple', { kanji: 0, vocab: 0, gram: 0, read: 4, listen: 4 }]
  ];
  var PL_ROWS = [['kanji', '漢字', 'kanji'], ['vocab', '語彙', 'goi · words'], ['gram', '文法', 'bunpō · grammar'], ['read', '読解', 'dokkai · passages'], ['listen', '聴解', 'chōkai · scripts']];
  var PL_WEEKS = sum(PL.map(function (p) { return p[4]; }));
  var PL_TOT = {};
  PL_ROWS.forEach(function (r) { PL_TOT[r[0]] = sum(PL.map(function (p) { return p[4] * p[6][r[0]]; })); });
  var PL_DAY = [['漢字 kanji', 15, 'blue'], ['語彙 words', 15, 'green'], ['文法 grammar', 15, 'amber'], ['読解・聴解 read/listen', 15, 'purple']];
  var PL_MIN = sum(PL_DAY.map(function (d) { return d[1]; }));
  var PL_DAYS = 6;
  var PL_HOURS = PL_MIN * PL_DAYS * PL_WEEKS / 60;
  if (PL_WEEKS !== 12 || PL_MIN !== 60 || PL_HOURS !== 72 || PL_TOT.kanji !== 300 || PL_TOT.vocab !== 1040 || PL_TOT.gram !== 57 || PL_TOT.read !== 64 || PL_TOT.listen !== 64) throw new Error('n3-plan: plan data');
  /* an example error log after the week-9 mock */
  var PL_LOG = [['Conditionals', 4], ['Hearsay', 3], ['Reading time', 2], ['Words', 1]];
  var PL_TOP = PL_LOG.slice().sort(function (p, q) { return q[1] - p[1]; }).slice(0, 2).map(function (p) { return p[0]; });
  if (PL_TOP.join(',') !== 'Conditionals,Hearsay' || sum(PL_LOG.map(function (p) { return p[1]; })) !== 10) throw new Error('n3-plan: log data');
  var PL_SPAN = [];
  PL.reduce(function (w, p) { PL_SPAN.push('W' + (w + 1) + (p[4] > 1 ? '–' + (w + p[4]) : '')); return w + p[4]; }, 0);
  if (PL_SPAN.join(' ') !== 'W1–4 W5–8 W9–11 W12') throw new Error('n3-plan: spans');
  var weekPhase = function (w) { var s = 0; for (var k = 0; k < PL.length; k++) { s += PL[k][4]; if (w < s) return k; } return -1; };
  var PL_ALL = ['p-strip', 'p-wk', 'p-leg', 'p-tab', 'p-day', 'p-base', 'p-kan', 'p-gr', 'p-rl', 'p-sum', 'p-log', 'p-end', 'p-tip', 'p-moral'];
  var plShow = function (x, o) {
    x.t('p-strip', jp('12週間の学習計画', 'じゅうにしゅうかんの がくしゅう けいかく', 'jūni-shūkan no gakushū keikaku', 'a 12-week N3 study plan — one example; adjust it to your level'));
    range(PL_WEEKS).forEach(function (w) {
      x.on('p-w' + w, 'col', !!o.col);
      x.on('p-w' + w, 'now', (o.weeks || []).indexOf(w) >= 0);
      x.on('p-w' + w, 'dim', !!o.weeks && o.weeks.length > 0 && o.weeks.indexOf(w) < 0);
    });
    PL_ROWS.forEach(function (r, k) { x.on('p-r' + k, 'hl', (o.rows || []).indexOf(k) >= 0); });
    x.on('p-tab', 'tots', !!o.tot);
    x.t('p-tip', o.tip || '');
    x.paint(PL_ALL, 'p-strip p-wk' + (o.col ? ' p-leg' : '') + (o.tab ? ' p-tab' : '') + (o.side ? ' p-' + o.side : '') + (o.tip ? ' p-tip' : '') + (o.moral ? ' p-moral' : ''));
  };
  var rng = function (a, b) { var r = []; for (var k = a; k <= b; k++) r.push(k); return r; };
  S.push({
    level: 'pro', id: 'n3-plan', title: 'A 12-Week N3 Plan', pillar: 'Study plan', file: 'n3-plan.md',
    tag: 'One example plan: a baseline, four phases, <b>60 minutes a day</b>, weekly kanji/word/grammar targets, mocks in weeks 9–11 and a light final week.',
    code: plCode.join('\n'),
    html: strip('p-strip', 110, 10, 580) +
      it('p-wk', 24, 68, range(PL_WEEKS).map(function (w) {
        return '<span id="' + P + 'p-w' + w + '" class="jn3-b-wk ' + PL[weekPhase(w)][5] + '">W' + (w + 1) + '</span>';
      }).join(''), { w: 752, cls: 'jn3-b-wks hidden' }) +
      it('p-leg', 24, 106, PL.map(function (p) {
        return '<span class="jn3-b-ph ' + p[5] + '" style="flex:' + p[4] + '"><b>' + p[0] + '</b>' + (p[4] > 1 ? ' ' + p[2] + ' · ' + p[3] : '') + '</span>';
      }).join(''), { w: 752, cls: 'jn3-b-legs hidden' }) +
      it('p-tab', 24, 142, '<div class="jn3-b-pt"><div class="jn3-b-pth"><span>per week</span>' + PL.map(function (p, k) {
        return '<span class="' + p[5] + '">' + p[0] + '<small>' + PL_SPAN[k] + '</small></span>';
      }).join('') + '<span class="jn3-b-tc">12 weeks</span></div>' + PL_ROWS.map(function (r, k) {
        return '<div id="' + P + 'p-r' + k + '" class="jn3-b-ptr"><span><b>' + r[1] + '</b><small>' + r[2] + '</small></span>' + PL.map(function (p) {
          return '<span>' + (p[6][r[0]] || '—') + '</span>';
        }).join('') + '<span class="jn3-b-tc"><b>' + PL_TOT[r[0]].toLocaleString('en-US') + '</b></span></div>';
      }).join('') + '</div>', { w: 440, cls: 'jn3-b-card hidden' }) +
      it('p-day', 484, 142, '<div class="jn3-b-lab">One day · ' + PL_MIN + ' minutes, ' + PL_DAYS + ' days a week</div>' + PL_DAY.map(function (d) {
        return '<div class="jn3-b-bar ' + d[2] + '"><span>' + d[0] + '</span><i style="width:' + d[1] * 6 + 'px"></i><b>' + d[1] + ' min</b></div>';
      }).join('') + '<div class="jn3-b-tot">' + PL_MIN + ' min × ' + PL_DAYS + ' days × ' + PL_WEEKS + ' weeks = ' + PL_HOURS + ' hours</div>', { w: 292, cls: 'jn3-b-card amber hidden' }) +
      it('p-base', 484, 142, '<div class="jn3-b-lab">Week 0 · baseline (about 1 hour)</div>' +
        '<div class="jn3-b-step"><b>1</b>Do one mock grammar + reading set</div><div class="jn3-b-step"><b>2</b>Mark it; log misses by <em>type</em></div>' +
        '<div class="jn3-b-step"><b>3</b>Count kanji you can read from a list</div><div class="jn3-b-step"><b>4</b>Fix your daily time and place</div>', { w: 292, cls: 'jn3-b-card purple hidden' }) +
      it('p-kan', 484, 142, '<div class="jn3-b-lab">Kanji · learn them inside words</div>' +
        jp('予定・予約・予報', 'よてい・よやく・よほう', 'yotei · yoyaku · yohō', 'plan · booking · forecast — one kanji, 予, three words') +
        '<div class="jn3-b-note">New cards on weekdays; reviews every day (spaced repetition). Read each kanji in a word, never alone.</div>', { w: 292, cls: 'jn3-b-card blue hidden' }) +
      it('p-gr', 484, 142, '<div class="jn3-b-lab">Grammar · grouped by meaning</div>' +
        '<div class="jn3-b-step"><b>W1</b>cause &amp; reason · おかげで・せいで</div><div class="jn3-b-step"><b>W2</b>change · ようになる・ことにする</div>' +
        '<div class="jn3-b-step"><b>W3</b>conditions · と・ば・たら・なら</div><div class="jn3-b-step"><b>W4</b>passive &amp; causative</div>' +
        '<div class="jn3-b-step"><b>W5</b>hearsay · そうだ・ようだ・らしい</div>', { w: 292, cls: 'jn3-b-card amber hidden' }) +
      it('p-rl', 484, 142, '<div class="jn3-b-lab">Reading &amp; listening</div>' +
        '<div class="jn3-b-step"><b>読</b>question first · one short passage a session</div><div class="jn3-b-step"><b>聴</b>read scripts at speaking speed, then shadow them</div>' +
        '<div class="jn3-b-step"><b>↑</b>3 → 6 → 8 a week as the phases move on</div>', { w: 292, cls: 'jn3-b-card purple hidden' }) +
      it('p-sum', 484, 142, '<div class="jn3-b-lab">In 12 weeks · totals</div>' + PL_ROWS.map(function (r) {
        return '<div class="jn3-b-tl2"><b>' + PL_TOT[r[0]].toLocaleString('en-US') + '</b><span>' + r[1] + ' ' + r[2] + '</span></div>';
      }).join('') + '<div class="jn3-b-note">On top of an N4 base, ' + PL_TOT.kanji + ' new kanji lands near the 600–650 that unofficial N3 lists often use.</div>', { w: 292, cls: 'jn3-b-card green hidden' }) +
      it('p-log', 484, 142, '<div class="jn3-b-lab">Week 9 mock · misses by type</div>' + PL_LOG.map(function (p) {
        return '<div class="jn3-b-bar ' + (PL_TOP.indexOf(p[0]) >= 0 ? 'red' : 'gray') + '"><span>' + p[0] + '</span><i style="width:' + p[1] * 30 + 'px"></i><b>' + p[1] + '</b></div>';
      }).join('') + '<div class="jn3-b-tot">Top 2 → ' + PL_TOP.join(' + ') + ': review + 10 new items each</div>', { w: 292, cls: 'jn3-b-card red hidden' }) +
      it('p-end', 484, 142, '<div class="jn3-b-lab">Week 12 · taper</div>' +
        '<div class="jn3-b-step"><b>✓</b>Review only: error log, weak kanji, one short mock</div><div class="jn3-b-step"><b>✓</b>Plan your time for each section</div>' +
        '<div class="jn3-b-step"><b>✓</b>Check the official test instructions</div><div class="jn3-b-step"><b>✓</b>Sleep well the last two nights</div>', { w: 292, cls: 'jn3-b-card purple hidden' }) +
      it('p-tip', 24, 352, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      moral('p-moral', 'Small daily sessions · weekly targets · mocks to find weak types · a calm last week'),
    steps: [
      { line: plAt('# Week 0', 'One mock set'), say: 'Start with a <b>baseline</b>: one mock set, marked honestly. The error log tells you where your weeks should go. This plan assumes about N4 level.', run: function (a) {
        plShow(X(a), { side: 'base', tip: 'This is <b>one example</b>. If your base is weaker, stretch the foundation phase; if stronger, start mocks earlier.' });
      }, wait: 4400 },
      { line: plAt('# Four phases', 'W1–4', 'W9–11'), say: 'Four phases: <b>foundation</b> (weeks 1–4), <b>build</b> (5–8), <b>mocks & fixes</b> (9–11), and a light <b>taper</b> in week 12.', run: function (a) {
        plShow(X(a), { col: true, side: 'base' });
      }, wait: 4200 },
      { line: plAt('# A day', 'kanji 15 · words 15'), say: 'A day is <b>' + PL_MIN + ' minutes</b>, ' + PL_DAYS + ' days a week: four 15-minute blocks. Over 12 weeks that is <b>' + PL_HOURS + ' hours</b>.', run: function (a) {
        plShow(X(a), { col: true, side: 'day', tip: 'Short daily sessions beat one long weekend session: you review more often and forget less.' });
      }, wait: 4400 },
      { line: plAt('kanji 30'), say: '<b>Kanji</b>: 30 a week in the first two phases — always inside <b>words</b>, with daily spaced reviews.', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [0], side: 'kan', weeks: rng(0, 7) });
      }, wait: 4200 },
      { line: plAt('words 100'), say: '<b>Words</b>: 100 a week (include compound verbs). <b>Grammar</b>: about 6 points a week, grouped by meaning — one group per week.', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [1, 2], side: 'gr', weeks: rng(0, 4) });
      }, wait: 4400 },
      { line: plAt('reading & listening'), say: '<b>Reading and listening</b> grow by phase: 3, then 6, then 8 a week. Use the strategies: question first, shadow the scripts.', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [3, 4], side: 'rl' });
      }, wait: 4200 },
      { line: plAt('# Weekly targets'), say: 'Add it up: <b>' + PL_TOT.kanji + '</b> kanji, <b>' + PL_TOT.vocab.toLocaleString('en-US') + '</b> words, <b>' + PL_TOT.gram + '</b> grammar points and <b>' + PL_TOT.read + '</b> passages in 12 weeks.', run: function (a) {
        plShow(X(a), { col: true, tab: true, tot: true, rows: [0, 1, 2, 3, 4], side: 'sum' });
      }, wait: 4600 },
      { line: plAt('# Weeks 9–11', 'A mock set every weekend'), say: 'Weeks 9–11: a <b>mock set</b> every weekend. Count misses by type and spend the next week on the <b>top two</b>.', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [], side: 'log', weeks: rng(8, 10) });
      }, wait: 4400 },
      { line: plAt('# Week 12', 'Light review'), say: 'Week 12 is <b>light</b>: review your error log and weak kanji, plan your time per section, check the official instructions, and sleep.', run: function (a) {
        plShow(X(a), { col: true, tab: true, side: 'end', weeks: [11] });
      }, wait: 4200 },
      { line: plAt('Missed a day'), say: 'Missed a day? <b>Don’t double up</b> — just continue. Every Sunday, spend 10 minutes checking the week and adjust the next one.', run: function (a) {
        plShow(X(a), { col: true, tab: true, tot: true, side: 'day', moral: true });
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-mock-grammar': {
      facts: [
        ['Unofficial practice', 'all items here are original and only imitate the general style; check the official JLPT website for the real format, timing and scoring'],
        ['Three common formats', 'choose the form that fits a blank, put pieces in order (★), and grammar inside a short passage'],
        ['★ questions', 'build the whole sentence first, then read off the piece on the ★ — never guess the ★ alone'],
        ['Passage grammar', 'connectors (しかし, そこで, つまり) and endings depend on the sentences before AND after the blank'],
        ['Error log', 'group misses by grammar type; three misses of one type matter more than three different one-off slips']
      ],
      pitfalls: [
        'Choosing the option that “sounds right” in isolation without reading the whole sentence.',
        'Checking only the word before the blank — the end of the sentence often decides (e.g. a request after ため).',
        'Doing many sets without reviewing the misses.',
        'Memorising answers to the same items instead of the grammar point behind them.'
      ],
      uses: [
        'Do one 8–10 item set every other day in weeks 5–11; log each miss by type.',
        'For every miss, write two new sentences of your own with that grammar point.',
        'Retake the items you missed one week later without looking at the answers.'
      ],
      interview: [
        { q: 'How do you solve a ★ (sentence order) item?', a: 'Build the full sentence first, using grammar links (particles, ように + 言う, etc.), then see which piece falls on the ★ slot.' },
        { q: 'Why log misses by type rather than by item?', a: 'Types show patterns: if conditionals cause most misses, a focused review there raises your score more than redoing single items.' }
      ]
    },
    'n3-mock-reading': {
      facts: [
        ['Unofficial practice', 'the notice and the class table are original; the real test’s texts and question counts vary — see the official site'],
        ['〜場合', 'baai · “in the case that” — the rule for what happens if you do or don’t act'],
        ['〜までに', 'made ni · “by (a deadline)”; 〜まで = “until” — a classic trap'],
        ['会員 / 一般', 'kaiin · member / ippan · general public: two prices are common in notices'],
        ['※', 'kome-jirushi · marks a note; notes often hold a fee, an exception or a condition']
      ],
      pitfalls: [
        'Reading the whole table first instead of listing the conditions from the question.',
        'Forgetting a one-time fee or an extra charge in the small print.',
        'Confusing までに (by) with まで (until).',
        'Choosing “do nothing” when the notice says what happens if you don’t contact anyone.'
      ],
      uses: [
        'Real notices: building rules, shop leaflets, event pages — practise the same “conditions first” method.',
        'For each information-search item, write the conditions as a checklist before reading the table.',
        'Time yourself per text and note which type eats your time.'
      ],
      interview: [
        { q: 'What is the fastest way through an information-search question?', a: 'List every condition from the question, cross out rows one condition at a time, then add notes and extra fees for the row that remains.' },
        { q: 'Why are wrong options in such questions often numbers close to the answer?', a: 'Each one ignores a single condition — the member price, a fee, or another row — so you must check every condition, not stop at the first fit.' }
      ]
    },
    'n3-plan': {
      facts: [
        ['One example', 'a plan for someone at roughly N4 level with about an hour a day; adjust the length and targets to your base and schedule'],
        ['Kanji and words', 'the JLPT does not publish official kanji or vocabulary lists; study lists for N3 often use roughly 600–650 kanji (an unofficial estimate)'],
        ['Spaced repetition', 'reviews at growing gaps (1 day, 3 days, a week…) keep cards in memory with less total time'],
        ['Mocks', 'in weeks 9–11, one timed set each weekend; next week’s time goes to the two weakest types'],
        ['Test dates', 'the JLPT is usually held about twice a year in many places, but dates vary by country — check the official site']
      ],
      pitfalls: [
        'Adding new kanji every day but never reviewing old ones.',
        'Doing only grammar (it feels like progress) and leaving reading and listening to the end.',
        'Doubling the next day’s work after a missed day, then burning out.',
        'Taking a full mock every day in the last week instead of tapering.'
      ],
      uses: [
        'Write the plan on one page: weeks, phases, daily blocks and weekly targets.',
        'Every Sunday: 10 minutes to tick the targets, look at the error log, and adjust next week.',
        'Link each grammar week to a lesson in this track (cause, change, conditionals, passive & causative, hearsay).'
      ],
      interview: [
        { q: 'Why plan by phases instead of the same routine for 12 weeks?', a: 'Early weeks build knowledge (kanji, words, grammar); later weeks turn it into test skills with mocks and fix weak types. A taper keeps you fresh.' },
        { q: 'What do you do after a week with poor results?', a: 'Look at the error log, cut the target slightly if time was the issue, and move the two weakest types to the top of next week. Don’t try to catch up everything at once.' }
      ]
    }
  });
})();
