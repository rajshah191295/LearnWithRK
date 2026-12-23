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
    '# 逆接 gyakusetsu · N1 の逆接表現',
    'A が成り立つ → X を予想する → だが B が起こる',
    '依頼：A は事実か「もしも」か？ 口調は？ を確かめる',
    '',
    '# 〜ものの · A は事実、B が期待に届かない',
    '資格は取ったものの、生かす機会がない',
    '文頭では: とはいうものの、',
    '',
    '# 〜とはいえ · A は認めるが、それでも',
    '春とはいえ、朝晩はまだ冷える',
    '文頭では: とはいえ、油断は禁物だ',
    '',
    '# 〜にもかかわらず · 〜なのに（客観的）',
    'N / 普通形 + にもかかわらず',
    '警報が出ていたにもかかわらず、…',
    '丁寧なお礼にも: お忙しいにもかかわらず',
    '',
    '# 〜といえども · 〜であっても（例外と思われる者でも）',
    'ベテランといえども、誤ることはある',
    '',
    '# 〜たところで · たとえ〜ても（仮定）→ 無駄',
    '今さら謝ったところで、許されない',
    '',
    '# 〜ものを · 〜ばよかったのに（後悔・非難）',
    '相談してくれればよかったものを',
    '',
    '# のに vs N1 の形',
    'のに: 日常語、話し手の気持ち',
    'ものの・とはいえ・にもかかわらず: 書き言葉'
  ];
  var csAt = finder(csCode, 'n1-concession');
  /* the flow: A → expected X (struck) → actual B; each [j, e] */
  var CS = [
    { st: ['逆接', 'gyakusetsu', '逆接：A、それなのに B'], A: ['A', '事実（または「もしも」）'], X: ['X', 'A から予想されること'], B: ['B', '実際に起きること'], strike: false, t: 'gray',
      p: { hd: 'A → (予想される X) → B', m: 'このレッスンの文型はどれも、A から生まれる予想を打ち消します。', f: '2 つの問いで文型を選ぶ：',
        ex: [['A は事実か、仮定か？', '', 'ものの, とはいえ, にもかかわらず は事実の A が必要。たところで は「もしも」の A をとる'], ['中立か、驚きか、後悔か？', '', 'にもかかわらず は報告、ものを は後悔、のに は不満']], n: '読解では、どの接続表現が合うかが問われる：A と口調を確かめる。' } },
    { st: ['〜ものの', 'monono', '〜けれども（A は事実）、B が期待に届かない'], A: ['資格は取った', 'got the qualification'], X: ['仕事で使う', 'will use it at work'], B: ['生かす機会がない', 'no chance to use it'], strike: true, t: 'blue',
      p: { hd: '〜ものの · monono', m: 'A は実際に起きたが、B はそこから期待される結果にならない。', f: '普通形（N である）+ ものの · 文頭では: とはいうものの',
        ex: [['資格は取ったものの、実務で生かす機会がないままだ。', 'shikaku wa totta monono, jitsumu de ikasu kikai ga nai mama da', '“I got the qualification, but I still have no chance to use it in practice.”']],
        n: 'B は多くの場合、期待に届かないことや未完の計画。A は「もしも」にはならない。' } },
    { st: ['〜とはいえ', 'to wa ie', 'A は認めるが、それでも B'], A: ['暦の上では春', 'spring, by the calendar'], X: ['もう暖かい', 'it must be warm'], B: ['朝晩はまだ冷える', 'mornings are still cold'], strike: true, t: 'blue',
      p: { hd: '〜とはいえ · to wa ie', m: 'A を認めたうえで、A から思われることを修正する。', f: 'N / 普通形 + とはいえ · 文頭では: とはいえ、',
        ex: [['暦の上では春とはいえ、朝晩はまだ冷える。', 'koyomi no ue de wa haru to wa ie, asaban wa mada hieru', '“It may be spring by the calendar, but mornings and evenings are still cold.”'],
          ['業績は回復した。とはいえ、油断は禁物だ。', 'gyōseki wa kaifuku shita. to wa ie, yudan wa kinmotsu da', '“Results have recovered. Even so, we must not let our guard down.”']],
        n: 'B は A を限定する話し手自身の判断。' } },
    { st: ['〜にもかかわらず', 'ni mo kakawarazu', 'A にもかかわらず（事実として報告）'], A: ['警報が出ていた', 'a warning was issued'], X: ['人は来ない', 'people will stay away'], B: ['多くの人が集まった', 'many people gathered'], strike: true, t: 'red',
      p: { hd: '〜にもかかわらず · ni mo kakawarazu', m: '客観的な「〜にもかかわらず」。驚きや批判を伴うことが多い。', f: 'N / 普通形 + にもかかわらず（な形容詞 / N：である は省略可）',
        ex: [['大雨の警報が出ていたにもかかわらず、多くの人が海岸に集まった。', 'ōame no keihō ga dete ita ni mo kakawarazu, ōku no hito ga kaigan ni atsumatta', '“Despite the heavy-rain warning, many people gathered on the shore.”'],
          ['お忙しいにもかかわらず、ご出席いただきありがとうございます。', 'o-isogashii ni mo kakawarazu, go-shusseki itadaki arigatō gozaimasu', '“Thank you for attending despite being so busy.”']],
        n: 'のに と違って、丁寧なお礼につなげられる。' } },
    null, /* the comparison table */
    { st: ['〜といえども', 'to iedomo', 'X であっても（例外と思われる者でも）'], A: ['ベテランの医師', 'a veteran doctor'], X: ['間違えない', 'never makes mistakes'], B: ['判断を誤ることもある', 'can misjudge too'], strike: true, t: 'purple',
      p: { hd: '〜といえども · to iedomo', m: '地位のある X でさえ、例外ではない。', f: 'N + といえども · よく 〜といえども〜ない / 〜ことはある の形で',
        ex: [['経験豊富なベテランといえども、判断を誤ることはある。', 'keiken hōfu na beteran to iedomo, handan o ayamaru koto wa aru', '“Even an experienced veteran can make a wrong call.”']],
        n: '硬い書き言葉。一日といえども（一日でも）は たりとも と同じように働く。' } },
    { st: ['〜たところで', 'ta tokoro de', 'たとえ A でも（仮定）— 無駄だ'], A: ['今さら謝ったら', 'if I apologise now'], X: ['許される', 'I will be forgiven'], B: ['許してもらえない', 'it won’t help'], strike: true, t: 'amber',
      p: { hd: '〜たところで · ta tokoro de', m: 'たとえ A をしても、B は無駄か、わずかな効果しかない。', f: 'V-た + ところで · B：効果がない、またはわずか（せいぜい）',
        ex: [['今さら謝ったところで、許してはもらえないだろう。', 'imasara ayamatta tokoro de, yurushite wa moraenai darō', '“Even if I apologise now, I probably won’t be forgiven.”']],
        n: 'A は仮定 — ものの と違い、過去の事実ではない。' } },
    { st: ['〜ものを', 'mono o', '〜ばよかったのに（後悔や非難）'], A: ['相談してくれれば', 'if you had asked me'], X: ['助けられた', 'I could have helped'], B: ['一人で抱え込んだ', 'you kept it to yourself'], strike: true, t: 'red',
      p: { hd: '〜ものを · mono o', m: '〜ならよかったのに、そうならなかった。', f: '〜ば / 〜たら + よかった・済んだ + ものを',
        ex: [['一言相談してくれればよかったものを、なぜ一人で抱え込んだのか。', 'hitokoto sōdan shite kurereba yokatta mono o, naze hitori de kakaekonda no ka', '“If only you had said a word to me — why did you carry it all alone?”']],
        n: '気持ちを言いさしにして文を終えることが多い：言ってくれればいいものを。' } }
  ];
  if (CS.length !== 8) throw new Error('n1-concession: step data');
  /* comparison: [pattern, register, tone, sentence-start form] */
  var CS_T = [
    ['のに', '日常語、書き言葉', '話し手の不満', 'それなのに'],
    ['ものの', '書き言葉', '中立。B が期待に届かない', 'とはいうものの'],
    ['とはいえ', '書き言葉、スピーチ', 'A から思われることを修正', 'とはいえ'],
    ['にもかかわらず', '書き言葉、改まった場面', '客観的。驚きや批判', 'にもかかわらず']
  ];
  if (CS_T.some(function (r) { return r.length !== 4; })) throw new Error('n1-concession: table');
  /* the final check: [sentence with gap, answer, why] */
  var CS_Q = [
    ['今から走った＿＿、終電には間に合わない。', 'ところで', '「もしも」の A、無駄'],
    ['言ってくれれば手伝った＿＿。', 'ものを', '後悔、文末で'],
    ['子ども＿＿、ルールは守るべきだ。', 'といえども', 'X であっても（とはいえ も可）']
  ];
  var CS_ALL = ['jn1-a-c4-st', 'jn1-a-c4-a', 'jn1-a-c4-x', 'jn1-a-c4-b', 'jn1-a-c4-w', 'jn1-a-c4-pt', 'jn1-a-c4-tb', 'jn1-a-c4-q', 'jn1-a-c4-moral'];
  var CS_FLOW = 'jn1-a-c4-st jn1-a-c4-a jn1-a-c4-x jn1-a-c4-b jn1-a-c4-w jn1-a-c4-pt';
  var csBox = function (h) { return '<span class="jn1-a-jp">' + h[0] + '</span><span class="jn1-a-en">' + h[1] + '</span>'; };
  var csShow = function (a, k) {
    var c = CS[k];
    a.text('jn1-a-c4-st', jp(c.st[0], c.st[1], c.st[2]));
    a.text('jn1-a-c4-a', '<div class="jn1-a-lb">A</div>' + csBox(c.A));
    a.text('jn1-a-c4-x', '<div class="jn1-a-lb">予想</div>' + csBox(c.X));
    a.text('jn1-a-c4-b', '<div class="jn1-a-lb">実際</div>' + csBox(c.B));
    a.text('jn1-a-c4-pt', point(c.p)); tone(a, 'jn1-a-c4-pt', c.t);
    tone(a, 'jn1-a-c4-b', c.t === 'gray' ? 'gray' : c.t);
    paint(a, CS_ALL, CS_FLOW);
    a.rm('jn1-a-c4-x', 'jn1-a-no');
    a.rm('jn1-a-c4-w', 'drawn');
    a.later(300, function () { a.draw('jn1-a-c4-w'); });
    if (c.strike) a.later(900, function () { a.add('jn1-a-c4-x', 'jn1-a-no'); });
  };
  S.push({
    level: 'mid', id: 'n1-concession', title: '逆接（ものの・とはいえ・にもかかわらず）', pillar: '文法', file: 'n1-concession.md',
    tag: 'N1 で「A、それなのに B」を表す 7 つの言い方 — A は事実か「もしも」か、口調はどうか、という 2 つの問いで選びます。',
    code: csCode.join('\n'),
    html: strip('jn1-a-c4-st') +
      LL.svg('<path id="jn1-a-c4-w" class="wire jn1-a-c4w" d="M232 120 L280 120 M522 120 L568 120" pathLength="1"/>') +
      I('jn1-a-c4-a', 20, 84, '', { w: 210, h: 74, cls: 'card jn1-a-fl blue hidden' }) +
      I('jn1-a-c4-x', 290, 84, '', { w: 220, h: 74, cls: 'card jn1-a-fl jn1-a-exp gray hidden' }) +
      I('jn1-a-c4-b', 570, 84, '', { w: 210, h: 74, cls: 'card jn1-a-fl gray hidden' }) +
      I('jn1-a-c4-pt', 20, 178, '', { w: 760, cls: 'card jn1-a-pt gray hidden' }) +
      I('jn1-a-c4-tb', 20, 84, '<div class="hd">のに と N1 の仲間</div><div class="jn1-a-tb4"><div class="jn1-a-th">文型</div><div class="jn1-a-th">文体</div><div class="jn1-a-th">口調</div><div class="jn1-a-th">文頭の形</div>' +
        CS_T.map(function (r, k) { return '<div class="jn1-a-tp" id="jn1-a-c4-r' + k + '">' + r[0] + '</div><div>' + r[1] + '</div><div>' + r[2] + '</div><div class="jn1-a-tj">' + r[3] + '、</div>'; }).join('') +
        '</div><div class="jn1-a-note">のに の後には依頼や自分の意志は来ない（〜のに、来てください ✗）。にもかかわらず は丁寧なお礼につなげられる。</div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-c4-q', 90, 84, '<div class="hd">空欄を埋める · どの文型？</div>' + CS_Q.map(function (q, k) {
        return '<div class="jn1-a-qq"><span class="jn1-a-jp">' + q[0] + '</span><span class="chip green" id="jn1-a-c4-qa' + k + '">' + q[1] + '</span><small>' + q[2] + '</small></div>';
      }).join(''), { w: 620, cls: 'card gray hidden' }) +
      moral('jn1-a-c4-moral', '事実か「もしも」か？ 中立か、驚きか、後悔か？ それから接続表現を選ぶ'),
    steps: [
      { line: csAt('# 逆接', 'A が成り立つ', '依頼：'), say: '逆接は<b>予想</b>を打ち消します：A から X を予想するのに、B が起こります。2 つの問いで文型を選びます。', run: function (a) { csShow(a, 0); }, wait: 4600 },
      { line: csAt('# 〜ものの', '資格は取ったものの', 'とはいうものの'), say: '<b>ものの</b>：A は実際に起きたが、B は A から期待される結果に届きません。', run: function (a) { csShow(a, 1); }, wait: 4400 },
      { line: csAt('# 〜とはいえ', '春とはいえ', 'とはいえ、油断'), say: '<b>とはいえ</b> は A を認めたうえで、A から思われることを修正します。文頭にも使えます：とはいえ、…', run: function (a) { csShow(a, 2); }, wait: 4600 },
      { line: csAt('# 〜にもかかわらず', 'N / 普通形', '警報が', '丁寧なお礼'), say: '<b>にもかかわらず</b> は「〜にもかかわらず」を客観的に伝えます。そして のに と違い、丁寧なお礼につなげられます。', run: function (a) { csShow(a, 3); }, wait: 5000 },
      { line: csAt('# のに vs', 'のに: 日常語', 'ものの・とはいえ'), say: '並べて比べると：<b>のに</b> は気持ちを伝え、N1 の形は書き言葉で、それぞれに独自の口調があります。', run: function (a) {
        a.text('jn1-a-c4-st', jp('のに · ものの · とはいえ · にもかかわらず', '', '「〜けれども」を表す 4 つの言い方'));
        paint(a, CS_ALL, 'jn1-a-c4-st jn1-a-c4-tb');
        CS_T.forEach(function (r, k) { a.later(300 + k * 350, function () { a.flash('jn1-a-c4-r' + k); }); });
      }, wait: 5000 },
      { line: csAt('# 〜といえども', 'ベテランといえども'), say: '<b>といえども</b>：例外だと思われる X でさえ、例外ではありません。', run: function (a) { csShow(a, 5); }, wait: 4200 },
      { line: csAt('# 〜たところで', '今さら謝った'), say: '<b>たところで</b> は<b>「もしも」</b>の A をとります：たとえそうしても、無駄だということです。', run: function (a) { csShow(a, 6); }, wait: 4400 },
      { line: csAt('# 〜ものを', '相談してくれれば'), say: '<b>ものを</b> は後悔や非難を込めて振り返ります：「〜してくれればよかったのに」。', run: function (a) { csShow(a, 7); }, wait: 4400 },
      { line: csAt('依頼：', '# 〜たところで', '# 〜ものを', '# 〜といえども'), say: '確認してみましょう：無駄な「もしも」、後悔、そして「X であっても」。まず 2 つの問いを考えます。', run: function (a) {
        a.text('jn1-a-c4-st', jp('どれが入る？', 'dore ga hairu?', 'which one fits?'));
        paint(a, CS_ALL, 'jn1-a-c4-st jn1-a-c4-q jn1-a-c4-moral');
        CS_Q.forEach(function (q, k) { a.rm('jn1-a-c4-qa' + k, 'jn1-a-shown'); a.later(700 + k * 700, function () { a.add('jn1-a-c4-qa' + k, 'jn1-a-shown'); }); });
      }, wait: 5000 }
    ]
  });

  /* ======================= 5. Limits & scope ======================= */
  var scCode = [
    '# 範囲 han’i · N1 の限定と範囲',
    'その主張はどこまで及ぶのか？',
    '',
    '# ここだけ',
    'N + ならでは(の): 職人ならではの技',
    '  称賛: X にしかできないこと',
    '',
    '# ここだけではない',
    'N + に限ったことではない',
    'N / V + にとどまらず: 県内にとどまらず',
    'N / V + のみならず: 医療のみならず農業にも',
    '  のみならず = 書き言葉の だけでなく',
    '',
    '# 〜は言うまでもなく',
    'X はおろか Y さえ / も',
    '  X = より大きいこと。主に否定文',
    '',
    '# 遠い端まで、すべて',
    'N から N + に至るまで',
    '',
    '# 始点と終点',
    'N + を皮切りに: 一連の物事の最初',
    'N + を限りに: 最後、今後はもうない'
  ];
  var scAt = finder(scCode, 'n1-scope');
  /* rings: inner (r 44), middle (r 92), outer (r 136); state per ring: '' | 'on' | 'no'; labels per ring */
  var SC = [
    { st: ['範囲', 'han’i', '範囲：X の中か、X の外か、それとも端まで全部か？'], rs: ['', '', ''], lb: ['X', 'X の外', '全部'], arrow: false, cap: 'どこまで及ぶ？', t: 'gray',
      p: { hd: '範囲の文型', m: 'どの文型も境界線を引きます：X だけ、X とそれ以上、X から遠い端まで。', ex: [['職人ならではの技', 'shokunin naradewa no waza', 'X だけ'], ['医療のみならず農業にも', 'iryō nominarazu nōgyō ni mo', 'X とそれ以上']], n: '読みながら輪を思い浮かべましょう：筆者はどの輪のことを言っているか？' } },
    { st: ['〜ならでは', 'naradewa', 'X にしかできない（称賛）'], rs: ['on', '', ''], lb: ['職人', '', ''], arrow: false, cap: 'X の内側だけ', t: 'green',
      p: { hd: '〜ならでは(の) · naradewa', m: 'X だけが持つもの、X にしかできないこと — ほぼ必ず称賛。', f: 'N + ならではの N · N + ならではだ',
        ex: [['手作業ならではの温かみが感じられる器だ。', 'tesagyō naradewa no atatakami ga kanjirareru utsuwa da', '“A bowl with a warmth only handwork can give.”'],
          ['この景色は、山小屋に泊まった人ならではの楽しみだ。', 'kono keshiki wa, yamagoya ni tomatta hito naradewa no tanoshimi da', '“This view is a pleasure only for those who stay at the mountain hut.”']],
        n: '悪いことには使わない：新人ならではのミス は不自然。新人にありがちなミス と言う。' } },
    { st: ['〜に限ったことではない', 'ni kagitta koto de wa nai', 'X だけではない'], rs: ['on', 'on', 'on'], lb: ['この業界', '他の業界', '社会'], arrow: false, cap: 'X は多くの例の 1 つ', t: 'blue',
      p: { hd: '〜に限ったことではない · ni kagitta koto de wa nai', m: '問題は X に特有のものではなく、もっと広い。', f: 'N + に限ったことではない',
        ex: [['人手不足は、この業界に限ったことではない。', 'hitode-busoku wa, kono gyōkai ni kagitta koto de wa nai', '“Labour shortages are not unique to this industry.”']],
        n: '問題について使うことが多い。近い表現：〜に限らず（X だけでなく）。' } },
    { st: ['〜にとどまらず', 'ni todomarazu', 'X にとどまらない'], rs: ['on', 'on', ''], lb: ['県内', '近隣の地域', ''], arrow: true, cap: 'X の境界を越えて広がる', t: 'blue',
      p: { hd: '〜にとどまらず · ni todomarazu', m: '予想された限界を越えて広がる。', f: 'N / V-辞書形 + にとどまらず',
        ex: [['被害は県内にとどまらず、近隣の地域にまで広がった。', 'higai wa kennai ni todomarazu, kinrin no chiiki ni made hirogatta', '“The damage did not stop at the prefecture; it spread to nearby areas.”']],
        n: '動き：範囲が広がる。B には にまで / にも がよく使われる。' } },
    { st: ['〜のみならず', 'nominarazu', 'X だけでなく Y も'], rs: ['on', 'on', ''], lb: ['医療', '農業', ''], arrow: false, cap: 'X と、さらに Y', t: 'blue',
      p: { hd: '〜のみならず · nominarazu', m: '書き言葉の「〜だけでなく…も」。', f: 'N / 普通形 + のみならず · 文頭では: のみならず、',
        ex: [['この技術は、医療のみならず農業にも応用できる。', 'kono gijutsu wa, iryō nominarazu nōgyō ni mo ōyō dekiru', '“This technology can be used not only in medicine but also in farming.”'],
          ['彼は作曲するのみならず、自ら演奏もする。', 'kare wa sakkyoku suru nominarazu, mizukara ensō mo suru', '“Not only does he compose; he also performs himself.”']],
        n: 'だけでなく と同じ意味だが、書き言葉やスピーチで使う。' } },
    { st: ['〜はおろか', 'wa oroka', 'X は言うまでもなく — Y さえない'], rs: ['no', 'no', ''], lb: ['歩く', '走る', ''], arrow: false, cap: '基本の Y さえできない、だから X はもちろん無理', t: 'red',
      p: { hd: 'X はおろか Y さえ · wa oroka', m: '基本の Y さえだめなので、より大きな X は論外。', f: 'X（大きいこと）+ はおろか + Y（基本のこと）+ さえ / も / まで',
        ex: [['足をけがして、走ることはおろか、歩くことさえ難しい。', 'ashi o kega shite, hashiru koto wa oroka, aruku koto sae muzukashii', '“With my injured leg, walking is hard, let alone running.”']],
        n: '話し手の気持ちを表す。依頼や勧誘には使わない。X は外側の輪だが、先に来る。' } },
    { st: ['〜に至るまで', 'ni itaru made', '〜まで（遠い端まで）'], rs: ['on', 'on', 'on'], lb: ['服装', '話し方', '言葉遣い'], arrow: true, cap: '当たり前のことから、ごく細かい点まで', t: 'purple',
      p: { hd: '〜から〜に至るまで · ni itaru made', m: '範囲が、遠くて意外な端にまで及ぶ。', f: 'N から + N + に至るまで',
        ex: [['新人研修では、服装から言葉遣いに至るまで細かく指導された。', 'shinjin kenshū de wa, fukusō kara kotobazukai ni itaru made komakaku shidō sareta', '“In new-hire training we were coached on everything, from clothes down to word choice.”']],
        n: '2 つ目の N は、読み手が予想しない遠い端。' } }
  ];
  if (SC.some(function (s) { return s.rs.length !== 3 || s.lb.length !== 3; })) throw new Error('n1-scope: ring data');
  /* timeline: [label key, position (0..100), pattern, example, reading, english] */
  var SC_TL = [
    ['jn1-a-s5-t0', 8, 'を皮切りに', '札幌での発売を皮切りに、全国で販売を始める。', 'Sapporo de no hatsubai o kawakiri ni, zenkoku de hanbai o hajimeru', '“Starting with a launch in Sapporo, sales will begin nationwide.”'],
    ['jn1-a-s5-t1', 92, 'を限りに', '今月を限りに、この店は閉店する。', 'kongetsu o kagiri ni, kono mise wa heiten suru', '“This shop closes for good at the end of this month.”']
  ];
  var SC_SUM = [
    ['ならでは', 'X だけ', 'green'], ['に限ったことではない', 'X だけではない', 'blue'], ['にとどまらず', 'X を越えて', 'blue'], ['のみならず', 'X と Y', 'blue'],
    ['はおろか', 'Y さえない', 'red'], ['に至るまで', '端まで', 'purple'], ['を皮切りに', '多くの物事の最初', 'amber'], ['を限りに', '最後', 'amber']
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
    level: 'mid', id: 'n1-scope', title: '限定と範囲', pillar: '文法', file: 'n1-scope.md',
    tag: 'その主張はどこまで及ぶのか？ ならでは, にとどまらず, のみならず, はおろか, に至るまで, を皮切りに, を限りに — 輪とタイムラインで図解します。',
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
      I('jn1-a-s5-tl', 20, 92, '<div class="hd">始点 · 終点</div><div class="jn1-a-tline"><i></i>' +
        SC_TL.map(function (t) { return '<b id="' + t[0] + '" style="left:' + t[1] + '%"></b>'; }).join('') + '</div><div class="jn1-a-tlx">' +
        SC_TL.map(function (t) { return '<div class="jn1-a-tle"><span class="chip amber">' + t[2] + '</span>' + row(t[3], t[4], t[5]) + '</div>'; }).join('') +
        '</div><div class="jn1-a-note">を限りに には「限界まで」の意味もある：声を限りに叫ぶ (shout at the top of your voice)。</div>', { w: 760, cls: 'card amber hidden' }) +
      I('jn1-a-s5-sum', 90, 86, '<div class="hd">8 つの境界線</div><div class="jn1-a-sumg">' + SC_SUM.map(function (s) {
        return '<div class="jn1-a-sm ' + s[2] + '"><b>' + s[0] + '</b><i>' + s[1] + '</i></div>';
      }).join('') + '</div>', { w: 620, cls: 'card gray hidden' }) +
      moral('jn1-a-s5-moral', '範囲の文型は境界線として読む：筆者はどこに線を引いているか？'),
    steps: [
      { line: scAt('# 範囲', 'どこまで及ぶ'), say: '範囲の文型は<b>境界線</b>を引きます：X だけ、X を越えて、または遠い端まで全部。', run: function (a) { scShow(a, 0); }, wait: 4000 },
      { line: scAt('# ここだけ', 'ならでは(の)', '称賛:'), say: '<b>ならでは</b> は内側の輪にとどまります：X だけが持つものです。ほぼ必ず称賛に使います。', run: function (a) { scShow(a, 1); }, wait: 4600 },
      { line: scAt('に限ったことではない'), say: '<b>に限ったことではない</b>：X は 1 つの例にすぎず、問題はあらゆるところにあります。', run: function (a) { scShow(a, 2); }, wait: 4200 },
      { line: scAt('にとどまらず'), say: '<b>にとどまらず</b>：予想した境界を越えて、何かが広がります。', run: function (a) { scShow(a, 3); }, wait: 4200 },
      { line: scAt('のみならず', '= 書き言葉の だけでなく'), say: '<b>のみならず</b> は書き言葉の「〜だけでなく…も」です：X、そして Y も。', run: function (a) { scShow(a, 4); }, wait: 4400 },
      { line: scAt('# 〜は言うまでもなく', 'はおろか', 'X = より大きい'), say: '<b>はおろか</b>：基本の Y さえうまくいかない、だから大きな X は論外です。', run: function (a) { scShow(a, 5); }, wait: 4800 },
      { line: scAt('# 遠い端まで', 'に至るまで'), say: '<b>に至るまで</b> は範囲を遠い端まで広げます。多くは意外な細かい点です。', run: function (a) { scShow(a, 6); }, wait: 4400 },
      { line: scAt('# 始点と終点', 'を皮切りに', 'を限りに'), say: 'タイムライン上で：<b>を皮切りに</b> は一連の物事の最初を、<b>を限りに</b> は最後を表します。', run: function (a) {
        a.text('jn1-a-s5-st', jp('を皮切りに · を限りに', 'o kawakiri ni · o kagiri ni', 'the first … · the last …'));
        paint(a, SC_ALL, 'jn1-a-s5-st jn1-a-s5-tl');
        a.flash('jn1-a-s5-t0'); a.later(700, function () { a.flash('jn1-a-s5-t1'); });
      }, wait: 4800 },
      { line: scAt('# ここだけ', '# ここだけではない', '# 〜は言うまでもなく', '# 始点と終点'), say: '8 つの境界線。読むときは、答える前に頭の中で<b>境界線を引き</b>ましょう。', run: function (a) {
        a.text('jn1-a-s5-st', jp('範囲のまとめ', 'han’i no matome', 'scope: summary'));
        paint(a, SC_ALL, 'jn1-a-s5-st jn1-a-s5-sum jn1-a-s5-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 6. Kanji compounds & readings ======================= */
  var kjCode = [
    '# 熟語 jukugo · 漢字の熟語',
    '二字熟語の多く: 音 + 音（音読み）',
    '',
    '# 混ざった読み',
    '重箱読み 音 + 訓: 本音 ほんね, 台所',
    '湯桶読み 訓 + 音: 手本 てほん, 場所',
    '',
    '# 小さい っ（促音化 sokuonka）',
    'つ・ち + k/s/t/h → っ: 発表 はっぴょう',
    'く・き + k → っ: 学校 がっこう',
    '  h becomes p: ひょう → ぴょう',
    '',
    '# 連濁（rendaku）',
    '後ろの語 k/s/t/h → g/z/d/b: 手紙 てがみ',
    'すでに濁音があれば起きない: 一人旅',
    '',
    '# 1 つの漢字に 2 つの音読み',
    '生: 生成 せい / 生涯 しょう',
    '重: 重要 じゅう / 慎重 ちょう',
    '',
    '# 間違えやすい読み（丸暗記）',
    '相殺 そうさい · 遂行 すいこう · 示唆 しさ',
    '発端 ほったん · 会得 えとく · 境内 けいだい',
    '',
    '# 構成から意味を知る',
    '似た意味 増加 · 反対の意味 売買 · 修飾 高価',
    '動詞 + 目的語 読書 · 主語 + 動詞 地震',
    '',
    '# 新しい語？ 部分 → 読み → 意味'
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
    ['出', 'しゅつ', '発', 'はつ', 'しゅっぱつ', 'departure'], ['一', 'いち', '切', 'さい', 'いっさい', 'entirely'], ['執', 'しつ', '筆', 'ひつ', 'しっぴつ', 'writing (a text)'], ['学', 'がく', '生', 'せい', 'がくせい', 'student（っ にならない：く + s）']];
  var KJ_RD = [['手', 'て', '紙', 'かみ', 'てがみ', 'letter'], ['本', 'ほん', '棚', 'たな', 'ほんだな', 'bookshelf'], ['人', 'ひと', '々', 'ひと', 'ひとびと', 'people'],
    ['小', 'こ', '包', 'つつみ', 'こづつみ', 'parcel'], ['株式', 'かぶしき', '会社', 'かいしゃ', 'かぶしきがいしゃ', 'company'], ['一人', 'ひとり', '旅', 'たび', 'ひとりたび', 'solo trip（連濁しない：び）']];
  KJ_SK.forEach(function (w) { if (sokuon(w[1], w[3]) !== w[4]) throw new Error('n1-compounds: sokuon ' + w[0] + w[2]); });
  KJ_RD.forEach(function (w) { if (rendaku(w[1], w[3]) !== w[4]) throw new Error('n1-compounds: rendaku ' + w[0] + w[2]); });
  var KJ_MX = [['本音', 'ほん + ね', '音 + 訓', 'true feelings'], ['台所', 'だい + どころ', '音 + 訓', 'kitchen'], ['番組', 'ばん + ぐみ', '音 + 訓', 'programme'],
    ['手本', 'て + ほん', '訓 + 音', 'model, example'], ['場所', 'ば + しょ', '訓 + 音', 'place'], ['身分', 'み + ぶん', '訓 + 音', 'social status']];
  /* [kanji, reading 1, word 1, reading 2, word 2] */
  var KJ_ON = [['生', 'せい', '生成 せいせい · generate', 'しょう', '生涯 しょうがい · lifetime'], ['重', 'じゅう', '重要 じゅうよう · important', 'ちょう', '慎重 しんちょう · careful'],
    ['易', 'えき', '貿易 ぼうえき · trade', 'い', '容易 ようい · easy'], ['率', 'りつ', '効率 こうりつ · efficiency', 'そつ', '引率 いんそつ · lead a group'],
    ['治', 'じ', '政治 せいじ · politics', 'ち', '治安 ちあん · public order'], ['省', 'しょう', '省略 しょうりゃく · omit', 'せい', '反省 はんせい · reflect on']];
  /* [word, right, tempting wrong, meaning] */
  var KJ_TR = [['相殺', 'そうさい', 'そうさつ', 'offset'], ['遂行', 'すいこう', 'ついこう', 'carry out'], ['示唆', 'しさ', 'じさ', 'suggest, hint'], ['発端', 'ほったん', 'はつたん', 'origin'],
    ['会得', 'えとく', 'かいとく', 'master'], ['境内', 'けいだい', 'きょうない', 'shrine grounds'], ['出納', 'すいとう', 'しゅつのう', 'receipts & payments'], ['漸次', 'ぜんじ', 'ざんじ', 'gradually']];
  KJ_TR.forEach(function (t) { if (t[1] === t[2]) throw new Error('n1-compounds: trap'); });
  var KJ_ST = [['増加', '増 + 加', '似た意味', 'increase'], ['売買', '売 ⇔ 買', '反対の意味', 'buying & selling'], ['高価', '高 → 価', '修飾', 'expensive'],
    ['読書', '読 → 書', '動詞 + 目的語', 'reading books'], ['地震', '地 が 震', '主語 + 動詞', 'earthquake']];
  /* fusion row per step: [kanji A, reading A, kanji B, reading B, result kanji, result reading, english, rule tag, tone] */
  var KJ_F = {
    on: ['生', '音 せい・しょう', '活', '音 かつ', '生活', 'せいかつ', 'daily life', '音 + 音：一般的なパターン', 'blue'],
    mix: ['重', 'じゅう（音）', '箱', 'ばこ（訓）', '重箱', 'じゅうばこ', 'tiered lunch box', '音 + 訓 = 重箱読み', 'amber'],
    sk: ['発', 'はつ', '表', 'ひょう', '発表', sokuon('はつ', 'ひょう'), 'announcement', 'つ + h → っ + p', 'purple'],
    rd: ['手', 'て', '紙', 'かみ', '手紙', rendaku('て', 'かみ'), 'letter', 'か → が', 'purple'],
    st: ['読', 'よむ · read', '書', 'しょ · book', '読書', 'どくしょ', 'reading books', '動詞 + 目的語', 'green'],
    nw: ['懐', 'かい · miss, long for', '古', 'こ · old', '懐古', 'かいこ', 'nostalgia for the past', '動詞 + 目的語 → 推測', 'green']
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
    level: 'mid', id: 'n1-compounds', title: '漢字の熟語と読み方', pillar: '漢字', file: 'n1-compounds.md',
    tag: 'N1 の熟語は運ではなくルールで読みます：混ざった読み、小さい っ、連濁、2 つの音読み、間違えやすい語 — そして構成から意味を知る方法。',
    code: kjCode.join('\n'),
    html: strip('jn1-a-k6-st') +
      I('jn1-a-k6-ta', 70, 84, '', { w: 130, h: 110, cls: 'jn1-a-tile gray hidden' }) +
      I('jn1-a-k6-p', 206, 118, '+', { w: 40, cls: 'jn1-a-op jn1-a-big hidden' }) +
      I('jn1-a-k6-tb', 250, 84, '', { w: 130, h: 110, cls: 'jn1-a-tile gray hidden' }) +
      I('jn1-a-k6-q', 386, 118, '→', { w: 40, cls: 'jn1-a-op jn1-a-big hidden' }) +
      I('jn1-a-k6-tr', 432, 84, '', { w: 220, h: 110, cls: 'jn1-a-tile jn1-a-res blue hidden' }) +
      I('jn1-a-k6-tag', 432, 200, '', { w: 220, cls: 'jn1-a-tag blue hidden' }) +
      I('jn1-a-k6-ls', 20, 240, '', { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-k6-on', 20, 84, '<div class="hd">1 つの漢字 · 2 つの音読み</div><div class="jn1-a-ong">' + KJ_ON.map(function (o) {
        return '<div class="jn1-a-onr"><b>' + o[0] + '</b><span class="blue">' + o[1] + '</span><i>' + o[2] + '</i><span class="purple">' + o[3] + '</span><i>' + o[4] + '</i></div>';
      }).join('') + '</div><div class="jn1-a-note">漢字だけでなく語として覚える：どの読みになるかは語が決める。</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jn1-a-k6-tp', 20, 84, '<div class="hd">間違えやすい読み · ✓ 正しい · ✗ 間違えやすい</div><div class="jn1-a-tpg">' + KJ_TR.map(function (t, k) {
        return '<div class="jn1-a-tpw" id="jn1-a-k6-x' + k + '"><b>' + t[0] + '</b><span class="jn1-a-ok">✓ ' + t[1] + '</span><span class="jn1-a-ng">✗ ' + t[2] + '</span><i>' + t[3] + '</i></div>';
      }).join('') + '</div>', { w: 760, cls: 'card red hidden' }) +
      I('jn1-a-k6-sum', 120, 84, '<div class="hd">初めて見る熟語の読み方</div>' + ['1 · 知っている漢字に分ける', '2 · 音読みを当て、次に音のルール（っ、連濁）を当てはめる', '3 · 構成を見つける：似た意味、反対の意味、修飾、動詞 + 目的語 …', '4 · 意味を推測し、辞書で確認する'].map(function (s) {
        return '<div class="jn1-a-li">' + s + '</div>';
      }).join(''), { w: 560, cls: 'card green hidden' }) +
      moral('jn1-a-k6-moral', '読みの大半はルールでわかる。間違えやすい語は丸暗記する'),
    steps: [
      { line: kjAt('# 熟語', '二字熟語の多く'), say: '漢字には<b>音</b>読み（中国由来）と<b>訓</b>読み（日本固有）があります。二字熟語の多くは<b>音 + 音</b>です。', run: function (a) {
        a.text('jn1-a-k6-st', jp('音読み · 訓読み', 'on’yomi · kun’yomi', 'Chinese-origin and native readings'));
        kjFuse(a, 'on');
        kjList(a, '音 + 音 · 基本形', [['生活', 'せいかつ', 'daily life'], ['生涯', 'しょうがい', 'lifetime'], ['活発', 'かっぱつ', 'lively'], ['生産', 'せいさん', 'production']]);
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4400 },
      { line: kjAt('# 混ざった読み', '重箱読み', '湯桶読み'), say: '混ざった読みもあります：<b>音 + 訓</b>（重箱読み、重箱 から命名）、<b>訓 + 音</b>（湯桶読み、湯桶 ゆとう から）。', run: function (a) {
        a.text('jn1-a-k6-st', jp('重箱読み · 湯桶読み', 'jūbako-yomi · yutō-yomi', '音訓の混ざった読み'));
        kjFuse(a, 'mix');
        kjList(a, '音訓の混ざった読み', KJ_MX.map(function (m) { return [m[0], m[1], m[2] + ' · ' + m[3]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4600 },
      { line: kjAt('# 小さい っ', 'つ・ち + k/s/t/h', 'く・き + k', 'h becomes p'), say: '<b>つ・ち・く・き</b> で終わる読みが硬い音の前に来ると、<b>っ</b> に縮まります — そして h は p に変わります。', run: function (a) {
        a.text('jn1-a-k6-st', jp('促音化', 'sokuonka', 'small っ'));
        kjFuse(a, 'sk');
        kjList(a, 'ルールから算出', KJ_SK.map(function (w) { return [w[0] + w[2], w[1] + '+' + w[3] + ' → ' + sokuon(w[1], w[3]), w[5]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 5000 },
      { line: kjAt('# 連濁', '後ろの語', 'すでに濁音があれば'), say: '和語の複合語の多くでは、後ろの語が<b>濁音</b>になります：かみ → がみ。すでに濁音がある場合は起きません（たび）。', run: function (a) {
        a.text('jn1-a-k6-st', jp('連濁', 'rendaku', 'voicing'));
        kjFuse(a, 'rd');
        kjList(a, 'ルールから算出', KJ_RD.map(function (w) { return [w[0] + w[2], w[1] + '+' + w[3] + ' → ' + rendaku(w[1], w[3]), w[5]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 5000 },
      { line: kjAt('# 1 つの漢字に', '生: 生成', '重: 重要'), say: '多くの漢字には、時代の異なる<b>2 つの音読み</b>があります。どちらになるかは語が決めます：生成 せい、生涯 しょう。', run: function (a) {
        a.text('jn1-a-k6-st', jp('二つの音読み', 'futatsu no on’yomi', 'one kanji, two on-readings'));
        paint(a, KJ_ALL, 'jn1-a-k6-st jn1-a-k6-on');
      }, wait: 4600 },
      { line: kjAt('# 間違えやすい読み', '相殺', '発端'), say: 'どのルールにも当てはまらない読みもあります。N1 はそれが好きです：<b>相殺 そうさい</b>、<b>遂行 すいこう</b>、<b>境内 けいだい</b>。', run: function (a) {
        a.text('jn1-a-k6-st', jp('読み間違えやすい語', 'yomimachigaeyasui go', 'easy-to-misread words'));
        paint(a, KJ_ALL, 'jn1-a-k6-st jn1-a-k6-tp');
        KJ_TR.forEach(function (t, k) { a.later(200 + k * 220, function () { a.flash('jn1-a-k6-x' + k); }); });
      }, wait: 5200 },
      { line: kjAt('# 構成から意味を知る', '似た意味 増加', '動詞 + 目的語'), say: '意味は<b>構成</b>からわかります：読書 は 動詞 + 目的語（“read” + “books”）、地震 は 主語 + 動詞 です。', run: function (a) {
        a.text('jn1-a-k6-st', jp('熟語の構成', 'jukugo no kōsei', 'how compounds are built'));
        kjFuse(a, 'st');
        kjList(a, '代表的な 5 つの構成', KJ_ST.map(function (s) { return [s[0], s[1], s[2] + ' · ' + s[3]]; }));
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4800 },
      { line: kjAt('# 新しい語？'), say: '新しい語 懐古：懐（miss）+ 古（old）→ <b>かいこ</b>、“longing for the past”。推測してから確かめましょう。', run: function (a) {
        a.text('jn1-a-k6-st', jp('懐古', 'かいこ · kaiko', '初めて見る語を、部分から読み解く'));
        kjFuse(a, 'nw');
        kjList(a, '同じ方法で、ほかの語も', [['漸減', 'ぜんげん', 'gradually + decrease'], ['拡充', 'かくじゅう', 'widen + fill'], ['是非', 'ぜひ', 'right ⇔ wrong'], ['離職', 'りしょく', 'leave + job']]);
        paint(a, KJ_ALL, KJ_FUSE);
      }, wait: 4800 },
      { line: kjAt('# 新しい語？', '# 間違えやすい読み'), say: '4 つの手順にまとめた方法です。ルールで大半の語は読めます。<b>間違えやすい語</b>はそのまま覚えましょう。', run: function (a) {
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
        ['ものの', 'A は事実。B は A から思われる結果に届かない。文頭では：とはいうものの'],
        ['とはいえ', 'A を認めたうえで、A から思われることを修正する。文頭で「それでも」の意味にもなる'],
        ['にもかかわらず', '客観的な「〜にもかかわらず」。N / 普通形 + にもかかわらず。お礼やお詫びの前にも使える'],
        ['といえども', '「X であっても」。X は例外と思われる人や物。書き言葉'],
        ['たところで', '仮定の A + 無駄またはわずかな結果。V-た 形'],
        ['ものを', '起きなかったことへの後悔や非難。文末で使うことが多い'],
        ['ながらも', 'もう 1 つの書き言葉の逆接：狭いながらも快適な部屋 (small but comfortable)']
      ],
      pitfalls: [
        '仮定の A に ものの を使う：✗ 明日雨が降ったものの → たとえ〜ても / たところで を使う。',
        '過去の事実に たところで を使う：「もしも」が必要。',
        'のに の後に依頼を続ける：✗ 雨なのに来てください。',
        'ものを を ものの と同じように扱う：ものを は後悔を表し、中立的な対比ではない。'
      ],
      uses: [
        '社説：〜にもかかわらず, 政府は対策を講じていない。',
        'スピーチやお礼状：お忙しいにもかかわらず…。',
        '口調に合う接続表現を問う文法問題。'
      ],
      interview: [
        { q: '「明日は休みとはいえ、早く寝なさい。」 は自然なのに、「明日は休みなのに、早く寝なさい。」 が不自然なのはなぜですか？', a: 'のに の後には命令や依頼が来られません。とはいえ（A は認めるが、それでも B）は話し手の判断や助言を表せます。' },
        { q: '空欄を埋めてください：「今から勉強した＿＿、明日の試験には間に合わない。」', a: 'ところで — 仮定の A で、結果が無駄であることを表す。' }
      ]
    },
    'n1-scope': {
      facts: [
        ['ならでは', 'X にしかできない / X 特有の。多くは肯定的'],
        ['に限ったことではない', 'X に限られない。問題について使うことが多い'],
        ['にとどまらず', 'X にとどまらない。さらに広がる'],
        ['のみならず', '書き言葉の「〜だけでなく…も」。文頭でも使う'],
        ['はおろか', 'X（大きいこと）はおろか Y（基本のこと）さえ/も。多くは否定的で、気持ちを伴う'],
        ['に至るまで', 'A から、遠くて意外な端 B まで'],
        ['を皮切りに', '一連の出来事の始まり'],
        ['を限りに', '最後 / 終わりの時点。「限界まで」の意味もある（声を限りに）']
      ],
      pitfalls: [
        '悪いことに ならでは を使う：〜にありがちな のほうがよい。',
        'はおろか の順序を逆にする：大きいほうが先に来る（走ることはおろか、歩くことさえ）。',
        '後に続く一連の出来事がない、単発の出来事に を皮切りに を使う。',
        '依頼や勧誘で はおろか を使う。'
      ],
      uses: [
        'ニュース：東京公演を皮切りに / 今年度を限りに。',
        'レビューや広告：老舗ならではの味 (a taste only an old shop can offer)。',
        '主張がどこまで及ぶかを問う読解問題。'
      ],
      interview: [
        { q: '言ってみましょう：“He can’t cook rice, let alone a full meal.”', a: '「彼は料理はおろか、ご飯を炊くことさえできない。」' },
        { q: 'にとどまらず と のみならず の違いは何ですか？', a: 'どちらも「〜だけでなく」の意味です。にとどまらず は予想された限界を越えて広がることを強調し、のみならず は書き言葉で 2 つ目の項目を加えるだけです。' }
      ]
    },
    'n1-compounds': {
      facts: [
        ['音読み / 訓読み', '中国由来の読み vs 日本固有の読み'],
        ['重箱読み / 湯桶読み', '音 + 訓（本音, 台所）/ 訓 + 音（手本, 場所）'],
        ['促音化', 'k/s/t/h の前の つ・ち、k の前の く・き は っ になる。h → p（発表 はっぴょう）'],
        ['連濁', '和語の複合語の多くで後ろの語が濁音になる（手紙 てがみ）。すでに濁音がある場合は起きない（ライマンの法則）'],
        ['呉音 / 漢音', '音読みの 2 つの歴史的な層。例：生 しょう（呉音）/ せい（漢音）、省 しょう / せい。どちらを使うかは語が決める'],
        ['構成', '似た意味（増加）、反対の意味（売買）、修飾（高価）、動詞 + 目的語（読書）、主語 + 動詞（地震）']
      ],
      pitfalls: [
        '相殺 を そうさつ と読む：「offset, cancel out」の意味の標準的な読みは そうさい。',
        '漸次（ぜんじ, gradually）と 暫時（ざんじ, for a short while）を混同する。',
        '音 + 音 の語に連濁を当てはめる：連濁は主に和語のルール（会社員 は かいしゃいん のまま）。',
        '語と一緒にではなく、漢字の読みだけを覚える：どの読みになるかは語が決める。'
      ],
      uses: [
        '試験の漢字読みの問題（漢字読み）。',
        '間違えやすい語が多い新聞を読む。',
        '長文読解の中で知らない語を推測する。'
      ],
      interview: [
        { q: '出発 を読み、音の変化を説明してください。', a: 'しゅっぱつ：しゅつ + はつ。h の前の つ は っ になり、h は p になる。' },
        { q: '一人旅 が ひとりだび ではなく ひとりたび と読まれるのはなぜですか？', a: 'たび にはすでに濁音（び）があるため、連濁が起きない（ライマンの法則）。' }
      ]
    }
  });
})();
