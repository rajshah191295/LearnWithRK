/* JLPT N1 (original practice) track — level 'mid': concession, limits & scope, kanji compounds & readings.
 * Unofficial practice: every sentence here is original and is not taken from any JLPT paper or published book.
 * Stage is 800 x 450 px; NOTES panel (lang: 'notes'); steps highlight note lines looked up by text (`at` throws
 * if a line is missing). Every step paints its full end state, so deep links and fast-forward match playback.
 * Japanese is shown with a kana or Hepburn reading and an English meaning. Names are fictional.
 * CSS: core.css (shared jn1-a- styles) + intermediate.css (this file's visuals). Every class and id is prefixed jn1-a-. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jlpt-n1 ' + name + ': note line not found: ' + arguments[k]);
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
    if (on.trim()) a.show(on.trim());
  };
  var jp = function (j, r, e) {
    return '<span class="jn1-a-jp">' + j + '</span>' + (r ? '<span class="jn1-a-ro">' + r + '</span>' : '') + (e ? '<span class="jn1-a-en">' + e + '</span>' : '');
  };
  var row = function (j, r, e, cls) { return '<div class="jn1-a-row ' + (cls || '') + '">' + jp(j, r, e) + '</div>'; };
  var strip = function (id) { return I(id, 110, 10, '', { w: 580, cls: 'jn1-a-strip purple hidden' }); };
  var point = function (p) {
    return '<div class="hd">' + p.hd + '</div>' +
      (p.m ? '<div class="jn1-a-mean">' + p.m + '</div>' : '') +
      (p.f ? '<div class="jn1-a-form">' + p.f + '</div>' : '') +
      p.ex.map(function (e) { return row(e[0], e[1], e[2], e[3]); }).join('') +
      (p.n ? '<div class="jn1-a-note">' + p.n + '</div>' : '');
  };

  var S = [];

  /* ======================= 4. Concession ======================= */
  var csCode = [
    '# 逆接 gyakusetsu · concession at N1',
    'A is true → you expect X → but B happens',
    'Ask: A a fact or a “what if”? What tone?',
    '',
    '# 〜ものの · A is a fact, B falls short',
    '資格は取ったものの、生かす機会がない',
    'Sentence start: とはいうものの、',
    '',
    '# 〜とはいえ · granted A, but still',
    '春とはいえ、朝晩はまだ冷える',
    'Sentence start: とはいえ、油断は禁物だ',
    '',
    '# 〜にもかかわらず · despite (objective)',
    'N / plain form + にもかかわらず',
    '警報が出ていたにもかかわらず、…',
    'Polite thanks too: お忙しいにもかかわらず',
    '',
    '# 〜といえども · even (one you’d expect to)',
    'ベテランといえども、誤ることはある',
    '',
    '# 〜たところで · even if (what if) → no use',
    '今さら謝ったところで、許されない',
    '',
    '# 〜ものを · if only … (regret, reproach)',
    '相談してくれればよかったものを',
    '',
    '# のに vs the N1 forms',
    'のに: everyday, the speaker’s feelings',
    'ものの・とはいえ・にもかかわらず: written'
  ];
  var csAt = finder(csCode, 'n1-concession');
  /* the flow: A → expected X (struck) → actual B; each [j, e] */
  var CS = [
    { st: ['逆接', 'gyakusetsu', 'concession: A, and yet B'], A: ['A', 'a fact (or a “what if”)'], X: ['X', 'what A makes you expect'], B: ['B', 'what actually happens'], strike: false, t: 'gray',
      p: { hd: 'A → (expected X) → B', m: 'Every pattern in this lesson cancels the expectation that A creates.', f: 'Two questions pick the pattern:',
        ex: [['A is real or hypothetical?', '', 'ものの, とはいえ, にもかかわらず need a real A; たところで takes a “what if” A'], ['Neutral, surprised or regretful?', '', 'にもかかわらず reports; ものを regrets; のに complains']], n: 'Readings ask which connector fits: test the A and the tone.' } },
    { st: ['〜ものの', 'monono', 'although (A is a fact), B falls short'], A: ['資格は取った', 'got the qualification'], X: ['仕事で使う', 'will use it at work'], B: ['生かす機会がない', 'no chance to use it'], strike: true, t: 'blue',
      p: { hd: '〜ものの · monono', m: 'A really happened, but B does not follow on from it.', f: 'plain form (N である) + ものの · sentence start: とはいうものの',
        ex: [['資格は取ったものの、実務で生かす機会がないままだ。', 'shikaku wa totta monono, jitsumu de ikasu kikai ga nai mama da', '“I got the qualification, but I still have no chance to use it in practice.”']],
        n: 'B is often a shortfall or an unfinished plan. A cannot be a “what if”.' } },
    { st: ['〜とはいえ', 'to wa ie', 'granted A — but still B'], A: ['暦の上では春', 'spring, by the calendar'], X: ['もう暖かい', 'it must be warm'], B: ['朝晩はまだ冷える', 'mornings are still cold'], strike: true, t: 'blue',
      p: { hd: '〜とはいえ · to wa ie', m: 'Admit A, then correct what A seems to imply.', f: 'N / plain form + とはいえ · sentence start: とはいえ、',
        ex: [['暦の上では春とはいえ、朝晩はまだ冷える。', 'koyomi no ue de wa haru to wa ie, asaban wa mada hieru', '“It may be spring by the calendar, but mornings and evenings are still cold.”'],
          ['業績は回復した。とはいえ、油断は禁物だ。', 'gyōseki wa kaifuku shita. to wa ie, yudan wa kinmotsu da', '“Results have recovered. Even so, we must not let our guard down.”']],
        n: 'B is the speaker’s own judgment that limits A.' } },
    { st: ['〜にもかかわらず', 'ni mo kakawarazu', 'despite A (reported as a fact)'], A: ['警報が出ていた', 'a warning was issued'], X: ['人は来ない', 'people will stay away'], B: ['多くの人が集まった', 'many people gathered'], strike: true, t: 'red',
      p: { hd: '〜にもかかわらず · ni mo kakawarazu', m: 'An objective “despite”, often with surprise or criticism.', f: 'N / plain form + にもかかわらず (na-adj / N: である is optional)',
        ex: [['大雨の警報が出ていたにもかかわらず、多くの人が海岸に集まった。', 'ōame no keihō ga dete ita ni mo kakawarazu, ōku no hito ga kaigan ni atsumatta', '“Despite the heavy-rain warning, many people gathered on the shore.”'],
          ['お忙しいにもかかわらず、ご出席いただきありがとうございます。', 'o-isogashii ni mo kakawarazu, go-shusseki itadaki arigatō gozaimasu', '“Thank you for attending despite being so busy.”']],
        n: 'Unlike のに, it can lead into polite thanks.' } },
    null, /* the comparison table */
    { st: ['〜といえども', 'to iedomo', 'even X (who you would expect to …)'], A: ['ベテランの医師', 'a veteran doctor'], X: ['間違えない', 'never makes mistakes'], B: ['判断を誤ることもある', 'can misjudge too'], strike: true, t: 'purple',
      p: { hd: '〜といえども · to iedomo', m: 'Even X — someone or something with status — is not an exception.', f: 'N + といえども · often 〜といえども〜ない / 〜ことはある',
        ex: [['経験豊富なベテランといえども、判断を誤ることはある。', 'keiken hōfu na beteran to iedomo, handan o ayamaru koto wa aru', '“Even an experienced veteran can make a wrong call.”']],
        n: 'Stiff and written. 一日といえども (even one day) works like たりとも.' } },
    { st: ['〜たところで', 'ta tokoro de', 'even if A (what if) — it is no use'], A: ['今さら謝ったら', 'if I apologise now'], X: ['許される', 'I will be forgiven'], B: ['許してもらえない', 'it won’t help'], strike: true, t: 'amber',
      p: { hd: '〜たところで · ta tokoro de', m: 'Even if you did A, B would be useless or small.', f: 'V-た + ところで · B: no effect, or only a little (せいぜい)',
        ex: [['今さら謝ったところで、許してはもらえないだろう。', 'imasara ayamatta tokoro de, yurushite wa moraenai darō', '“Even if I apologise now, I probably won’t be forgiven.”']],
        n: 'A is hypothetical — not a past fact, unlike ものの.' } },
    { st: ['〜ものを', 'mono o', 'if only … (regret or reproach)'], A: ['相談してくれれば', 'if you had asked me'], X: ['助けられた', 'I could have helped'], B: ['一人で抱え込んだ', 'you kept it to yourself'], strike: true, t: 'red',
      p: { hd: '〜ものを · mono o', m: 'It would have been fine if …, but it did not happen.', f: '〜ば / 〜たら + よかった・済んだ + ものを',
        ex: [['一言相談してくれればよかったものを、なぜ一人で抱え込んだのか。', 'hitokoto sōdan shite kurereba yokatta mono o, naze hitori de kakaekonda no ka', '“If only you had said a word to me — why did you carry it all alone?”']],
        n: 'Often ends the sentence with the feeling left hanging: 言ってくれればいいものを。' } }
  ];
  if (CS.length !== 8) throw new Error('n1-concession: step data');
  /* comparison: [pattern, register, tone, sentence-start form] */
  var CS_T = [
    ['のに', 'everyday, written', 'the speaker’s frustration', 'それなのに'],
    ['ものの', 'written', 'neutral; B falls short', 'とはいうものの'],
    ['とはいえ', 'written, speeches', 'corrects what A suggests', 'とはいえ'],
    ['にもかかわらず', 'written, formal', 'objective; surprise or criticism', 'にもかかわらず']
  ];
  if (CS_T.some(function (r) { return r.length !== 4; })) throw new Error('n1-concession: table');
  /* the final check: [sentence with gap, answer, why] */
  var CS_Q = [
    ['今から走った＿＿、終電には間に合わない。', 'ところで', 'what-if A, no use'],
    ['言ってくれれば手伝った＿＿。', 'ものを', 'regret, sentence-final'],
    ['子ども＿＿、ルールは守るべきだ。', 'といえども', 'even X (とはいえ also fits)']
  ];
  var CS_ALL = ['jn1-a-c4-st', 'jn1-a-c4-a', 'jn1-a-c4-x', 'jn1-a-c4-b', 'jn1-a-c4-w', 'jn1-a-c4-pt', 'jn1-a-c4-tb', 'jn1-a-c4-q', 'jn1-a-c4-moral'];
  var CS_FLOW = 'jn1-a-c4-st jn1-a-c4-a jn1-a-c4-x jn1-a-c4-b jn1-a-c4-w jn1-a-c4-pt';
  var csBox = function (h) { return '<span class="jn1-a-jp">' + h[0] + '</span><span class="jn1-a-en">' + h[1] + '</span>'; };
  var csShow = function (a, k) {
    var c = CS[k];
    a.text('jn1-a-c4-st', jp(c.st[0], c.st[1], c.st[2]));
    a.text('jn1-a-c4-a', '<div class="jn1-a-lb">A</div>' + csBox(c.A));
    a.text('jn1-a-c4-x', '<div class="jn1-a-lb">expected</div>' + csBox(c.X));
    a.text('jn1-a-c4-b', '<div class="jn1-a-lb">actually</div>' + csBox(c.B));
    a.text('jn1-a-c4-pt', point(c.p)); tone(a, 'jn1-a-c4-pt', c.t);
    tone(a, 'jn1-a-c4-b', c.t === 'gray' ? 'gray' : c.t);
    paint(a, CS_ALL, CS_FLOW);
    a.rm('jn1-a-c4-x', 'jn1-a-no');
    a.rm('jn1-a-c4-w', 'drawn');
    a.later(300, function () { a.draw('jn1-a-c4-w'); });
    if (c.strike) a.later(900, function () { a.add('jn1-a-c4-x', 'jn1-a-no'); });
  };
  S.push({
    level: 'mid', id: 'n1-concession', title: 'Concession (ものの・とはいえ・にもかかわらず)', pillar: 'Grammar', file: 'n1-concession.md',
    tag: 'Seven ways to say “A, and yet B” at N1 — chosen by two questions: is A a fact or a “what if”, and what is the tone?',
    code: csCode.join('\n'),
    html: strip('jn1-a-c4-st') +
      LL.svg('<path id="jn1-a-c4-w" class="wire jn1-a-c4w" d="M232 120 L280 120 M522 120 L568 120" pathLength="1"/>') +
      I('jn1-a-c4-a', 20, 84, '', { w: 210, h: 74, cls: 'card jn1-a-fl blue hidden' }) +
      I('jn1-a-c4-x', 290, 84, '', { w: 220, h: 74, cls: 'card jn1-a-fl jn1-a-exp gray hidden' }) +
      I('jn1-a-c4-b', 570, 84, '', { w: 210, h: 74, cls: 'card jn1-a-fl gray hidden' }) +
      I('jn1-a-c4-pt', 20, 178, '', { w: 760, cls: 'card jn1-a-pt gray hidden' }) +
      I('jn1-a-c4-tb', 20, 84, '<div class="hd">のに and its N1 cousins</div><div class="jn1-a-tb4"><div class="jn1-a-th">pattern</div><div class="jn1-a-th">register</div><div class="jn1-a-th">tone</div><div class="jn1-a-th">sentence start</div>' +
        CS_T.map(function (r, k) { return '<div class="jn1-a-tp" id="jn1-a-c4-r' + k + '">' + r[0] + '</div><div>' + r[1] + '</div><div>' + r[2] + '</div><div class="jn1-a-tj">' + r[3] + '、</div>'; }).join('') +
        '</div><div class="jn1-a-note">のに cannot be followed by a request or your own intention (〜のに、来てください ✗). にもかかわらず can lead into polite thanks.</div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-c4-q', 90, 84, '<div class="hd">fill the gap · which pattern?</div>' + CS_Q.map(function (q, k) {
        return '<div class="jn1-a-qq"><span class="jn1-a-jp">' + q[0] + '</span><span class="chip green" id="jn1-a-c4-qa' + k + '">' + q[1] + '</span><small>' + q[2] + '</small></div>';
      }).join(''), { w: 620, cls: 'card gray hidden' }) +
      moral('jn1-a-c4-moral', 'Fact or “what if”? Neutral, surprised or regretful? Then pick the connector'),
    steps: [
      { line: csAt('# 逆接', 'A is true', 'Ask:'), say: 'Concession cancels an <b>expectation</b>: A makes you expect X, but B happens. Two questions pick the pattern.', run: function (a) { csShow(a, 0); }, wait: 4600 },
      { line: csAt('# 〜ものの', '資格は取ったものの', 'とはいうものの'), say: '<b>ものの</b>: A really happened, but B falls short of what A promised.', run: function (a) { csShow(a, 1); }, wait: 4400 },
      { line: csAt('# 〜とはいえ', '春とはいえ', 'とはいえ、油断'), say: '<b>とはいえ</b> grants A, then corrects what A seems to imply. It also starts a sentence: とはいえ、…', run: function (a) { csShow(a, 2); }, wait: 4600 },
      { line: csAt('# 〜にもかかわらず', 'N / plain form', '警報が', 'Polite thanks'), say: '<b>にもかかわらず</b> reports a “despite” objectively — and, unlike のに, it can lead into polite thanks.', run: function (a) { csShow(a, 3); }, wait: 5000 },
      { line: csAt('# のに vs', 'のに: everyday', 'ものの・とはいえ'), say: 'Side by side: <b>のに</b> carries feelings; the N1 forms are written, and each has its own tone.', run: function (a) {
        a.text('jn1-a-c4-st', jp('のに · ものの · とはいえ · にもかかわらず', '', 'four ways to say “although”'));
        paint(a, CS_ALL, 'jn1-a-c4-st jn1-a-c4-tb');
        CS_T.forEach(function (r, k) { a.later(300 + k * 350, function () { a.flash('jn1-a-c4-r' + k); }); });
      }, wait: 5000 },
      { line: csAt('# 〜といえども', 'ベテランといえども'), say: '<b>といえども</b>: even X — someone you would expect to be the exception — is not.', run: function (a) { csShow(a, 5); }, wait: 4200 },
      { line: csAt('# 〜たところで', '今さら謝った'), say: '<b>たところで</b> takes a <b>“what if”</b> A: even if you did it, it would be no use.', run: function (a) { csShow(a, 6); }, wait: 4400 },
      { line: csAt('# 〜ものを', '相談してくれれば'), say: '<b>ものを</b> looks back with regret or reproach: “if only you had…”.', run: function (a) { csShow(a, 7); }, wait: 4400 },
      { line: csAt('Ask:', '# 〜たところで', '# 〜ものを', '# 〜といえども'), say: 'Test yourself: a “what if” with no use, a regret, and “even X”. Ask the two questions first.', run: function (a) {
        a.text('jn1-a-c4-st', jp('どれが入る？', 'dore ga hairu?', 'which one fits?'));
        paint(a, CS_ALL, 'jn1-a-c4-st jn1-a-c4-q jn1-a-c4-moral');
        CS_Q.forEach(function (q, k) { a.rm('jn1-a-c4-qa' + k, 'jn1-a-shown'); a.later(700 + k * 700, function () { a.add('jn1-a-c4-qa' + k, 'jn1-a-shown'); }); });
      }, wait: 5000 }
    ]
  });

  /* ======================= 5. Limits & scope ======================= */
  var scCode = [
    '# 範囲 han’i · limits & scope at N1',
    'Where does the statement stop?',
    '',
    '# Only here',
    'N + ならでは(の): 職人ならではの技',
    '  praise: what only X can do',
    '',
    '# Not only here',
    'N + に限ったことではない',
    'N / V + にとどまらず: 県内にとどまらず',
    'N / V + のみならず: 医療のみならず農業にも',
    '  のみならず = written だけでなく',
    '',
    '# Let alone',
    'X はおろか Y さえ / も',
    '  X = the bigger thing; mostly negative',
    '',
    '# All the way to the far edge',
    'N から N + に至るまで',
    '',
    '# Start and end points',
    'N + を皮切りに: the first of a series',
    'N + を限りに: the last time, from now on no more'
  ];
  var scAt = finder(scCode, 'n1-scope');
  /* rings: inner (r 44), middle (r 92), outer (r 136); state per ring: '' | 'on' | 'no'; labels per ring */
  var SC = [
    { st: ['範囲', 'han’i', 'scope: inside X, beyond X, or all the way?'], rs: ['', '', ''], lb: ['X', 'beyond X', 'everything'], arrow: false, cap: 'where does it stop?', t: 'gray',
      p: { hd: 'Scope patterns', m: 'Each pattern draws a border: only X, X and more, or X to the far edge.', ex: [['職人ならではの技', 'shokunin naradewa no waza', 'only X'], ['医療のみならず農業にも', 'iryō nominarazu nōgyō ni mo', 'X and more']], n: 'Picture the rings as you read: which ring does the writer mean?' } },
    { st: ['〜ならでは', 'naradewa', 'only X can (praise)'], rs: ['on', '', ''], lb: ['職人', '', ''], arrow: false, cap: 'only inside X', t: 'green',
      p: { hd: '〜ならでは(の) · naradewa', m: 'Something only X has or can do — almost always praise.', f: 'N + ならではの N · N + ならではだ',
        ex: [['手作業ならではの温かみが感じられる器だ。', 'tesagyō naradewa no atatakami ga kanjirareru utsuwa da', '“A bowl with a warmth only handwork can give.”'],
          ['この景色は、山小屋に泊まった人ならではの楽しみだ。', 'kono keshiki wa, yamagoya ni tomatta hito naradewa no tanoshimi da', '“This view is a pleasure only for those who stay at the mountain hut.”']],
        n: 'Not for bad things: 新人ならではのミス sounds odd; say 新人にありがちなミス.' } },
    { st: ['〜に限ったことではない', 'ni kagitta koto de wa nai', 'not just X'], rs: ['on', 'on', 'on'], lb: ['この業界', 'other fields', 'society'], arrow: false, cap: 'X is one case of many', t: 'blue',
      p: { hd: '〜に限ったことではない · ni kagitta koto de wa nai', m: 'The issue is not special to X; it is wider.', f: 'N + に限ったことではない',
        ex: [['人手不足は、この業界に限ったことではない。', 'hitode-busoku wa, kono gyōkai ni kagitta koto de wa nai', '“Labour shortages are not unique to this industry.”']],
        n: 'Often about problems. Close cousin: 〜に限らず (not only X).' } },
    { st: ['〜にとどまらず', 'ni todomarazu', 'does not stop at X'], rs: ['on', 'on', ''], lb: ['県内', '近隣の地域', ''], arrow: true, cap: 'spreads past the border of X', t: 'blue',
      p: { hd: '〜にとどまらず · ni todomarazu', m: 'Something spreads past an expected limit.', f: 'N / V-dict. + にとどまらず',
        ex: [['被害は県内にとどまらず、近隣の地域にまで広がった。', 'higai wa kennai ni todomarazu, kinrin no chiiki ni made hirogatta', '“The damage did not stop at the prefecture; it spread to nearby areas.”']],
        n: 'Movement: the scope grows. Often with にまで / にも in B.' } },
    { st: ['〜のみならず', 'nominarazu', 'not only X but also Y'], rs: ['on', 'on', ''], lb: ['医療', '農業', ''], arrow: false, cap: 'X and also Y', t: 'blue',
      p: { hd: '〜のみならず · nominarazu', m: 'A written “not only … but also”.', f: 'N / plain form + のみならず · sentence start: のみならず、',
        ex: [['この技術は、医療のみならず農業にも応用できる。', 'kono gijutsu wa, iryō nominarazu nōgyō ni mo ōyō dekiru', '“This technology can be used not only in medicine but also in farming.”'],
          ['彼は作曲するのみならず、自ら演奏もする。', 'kare wa sakkyoku suru nominarazu, mizukara ensō mo suru', '“Not only does he compose; he also performs himself.”']],
        n: 'Same meaning as だけでなく, but for writing and speeches.' } },
    { st: ['〜はおろか', 'wa oroka', 'let alone X — not even Y'], rs: ['no', 'no', ''], lb: ['歩く', '走る', ''], arrow: false, cap: 'not even the basic Y, so of course not X', t: 'red',
      p: { hd: 'X はおろか Y さえ · wa oroka', m: 'Even basic Y fails, so bigger X is out of the question.', f: 'X (bigger) + はおろか + Y (basic) + さえ / も / まで',
        ex: [['足をけがして、走ることはおろか、歩くことさえ難しい。', 'ashi o kega shite, hashiru koto wa oroka, aruku koto sae muzukashii', '“With my injured leg, walking is hard, let alone running.”']],
        n: 'Speaker’s feeling; not for requests or invitations. X comes first, even though it is the outer ring.' } },
    { st: ['〜に至るまで', 'ni itaru made', 'all the way to (the far edge)'], rs: ['on', 'on', 'on'], lb: ['服装', '話し方', '言葉遣い'], arrow: true, cap: 'from the obvious to the smallest detail', t: 'purple',
      p: { hd: '〜から〜に至るまで · ni itaru made', m: 'The range reaches even the far, surprising end.', f: 'N から + N + に至るまで',
        ex: [['新人研修では、服装から言葉遣いに至るまで細かく指導された。', 'shinjin kenshū de wa, fukusō kara kotobazukai ni itaru made komakaku shidō sareta', '“In new-hire training we were coached on everything, from clothes down to word choice.”']],
        n: 'The second N is the far edge the reader would not expect.' } }
  ];
  if (SC.some(function (s) { return s.rs.length !== 3 || s.lb.length !== 3; })) throw new Error('n1-scope: ring data');
  /* timeline: [label key, position (0..100), pattern, example, reading, english] */
  var SC_TL = [
    ['jn1-a-s5-t0', 8, 'を皮切りに', '札幌での発売を皮切りに、全国で販売を始める。', 'Sapporo de no hatsubai o kawakiri ni, zenkoku de hanbai o hajimeru', '“Starting with a launch in Sapporo, sales will begin nationwide.”'],
    ['jn1-a-s5-t1', 92, 'を限りに', '今月を限りに、この店は閉店する。', 'kongetsu o kagiri ni, kono mise wa heiten suru', '“This shop closes for good at the end of this month.”']
  ];
  var SC_SUM = [
    ['ならでは', 'only X', 'green'], ['に限ったことではない', 'not just X', 'blue'], ['にとどまらず', 'past X', 'blue'], ['のみならず', 'X and Y', 'blue'],
    ['はおろか', 'not even Y', 'red'], ['に至るまで', 'to the edge', 'purple'], ['を皮切りに', 'first of many', 'amber'], ['を限りに', 'the last time', 'amber']
  ];
  SC_SUM.forEach(function (s) { scAt(s[0]); });
  var SC_ALL = ['jn1-a-s5-st', 'jn1-a-s5-rg', 'jn1-a-s5-pt', 'jn1-a-s5-tl', 'jn1-a-s5-sum', 'jn1-a-s5-moral'];
  var scShow = function (a, k) {
    var s = SC[k];
    a.text('jn1-a-s5-st', jp(s.st[0], s.st[1], s.st[2]));
    s.rs.forEach(function (r, j) {
      a.rm('jn1-a-s5-c' + j, 'jn1-a-on jn1-a-no'); if (r) a.add('jn1-a-s5-c' + j, 'jn1-a-' + r);
      a.text('jn1-a-s5-l' + j, s.lb[j]);
      a.rm('jn1-a-s5-l' + j, 'jn1-a-no'); if (r === 'no') a.add('jn1-a-s5-l' + j, 'jn1-a-no');
    });
    tone(a, 'jn1-a-s5-rg', s.t);
    a.text('jn1-a-s5-cap', s.cap);
    a.rm('jn1-a-s5-ar', 'drawn'); if (s.arrow) a.later(500, function () { a.draw('jn1-a-s5-ar'); });
    a.text('jn1-a-s5-pt', point(s.p)); tone(a, 'jn1-a-s5-pt', s.t);
    paint(a, SC_ALL, 'jn1-a-s5-st jn1-a-s5-rg jn1-a-s5-pt');
  };
  var RX = 170, RY = 142;
  S.push({
    level: 'mid', id: 'n1-scope', title: 'Limits & Scope', pillar: 'Grammar', file: 'n1-scope.md',
    tag: 'Where does a statement stop? ならでは, にとどまらず, のみならず, はおろか, に至るまで, を皮切りに, を限りに — drawn as rings and a timeline.',
    code: scCode.join('\n'),
    html: strip('jn1-a-s5-st') +
      I('jn1-a-s5-rg', 20, 84, '<svg class="jn1-a-rings" viewBox="0 0 340 300" width="340" height="300" aria-hidden="true">' +
        '<circle id="jn1-a-s5-c2" class="jn1-a-ring" cx="' + RX + '" cy="' + RY + '" r="136"/>' +
        '<circle id="jn1-a-s5-c1" class="jn1-a-ring" cx="' + RX + '" cy="' + RY + '" r="92"/>' +
        '<circle id="jn1-a-s5-c0" class="jn1-a-ring" cx="' + RX + '" cy="' + RY + '" r="44"/>' +
        '<path id="jn1-a-s5-ar" class="wire jn1-a-s5ar" d="M' + (RX + 40) + ' ' + (RY - 18) + ' L' + (RX + 118) + ' ' + (RY - 66) + '" pathLength="1" marker-end="url(#m-arrow)"/></svg>' +
        '<div class="jn1-a-rl" id="jn1-a-s5-l0" style="left:' + (RX - 50) + 'px;top:' + (RY - 10) + 'px"></div>' +
        '<div class="jn1-a-rl" id="jn1-a-s5-l1" style="left:' + (RX - 50) + 'px;top:' + (RY + 56) + 'px"></div>' +
        '<div class="jn1-a-rl" id="jn1-a-s5-l2" style="left:' + (RX - 50) + 'px;top:' + (RY + 104) + 'px"></div>' +
        '<div class="jn1-a-cap" id="jn1-a-s5-cap"></div>', { w: 340, h: 310, cls: 'jn1-a-rgbox gray hidden' }) +
      I('jn1-a-s5-pt', 376, 84, '', { w: 404, cls: 'card jn1-a-pt gray hidden' }) +
      I('jn1-a-s5-tl', 20, 92, '<div class="hd">start point · end point</div><div class="jn1-a-tline"><i></i>' +
        SC_TL.map(function (t) { return '<b id="' + t[0] + '" style="left:' + t[1] + '%"></b>'; }).join('') + '</div><div class="jn1-a-tlx">' +
        SC_TL.map(function (t) { return '<div class="jn1-a-tle"><span class="chip amber">' + t[2] + '</span>' + row(t[3], t[4], t[5]) + '</div>'; }).join('') +
        '</div><div class="jn1-a-note">を限りに also means “to the limit”: 声を限りに叫ぶ (shout at the top of your voice).</div>', { w: 760, cls: 'card amber hidden' }) +
      I('jn1-a-s5-sum', 90, 86, '<div class="hd">eight borders</div><div class="jn1-a-sumg">' + SC_SUM.map(function (s) {
        return '<div class="jn1-a-sm ' + s[2] + '"><b>' + s[0] + '</b><i>' + s[1] + '</i></div>';
      }).join('') + '</div>', { w: 620, cls: 'card gray hidden' }) +
      moral('jn1-a-s5-moral', 'Read a scope pattern as a border: where does the writer draw it?'),
    steps: [
      { line: scAt('# 範囲', 'Where does'), say: 'Scope patterns draw a <b>border</b>: only X, past X, or all the way to the far edge.', run: function (a) { scShow(a, 0); }, wait: 4000 },
      { line: scAt('# Only here', 'ならでは(の)', 'praise:'), say: '<b>ならでは</b> stays inside the inner ring: something only X has. It is almost always praise.', run: function (a) { scShow(a, 1); }, wait: 4600 },
      { line: scAt('に限ったことではない'), say: '<b>に限ったことではない</b>: X is just one case — the problem is everywhere.', run: function (a) { scShow(a, 2); }, wait: 4200 },
      { line: scAt('にとどまらず'), say: '<b>にとどまらず</b>: something spreads past the border you expected.', run: function (a) { scShow(a, 3); }, wait: 4200 },
      { line: scAt('のみならず', '= written だけでなく'), say: '<b>のみならず</b> is the written “not only … but also”: X, and Y as well.', run: function (a) { scShow(a, 4); }, wait: 4400 },
      { line: scAt('# Let alone', 'はおろか', 'X = the bigger'), say: '<b>はおろか</b>: not even basic Y works — so bigger X is out of the question.', run: function (a) { scShow(a, 5); }, wait: 4800 },
      { line: scAt('# All the way', 'に至るまで'), say: '<b>に至るまで</b> stretches the range to the far edge, often a surprising small detail.', run: function (a) { scShow(a, 6); }, wait: 4400 },
      { line: scAt('# Start and end', 'を皮切りに', 'を限りに'), say: 'On a timeline: <b>を皮切りに</b> marks the first of a series; <b>を限りに</b> marks the last time.', run: function (a) {
        a.text('jn1-a-s5-st', jp('を皮切りに · を限りに', 'o kawakiri ni · o kagiri ni', 'the first … · the last …'));
        paint(a, SC_ALL, 'jn1-a-s5-st jn1-a-s5-tl');
        a.flash('jn1-a-s5-t0'); a.later(700, function () { a.flash('jn1-a-s5-t1'); });
      }, wait: 4800 },
      { line: scAt('# Only here', '# Not only here', '# Let alone', '# Start and end'), say: 'Eight borders. When you read one, <b>draw the border</b> in your head before you answer.', run: function (a) {
        a.text('jn1-a-s5-st', jp('範囲のまとめ', 'han’i no matome', 'scope: summary'));
        paint(a, SC_ALL, 'jn1-a-s5-st jn1-a-s5-sum jn1-a-s5-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 6. Kanji compounds & readings ======================= */
  var kjCode = [
    '# 熟語 jukugo · kanji compounds',
    'Most two-kanji words: on + on (音読み)',
    '',
    '# Mixed readings',
    '重箱読み on + kun: 本音 ほんね, 台所',
    '湯桶読み kun + on: 手本 てほん, 場所',
    '',
    '# Small っ (促音化 sokuonka)',
    'つ・ち + k/s/t/h → っ: 発表 はっぴょう',
    'く・き + k → っ: 学校 がっこう',
    '  h becomes p: ひょう → ぴょう',
    '',
    '# Voicing (連濁 rendaku)',
    'Second part k/s/t/h → g/z/d/b: 手紙 てがみ',
    'Not if it already has a voiced sound: 一人旅',
    '',
    '# One kanji, two on-readings',
    '生: 生成 せい / 生涯 しょう',
    '重: 重要 じゅう / 慎重 ちょう',
    '',
    '# Trap readings (learn by heart)',
    '相殺 そうさい · 遂行 すいこう · 示唆 しさ',
    '発端 ほったん · 会得 えとく · 境内 けいだい',
    '',
    '# Meaning from structure',
    'similar 増加 · opposite 売買 · modifier 高価',
    'verb + object 読書 · subject + verb 地震',
    '',
    '# New word? parts → reading → meaning'
  ];
  var kjAt = finder(kjCode, 'n1-compounds');
  var H2P = { 'は': 'ぱ', 'ひ': 'ぴ', 'ふ': 'ぷ', 'へ': 'ぺ', 'ほ': 'ぽ' };
  var VOICE = { 'か': 'が', 'き': 'ぎ', 'く': 'ぐ', 'け': 'げ', 'こ': 'ご', 'さ': 'ざ', 'し': 'じ', 'す': 'ず', 'せ': 'ぜ', 'そ': 'ぞ',
    'た': 'だ', 'ち': 'ぢ', 'つ': 'づ', 'て': 'で', 'と': 'ど', 'は': 'ば', 'ひ': 'び', 'ふ': 'ぶ', 'へ': 'べ', 'ほ': 'ぼ' };
  var VOICED = /[がぎぐげござじずぜぞだぢづでどばびぶべぼ]/;
  /* sound rules, computed so the examples cannot drift from the rule */
  var sokuon = function (x, y) {
    var last = x.slice(-1), f = y.charAt(0);
    var tt = (last === 'つ' || last === 'ち') && /[かきくけこさしすせそたちつてとはひふへほ]/.test(f);
    var kk = (last === 'く' || last === 'き') && /[かきくけこ]/.test(f);
    return (tt || kk) ? x.slice(0, -1) + 'っ' + (H2P[f] || f) + y.slice(1) : x + y;
  };
  var rendaku = function (x, y) {
    var f = y.charAt(0);
    return (VOICE[f] && !VOICED.test(y)) ? x + VOICE[f] + y.slice(1) : x + y;
  };
  /* [kanji A, reading A, kanji B, reading B, result, meaning] */
  var KJ_SK = [['発', 'はつ', '表', 'ひょう', 'はっぴょう', 'announcement'], ['学', 'がく', '校', 'こう', 'がっこう', 'school'], ['決', 'けつ', '定', 'てい', 'けってい', 'decision'],
    ['出', 'しゅつ', '発', 'はつ', 'しゅっぱつ', 'departure'], ['一', 'いち', '切', 'さい', 'いっさい', 'entirely'], ['執', 'しつ', '筆', 'ひつ', 'しっぴつ', 'writing (a text)'], ['学', 'がく', '生', 'せい', 'がくせい', 'student (no っ: く + s)']];
  var KJ_RD = [['手', 'て', '紙', 'かみ', 'てがみ', 'letter'], ['本', 'ほん', '棚', 'たな', 'ほんだな', 'bookshelf'], ['人', 'ひと', '々', 'ひと', 'ひとびと', 'people'],
    ['小', 'こ', '包', 'つつみ', 'こづつみ', 'parcel'], ['株式', 'かぶしき', '会社', 'かいしゃ', 'かぶしきがいしゃ', 'company'], ['一人', 'ひとり', '旅', 'たび', 'ひとりたび', 'solo trip (no voicing: び)']];
  KJ_SK.forEach(function (w) { if (sokuon(w[1], w[3]) !== w[4]) throw new Error('n1-compounds: sokuon ' + w[0] + w[2]); });
  KJ_RD.forEach(function (w) { if (rendaku(w[1], w[3]) !== w[4]) throw new Error('n1-compounds: rendaku ' + w[0] + w[2]); });
  var KJ_MX = [['本音', 'ほん + ね', 'on + kun', 'true feelings'], ['台所', 'だい + どころ', 'on + kun', 'kitchen'], ['番組', 'ばん + ぐみ', 'on + kun', 'programme'],
    ['手本', 'て + ほん', 'kun + on', 'model, example'], ['場所', 'ば + しょ', 'kun + on', 'place'], ['身分', 'み + ぶん', 'kun + on', 'social status']];
  /* [kanji, reading 1, word 1, reading 2, word 2] */
  var KJ_ON = [['生', 'せい', '生成 せいせい · generate', 'しょう', '生涯 しょうがい · lifetime'], ['重', 'じゅう', '重要 じゅうよう · important', 'ちょう', '慎重 しんちょう · careful'],
    ['易', 'えき', '貿易 ぼうえき · trade', 'い', '容易 ようい · easy'], ['率', 'りつ', '効率 こうりつ · efficiency', 'そつ', '引率 いんそつ · lead a group'],
    ['治', 'じ', '政治 せいじ · politics', 'ち', '治安 ちあん · public order'], ['省', 'しょう', '省略 しょうりゃく · omit', 'せい', '反省 はんせい · reflect on']];
  /* [word, right, tempting wrong, meaning] */
  var KJ_TR = [['相殺', 'そうさい', 'そうさつ', 'offset'], ['遂行', 'すいこう', 'ついこう', 'carry out'], ['示唆', 'しさ', 'じさ', 'suggest, hint'], ['発端', 'ほったん', 'はつたん', 'origin'],
    ['会得', 'えとく', 'かいとく', 'master'], ['境内', 'けいだい', 'きょうない', 'shrine grounds'], ['出納', 'すいとう', 'しゅつのう', 'receipts & payments'], ['漸次', 'ぜんじ', 'ざんじ', 'gradually']];
  KJ_TR.forEach(function (t) { if (t[1] === t[2]) throw new Error('n1-compounds: trap'); });
  var KJ_ST = [['増加', '増 + 加', 'similar', 'increase'], ['売買', '売 ⇔ 買', 'opposite', 'buying & selling'], ['高価', '高 → 価', 'modifier', 'expensive'],
    ['読書', '読 → 書', 'verb + object', 'reading books'], ['地震', '地 が 震', 'subject + verb', 'earthquake']];
  /* fusion row per step: [kanji A, reading A, kanji B, reading B, result kanji, result reading, english, rule tag, tone] */
  var KJ_F = {
    on: ['生', 'on せい・しょう', '活', 'on かつ', '生活', 'せいかつ', 'daily life', 'on + on: the usual pattern', 'blue'],
    mix: ['重', 'じゅう (on)', '箱', 'ばこ (kun)', '重箱', 'じゅうばこ', 'tiered lunch box', 'on + kun = 重箱読み', 'amber'],
    sk: ['発', 'はつ', '表', 'ひょう', '発表', sokuon('はつ', 'ひょう'), 'announcement', 'つ + h → っ + p', 'purple'],
    rd: ['手', 'て', '紙', 'かみ', '手紙', rendaku('て', 'かみ'), 'letter', 'か → が', 'purple'],
    st: ['読', 'よむ · read', '書', 'しょ · book', '読書', 'どくしょ', 'reading books', 'verb + object', 'green'],
    nw: ['懐', 'かい · miss, long for', '古', 'こ · old', '懐古', 'かいこ', 'nostalgia for the past', 'verb + object → guess', 'green']
  };
  var KJ_ALL = ['jn1-a-k6-st', 'jn1-a-k6-ta', 'jn1-a-k6-tb', 'jn1-a-k6-tr', 'jn1-a-k6-p', 'jn1-a-k6-q', 'jn1-a-k6-tag', 'jn1-a-k6-ls', 'jn1-a-k6-on', 'jn1-a-k6-tp', 'jn1-a-k6-sum', 'jn1-a-k6-moral'];
  var KJ_FUSE = 'jn1-a-k6-st jn1-a-k6-ta jn1-a-k6-tb jn1-a-k6-tr jn1-a-k6-p jn1-a-k6-q jn1-a-k6-tag jn1-a-k6-ls';
  var tile = function (k, r) { return '<b>' + k + '</b><small>' + r + '</small>'; };
  var kjFuse = function (a, key) {
    var f = KJ_F[key];
    a.text('jn1-a-k6-ta', tile(f[0], f[1]));
    a.text('jn1-a-k6-tb', tile(f[2], f[3]));
    a.text('jn1-a-k6-tr', tile(f[4], f[5]) + '<i>' + f[6] + '</i>');
    a.text('jn1-a-k6-tag', f[7]); tone(a, 'jn1-a-k6-tag jn1-a-k6-tr', f[8]);
    a.rm('jn1-a-k6-tr', 'jn1-a-lit');
    a.later(600, function () { a.add('jn1-a-k6-tr', 'jn1-a-lit'); });
  };
  /* example list under the fusion row: rows [word, reading, note] */
  var kjList = function (a, hd, rows) {
    a.text('jn1-a-k6-ls', '<div class="hd">' + hd + '</div><div class="jn1-a-lsg">' + rows.map(function (r) {
      return '<div class="jn1-a-lw"><b>' + r[0] + '</b><span>' + r[1] + '</span><i>' + r[2] + '</i></div>';
    }).join('') + '</div>');
  };
  S.push({
    level: 'mid', id: 'n1-compounds', title: 'Kanji Compounds & Readings', pillar: 'Kanji', file: 'n1-compounds.md',
    tag: 'Read N1 compounds with rules, not luck: mixed readings, small っ, voicing, two on-readings, trap words — and meaning from structure.',
    code: kjCode.join('\n'),
    html: strip('jn1-a-k6-st') +
      I('jn1-a-k6-ta', 70, 84, '', { w: 130, h: 110, cls: 'jn1-a-tile gray hidden' }) +
      I('jn1-a-k6-p', 206, 118, '+', { w: 40, cls: 'jn1-a-op jn1-a-big hidden' }) +
      I('jn1-a-k6-tb', 250, 84, '', { w: 130, h: 110, cls: 'jn1-a-tile gray hidden' }) +
      I('jn1-a-k6-q', 386, 118, '→', { w: 40, cls: 'jn1-a-op jn1-a-big hidden' }) +
      I('jn1-a-k6-tr', 432, 84, '', { w: 220, h: 110, cls: 'jn1-a-tile jn1-a-res blue hidden' }) +
      I('jn1-a-k6-tag', 432, 200, '', { w: 220, cls: 'jn1-a-tag blue hidden' }) +
      I('jn1-a-k6-ls', 20, 240, '', { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-k6-on', 20, 84, '<div class="hd">one kanji · two on-readings</div><div class="jn1-a-ong">' + KJ_ON.map(function (o) {
        return '<div class="jn1-a-onr"><b>' + o[0] + '</b><span class="blue">' + o[1] + '</span><i>' + o[2] + '</i><span class="purple">' + o[3] + '</span><i>' + o[4] + '</i></div>';
      }).join('') + '</div><div class="jn1-a-note">Learn the word, not just the kanji: the word tells you which reading.</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-k6-tp', 20, 84, '<div class="hd">trap readings · ✓ right · ✗ tempting</div><div class="jn1-a-tpg">' + KJ_TR.map(function (t, k) {
        return '<div class="jn1-a-tpw" id="jn1-a-k6-x' + k + '"><b>' + t[0] + '</b><span class="jn1-a-ok">✓ ' + t[1] + '</span><span class="jn1-a-ng">✗ ' + t[2] + '</span><i>' + t[3] + '</i></div>';
      }).join('') + '</div>', { w: 760, cls: 'card red hidden' }) +
      I('jn1-a-k6-sum', 120, 84, '<div class="hd">reading an unseen compound</div>' + ['1 · split it into known kanji', '2 · try the on-readings, then the sound rules (っ, voicing)', '3 · find the structure: similar, opposite, modifier, verb + object …', '4 · guess the meaning, then check in a dictionary'].map(function (s) {
        return '<div class="jn1-a-li">' + s + '</div>';
      }).join(''), { w: 560, cls: 'card green hidden' }) +
      moral('jn1-a-k6-moral', 'Rules get you most readings; learn the trap words by heart'),
    steps: [
      { line: kjAt('# 熟語', 'Most two-kanji'), say: 'A kanji has <b>on</b> (Chinese-origin) and <b>kun</b> (native) readings. Two-kanji words mostly use <b>on + on</b>.', run: function (a) {
        a.text('jn1-a-k6-st', jp('音読み · 訓読み', 'on’yomi · kun’yomi', 'Chinese-origin and native readings'));
        kjFuse(a, 'on');
        kjList(a, 'on + on · the default', [['生活', 'せいかつ', 'daily life'], ['生涯', 'しょうがい', 'lifetime'], ['活発', 'かっぱつ', 'lively'], ['生産', 'せいさん', 'production']]);
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4400 },
      { line: kjAt('# Mixed readings', '重箱読み', '湯桶読み'), say: 'Some words mix: <b>on + kun</b> (重箱読み, named after 重箱) or <b>kun + on</b> (湯桶読み, after 湯桶 ゆとう).', run: function (a) {
        a.text('jn1-a-k6-st', jp('重箱読み · 湯桶読み', 'jūbako-yomi · yutō-yomi', 'mixed readings'));
        kjFuse(a, 'mix');
        kjList(a, 'mixed readings', KJ_MX.map(function (m) { return [m[0], m[1], m[2] + ' · ' + m[3]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4600 },
      { line: kjAt('# Small っ', 'つ・ち + k/s/t/h', 'く・き + k', 'h becomes p'), say: 'When a reading ending in <b>つ・ち・く・き</b> meets a hard sound, it shrinks to <b>っ</b> — and h turns into p.', run: function (a) {
        a.text('jn1-a-k6-st', jp('促音化', 'sokuonka', 'small っ'));
        kjFuse(a, 'sk');
        kjList(a, 'computed from the rule', KJ_SK.map(function (w) { return [w[0] + w[2], w[1] + '+' + w[3] + ' → ' + sokuon(w[1], w[3]), w[5]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 5000 },
      { line: kjAt('# Voicing', 'Second part', 'Not if it already'), say: 'In many native compounds the second part gets <b>voiced</b>: かみ → がみ. Not if it already has a voiced sound (たび).', run: function (a) {
        a.text('jn1-a-k6-st', jp('連濁', 'rendaku', 'voicing'));
        kjFuse(a, 'rd');
        kjList(a, 'computed from the rule', KJ_RD.map(function (w) { return [w[0] + w[2], w[1] + '+' + w[3] + ' → ' + rendaku(w[1], w[3]), w[5]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 5000 },
      { line: kjAt('# One kanji, two', '生: 生成', '重: 重要'), say: 'Many kanji have <b>two on-readings</b> from different periods. The word decides: 生成 せい, 生涯 しょう.', run: function (a) {
        a.text('jn1-a-k6-st', jp('二つの音読み', 'futatsu no on’yomi', 'one kanji, two on-readings'));
        paint(a, KJ_ALL, 'jn1-a-k6-st jn1-a-k6-on');
      }, wait: 4600 },
      { line: kjAt('# Trap readings', '相殺', '発端'), say: 'Some readings break every rule. N1 likes them: <b>相殺 そうさい</b>, <b>遂行 すいこう</b>, <b>境内 けいだい</b>.', run: function (a) {
        a.text('jn1-a-k6-st', jp('読み間違えやすい語', 'yomimachigaeyasui go', 'easy-to-misread words'));
        paint(a, KJ_ALL, 'jn1-a-k6-st jn1-a-k6-tp');
        KJ_TR.forEach(function (t, k) { a.later(200 + k * 220, function () { a.flash('jn1-a-k6-x' + k); }); });
      }, wait: 5200 },
      { line: kjAt('# Meaning from structure', 'similar 増加', 'verb + object'), say: 'Meaning comes from <b>structure</b>: 読書 is verb + object (“read” + “books”); 地震 is subject + verb.', run: function (a) {
        a.text('jn1-a-k6-st', jp('熟語の構成', 'jukugo no kōsei', 'how compounds are built'));
        kjFuse(a, 'st');
        kjList(a, 'five common structures', KJ_ST.map(function (s) { return [s[0], s[1], s[2] + ' · ' + s[3]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4800 },
      { line: kjAt('# New word?'), say: 'A new word, 懐古: 懐 (miss) + 古 (old) → <b>かいこ</b>, “longing for the past”. Guess, then check.', run: function (a) {
        a.text('jn1-a-k6-st', jp('懐古', 'かいこ · kaiko', 'an unseen word, worked out from its parts'));
        kjFuse(a, 'nw');
        kjList(a, 'same method, more words', [['漸減', 'ぜんげん', 'gradually + decrease'], ['拡充', 'かくじゅう', 'widen + fill'], ['是非', 'ぜひ', 'right ⇔ wrong'], ['離職', 'りしょく', 'leave + job']]);
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4800 },
      { line: kjAt('# New word?', '# Trap readings'), say: 'The method in four steps. Rules cover most words; the <b>trap words</b> you simply learn.', run: function (a) {
        a.text('jn1-a-k6-st', jp('読みの戦略', 'yomi no senryaku', 'a reading strategy'));
        paint(a, KJ_ALL, 'jn1-a-k6-st jn1-a-k6-sum jn1-a-k6-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n1-concession': {
      facts: [
        ['ものの', 'A is a fact; B falls short of what A suggests. Sentence start: とはいうものの'],
        ['とはいえ', 'grants A, then corrects what A implies; also a sentence-initial “even so”'],
        ['にもかかわらず', 'objective “despite”; N / plain form + にもかかわらず; can precede thanks or apologies'],
        ['といえども', '“even X”, where X is someone or something expected to be an exception; written'],
        ['たところで', 'hypothetical A + useless or small result; V-た form'],
        ['ものを', 'regret or reproach about something that did not happen; often sentence-final'],
        ['ながらも', 'another written concession: 狭いながらも快適な部屋 (small but comfortable)']
      ],
      pitfalls: [
        'Using ものの with a hypothetical A: ✗ 明日雨が降ったものの → use たとえ〜ても / たところで.',
        'Using たところで with a past fact: it needs a “what if”.',
        'Following のに with a request: ✗ 雨なのに来てください.',
        'Treating ものを like ものの: ものを expresses regret, not a neutral contrast.'
      ],
      uses: [
        'Editorials: 〜にもかかわらず, 政府は対策を講じていない.',
        'Speeches and thank-you notes: お忙しいにもかかわらず….',
        'Grammar questions that test which connector fits the tone.'
      ],
      interview: [
        { q: 'Why does 「明日は休みとはいえ、早く寝なさい。」 work, while 「明日は休みなのに、早く寝なさい。」 sounds wrong?', a: 'のに cannot lead into a command or request; とはいえ (granted A, still B) can carry the speaker’s judgment or advice.' },
        { q: 'Fill: 「今から勉強した＿＿、明日の試験には間に合わない。」', a: 'ところで — a hypothetical A whose result is useless.' }
      ]
    },
    'n1-scope': {
      facts: [
        ['ならでは', 'only X can / unique to X; usually positive'],
        ['に限ったことではない', 'not limited to X; often about problems'],
        ['にとどまらず', 'does not stop at X; spreads further'],
        ['のみならず', 'written “not only … but also”; also sentence-initial'],
        ['はおろか', 'X (bigger) はおろか Y (basic) さえ/も; mostly negative, with feeling'],
        ['に至るまで', 'from A to the far, surprising end B'],
        ['を皮切りに', 'the starting point of a series of events'],
        ['を限りに', 'the last time / end point; also “to the limit” (声を限りに)']
      ],
      pitfalls: [
        'Using ならでは for a bad thing: prefer 〜にありがちな.',
        'Reversing はおろか: the bigger item comes first (走ることはおろか、歩くことさえ).',
        'Using を皮切りに for a single event with no series after it.',
        'Using はおろか in a request or invitation.'
      ],
      uses: [
        'News: 東京公演を皮切りに / 今年度を限りに.',
        'Reviews and ads: 老舗ならではの味 (a taste only an old shop can offer).',
        'Reading questions about how far a claim extends.'
      ],
      interview: [
        { q: 'Say: “He can’t cook rice, let alone a full meal.”', a: '「彼は料理はおろか、ご飯を炊くことさえできない。」' },
        { q: 'What is the difference between にとどまらず and のみならず?', a: 'Both mean “not only”. にとどまらず stresses spreading past an expected limit; のみならず simply adds a second item, in a written style.' }
      ]
    },
    'n1-compounds': {
      facts: [
        ['音読み / 訓読み', 'Chinese-origin readings vs native Japanese readings'],
        ['重箱読み / 湯桶読み', 'on + kun (本音, 台所) / kun + on (手本, 場所)'],
        ['促音化', 'つ・ち before k/s/t/h, く・き before k, become っ; h → p (発表 はっぴょう)'],
        ['連濁', 'the second part is voiced in many native compounds (手紙 てがみ); blocked if it already has a voiced consonant (Lyman’s law)'],
        ['呉音 / 漢音', 'two historical layers of on-readings, e.g. 生 しょう (go-on) / せい (kan-on), 省 しょう / せい; the word decides which one is used'],
        ['Structures', 'similar (増加), opposite (売買), modifier (高価), verb + object (読書), subject + verb (地震)']
      ],
      pitfalls: [
        'Reading 相殺 as そうさつ: the standard reading for “offset, cancel out” is そうさい.',
        'Mixing up 漸次 (ぜんじ, gradually) and 暫時 (ざんじ, for a short while).',
        'Applying rendaku to on + on words: it is mostly a native-word rule (会社員 stays かいしゃいん).',
        'Learning a kanji’s readings without words: the word tells you which reading.'
      ],
      uses: [
        'The kanji-reading section of the exam (漢字読み).',
        'Reading newspapers, where trap words are common.',
        'Guessing unknown words during long reading passages.'
      ],
      interview: [
        { q: 'Read 出発 and explain the sound change.', a: 'しゅっぱつ: しゅつ + はつ; つ before h becomes っ and h becomes p.' },
        { q: 'Why is 一人旅 read ひとりたび, not ひとりだび?', a: 'たび already contains a voiced sound (び), so rendaku is blocked (Lyman’s law).' }
      ]
    }
  });
})();
