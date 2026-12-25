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
      ['Satō', '課長 · あなたの上司', 90, 70],
      ['Ishii', '経理', 330, 52],
      ['Kudō', '情シス · IT', 570, 70],
      ['Ono', '営業 · 営業リーダー', 90, 250],
      ['Nakamura', '部長 · 決裁者', 570, 250]
    ];
    var CX = 344, CY = 316;                           /* Alex, in the middle */
    if (SH.length !== 5) throw new Error('nemawashi: people drifted');
    var N = K.notes([
      ['h', '# 根回し nemawashi · 根を整える'],
      ['m', '意味: 会議の前に、主要な人一人ひとりと話す'],
      ['b0', ''],
      ['o', '# 順番'],
      ['o1', '1. まず上司: ご相談したいことがあるのですが'],
      ['o2', '2. 懸念がある人: 話を聞き、計画を直す'],
      ['o3', '3. 決裁者は最後: 事前にご説明させていただけますか'],
      ['b1', ''],
      ['r', '# ルール'],
      ['r1', '- 全員に同じ事実を伝える。裏取引はしない'],
      ['r2', '- 決めるのはあくまで会議'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- 会議で驚きを生まない']
    ], 'nemawashi');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-a1-st', 150, 6, 500) +
      sc.I('jpmt-a1-w', 0, 0, LLsvg(SH.map(function (p, k) {
        return wire('jpmt-a1-l' + k, 'M ' + (CX + 32) + ' ' + (CY + 30) + ' L ' + (p[2] + 32) + ' ' + (p[3] + 30), { marker: 'none', cls: 'jpmt-a-link' });
      }).join('')), { w: 800, h: 450 }) +
      K.fig(sc, 'jpmt-a1-al', CX, CY, 'Alex', '提案者', 'blue') +
      SH.map(function (p, k) { return K.fig(sc, 'jpmt-a1-p' + k, p[2], p[3], p[0], p[1], 'gray'); }).join('') +
      SH.map(function (p, k) { return sc.I('jpmt-a1-m' + k, p[2] + 44, p[3] - 6, '', { cls: 'jpmt-a-mark gray' }); }).join('') +
      K.bub(sc, 'jpmt-a1-bu', 300) +
      sc.I('jpmt-a1-pr', 662, 46, '', { w: 130, cls: 'card blue jpmt-a-prop' }) +
      sc.I('jpmt-a1-rs', 250, 176, '', { w: 300, cls: 'jpmt-tag gray' }) +
      sc.I('jpmt-a1-rl', 120, 60, '', { w: 560, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-a1-moral', '会議で驚きを生まない');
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
      a.text('jpmt-a1-pr', '<div class="hd">提案</div><div class="jpmt-sm">チャットツール<br>' + seats + ' 席 × ¥' + SEAT.toLocaleString('en-US') +
        '<br>= ¥' + (seats * SEAT).toLocaleString('en-US') + ' / 月' + (extra ? '<br>' + extra : '') + '</div>');
    };
    var talk = function (a, k, j, r, e, tone) {
      var p = SH[k];
      var x = Math.min(Math.max(p[2] - 120, 10), 490), y = p[3] < 150 ? p[3] + 104 : p[3] - 104;
      K.speak(a, 'jpmt-a1-bu', x, y, p[3] < 150 ? 'tl' : 'bl', tone || 'gray', jp(j, r, e));
    };
    var BASE = 'jpmt-a1-st jpmt-a1-w jpmt-a1-al ' + PEOPLE + ' ' + LINKS.join(' ');
    S.push({
      level: 'adv', id: 'nemawashi', title: '根回し: 会議の前に合意をつくる', pillar: '根回し', file: 'nemawashi.md',
      tag: '多くの日本企業では、本当の合意は会議の<b>前</b>に生まれます。主要な人一人ひとりと話し、意見を聞き、計画を調整しましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'アレックスは新しいチャットツールを、何の準備もなく会議に出しました。3 人が初めて聞く話に懸念を示し、結果は<b>保留</b>です。', run: function (a) {
          people(a, [2, 2, 2, 0, 0]);
          prop(a, SEATS0, '');
          a.text('jpmt-a1-st', jp('根回しなし', 'nemawashi nashi', '根回しなし'));
          a.text('jpmt-a1-rs', '保留 horyū · いったん止める'); K.tone(a, 'jpmt-a1-rs', 'red');
          K.mood(a, 'jpmt-a1-al', 'sad');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-rs');
        }, wait: 4200 },
        { line: N.at('h', 'm'), say: '根回し (nemawashi) は園芸の言葉です。木を植え替える前に、<b>根</b>の周りを掘っておくことです。仕事では、会議の前に主要な人一人ひとりと話すことを指します。', run: function (a) {
          people(a, [0, 0, 0, 0, 0]);
          prop(a, SEATS0, '');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('根回し', 'nemawashi', '根を整える'));
          K.paint(a, sc.all, BASE + ' jpmt-a1-pr');
        }, wait: 4200 },
        { line: N.at('o1'), say: 'まずは<b>自分の上司</b>から。相談 (sōdan) をして、誰にどの順番で話すべきか助言をもらいます。', run: function (a) {
          people(a, [1, 0, 0, 0, 0]);
          prop(a, SEATS0, '');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('まず上司に', 'mazu jōshi ni', 'まず上司に'));
          talk(a, 0, 'まず経理の石井さんに話しておくといいよ。', 'Mazu keiri no Ishii-san ni hanashite oku to ii yo.', 'まず経理の石井さんに話しておくといいよ。', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4200 },
        { line: N.at('o2'), say: '<b>経理</b>はコストを心配しています: ' + SEATS0 + ' 席で月 ¥' + COST0.toLocaleString('en-US') + ' です。アレックスは話を聞き、まずは ' + SEATS1 + ' 席にします: ¥' + COST1.toLocaleString('en-US') + ' / 月。', run: function (a) {
          people(a, [1, 1, 0, 0, 0]);
          prop(a, SEATS1, '');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('懸念を聞く', 'kenen o kiku', '懸念を聞く'));
          talk(a, 1, 'まず' + SEATS1 + '名で始めるなら、問題ないと思います。', 'Mazu jūgo-mei de hajimeru nara, mondai nai to omoimasu.', 'まず ' + SEATS1 + ' 名で始めるなら、問題ないと思います。', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
          a.flash('jpmt-a1-pr');
        }, wait: 4600 },
        { line: N.at('o2'), say: '<b>情シス</b>はセキュリティを心配しています。アレックスはシングルサインオン付きの 2 週間の試験導入を加えます。計画は承認されるだけでなく、<b>より良く</b>なります。', run: function (a) {
          people(a, [1, 1, 1, 0, 0]);
          prop(a, SEATS1, '+ 2 週間の試験導入、SSO');
          K.mood(a, 'jpmt-a1-al', null);
          a.text('jpmt-a1-st', jp('計画を直す', 'keikaku o naosu', '計画を直す'));
          talk(a, 2, '試験導入から始めるなら、賛成です。', 'Shiken dōnyū kara hajimeru nara, sansei desu.', '試験導入から始めるなら、賛成です。', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4400 },
        { line: N.at('o2'), say: '<b>営業リーダー</b>は乗り気です。チームはスマホで仕事をしています。会議の場に味方がいるのも心強いものです。', run: function (a) {
          people(a, [1, 1, 1, 1, 0]);
          prop(a, SEATS1, '+ 2 週間の試験導入、SSO');
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('味方', 'mikata', '味方'));
          talk(a, 3, 'スマホで使えるなら、ぜひお願いします。', 'Sumaho de tsukaeru nara, zehi onegai shimasu.', 'スマホで使えるなら、ぜひお願いします。', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4000 },
        { line: N.at('o3'), say: '<b>決裁者</b>は最後です。懸念はすでに解決済み: 事前にご説明させていただけますか (“前もって説明してもよいですか”)。', run: function (a) {
          people(a, [1, 1, 1, 1, 1]);
          prop(a, SEATS1, '+ 2 週間の試験導入、SSO');
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('決裁者は最後', 'kessaisha wa saigo', '決裁者は最後'));
          talk(a, 4, '経理と情シスも了解済みなら、会議にかけましょう。', 'Keiri to jōshisu mo ryōkai-zumi nara, kaigi ni kakemashō.', '経理と情シスも了解済みなら、会議にかけましょう。', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-bu');
        }, wait: 4600 },
        { line: N.at('r2'), say: '会議では<b>驚きがありません</b>。提案は 10 分で承認され、全員が自分も関わったと感じています。', run: function (a) {
          people(a, [1, 1, 1, 1, 1]);
          prop(a, SEATS1, '+ 2 週間の試験導入、SSO');
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('会議当日', 'kaigi tōjitsu', '会議当日'));
          a.text('jpmt-a1-rs', '承認 shōnin · 承認された'); K.tone(a, 'jpmt-a1-rs', 'green');
          K.paint(a, sc.all, BASE + ' ' + MARKS + ' jpmt-a1-pr jpmt-a1-rs');
        }, wait: 4000 },
        { line: N.at('r1', 'r2', 't1'), say: '良い根回しはオープンです。全員に<b>同じ事実</b>を伝え、本当に耳を傾け、それでも決めるのは会議です。裏取引ではありません。', run: function (a) {
          people(a, [1, 1, 1, 1, 1]);
          K.mood(a, 'jpmt-a1-al', 'hap');
          a.text('jpmt-a1-st', jp('根回し', 'nemawashi', '根を整える'));
          a.text('jpmt-a1-rl', '<div class="hd">良い根回し</div>' +
            '<div class="jpmt-row green"><b>✓</b><span>会う人全員に同じ事実を伝える</span></div>' +
            '<div class="jpmt-row green"><b>✓</b><span>話を聞き、計画を直す</span></div>' +
            '<div class="jpmt-row green"><b>✓</b><span>決定はあくまで会議で行う</span></div>' +
            '<div class="jpmt-row red"><b>✗</b><span>他の人が知らない約束を一人にする</span></div>');
          K.paint(a, sc.all, 'jpmt-a1-st jpmt-a1-rl jpmt-a1-moral');
        }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 2. Disagreeing softly ======================= */
  (function () {
    /* the same view at four levels: [Japanese, reading, English, angle of the dial, mood of the room] */
    var LV = [
      ['来月のリリースは無理です。', 'Raigetsu no rirīsu wa muri desu.', '来月のリリースは不可能です。', -70, 'sad'],
      ['来月のリリースは難しいと思います。', 'Raigetsu no rirīsu wa muzukashii to omoimasu.', '来月は難しいと思います。', -25, null],
      ['おっしゃることはよく分かります。ただ、来月は少し厳しいかもしれません。', 'Ossharu koto wa yoku wakarimasu. Tada, raigetsu wa sukoshi kibishii kamo shiremasen.', 'おっしゃることはよく分かります。それでも、来月は少し厳しいかもしれません。', 25, null],
      ['確かにそうですね。一方で、テスト期間を考えると、再来月という案もあるかと思います。', 'Tashika ni sō desu ne. Ippō de, tesuto kikan o kangaeru to, saraigetsu to iu an mo aru ka to omoimasu.', '確かにそうです。一方で、テスト期間を考えると、再来月のリリースも選択肢になり得ます。', 70, 'hap']
    ];
    /* soft replies and what they often mean: [Japanese, reading, literal, often means, tone] */
    var DEC = [
      ['検討します。', 'Kentō shimasu.', '検討します。', 'たぶん。断りのことも多い', 'amber'],
      ['前向きに検討します。', 'Maemuki ni kentō shimasu.', '前向きに検討します。', 'やや前向き', 'green'],
      ['少し難しいかもしれません。', 'Sukoshi muzukashii kamo shiremasen.', '少し難しいかもしれません。', 'たいてい断り', 'red'],
      ['持ち帰らせてください。', 'Mochikaerasete kudasai.', '持ち帰らせてください。', '社内で確認が必要', 'blue']
    ];
    if (LV.length !== 4 || DEC.length !== 4) throw new Error('soft-disagreement: data drifted');
    var N = K.notes([
      ['h', '# 反対意見 hantai iken · やんわり反対する'],
      ['b0', ''],
      ['p', '# 型: 受け止める → クッション → 代案'],
      ['p1', '受け止める · おっしゃることはよく分かります'],
      ['p2', 'クッション · ただ、/ 一方で、'],
      ['p3', '代案 · 〜という案もあるかと思います'],
      ['b1', ''],
      ['d', '# やんわりした返事を読み解く（よくある意味であって、必ずではない）'],
      ['d1', '検討します · たぶん。断りのことも多い'],
      ['d2', '前向きに検討します · やや前向き'],
      ['d3', '難しいかもしれません · たいてい断り'],
      ['d4', '持ち帰らせてください · 社内で確認が必要'],
      ['b2', ''],
      ['c', '# 大事な場面でははっきり'],
      ['c1', '申し訳ありませんが、それはできかねます'],
      ['b3', ''],
      ['t', '# まとめ'],
      ['t1', '- 意見には反対しても、人は守る']
    ], 'soft-disagreement');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-a2-st', 150, 6, 500) +
      sc.I('jpmt-a2-dl', 560, 60, '<svg viewBox="0 0 220 130" class="jpmt-a-dial" aria-hidden="true">' +
        '<path class="jpmt-a-arc r" d="M 20 115 A 90 90 0 0 1 65 37"/><path class="jpmt-a-arc a" d="M 65 37 A 90 90 0 0 1 155 37"/>' +
        '<path class="jpmt-a-arc g" d="M 155 37 A 90 90 0 0 1 200 115"/>' +
        '<g id="jpmt-a2-nd" class="jpmt-a-needle"><path d="M 110 115 L 110 34"/><circle cx="110" cy="115" r="7"/></g></svg>' +
        '<div class="jpmt-a-dl"><span>率直すぎ</span><span>柔らか + 代案</span></div>', { w: 220 }) +
      sc.I('jpmt-a2-lv', 560, 216, '', { w: 220, cls: 'jpmt-tag gray' }) +
      K.fig(sc, 'jpmt-a2-sa', 60, 300, 'Satō', '課長 · 上司', 'green') +
      K.fig(sc, 'jpmt-a2-mo', 200, 300, 'Mori', 'チーム', 'gray') +
      K.fig(sc, 'jpmt-a2-al', 420, 300, 'Alex', 'あなた', 'blue') +
      K.bub(sc, 'jpmt-a2-bu', 500) +
      sc.I('jpmt-a2-pt', 20, 56, '', { w: 520, cls: 'card gray' }) +
      sc.I('jpmt-a2-dc', 20, 56, '<div class="hd">やんわりした返事 · よくある本当の意味</div>' + DEC.map(function (d, k) {
        return '<div class="jpmt-row ' + d[4] + '" id="jpmt-a2-d' + k + '"><b>' + (k + 1) + '</b><span class="jpmt-a-dq">' + jp(d[0], d[1], d[2]) + '</span><span class="jpmt-a-dm">' + d[3] + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-a2-moral', '意見には反対しても、人は守る');
    var FIGS = 'jpmt-a2-sa jpmt-a2-mo jpmt-a2-al';
    var DIAL = 'jpmt-a2-dl jpmt-a2-lv';
    var dial = function (a, k) {
      var ang = k < 0 ? -90 : LV[k][3];
      a.css('jpmt-a2-nd', 'transform', 'rotate(' + ang + 'deg)');
      a.text('jpmt-a2-lv', k < 0 ? 'どのくらい率直？' : 'レベル ' + (k + 1) + ' / 4');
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
    var PAT = [['受け止める', 'uketomeru', '相手の意見を受け止める', 'blue'], ['クッション', 'kusshon', 'クッション: ただ・一方で', 'amber'], ['代案', 'daian', '代案を出す', 'green']];
    S.push({
      level: 'adv', id: 'soft-disagreement', title: '対立せずに反対する', pillar: '反対する', file: 'soft-disagreement.md',
      tag: '「私は違う見方です」を日本式に伝えましょう: <b>受け止める</b>、<b>クッション</b>、<b>代案を出す</b>。そして、やんわりした「ノー」を読み解きます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '上司は来月リリースしたいと考えています。あなたはテストにもっと時間が必要だと思っています。会議でどう<b>反対</b>しますか？', run: function (a) {
          dial(a, -1);
          a.text('jpmt-a2-st', jp('反対意見', 'hantai iken', '違う見方'));
          K.speak(a, 'jpmt-a2-bu', 30, 168, 'bl', 'green', jp('来月リリースで進めたいと思います。', 'Raigetsu rirīsu de susumetai to omoimasu.', '来月リリースで進めたいと思います。'));
          a.rm(FIGS, 'jpmt-talk'); a.add('jpmt-a2-sa', 'jpmt-talk'); K.mood(a, FIGS, null);
          K.paint(a, sc.all, 'jpmt-a2-st ' + DIAL + ' ' + FIGS + ' jpmt-a2-bu');
        }, wait: 4000 },
        { line: N.at('h'), say: 'レベル 1 は<b>率直すぎ</b>: 無理です (“不可能”)。事実かもしれませんが、人前で言うと上司の面目をつぶします。', run: level(0, '率直すぎ') },
        { line: N.at('p', 'p1', 'p2', 'p3'), say: 'より安全な型は三つの部品でできています: 相手の意見を<b>受け止める</b>、<b>クッション</b>言葉、そして<b>代案</b>。', run: function (a) {
          dial(a, -1);
          a.text('jpmt-a2-st', jp('三つの部品', 'mittsu no buhin', '三つの部品'));
          a.text('jpmt-a2-pt', '<div class="hd">受け止める → クッション → 代案</div>' + PAT.map(function (p, k) {
            return '<div class="jpmt-row ' + p[3] + '"><b>' + (k + 1) + '</b><span>' + jp(p[0], p[1], p[2]) + '</span></div>';
          }).join(''));
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk');
          K.paint(a, sc.all, 'jpmt-a2-st jpmt-a2-pt ' + DIAL + ' ' + FIGS);
        }, wait: 4400 },
        { line: N.at('p2'), say: 'レベル 2 は動詞を和らげます: 難しいと思います (“難しいと思う”)。前よりは良いですが、まだ単純な「ノー」です。', run: level(1, '柔らかい動詞') },
        { line: N.at('p1', 'p2'), say: 'レベル 3 はまず<b>受け止め</b>、次に ただ (tada, “それでも”) でクッションを入れます。伝える中身は同じです。', run: level(2, '受け止め + クッション') },
        { line: N.at('p1', 'p2', 'p3'), say: 'レベル 4 は<b>代案</b>を加えます: 〜という案もあるかと思います。これで会議は、誰が正しいかではなく日程の話になります。', run: level(3, '三つの部品すべて') },
        { line: N.at('d', 'd1', 'd2', 'd3', 'd4'), say: '相手もやんわりと反対してきます。こうした返事は、<b>言葉以上の意味</b>を持つことがよくあります。ただし必ずではないので、追加の質問で確かめましょう。', run: function (a) {
          dial(a, -1);
          a.text('jpmt-a2-st', jp('やんわりした返事', 'yanwari shita henji', 'やんわりした返事'));
          DEC.forEach(function (d, k) { a.rm('jpmt-a2-d' + k, 'jpmt-on'); a.later(250 + k * 350, function () { a.add('jpmt-a2-d' + k, 'jpmt-on'); }); });
          K.paint(a, sc.all, 'jpmt-a2-st jpmt-a2-dc');
        }, wait: 4800 },
        { line: N.at('c', 'c1'), say: '安全、法律、どうしても越えられない制約については、丁寧に、しかし<b>はっきり</b>伝えます: 申し訳ありませんが、それはできかねます (“申し訳ないが、できない”)。', run: function (a) {
          dial(a, 1);
          a.text('jpmt-a2-st', jp('はっきり言う', 'hakkiri iu', 'はっきり言う'));
          a.text('jpmt-a2-lv', 'はっきり、丁寧に'); K.tone(a, 'jpmt-a2-lv', 'blue');
          me(a, 'blue', '申し訳ありませんが、それはできかねます。', 'Mōshiwake arimasen ga, sore wa dekikanemasu.', '申し訳ありませんが、それはできません。');
          K.mood(a, FIGS, null);
          K.paint(a, sc.all, 'jpmt-a2-st ' + DIAL + ' ' + FIGS + ' jpmt-a2-bu');
        }, wait: 4400 },
        { line: N.at('t1'), say: '反対するのは<b>意見</b>、守るのは<b>人</b>。受け止める、クッション、代案。', run: function (a) {
          dial(a, 3);
          a.text('jpmt-a2-st', jp('反対意見', 'hantai iken', '違う見方'));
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
      ['起案 · 起案者', 'Alex', 0],
      ['課長', 'Satō', 1],
      ['部長', 'Nakamura', 2],
      ['経理部長', 'Ishii', 1],
      ['本部長', 'Kudō', 3]
    ];
    var DAYS = RT.reduce(function (s, r) { return s + r[2]; }, 0);
    if (DAYS !== 7 || RT.length !== 5) throw new Error('ringi: route drifted');
    var N = K.notes([
      ['h', '# 稟議 ringi · 会議の後の書面による承認'],
      ['d', '稟議書 ringisho · 承認を求める書類'],
      ['d1', '件名 · 金額 · 目的 · 効果'],
      ['b0', ''],
      ['r', '# 回付ルート'],
      ['r1', '起案 → 課長 → 部長 → 経理部長 → 本部長'],
      ['r2', '承認 shōnin · 承認、差し戻し sashimodoshi · 戻される'],
      ['b1', ''],
      ['m', '# 取引先との会議では'],
      ['m1', '持ち帰って検討します · 社内の承認が必要'],
      ['m2', 'ご決裁はいつ頃になりそうでしょうか · 承認はいつ頃か'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- 会議で合意し、稟議で正式になる']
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
        '<div class="jpmt-row"><b>件名</b><span>チャットツールの導入</span></div>' +
        '<div class="jpmt-row"><b>金額</b><span>¥' + YEAR.toLocaleString('en-US') + ' / 年 (' + SEATS + ' × ¥' + SEAT.toLocaleString('en-US') + ' × ' + MONTHS + ')</span></div>' +
        '<div class="jpmt-row"><b>目的</b><span>連絡を速くする</span></div>', { w: 330, cls: 'card amber jpmt-a-doc' }) +
      sc.I('jpmt-a3-days', 440, 296, '', { w: 340, cls: 'card gray' }) +
      K.fig(sc, 'jpmt-a3-cl', 120, 300, '平野様', 'お客様', 'purple') +
      K.fig(sc, 'jpmt-a3-al', 560, 300, 'Alex', 'ベンダー', 'blue') +
      K.bub(sc, 'jpmt-a3-bu', 460) +
      K.moral(sc, 'jpmt-a3-moral', '会議で合意し、稟議で正式になる');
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
      a.text('jpmt-a3-days', '<div class="hd">回付にかかった日数</div><div class="jpmt-big">' + used + ' / ' + DAYS + '</div>' +
        '<div class="jpmt-sm">' + RT.map(function (r) { return r[2]; }).join(' + ') + ' = ' + DAYS + ' 営業日</div>');
      return used;
    };
    var BASE = 'jpmt-a3-st jpmt-a3-w ' + DESKS + ' ' + LINKS;
    var client = function (a, who, tone, j, r, e) {
      var c = who === 'cl';
      K.speak(a, 'jpmt-a3-bu', c ? 60 : 260, 200, c ? 'bl' : 'br', tone, jp(j, r, e));
      a.rm('jpmt-a3-cl jpmt-a3-al', 'jpmt-talk'); a.add('jpmt-a3-' + who, 'jpmt-talk');
    };
    var steps = [
      { line: N.at('h'), say: '会議ではチャットツールの導入に合意しました。しかし多くの日本企業では、まだ正式ではありません。書面による承認、<b>稟議</b> (ringi) が必要です。', run: function (a) {
        route(a, -1);
        a.text('jpmt-a3-st', jp('稟議', 'ringi', '書面による承認'));
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc');
      } },
      { line: N.at('d', 'd1'), say: 'アレックスが<b>稟議書</b>を起案します: 件名、金額、目的。 ' + SEATS + ' 席 × ¥' + SEAT.toLocaleString('en-US') + ' × ' + MONTHS + ' か月 = 年間 <b>¥' + YEAR.toLocaleString('en-US') + '</b>。', run: function (a) {
        route(a, 0);
        a.text('jpmt-a3-st', jp('起案', 'kian', '起案'));
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc jpmt-a3-days');
      } }
    ];
    RT.slice(1).forEach(function (r, j) {
      var k = j + 1;
      if (k === 3) steps.push({ line: N.at('r2'), say: '経理から質問が出たので、書類は<b>差し戻し</b>。起案者に戻され、直して再提出します。良い根回しがあれば、これはめったに起きません。', run: function (a) {
        route(a, 3, true);
        a.text('jpmt-a3-st', jp('差し戻し', 'sashimodoshi', '差し戻し'));
        a.move('jpmt-a3-doc', 30, 170);
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc');
      } });
      steps.push({ line: N.at('r1', 'r2'), say: '次の机: <b>' + r[0] + '</b>, ' + r[1] + '。この机での日数: ' + r[2] + '。そして承認の印: <b>承認</b>。', run: function (a) {
        route(a, k);
        a.text('jpmt-a3-st', jp('承認', 'shōnin', '承認'));
        K.paint(a, sc.all, BASE + ' jpmt-a3-doc jpmt-a3-days');
      } });
    });
    steps.push({ line: N.at('m', 'm1', 'm2'), say: 'お客様が<b>持ち帰って検討します</b>と言うのはこのためです。承認がいつ頃になりそうか、丁寧に尋ねましょう。', run: function (a) {
      route(a, RT.length - 1);
      a.text('jpmt-a3-st', jp('お客様の稟議', 'o-kyakusama no ringi', 'お客様の承認'));
      client(a, 'al', 'blue', '社内でのご決裁は、いつ頃になりそうでしょうか。', 'Shanai de no go-kessai wa, itsu-goro ni nari-sō deshō ka.', '社内の承認は、だいたいいつ頃になりそうですか？');
      K.paint(a, sc.all, 'jpmt-a3-st jpmt-a3-cl jpmt-a3-al jpmt-a3-bu');
    } });
    steps.push({ line: N.at('t1'), say: '今では多くの企業が、同じ手順の稟議をワークフローアプリで回しています。会議で<b>合意</b>し、稟議で<b>正式</b>になります。', run: function (a) {
      route(a, RT.length - 1);
      a.text('jpmt-a3-st', jp('稟議', 'ringi', '書面による承認'));
      K.paint(a, sc.all, BASE + ' jpmt-a3-doc jpmt-a3-moral');
    } });
    steps.forEach(function (s) { s.wait = 4200; });
    if (steps.length !== 9) throw new Error('ringi: ' + steps.length + ' steps');
    S.push({
      level: 'adv', id: 'ringi', title: '稟議: 決定が正式になるまで', pillar: '意思決定', file: 'ringi.md',
      tag: '会議の後、<b>稟議書</b>は承認を求めて机から机へと回ります。お客様がよく「持ち帰ります」と言う理由もここにあります。',
      code: N.code,
      html: html,
      steps: steps
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nemawashi': {
      facts: [['根回し nemawashi', '会議の前に主要な人と一人ずつ話すこと'], ['決裁者 kessaisha', '決定する権限を持つ人'],
        ['懸念 kenen', '心配、気がかりな点'], ['了解済み ryōkai-zumi', 'すでに合意済み'], ['保留 horyū', 'いったん止めること'], ['事前に jizen ni', '前もって']],
      pitfalls: ['自分の上司を飛ばして部長に直接行くこと。上司は頭越しにされたと感じるかもしれません。',
        '味方につけるために、人によって違う説明をすること。',
        '会議を無意味なものとして扱うこと。決定が下され、共有されるのは会議の場です。'],
      uses: ['新しいツール、予算申請、業務プロセスの変更など、複数のチームに関わることすべて。',
        '取引先とのステアリング会議の前に: 主要なスライドを先方の担当者に前日に共有する。'],
      interview: [{ q: '3 つの部署に影響する変更の承認が必要です。どう準備しますか？',
        a: 'まず上司に誰と話すべきか相談し、各部署を回って懸念を聞き、計画を調整し、最後に決裁者に説明します。そして、誰にとっても初めて見る内容ではない提案を会議に出します。' }]
    },
    'soft-disagreement': {
      facts: [['反対意見 hantai iken', '反対の意見'], ['代案 daian', '代わりの提案'], ['ただ tada', 'ただし、それでも（柔らかい言い方）'],
        ['一方で ippō de', 'その一方で'], ['できかねます dekikanemasu', 'いたしかねます（丁寧な「できない」）'], ['検討します kentō shimasu', '検討します']],
      pitfalls: ['検討します を約束だと受け取ること。日付や質問でフォローしましょう。',
        '柔らかすぎて、反対したことに誰も気づかないこと。必ず代案を入れましょう。',
        '小さな点で目上の人に人前で反対すること。会議の後に個別に話すほうがうまくいく場合もあります。'],
      uses: ['締め切り、スコープの変更、設計の選択に異議を唱えるとき。',
        '提案の打ち合わせの後に、お客様の本当の答えを読み取るとき。'],
      interview: [{ q: '日本の会議で、上司にどう反対しますか？',
        a: '相手の意見を受け止め、ただ や 一方で のようなクッションを使い、事実にもとづいて理由を述べ、代案を出します。そうすれば、議論は誰が正しいかではなく選択肢の話になります。' }]
    },
    'ringi': {
      facts: [['稟議 ringi', '上司の間を回る書面による承認'], ['稟議書 ringisho', '承認を求める書類'], ['起案 kian', '提案書を起案すること'],
        ['承認 shōnin', '承認'], ['差し戻し sashimodoshi', '修正のために戻されること'], ['決裁 kessai', '権限のある人による最終承認']],
      pitfalls: ['自社の稟議が通る前に、お客様に開始日を約束すること。',
        'コストを隠した稟議書を書くこと。承認者に差し戻されます。',
        '会議の翌日にお客様へ返事を迫ること。先方の回付には 1 週間以上かかることもあります。'],
      uses: ['多くの日本企業での購買、契約、採用、新規プロジェクト。',
        'ベンダーはお客様の稟議に合わせて営業の計画を立て、早い段階で稟議について尋ねることがよくあります。'],
      interview: [{ q: '日本のお客様が提案を気に入ったものの、持ち帰って検討します と言いました。次はどうしますか？',
        a: 'お礼を言い、社内承認に役立つ資料（1 枚の要約、費用、リスク）を提供し、決定がいつ頃になりそうか、他に情報が必要な人がいるかを丁寧に尋ねます。' }]
    }
  });
})();
