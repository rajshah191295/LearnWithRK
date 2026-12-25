/* Meetings in Japanese track: Advanced lessons (level 'adv'): 根回し, disagreeing softly, 稟議 and how
 * decisions are made. Uses the stage kit window.JPMT from core.js (loaded first).
 * Every step paints its full end state. Every Japanese sentence is our own, with a reading and a meaning.
 * All people, companies and figures are fictional. CSS: advanced.css (prefix jpmt-).*/
(function () {
  'use strict';
  var K = window.JPMT;
  if (!K) throw new Error('jp-meetings advanced: core.js must load first');
  var jp = K.jp, LLsvg = LL.svg, wire = LL.wire;
  var S = [];

  /* ======================= 1. 根回し ======================= */
  (function () {
    var SEAT = 1500, SEATS0 = 20, SEATS1 = 15;     /* example price per seat per month (yen) */
    var COST0 = SEAT * SEATS0, COST1 = SEAT * SEATS1;
    if (COST0 !== 30000 || COST1 !== 22500) throw new Error('nemawashi: cost drifted');
    /* stakeholders: [name, role, x, y, concern, answer] */
    var SH = [
      ['Satō', '課長 · your boss', 90, 70],
      ['Ishii', '経理 · finance', 330, 52],
      ['Kudō', '情シス · IT', 570, 70],
      ['Ono', '営業 · sales lead', 90, 250],
      ['Nakamura', '部長 · decides', 570, 250]
    ];
    var CX = 344, CY = 316;                           /* Alex, in the middle */
    if (SH.length !== 5) throw new Error('nemawashi: people drifted');
    var N = K.notes([
      ['h', '# 根回し nemawashi · prepare the roots'],
      ['m', 'Meaning: talk to each key person before the meeting'],
      ['b0', ''],
      ['o', '# Order'],
      ['o1', '1. Your boss first: ご相談したいことがあるのですが'],
      ['o2', '2. People with concerns: listen, then change the plan'],
      ['o3', '3. The decision maker last: 事前にご説明させていただけますか'],
      ['b1', ''],
      ['r', '# Rules'],
      ['r1', '- Same facts for everyone; no secret deals'],
      ['r2', '- The meeting still decides'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- No surprises in the meeting']
    ], 'nemawashi');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-a1-st', 150, 6, 500) +
      sc.I('jpmt-a1-w', 0, 0, LLsvg(SH.map(function (p, k) {
        return wire('jpmt-a1-l' + k, 'M ' + (CX + 32) + ' ' + (CY + 30) + ' L ' + (p[2] + 32) + ' ' + (p[3] + 30), { marker: 'none', cls: 'jpmt-a-link' });
      }).join('')), { w: 800, h: 450 }) +
      K.fig(sc, 'jpmt-a1-al', CX, CY, 'Alex', 'proposer', 'blue') +
      SH.map(function (p, k) { return K.fig(sc, 'jpmt-a1-p' + k, p[2], p[3], p[0], p[1], 'gray'); }).join('') +
      SH.map(function (p, k) { return sc.I('jpmt-a1-m' + k, p[2] + 44, p[3] - 6, '', { cls: 'jpmt-a-mark gray' }); }).join('') +
      K.bub(sc, 'jpmt-a1-bu', 300) +
      sc.I('jpmt-a1-pr', 662, 46, '', { w: 130, cls: 'card blue jpmt-a-prop' }) +
      sc.I('jpmt-a1-rs', 250, 176, '', { w: 300, cls: 'jpmt-tag gray' }) +
      sc.I('jpmt-a1-rl', 120, 60, '', { w: 560, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-a1-moral', 'No surprises in the meeting');
    var PEOPLE = SH.map(function (p, k) { return 'jpmt-a1-p' + k; }).join(' ');
    var MARKS = SH.map(function (p, k) { return 'jpmt-a1-m' + k; }).join(' ');
    var LINKS = SH.map(function (p, k) { return 'jpmt-a1-l' + k; });
    /* state of each person: 0 not met, 1 met and with you, 2 objects */
    var people = function (a, st) {
      SH.forEach(function (p, k) {
        var s = st[k] || 0, id = 'jpmt-a1-p' + k, m = 'jpmt-a1-m' + k;
        K.tone(a, id, s === 1 ? 'green' : s === 2 ? 'red' : 'gray');
        K.mood(a, id, s === 1 ? 'hap' : s === 2 ? 'sad' : null);
        K.tone(a, m, s === 1 ? 'green' : 'red');
        a.text(m, s === 1 ? '✓' : '?');
        K.flag(a, m, 'hidden', !s);
        K.flag(a, LINKS[k], 'drawn', s === 1);
      });
    };
    var prop = function (a, seats, extra) {
      a.text('jpmt-a1-pr', '<div class="hd">proposal</div><div class="jpmt-sm">Chat tool<br>' + seats + ' seats × ¥' + SEAT.toLocaleString('en-US') +
        '<br>= ¥' + (seats * SEAT).toLocaleString('en-US') + ' / month' + (extra ? '<br>' + extra : '') + '</div>');
    };
    var talk = function (a, k, j, r, e, tone) {
      var p = SH[k];
      var x = Math.min(Math.max(p[2] - 120, 10), 490), y = p[3] < 150 ? p[3] + 104 : p[3] - 104;
      K.speak(a, 'jpmt-a1-bu', x, y, p[3] < 150 ? 'tl' : 'bl', tone || 'gray', jp(j, r, e));
    };
    var BASE = 'jpmt-a1-st jpmt-a1-w jpmt-a1-al ' + PEOPLE + ' ' + LINKS.join(' ');
    S.push({
      level: 'adv', id: 'nemawashi', title: '根回し: Building Agreement Before the Meeting', pillar: 'Nemawashi', file: 'nemawashi.md',
      tag: 'In many Japanese companies the real agreement happens <b>before</b> the meeting. Talk to each key person, listen, and adjust.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Alex brings a new chat tool to the meeting cold. Three people hear it for the first time and raise concerns. Result: <b>保留</b>, on hold.', run: function (a) {
          people(a, [2, 2, 2, 0, 0]);
          prop(a, SEATS0, '');
          a.text('jpmt-a1-st', jp('根回しなし', 'nemawashi nashi', 'no groundwork'));
          a.text('jpmt-a1-rs', '保留 horyū · on hold'); K.tone(a, 'jpmt-a1-rs', 'red');
          K.mood(a, 'jpmt-a1-al', 'sad');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-rs');
        }, wait: 4200 },
        { line: N.at('h', 'm'), say: '根回し (nemawashi) comes from gardening: digging around the <b>roots</b> before moving a tree. At work: talk to each key person before the meeting.', run: function (a) {
          people(a, [0, 0, 0, 0, 0]);
          prop(a, SEATS0, '');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('根回し', 'nemawashi', 'preparing the roots'));
          K.paint(a, sc.all, BASE + ' jpmt-a1-pr');
        }, wait: 4200 },
        { line: N.at('o1'), say: 'Start with <b>your boss</b>. A 相談 (consultation) gets advice on who to see and in what order.', run: function (a) {
          people(a, [1, 0, 0, 0, 0]);
          prop(a, SEATS0, '');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('まず上司に', 'mazu jōshi ni', 'your boss first'));
          talk(a, 0, 'まず経理の石井さんに話しておくといいよ。', 'Mazu keiri no Ishii-san ni hanashite oku to ii yo.', 'Talk to Ishii in finance first.', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4200 },
        { line: N.at('o2'), say: '<b>Finance</b> worries about cost: ' + SEATS0 + ' seats is ¥' + COST0.toLocaleString('en-US') + ' a month. Alex listens and starts with ' + SEATS1 + ' seats: ¥' + COST1.toLocaleString('en-US') + ' a month.', run: function (a) {
          people(a, [1, 1, 0, 0, 0]);
          prop(a, SEATS1, '');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('懸念を聞く', 'kenen o kiku', 'listen to concerns'));
          talk(a, 1, 'まず' + SEATS1 + '名で始めるなら、問題ないと思います。', 'Mazu jūgo-mei de hajimeru nara, mondai nai to omoimasu.', 'If you start with ' + SEATS1 + ' people, I think it is fine.', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
          a.flash('jpmt-a1-pr');
        }, wait: 4600 },
        { line: N.at('o2'), say: '<b>IT</b> worries about security. Alex adds a two-week trial with single sign-on. The plan gets <b>better</b>, not just approved.', run: function (a) {
          people(a, [1, 1, 1, 0, 0]);
          prop(a, SEATS1, '+ 2-week trial, SSO');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('計画を直す', 'keikaku o naosu', 'adjust the plan'));
          talk(a, 2, '試験導入から始めるなら、賛成です。', 'Shiken dōnyū kara hajimeru nara, sansei desu.', 'If it starts as a trial, I am in favour.', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4400 },
        { line: N.at('o2'), say: 'The <b>sales lead</b> is keen: the team works on phones. A supporter in the room helps too.', run: function (a) {
          people(a, [1, 1, 1, 1, 0]);
          prop(a, SEATS1, '+ 2-week trial, SSO');
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('味方', 'mikata', 'supporters'));
          talk(a, 3, 'スマホで使えるなら、ぜひお願いします。', 'Sumaho de tsukaeru nara, zehi onegai shimasu.', 'If it works on phones, yes please.', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4000 },
        { line: N.at('o3'), say: 'The <b>decision maker</b> comes last, with the concerns already solved: 事前にご説明させていただけますか (“may I explain it beforehand?”).', run: function (a) {
          people(a, [1, 1, 1, 1, 1]);
          prop(a, SEATS1, '+ 2-week trial, SSO');
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('決裁者は最後', 'kessaisha wa saigo', 'the decider last'));
          talk(a, 4, '経理と情シスも了解済みなら、会議にかけましょう。', 'Keiri to jōshisu mo ryōkai-zumi nara, kaigi ni kakemashō.', 'If finance and IT have agreed, let us take it to the meeting.', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4600 },
        { line: N.at('r2'), say: 'In the meeting there are <b>no surprises</b>. The proposal is approved in ten minutes, and everyone feels part of it.', run: function (a) {
          people(a, [1, 1, 1, 1, 1]);
          prop(a, SEATS1, '+ 2-week trial, SSO');
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('会議当日', 'kaigi tōjitsu', 'the meeting'));
          a.text('jpmt-a1-rs', '承認 shōnin · approved'); K.tone(a, 'jpmt-a1-rs', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-rs');
        }, wait: 4000 },
        { line: N.at('r1', 'r2', 't1'), say: 'Good 根回し is open: the <b>same facts</b> for everyone, real listening, and the meeting still decides. It is not a secret deal.', run: function (a) {
          people(a, [1, 1, 1, 1, 1]);
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('根回し', 'nemawashi', 'preparing the roots'));
          a.text('jpmt-a1-rl', '<div class="hd">good groundwork</div>' +
            '<div class="jpmt-row green"><b>✓</b><span>Same facts for everyone you meet</span></div>' +
            '<div class="jpmt-row green"><b>✓</b><span>Listen, then change the plan</span></div>' +
            '<div class="jpmt-row green"><b>✓</b><span>The meeting still makes the decision</span></div>' +
            '<div class="jpmt-row red"><b>✗</b><span>Promises to one person that others do not know</span></div>');
          K.paint(a, sc.all, 'jpmt-a1-st jpmt-a1-rl jpmt-a1-moral');
        }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 2. Disagreeing softly ======================= */
  (function () {
    /* the same view at four levels: [Japanese, reading, English, angle of the dial, mood of the room] */
    var LV = [
      ['来月のリリースは無理です。', 'Raigetsu no rirīsu wa muri desu.', 'Launching next month is impossible.', -70, 'sad'],
      ['来月のリリースは難しいと思います。', 'Raigetsu no rirīsu wa muzukashii to omoimasu.', 'I think next month will be difficult.', -25, null],
      ['おっしゃることはよく分かります。ただ、来月は少し厳しいかもしれません。', 'Ossharu koto wa yoku wakarimasu. Tada, raigetsu wa sukoshi kibishii kamo shiremasen.', 'I fully see your point. Still, next month may be a little tight.', 25, null],
      ['確かにそうですね。一方で、テスト期間を考えると、再来月という案もあるかと思います。', 'Tashika ni sō desu ne. Ippō de, tesuto kikan o kangaeru to, saraigetsu to iu an mo aru ka to omoimasu.', 'True. On the other hand, given the testing time, launching the month after could be an option.', 70, 'hap']
    ];
    /* soft replies and what they often mean: [Japanese, reading, literal, often means, tone] */
    var DEC = [
      ['検討します。', 'Kentō shimasu.', 'We will consider it.', 'maybe; often no', 'amber'],
      ['前向きに検討します。', 'Maemuki ni kentō shimasu.', 'We will consider it positively.', 'leaning yes', 'green'],
      ['少し難しいかもしれません。', 'Sukoshi muzukashii kamo shiremasen.', 'It may be a little difficult.', 'usually no', 'red'],
      ['持ち帰らせてください。', 'Mochikaerasete kudasai.', 'Let me take it back.', 'I need to ask inside', 'blue']
    ];
    if (LV.length !== 4 || DEC.length !== 4) throw new Error('soft-disagreement: data drifted');
    var N = K.notes([
      ['h', '# 反対意見 hantai iken · disagreeing softly'],
      ['b0', ''],
      ['p', '# Pattern: accept → cushion → alternative'],
      ['p1', '受け止める · おっしゃることはよく分かります'],
      ['p2', 'クッション · ただ、/ 一方で、'],
      ['p3', '代案 · 〜という案もあるかと思います'],
      ['b1', ''],
      ['d', '# Decode soft replies (often, not always)'],
      ['d1', '検討します · maybe, often no'],
      ['d2', '前向きに検討します · leaning yes'],
      ['d3', '難しいかもしれません · usually no'],
      ['d4', '持ち帰らせてください · must ask inside'],
      ['b2', ''],
      ['c', '# Be clear when it matters'],
      ['c1', '申し訳ありませんが、それはできかねます'],
      ['b3', ''],
      ['t', '# Takeaway'],
      ['t1', '- Disagree with the idea, protect the person']
    ], 'soft-disagreement');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-a2-st', 150, 6, 500) +
      sc.I('jpmt-a2-dl', 560, 60, '<svg viewBox="0 0 220 130" class="jpmt-a-dial" aria-hidden="true">' +
        '<path class="jpmt-a-arc r" d="M 20 115 A 90 90 0 0 1 65 37"/><path class="jpmt-a-arc a" d="M 65 37 A 90 90 0 0 1 155 37"/>' +
        '<path class="jpmt-a-arc g" d="M 155 37 A 90 90 0 0 1 200 115"/>' +
        '<g id="jpmt-a2-nd" class="jpmt-a-needle"><path d="M 110 115 L 110 34"/><circle cx="110" cy="115" r="7"/></g></svg>' +
        '<div class="jpmt-a-dl"><span>blunt</span><span>soft + alternative</span></div>', { w: 220 }) +
      sc.I('jpmt-a2-lv', 560, 216, '', { w: 220, cls: 'jpmt-tag gray' }) +
      K.fig(sc, 'jpmt-a2-sa', 60, 300, 'Satō', '課長 · manager', 'green') +
      K.fig(sc, 'jpmt-a2-mo', 200, 300, 'Mori', 'team', 'gray') +
      K.fig(sc, 'jpmt-a2-al', 420, 300, 'Alex', 'you', 'blue') +
      K.bub(sc, 'jpmt-a2-bu', 500) +
      sc.I('jpmt-a2-pt', 20, 56, '', { w: 520, cls: 'card gray' }) +
      sc.I('jpmt-a2-dc', 20, 56, '<div class="hd">soft replies · what they often mean</div>' + DEC.map(function (d, k) {
        return '<div class="jpmt-row ' + d[4] + '" id="jpmt-a2-d' + k + '"><b>' + (k + 1) + '</b><span class="jpmt-a-dq">' + jp(d[0], d[1], d[2]) + '</span><span class="jpmt-a-dm">' + d[3] + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-a2-moral', 'Disagree with the idea, protect the person');
    var FIGS = 'jpmt-a2-sa jpmt-a2-mo jpmt-a2-al';
    var DIAL = 'jpmt-a2-dl jpmt-a2-lv';
    var dial = function (a, k) {
      var ang = k < 0 ? -90 : LV[k][3];
      a.css('jpmt-a2-nd', 'transform', 'rotate(' + ang + 'deg)');
      a.text('jpmt-a2-lv', k < 0 ? 'how direct?' : 'level ' + (k + 1) + ' of 4');
      K.tone(a, 'jpmt-a2-lv', k < 0 ? 'gray' : ['red', 'amber', 'amber', 'green'][k]);
    };
    var me = function (a, tone, j, r, e) { K.speak(a, 'jpmt-a2-bu', 30, 168, 'br', tone, jp(j, r, e)); a.rm(FIGS, 'jpmt-talk'); a.add('jpmt-a2-al', 'jpmt-talk'); };
    var level = function (k, extra) {
      return function (a) {
        var l = LV[k];
        dial(a, k);
        a.text('jpmt-a2-st', jp('レベル ' + (k + 1), 'reberu ' + (k + 1), extra));
        me(a, ['red', 'amber', 'amber', 'green'][k], l[0], l[1], l[2]);
        K.mood(a, FIGS, null); K.mood(a, 'jpmt-a2-sa jpmt-a2-mo', l[4]);
        K.paint(a, sc.all, 'jpmt-a2-st ' + DIAL + ' ' + FIGS + ' jpmt-a2-bu');
      };
    };
    var PAT = [['受け止める', 'uketomeru', 'accept their view', 'blue'], ['クッション', 'kusshon', 'cushion: ただ・一方で', 'amber'], ['代案', 'daian', 'offer an alternative', 'green']];
    S.push({
      level: 'adv', id: 'soft-disagreement', title: 'Disagreeing Without Conflict', pillar: 'Disagreeing', file: 'soft-disagreement.md',
      tag: 'Say “I see it differently” the Japanese way: <b>accept</b>, <b>cushion</b>, <b>offer an alternative</b>. And decode the soft “no”.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Your manager wants to launch next month. You think testing needs more time. How do you <b>disagree</b> in the meeting?', run: function (a) {
          dial(a, -1);
          a.text('jpmt-a2-st', jp('反対意見', 'hantai iken', 'a different view'));
          K.speak(a, 'jpmt-a2-bu', 30, 168, 'bl', 'green', jp('来月リリースで進めたいと思います。', 'Raigetsu rirīsu de susumetai to omoimasu.', 'I would like to go ahead with a launch next month.'));
          a.rm(FIGS, 'jpmt-talk'); a.add('jpmt-a2-sa', 'jpmt-talk'); K.mood(a, FIGS, null);
          K.paint(a, sc.all, 'jpmt-a2-st ' + DIAL + ' ' + FIGS + ' jpmt-a2-bu');
        }, wait: 4000 },
        { line: N.at('h'), say: 'Level 1 is <b>blunt</b>: 無理です (“impossible”). It may be true, but in front of others it makes your manager lose face.', run: level(0, 'blunt') },
        { line: N.at('p', 'p1', 'p2', 'p3'), say: 'A safer pattern has three parts: <b>accept</b> their view, a <b>cushion</b> word, then an <b>alternative</b>.', run: function (a) {
          dial(a, -1);
          a.text('jpmt-a2-st', jp('三つの部品', 'mittsu no buhin', 'three parts'));
          a.text('jpmt-a2-pt', '<div class="hd">accept → cushion → alternative</div>' + PAT.map(function (p, k) {
            return '<div class="jpmt-row ' + p[3] + '"><b>' + (k + 1) + '</b><span>' + jp(p[0], p[1], p[2]) + '</span></div>';
          }).join(''));
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk');
          K.paint(a, sc.all, 'jpmt-a2-st jpmt-a2-pt ' + DIAL + ' ' + FIGS);
        }, wait: 4400 },
        { line: N.at('p2'), say: 'Level 2 softens the verb: 難しいと思います (“I think it is difficult”). Better, but still a plain no.', run: level(1, 'softer verb') },
        { line: N.at('p1', 'p2'), say: 'Level 3 <b>accepts</b> first, then cushions with ただ (tada, “still”). The point stays the same.', run: level(2, 'accept + cushion') },
        { line: N.at('p1', 'p2', 'p3'), say: 'Level 4 adds an <b>alternative</b>: 〜という案もあるかと思います. Now the room discusses dates, not who is right.', run: level(3, 'all three parts') },
        { line: N.at('d', 'd1', 'd2', 'd3', 'd4'), say: 'Others disagree softly too. These replies often mean <b>more than they say</b>. Often, not always: check with a follow-up question.', run: function (a) {
          dial(a, -1);
          a.text('jpmt-a2-st', jp('やんわりした返事', 'yanwari shita henji', 'soft replies'));
          DEC.forEach(function (d, k) { a.rm('jpmt-a2-d' + k, 'jpmt-on'); a.later(250 + k * 350, function () { a.add('jpmt-a2-d' + k, 'jpmt-on'); }); });
          K.paint(a, sc.all, 'jpmt-a2-st jpmt-a2-dc');
        }, wait: 4800 },
        { line: N.at('c', 'c1'), say: 'For safety, law or a hard limit, <b>be clear</b>, still politely: 申し訳ありませんが、それはできかねます (“I am sorry, but we cannot do that”).', run: function (a) {
          dial(a, 1);
          a.text('jpmt-a2-st', jp('はっきり言う', 'hakkiri iu', 'be clear'));
          a.text('jpmt-a2-lv', 'clear and polite'); K.tone(a, 'jpmt-a2-lv', 'blue');
          me(a, 'blue', '申し訳ありませんが、それはできかねます。', 'Mōshiwake arimasen ga, sore wa dekikanemasu.', 'I am sorry, but we cannot do that.');
          K.mood(a, FIGS, null);
          K.paint(a, sc.all, 'jpmt-a2-st ' + DIAL + ' ' + FIGS + ' jpmt-a2-bu');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'Disagree with the <b>idea</b>, protect the <b>person</b>. Accept, cushion, offer an alternative.', run: function (a) {
          dial(a, 3);
          a.text('jpmt-a2-st', jp('反対意見', 'hantai iken', 'a different view'));
          a.rm(FIGS, 'jpmt-talk'); K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, 'jpmt-a2-st ' + DIAL + ' ' + FIGS + ' jpmt-a2-moral');
        }, wait: 3800 }
      ].map(function (s) { if (!s.wait) s.wait = 4400; return s; })
    });
  })();

  /* ======================= 3. 稟議: how the decision becomes official ======================= */
  (function () {
    var SEAT = 1500, SEATS = 15, MONTHS = 12;
    var YEAR = SEAT * SEATS * MONTHS;
    if (YEAR !== 270000) throw new Error('ringi: amount drifted');
    /* approval route: [role, name, days at this desk] */
    var RT = [
      ['起案 · drafted', 'Alex', 0],
      ['課長', 'Satō', 1],
      ['部長', 'Nakamura', 2],
      ['経理部長', 'Ishii', 1],
      ['本部長', 'Kudō', 3]
    ];
    var DAYS = RT.reduce(function (s, r) { return s + r[2]; }, 0);
    if (DAYS !== 7 || RT.length !== 5) throw new Error('ringi: route drifted');
    var N = K.notes([
      ['h', '# 稟議 ringi · written approval after the meeting'],
      ['d', '稟議書 ringisho · the approval request'],
      ['d1', '件名 · 金額 · 目的 · 効果 (subject, amount, purpose, effect)'],
      ['b0', ''],
      ['r', '# Route'],
      ['r1', '起案 → 課長 → 部長 → 経理部長 → 本部長'],
      ['r2', '承認 shōnin · approved; 差し戻し sashimodoshi · sent back'],
      ['b1', ''],
      ['m', '# In client meetings'],
      ['m1', '持ち帰って検討します · they need internal approval'],
      ['m2', 'ご決裁はいつ頃になりそうでしょうか · when might approval come?'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- The meeting agrees; the 稟議 makes it official']
    ], 'ringi');
    var sc = K.scene();
    var BX = function (k) { return 20 + k * 156; };
    var html = K.strip(sc, 'jpmt-a3-st', 150, 6, 500) +
      sc.I('jpmt-a3-w', 0, 0, LLsvg(RT.slice(1).map(function (r, k) {
        return wire('jpmt-a3-l' + k, 'M ' + (BX(k) + 140) + ' 92 L ' + (BX(k + 1) - 2) + ' 92', { cls: 'jpmt-a-link' });
      }).join('')), { w: 800, h: 450 }) +
      RT.map(function (r, k) {
        return sc.I('jpmt-a3-b' + k, BX(k), 56, '<div class="jpmt-k">' + r[0] + '</div><b>' + r[1] + '</b><div class="jpmt-a-stamp" id="jpmt-a3-s' + k + '">' + (k ? '承認' : '起案') + '</div>',
          { w: 140, h: 76, cls: 'card gray jpmt-a-desk' });
      }).join('') +
      sc.I('jpmt-a3-doc', 30, 170, '<div class="hd">稟議書 · ringisho</div>' +
        '<div class="jpmt-row"><b>件名</b><span>チャットツールの導入 · new chat tool</span></div>' +
        '<div class="jpmt-row"><b>金額</b><span>¥' + YEAR.toLocaleString('en-US') + ' / 年 (' + SEATS + ' × ¥' + SEAT.toLocaleString('en-US') + ' × ' + MONTHS + ')</span></div>' +
        '<div class="jpmt-row"><b>目的</b><span>連絡を速くする · faster team messages</span></div>', { w: 330, cls: 'card amber jpmt-a-doc' }) +
      sc.I('jpmt-a3-days', 440, 296, '', { w: 340, cls: 'card gray' }) +
      K.fig(sc, 'jpmt-a3-cl', 120, 300, 'Mr Hirano', 'client', 'purple') +
      K.fig(sc, 'jpmt-a3-al', 560, 300, 'Alex', 'vendor', 'blue') +
      K.bub(sc, 'jpmt-a3-bu', 460) +
      K.moral(sc, 'jpmt-a3-moral', 'The meeting agrees; the 稟議 makes it official');
    var DESKS = RT.map(function (r, k) { return 'jpmt-a3-b' + k; }).join(' ');
    var LINKS = RT.slice(1).map(function (r, k) { return 'jpmt-a3-l' + k; }).join(' ');
    /* the document has reached desk `at` (stamps up to `at`), `back` = sent back at that desk */
    var route = function (a, at, back) {
      var used = 0;
      RT.forEach(function (r, k) {
        var b = 'jpmt-a3-b' + k;
        K.tone(a, b, k < at || (k === at && !back) ? 'green' : k === at ? 'red' : 'gray');
        K.flag(a, 'jpmt-a3-s' + k, 'jpmt-a-on', k <= at && !(k === at && back));
        a.rm(b, 'jpmt-on'); if (k === at) a.add(b, 'jpmt-on');
        if (k <= at && !(k === at && back)) used += r[2];
      });
      RT.slice(1).forEach(function (r, k) { K.flag(a, 'jpmt-a3-l' + k, 'drawn', k < at); });
      a.move('jpmt-a3-doc', at < 0 ? 30 : Math.min(BX(Math.max(at, 0)), 440), 170);
      a.text('jpmt-a3-days', '<div class="hd">days on the route</div><div class="jpmt-big">' + used + ' / ' + DAYS + '</div>' +
        '<div class="jpmt-sm">' + RT.map(function (r) { return r[2]; }).join(' + ') + ' = ' + DAYS + ' working days</div>');
      return used;
    };
    var BASE = 'jpmt-a3-st jpmt-a3-w ' + DESKS + ' ' + LINKS;
    var client = function (a, who, tone, j, r, e) {
      var c = who === 'cl';
      K.speak(a, 'jpmt-a3-bu', c ? 60 : 260, 200, c ? 'bl' : 'br', tone, jp(j, r, e));
      a.rm('jpmt-a3-cl jpmt-a3-al', 'jpmt-talk'); a.add('jpmt-a3-' + who, 'jpmt-talk');
    };
    var steps = [
      { line: N.at('h'), say: 'The meeting agreed to the chat tool. In many Japanese companies it is not official yet: it needs a <b>稟議</b> (ringi), a written approval.', run: function (a) {
        route(a, -1);
        a.text('jpmt-a3-st', jp('稟議', 'ringi', 'written approval'));
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc');
      } },
      { line: N.at('d', 'd1'), say: 'Alex drafts the <b>稟議書</b>: subject, amount and purpose. ' + SEATS + ' seats × ¥' + SEAT.toLocaleString('en-US') + ' × ' + MONTHS + ' months = <b>¥' + YEAR.toLocaleString('en-US') + '</b> a year.', run: function (a) {
        route(a, 0);
        a.text('jpmt-a3-st', jp('起案', 'kian', 'drafting'));
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc jpmt-a3-days');
      } }
    ];
    RT.slice(1).forEach(function (r, j) {
      var k = j + 1;
      if (k === 3) steps.push({ line: N.at('r2'), say: 'Finance has a question, so the document is <b>差し戻し</b>, sent back to the drafter to fix and send again. Good 根回し makes this rare.', run: function (a) {
        route(a, 3, true);
        a.text('jpmt-a3-st', jp('差し戻し', 'sashimodoshi', 'sent back'));
        a.move('jpmt-a3-doc', 30, 170);
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc');
      } });
      steps.push({ line: N.at('r1', 'r2'), say: 'Next desk: <b>' + r[0] + '</b>, ' + r[1] + '. Days at this desk: ' + r[2] + '. Then the stamp: <b>承認</b>, approved.', run: function (a) {
        route(a, k);
        a.text('jpmt-a3-st', jp('承認', 'shōnin', 'approved'));
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc jpmt-a3-days');
      } });
    });
    steps.push({ line: N.at('m', 'm1', 'm2'), say: 'This is why a client says <b>持ち帰って検討します</b> (“we will take it back and consider”). Ask politely when approval might come.', run: function (a) {
      route(a, RT.length - 1);
      a.text('jpmt-a3-st', jp('お客様の稟議', 'o-kyakusama no ringi', 'the client’s approval'));
      client(a, 'al', 'blue', '社内でのご決裁は、いつ頃になりそうでしょうか。', 'Shanai de no go-kessai wa, itsu-goro ni nari-sō deshō ka.', 'Roughly when might the internal approval be?');
      K.paint(a, sc.all, 'jpmt-a3-st jpmt-a3-cl jpmt-a3-al jpmt-a3-bu');
    } });
    steps.push({ line: N.at('t1'), say: 'Many companies now run 稟議 in a workflow app, with the same steps. The meeting <b>agrees</b>; the 稟議 makes it <b>official</b>.', run: function (a) {
      route(a, RT.length - 1);
      a.text('jpmt-a3-st', jp('稟議', 'ringi', 'written approval'));
      K.paint(a, sc.all, BASE + ' jpmt-a3-doc jpmt-a3-moral');
    } });
    steps.forEach(function (s) { s.wait = 4200; });
    if (steps.length !== 9) throw new Error('ringi: ' + steps.length + ' steps');
    S.push({
      level: 'adv', id: 'ringi', title: '稟議: How a Decision Becomes Official', pillar: 'Decisions', file: 'ringi.md',
      tag: 'After the meeting, a <b>稟議書</b> travels from desk to desk for approval. It explains why clients often say “let us take it back”.',
      code: N.code,
      html: html,
      steps: steps
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nemawashi': {
      facts: [['根回し nemawashi', 'Talking to key people one by one before a meeting'], ['決裁者 kessaisha', 'The person who has the authority to decide'],
        ['懸念 kenen', 'Concern, worry'], ['了解済み ryōkai-zumi', 'Already agreed'], ['保留 horyū', 'On hold'], ['事前に jizen ni', 'Beforehand']],
      pitfalls: ['Skipping your own boss and going straight to the director: your boss may feel bypassed.',
        'Telling each person a different version to win them over.',
        'Treating the meeting as useless: it is where the decision is made and shared.'],
      uses: ['New tools, budget requests, process changes, anything that touches several teams.',
        'Before a client steering meeting: share the key slide with the client lead a day early.'],
      interview: [{ q: 'You need approval for a change that affects three departments. How do you prepare?',
        a: 'Consult my boss first on who to see, meet each department to hear concerns, adjust the plan, brief the decision maker last, and bring a proposal to the meeting that nobody is seeing for the first time.' }]
    },
    'soft-disagreement': {
      facts: [['反対意見 hantai iken', 'An opposing view'], ['代案 daian', 'An alternative proposal'], ['ただ tada', 'However, still (soft)'],
        ['一方で ippō de', 'On the other hand'], ['できかねます dekikanemasu', 'We are unable to (polite)'], ['検討します kentō shimasu', 'We will consider it']],
      pitfalls: ['Hearing 検討します as a promise: follow up with a date or a question.',
        'Being so soft that nobody notices you disagreed: always include the alternative.',
        'Disagreeing with a senior person in public for a small point: a private word after the meeting may work better.'],
      uses: ['Pushing back on a deadline, a scope change or a design choice.',
        'Reading a client’s real answer after a proposal meeting.'],
      interview: [{ q: 'How do you disagree with your manager in a meeting in Japan?',
        a: 'I acknowledge their point, use a cushion like ただ or 一方で, give my reason with facts, and offer an alternative, so the discussion is about options, not about who is right.' }]
    },
    'ringi': {
      facts: [['稟議 ringi', 'Written approval passed through managers'], ['稟議書 ringisho', 'The approval request document'], ['起案 kian', 'Drafting a proposal'],
        ['承認 shōnin', 'Approval'], ['差し戻し sashimodoshi', 'Sent back for changes'], ['決裁 kessai', 'Final approval by the person in charge']],
      pitfalls: ['Promising a client a start date before your own 稟議 is approved.',
        'Writing a 稟議書 that hides the cost: approvers send it back.',
        'Pushing a client for an answer the day after the meeting: their route may take a week or more.'],
      uses: ['Purchases, contracts, hiring and new projects in many Japanese companies.',
        'Vendors plan sales timelines around the client’s 稟議, often asking about it early.'],
      interview: [{ q: 'A Japanese client liked your proposal but said 持ち帰って検討します. What next?',
        a: 'Thank them, offer materials that help their internal approval (a one-page summary, costs, risks), and ask politely when the decision might come and who else needs information.' }]
    }
  });
})();
