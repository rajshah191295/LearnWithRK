/* Meetings in Japanese track: Real-world lessons (level 'pro'): a proposal meeting at a client's office,
 * a meeting to report a delay, and the minutes and follow-up after a meeting.
 * Uses the stage kit window.JPMT from core.js (loaded first). Every step paints its full end state.
 * Every Japanese sentence is our own, with a reading and a meaning.
 * All people, companies, prices and dates are fictional examples. CSS: realworld.css (prefix jpmt-).*/
(function () {
  'use strict';
  var K = window.JPMT;
  if (!K) throw new Error('jp-meetings realworld: core.js must load first');
  var jp = K.jp;
  var S = [];
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };

  /* ======================= 1. A proposal meeting at the client ======================= */
  (function () {
    var SETUP = 1200000, MONTHLY = 80000, MONTHS = 12;      /* example prices */
    var YEAR1 = SETUP + MONTHLY * MONTHS;
    if (YEAR1 !== 2160000) throw new Error('client-meeting: price drifted');
    /* the visit: [time, Japanese, reading, English, tone] */
    var TL = [
      ['13:55', '受付', 'uketsuke', '受付', 'gray'],
      ['14:00', '挨拶', 'aisatsu', '挨拶', 'blue'],
      ['14:05', '提案', 'teian', '提案', 'purple'],
      ['14:30', '質疑', 'shitsugi', 'Q&A', 'amber'],
      ['14:50', '次の一歩', 'tsugi no ippo', '次の一歩', 'green']
    ];
    if (TL.length !== 5) throw new Error('client-meeting: timeline drifted');
    var N = K.notes([
      ['h', '# 提案の打ち合わせ teian no uchiawase · お客様先で'],
      ['u', '受付: 14時にお約束をいただいております'],
      ['g', '挨拶: いつもお世話になっております'],
      ['g2', 'お礼: 本日はお時間をいただき、ありがとうございます'],
      ['b0', ''],
      ['p', '# 提案'],
      ['p1', 'ご提案をご説明いたします · 提案を説明する'],
      ['p2', '価格: 初期費用 + 月額、初年度の合計を伝える'],
      ['b1', ''],
      ['q', '# Q&A'],
      ['q1', 'ご質問ありがとうございます · 質問へのお礼'],
      ['q2', '確認のうえ、改めてご連絡いたします · 確認して返事をする'],
      ['b2', ''],
      ['n', '# 次の一歩'],
      ['n1', '社内で検討させていただきます · 社内で検討する'],
      ['n2', '次回の日程を決めさせていただけますか · 次の日程を決めたい'],
      ['b3', ''],
      ['t', '# まとめ'],
      ['t1', '- 次の一歩と日程なしに帰らない']
    ], 'client-meeting');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-r1-st', 150, 6, 500) +
      sc.I('jpmt-r1-tl', 20, 56, '<div class="jpmt-r-tl">' + TL.map(function (t, k) {
        return '<div class="jpmt-r-tk ' + t[4] + '" id="jpmt-r1-k' + k + '"><i></i><b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[3] + '</small></div>';
      }).join('') + '</div>', { w: 760 }) +
      K.fig(sc, 'jpmt-r1-al', 470, 300, 'Alex', '星空システムズ', 'blue') +
      K.fig(sc, 'jpmt-r1-ki', 600, 300, 'Kimura', 'アレックスの上司', 'blue') +
      K.fig(sc, 'jpmt-r1-hi', 80, 300, 'Hirano', 'お客様 · 部長', 'purple') +
      K.fig(sc, 'jpmt-r1-ue', 190, 300, 'Ueda', 'お客様 · IT', 'gray') +
      sc.I('jpmt-r1-tb', 60, 382, '<span>応接室</span>', { w: 640, h: 16, cls: 'jpmt-table' }) +
      K.bub(sc, 'jpmt-r1-bu', 440) +
      sc.I('jpmt-r1-pr', 480, 150, '', { w: 300, cls: 'card purple' }) +
      K.moral(sc, 'jpmt-r1-moral', '次の一歩と日程なしに帰らない');
    var FIGS = 'jpmt-r1-al jpmt-r1-ki jpmt-r1-hi jpmt-r1-ue';
    var BASE = 'jpmt-r1-st jpmt-r1-tl ' + FIGS;
    var tl = function (a, on) {
      TL.forEach(function (t, k) { a.rm('jpmt-r1-k' + k, 'jpmt-on jpmt-done'); if (k < on) a.add('jpmt-r1-k' + k, 'jpmt-done'); else if (k === on) a.add('jpmt-r1-k' + k, 'jpmt-on'); });
    };
    var say = function (a, who, tone, j, r, e) {
      var vendor = who === 'al' || who === 'ki';
      K.speak(a, 'jpmt-r1-bu', vendor ? 30 : 60, 160, vendor ? 'br' : 'bl', tone, jp(j, r, e));
      if (vendor) a.move('jpmt-r1-bu', who === 'ki' ? 300 : 170, 160);
      a.rm(FIGS, 'jpmt-talk'); a.add('jpmt-r1-' + who, 'jpmt-talk');
    };
    var price = function (a, total) {
      a.text('jpmt-r1-pr', '<div class="hd">価格 · 例</div>' +
        '<div class="jpmt-r-pl"><span>初期費用</span><b>' + yen(SETUP) + '</b></div>' +
        '<div class="jpmt-r-pl"><span>月額 × ' + MONTHS + '</span><b>' + yen(MONTHLY * MONTHS) + '</b></div>' +
        (total ? '<div class="jpmt-r-pl jpmt-r-tot"><span>初年度</span><b>' + yen(YEAR1) + '</b></div>' : ''));
    };
    var base = function (a, on) { tl(a, on); K.mood(a, FIGS, null); };
    S.push({
      level: 'pro', id: 'client-meeting', title: 'お客様先での提案の打ち合わせ', pillar: 'お客様', file: 'client-meeting.md',
      tag: 'ベンダーが東京のお客様を訪ね、システムを提案します: 受付、挨拶、提案、質疑応答、そして<b>次の一歩</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'u'), say: 'アレックスと上司は<b>5 分前</b>に到着し、受付で誰といつ約束しているかを伝えます。', run: function (a) {
          base(a, 0);
          a.text('jpmt-r1-st', jp('受付', 'uketsuke', '受付'));
          say(a, 'al', 'blue', '星空システムズのアレックスと申します。平野部長と14時にお約束をいただいております。', 'Hoshizora Shisutemuzu no Arekkusu to mōshimasu. Hirano-buchō to jūyo-ji ni o-yakusoku o itadaite orimasu.', '星空システムズのアレックスです。平野様と午後 2 時にお約束があります。');
          K.paint(a, sc.all, 'jpmt-r1-st jpmt-r1-tl jpmt-r1-al jpmt-r1-ki jpmt-r1-bu');
        }, wait: 4600 },
        { line: N.at('g', 'g2'), say: 'お客様には<b>いつもお世話になっております</b>で始め、時間をもらったことへのお礼を言います。', run: function (a) {
          base(a, 1);
          a.text('jpmt-r1-st', jp('挨拶', 'aisatsu', '挨拶'));
          say(a, 'ki', 'blue', 'いつもお世話になっております。本日はお時間をいただき、ありがとうございます。', 'Itsumo o-sewa ni natte orimasu. Honjitsu wa o-jikan o itadaki, arigatō gozaimasu.', '日頃のお付き合いと、本日のお時間に感謝いたします。');
          a.add('jpmt-r1-ki jpmt-r1-al jpmt-r1-hi jpmt-r1-ue', 'jpmt-bow');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('p1'), say: '上司がアレックスに引き継ぎ、アレックスが発表します。<b>ご提案をご説明いたします</b>は謙譲語で、自分の行為を低めます。', run: function (a) {
          base(a, 2); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('提案', 'teian', '提案'));
          say(a, 'al', 'purple', 'それでは、弊社のご提案をご説明いたします。', 'Sore dewa, heisha no go-teian o go-setsumei itashimasu.', 'それでは、私どもの提案を説明いたします。');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4200 },
        { line: N.at('p2'), say: '価格: 初期費用 ' + yen(SETUP) + '、月額 ' + yen(MONTHLY) + ' 。お客様の代わりに<b>初年度の合計</b>を言います: ' + yen(YEAR1) + '。お客様に暗算させないこと。', run: function (a) {
          base(a, 2); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('費用', 'hiyō', '費用'));
          price(a, true);
          say(a, 'al', 'purple', '初年度の合計は、216万円でございます。', 'Shonendo no gōkei wa, nihyaku-jūroku-man-en de gozaimasu.', '初年度の合計は 216 万円です。');
          a.move('jpmt-r1-bu', 30, 160);
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu jpmt-r1-pr');
        }, wait: 4600 },
        { line: N.at('q1', 'q2'), say: 'IT 担当から難しい質問。確信がなければ推測しないこと: <b>確認のうえ、改めてご連絡いたします</b> (“確認して改めて連絡します”)。', run: function (a) {
          base(a, 3); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('質疑応答', 'shitsugi ōtō', 'Q&A'));
          say(a, 'al', 'amber', 'ご質問ありがとうございます。確認のうえ、改めてご連絡いたします。', 'Go-shitsumon arigatō gozaimasu. Kakunin no ue, aratamete go-renraku itashimasu.', 'ご質問ありがとうございます。確認してから改めてご連絡します。');
          K.mood(a, 'jpmt-r1-ue', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4600 },
        { line: N.at('n1'), say: 'お客様が<b>社内で検討する</b>と言いました。ふつうのことです。先方にも社内の承認（稟議）が必要なのです。断りではありません。', run: function (a) {
          base(a, 4); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('社内検討', 'shanai kentō', '社内検討'));
          say(a, 'hi', 'purple', '内容は分かりました。社内で検討させていただきます。', 'Naiyō wa wakarimashita. Shanai de kentō sasete itadakimasu.', '内容は理解しました。社内で検討します。');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('n2'), say: '帰る前に<b>次の一歩</b>を決めます: 次の打ち合わせの日程と、それまでに送るもの。', run: function (a) {
          base(a, 4); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('次の一歩', 'tsugi no ippo', '次の一歩'));
          say(a, 'ki', 'green', 'よろしければ、次回の日程を決めさせていただけますか。', 'Yoroshikereba, jikai no nittei o kimesasete itadakemasu ka.', '差し支えなければ、次回の打ち合わせの日程を決めてもよいでしょうか？');
          K.mood(a, 'jpmt-r1-hi', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'お辞儀をしてもう一度お礼を言い、<b>その日のうちに</b>お礼のメールを送ります。IT の質問への答えは、準備でき次第すぐに送ります。', run: function (a) {
          base(a, 5);
          a.text('jpmt-r1-st', jp('お礼', 'o-rei', 'お礼'));
          say(a, 'al', 'blue', '本日はありがとうございました。引き続きよろしくお願いいたします。', 'Honjitsu wa arigatō gozaimashita. Hikitsuzuki yoroshiku onegai itashimasu.', '本日はありがとうございました。今後ともよろしくお願いいたします。');
          a.add(FIGS, 'jpmt-bow'); K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('t1'), say: '受付、挨拶、提案、質疑応答、次の一歩。<b>次の一歩と日程なしに帰らない。</b>', run: function (a) {
          base(a, 5); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('提案の打ち合わせ', 'teian no uchiawase', '提案の打ち合わせ'));
          K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Reporting a delay ======================= */
  (function () {
    var CASES = 120, FAILED = 6;
    var PASS = Math.round((CASES - FAILED) / CASES * 100);
    var SLIP = 3;                                          /* working days */
    if (PASS !== 95 || SLIP !== 3) throw new Error('delay-report: data drifted');
    /* the five blocks: [Japanese, reading, English, tone, sentence, reading, meaning] */
    var BL = [
      ['お詫び', 'o-wabi', 'お詫び', 'red',
        'このたびはご迷惑をおかけし、誠に申し訳ございません。', 'Kono tabi wa go-meiwaku o okake shi, makoto ni mōshiwake gozaimasen.', 'このたびはご迷惑をおかけして、心よりお詫び申し上げます。'],
      ['事実', 'jijitsu', '事実', 'blue',
        'テスト' + CASES + '件のうち' + FAILED + '件で不具合が見つかりました。', 'Tesuto hyaku-nijukken no uchi rokken de fuguai ga mitsukarimashita.', '不具合が見つかったテストは ' + FAILED + ' / ' + CASES + ' 件です。'],
      ['原因', 'gen’in', '原因', 'purple',
        '原因は、データ移行の確認が不十分だったことです。', 'Gen’in wa, dēta ikō no kakunin ga fujūbun datta koto desu.', '原因は、データ移行の確認不足でした。'],
      ['対策', 'taisaku', '修正 + 再発防止', 'amber',
        '修正に' + SLIP + '営業日いただき、確認手順を追加いたします。', 'Shūsei ni san-eigyōbi itadaki, kakunin tejun o tsuika itashimasu.', '修正に ' + SLIP + ' 営業日かかります。確認の手順も追加します。'],
      ['今後', 'kongo', '今後', 'green',
        '進捗は毎日、夕方にご報告いたします。', 'Shinchoku wa mainichi, yūgata ni go-hōkoku itashimasu.', '毎日夕方に進捗を報告します。']
    ];
    if (BL.length !== 5) throw new Error('delay-report: blocks drifted');
    var N = K.notes([
      ['h', '# 遅延の報告 chien no hōkoku · お客様への悪い知らせ'],
      ['b0', ''],
      ['o', '# 順番'],
      ['o1', '1. お詫び · まず一度、心から謝る'],
      ['o2', '2. 事実 · 数字で。言い訳はしない'],
      ['o3', '3. 原因 · はっきりした原因を一つ'],
      ['o4', '4. 対策 · 修正と再発防止策'],
      ['o5', '5. 今後 · これからどう報告するか'],
      ['b1', ''],
      ['x', '# 避けること'],
      ['x1', '- 個人や他のベンダーを責める'],
      ['x2', '- 守れない日付を約束する'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- 早く、正直に、計画とともに']
    ], 'delay-report');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-r2-st', 150, 6, 500) +
      BL.map(function (b, k) {
        return sc.I('jpmt-r2-b' + k, 20 + k * 154, 56, '<div class="jpmt-k">' + (k + 1) + '</div>' + jp(b[0], b[1], b[2]), { w: 142, cls: 'card gray jpmt-r-blk' });
      }).join('') +
      sc.I('jpmt-r2-ts', 20, 150, '', { w: 300, cls: 'card blue' }) +
      sc.I('jpmt-r2-sch', 340, 150, '', { w: 440, cls: 'card amber' }) +
      K.fig(sc, 'jpmt-r2-al', 470, 320, 'Alex', 'ベンダー側 PM', 'blue') +
      K.fig(sc, 'jpmt-r2-ki', 590, 320, 'Kimura', '上司', 'blue') +
      K.fig(sc, 'jpmt-r2-hi', 110, 320, 'Hirano', 'お客様 · 部長', 'purple') +
      K.bub(sc, 'jpmt-r2-bu', 470) +
      sc.I('jpmt-r2-av', 20, 150, '', { w: 760, cls: 'card red' }) +
      K.moral(sc, 'jpmt-r2-moral', '早く、正直に、計画とともに');
    var FIGS = 'jpmt-r2-al jpmt-r2-ki jpmt-r2-hi';
    var BLOCKS = BL.map(function (b, k) { return 'jpmt-r2-b' + k; }).join(' ');
    var BASE = 'jpmt-r2-st ' + BLOCKS + ' ' + FIGS;
    var blocks = function (a, on) {
      BL.forEach(function (b, k) { a.rm('jpmt-r2-b' + k, 'jpmt-on'); K.tone(a, 'jpmt-r2-b' + k, k <= on ? b[3] : 'gray'); if (k === on) a.add('jpmt-r2-b' + k, 'jpmt-on'); });
    };
    var tests = function (a) {
      var cells = '';
      for (var i = 0; i < CASES; i++) cells += '<i class="' + (i % 20 === 7 ? 'bad' : '') + '"></i>';
      if ((cells.match(/class="bad"/g) || []).length !== FAILED) throw new Error('delay-report: test grid');
      a.text('jpmt-r2-ts', '<div class="hd">テスト: ' + (CASES - FAILED) + ' / ' + CASES + ' 合格 (' + PASS + '%)</div><div class="jpmt-r-grid">' + cells + '</div>');
    };
    var sched = function (a, moved) {
      a.text('jpmt-r2-sch', '<div class="hd">リリース · 営業日</div><div class="jpmt-r-days">' +
        [1, 2, 3, 4, 5, 6, 7, 8].map(function (d) {
          var c = d === 5 ? (moved ? 'old' : 'rel') : (moved && d === 5 + SLIP ? 'rel' : (moved && d > 5 && d < 5 + SLIP ? 'fix' : ''));
          return '<span class="' + c + '">' + d + '</span>';
        }).join('') + '</div><div class="jpmt-sm">' + (moved ? 'リリース日: 5 → ' + (5 + SLIP) + ' (+' + SLIP + ')' : 'リリース予定: 5 日目') + '</div>');
    };
    var block = function (k, extra) {
      return function (a) {
        var b = BL[k];
        blocks(a, k);
        a.text('jpmt-r2-st', jp(b[0], b[1], b[2]));
        K.speak(a, 'jpmt-r2-bu', 300, 252, 'br', b[3], jp(b[4], b[5], b[6]));
        a.rm(FIGS, 'jpmt-talk'); a.add(k === 0 ? 'jpmt-r2-ki' : 'jpmt-r2-al', 'jpmt-talk');
        K.mood(a, FIGS, null); K.flag(a, 'jpmt-r2-ki jpmt-r2-al', 'jpmt-bow', k === 0);
        if (k === 1) tests(a);
        sched(a, k >= 3);
        K.paint(a, sc.all, BASE + ' jpmt-r2-bu ' + (extra || ''));
      };
    };
    S.push({
      level: 'pro', id: 'delay-report', title: 'お客様に遅延を報告する', pillar: '悪い知らせ', file: 'delay-report.md',
      tag: 'リリースが遅れることをお客様に伝えます: <b>お詫び</b>、<b>事実</b>、<b>原因</b>、<b>対策</b>、<b>今後</b>。早く、正直に、計画とともに。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'リリースの 2 日前、テストで不具合が見つかりました。アレックスと上司は、来週のメールではなく<b>今日の打ち合わせ</b>をお願いします。悪い知らせは早く。', run: function (a) {
          blocks(a, -1);
          a.text('jpmt-r2-st', jp('悪い知らせ', 'warui shirase', '悪い知らせ'));
          tests(a); sched(a, false);
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk jpmt-bow'); K.mood(a, 'jpmt-r2-al', 'sad');
          K.paint(a, sc.all, BASE + ' jpmt-r2-ts jpmt-r2-sch');
        }, wait: 4200 },
        { line: N.at('o', 'o1', 'o2', 'o3', 'o4', 'o5'), say: '決まった順番の 5 つのブロック: <b>お詫び、事実、原因、対策、今後</b>。この順番が会議を落ち着かせます。', run: function (a) {
          blocks(a, 4);
          a.text('jpmt-r2-st', jp('五つの順番', 'itsutsu no junban', '五つの順番'));
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk jpmt-bow');
          K.paint(a, sc.all, BASE);
          BL.forEach(function (b, k) { a.later(200 + k * 300, function () { a.flash('jpmt-r2-b' + k); }); });
        }, wait: 4200 },
        { line: N.at('o1'), say: 'まず<b>お詫び</b>を、上の立場の人から、お辞儀とともに。一度、心を込めて。何度も繰り返すと空々しく聞こえます。', run: block(0), wait: 4400 },
        { line: N.at('o2'), say: '数字で<b>事実</b>を: ' + FAILED + ' / ' + CASES + ' 件のテストが失敗、つまり合格率は ' + PASS + '%。このブロックでは言い訳をしません。', run: block(1, 'jpmt-r2-ts'), wait: 4400 },
        { line: N.at('o3', 'x1'), say: '<b>原因</b>: はっきりした理由を一つ、自分のチームのものとして。お客様の前で個人や他のベンダーを責めてはいけません。', run: block(2), wait: 4400 },
        { line: N.at('o4'), say: '<b>対策</b>: ' + SLIP + ' 営業日。リリースは 5 日目から ' + (5 + SLIP) + '日目に移ります。<b>再発防止策</b> (saihatsu bōshi-saku)、つまり二度と起きないための方法も加えます。', run: block(3, 'jpmt-r2-sch'), wait: 4600 },
        { line: N.at('o5'), say: '<b>今後</b>: 進捗をどう伝えるかを示します。定期的な報告が信頼を取り戻します。', run: block(4, 'jpmt-r2-sch'), wait: 4200 },
        { line: N.at('x', 'x1', 'x2'), say: '二つの落とし穴: 誰かを<b>責める</b>こと、そして会議を終わらせたいがために<b>守れない</b>日付を約束すること。二度目の遅延はずっと大きなダメージになります。', run: function (a) {
          blocks(a, 4);
          a.text('jpmt-r2-st', jp('避けること', 'sakeru koto', '避けること'));
          a.text('jpmt-r2-av', '<div class="hd">避けること</div>' +
            '<div class="jpmt-row red"><b>✗</b><span>' + jp('担当者のミスです。', 'Tantōsha no misu desu.', '「担当者のミスです。」') + '</span></div>' +
            '<div class="jpmt-row red"><b>✗</b><span>' + jp('明日には必ず直します。', 'Ashita ni wa kanarazu naoshimasu.', '「明日には必ず直します。」（確信がないのに）') + '</span></div>');
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk jpmt-bow');
          K.paint(a, sc.all, BASE + ' jpmt-r2-av');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'お客様は喜んではいませんが、状況と計画ははっきり分かりました。<b>早く、正直に、計画とともに</b>。', run: function (a) {
          blocks(a, 4);
          a.text('jpmt-r2-st', jp('遅延の報告', 'chien no hōkoku', '遅延の報告'));
          K.speak(a, 'jpmt-r2-bu', 60, 252, 'bl', 'purple', jp('事情は分かりました。毎日の報告をお願いします。', '事情は分かりました。毎日報告してください。', 'I understand the situation. Please report every day.'));
          a.rm(FIGS, 'jpmt-talk jpmt-bow'); a.add('jpmt-r2-hi', 'jpmt-talk'); K.mood(a, FIGS, null);
          sched(a, true);
          K.paint(a, sc.all, BASE + ' jpmt-r2-bu jpmt-r2-sch jpmt-r2-moral');
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 3. Minutes and follow-up ======================= */
  (function () {
    var D = new Date(2026, 0, 15);                          /* the meeting date: Thursday 15 January 2026 */
    var WD = '日月火水木金土'.charAt(D.getDay());
    if (D.getDay() !== 4 || WD !== '木') throw new Error('minutes-followup: weekday drifted');
    var DATE = '2026年1月15日（' + WD + '）14:00〜15:00';
    /* minutes fields: [label jp, label en, value] */
    var FL = [
      ['日時', '日時', DATE],
      ['出席者', '出席者', 'ミナト物流 平野様・上田様 / 星空システムズ 木村・アレックス'],
      ['議題', '議題', 'システム刷新のご提案'],
      ['決定事項', '決定事項', '次回 1/22 に詳細見積を提示'],
      ['宿題', '宿題', 'アレックス: セキュリティ資料 (1/19まで)']
    ];
    if (FL.length !== 5) throw new Error('minutes-followup: fields drifted');
    var N = K.notes([
      ['h', '# 議事録 gijiroku · その日のうちに送る'],
      ['f', '項目: 日時 · 出席者 · 議題 · 決定事項 · 宿題'],
      ['f1', 'お客様を先に様を付けて、自社は様なしで'],
      ['b0', ''],
      ['m', '# メール'],
      ['m1', '件名: 【議事録】1/15 システム刷新のお打ち合わせ'],
      ['m2', '本日はお忙しいところ、ありがとうございました'],
      ['m3', '本日の議事録をお送りいたします'],
      ['m4', '相違がございましたら、ご指摘いただけますと幸いです'],
      ['b1', ''],
      ['t', '# まとめ'],
      ['t1', '- その日のうちに、短く、決定事項と宿題をはっきり']
    ], 'minutes-followup');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-r3-st', 150, 6, 500) +
      sc.I('jpmt-r3-nt', 20, 56, '<div class="hd">アレックスのメモ</div>' +
        '<div class="jpmt-r-scr">平野、上田、木村、自分<br>提案は概ね OK<br>IT: セキュリティは？<br>次回 22 日、詳細見積<br>自分: セキュリティ資料 19 日まで</div>', { w: 230, cls: 'card gray' }) +
      sc.I('jpmt-r3-doc', 270, 56, '<div class="hd">議事録</div>' + FL.map(function (f, k) {
        return '<div class="jpmt-r-fl" id="jpmt-r3-f' + k + '"><b>' + f[0] + '<small>' + f[1] + '</small></b><span id="jpmt-r3-v' + k + '"></span></div>';
      }).join(''), { w: 510, cls: 'card amber' }) +
      sc.I('jpmt-r3-ml', 20, 56, '', { w: 760, cls: 'card blue jpmt-r-mail' }) +
      sc.I('jpmt-r3-ck', 270, 330, '', { w: 510, cls: 'jpmt-tag green' }) +
      K.moral(sc, 'jpmt-r3-moral', 'その日のうちに、短く、決定事項と宿題をはっきり');
    var fill = function (a, n) {
      FL.forEach(function (f, k) { a.text('jpmt-r3-v' + k, k < n ? f[2] : ''); a.rm('jpmt-r3-f' + k, 'jpmt-on'); if (k === n - 1) a.add('jpmt-r3-f' + k, 'jpmt-on'); });
    };
    var MAIL = [
      ['m1', '件名：【議事録】1/15 システム刷新のお打ち合わせ', '件名: 【議事録】1/15 システム刷新の打ち合わせ'],
      ['b', 'ミナト物流株式会社　平野様', '宛先: ミナト物流 平野様'],
      ['m2', '本日はお忙しいところ、お時間をいただきありがとうございました。', 'お忙しい中、本日はお時間をいただきありがとうございました。'],
      ['m3', '本日の議事録をお送りいたします。', '本日の議事録をお送りします。'],
      ['m4', '内容に相違がございましたら、ご指摘いただけますと幸いです。', '認識と違う点があれば、お知らせください。']
    ];
    var mail = function (a, n) {
      a.text('jpmt-r3-ml', '<div class="hd">メール · 星空システムズ アレックス</div>' + MAIL.slice(0, n).map(function (m, k) {
        return '<div class="jpmt-row' + (k === n - 1 ? ' jpmt-on blue' : '') + '"><span>' + jp(m[1], '', m[2]) + '</span></div>';
      }).join(''));
    };
    var DOC = 'jpmt-r3-st jpmt-r3-nt jpmt-r3-doc';
    var stepFill = function (n, say) {
      return { line: N.at('f', 'f1'), say: say, run: function (a) {
        fill(a, n);
        a.text('jpmt-r3-st', jp(FL[n - 1][0], '', FL[n - 1][1]));
        K.paint(a, sc.all, DOC);
      }, wait: 4000 };
    };
    S.push({
      level: 'pro', id: 'minutes-followup', title: '会議の後の議事録とフォロー', pillar: 'フォロー', file: 'minutes-followup.md',
      tag: 'ラフなメモを<b>議事録</b>にまとめ、<b>その日のうちに</b>短く丁寧なメールでお客様に送りましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'オフィスに戻ったアレックスの手元にはラフなメモがあります。日本では議事録 (<b>議事録</b>, gijiroku) は<b>その日のうちに</b>送るのがふつうで、ベンダーが書くことも多いです。', run: function (a) {
          fill(a, 0);
          a.text('jpmt-r3-st', jp('議事録', 'gijiroku', '議事録'));
          K.paint(a, sc.all, DOC);
        }, wait: 4000 },
        stepFill(1, '<b>日時</b>: 日付、曜日、時刻: ' + DATE),
        stepFill(2, '<b>出席者</b>: お客様側を先に、様 (sama) を付けて。自社側は後に、敬称なしで。'),
        stepFill(4, '<b>議題</b>と<b>決定事項</b>: 何を話し、何が決まったか。それぞれ 1 行で。'),
        stepFill(5, '<b>宿題</b>: 担当者と期限付きのアクション。最もよく読まれる行です。'),
        { line: N.at('m', 'm1'), say: '次はメールです。件名は<b>【議事録】</b>、日付、会議名で始めます。後で探しやすくなります。', run: function (a) {
          mail(a, 2);
          a.text('jpmt-r3-st', jp('メール', 'mēru', 'メール'));
          K.paint(a, sc.all, 'jpmt-r3-st jpmt-r3-ml');
        }, wait: 4200 },
        { line: N.at('m2', 'm3'), say: '時間へのお礼を言い、次の 1 行: <b>本日の議事録をお送りいたします</b> (“本日の議事録を送ります”)。', run: function (a) {
          mail(a, 4);
          a.text('jpmt-r3-st', jp('メール', 'mēru', 'メール'));
          K.paint(a, sc.all, 'jpmt-r3-st jpmt-r3-ml');
        }, wait: 4200 },
        { line: N.at('m4'), say: '訂正をお願いして締めます: <b>相違がございましたら、ご指摘いただけますと幸いです</b>。共有された議事録は共通の記録になります。', run: function (a) {
          mail(a, 5);
          a.text('jpmt-r3-st', jp('メール', 'mēru', 'メール'));
          K.paint(a, sc.all, 'jpmt-r3-st jpmt-r3-ml');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'その日の 17:30 に送信。<b>その日のうちに、短く、決定事項と宿題をはっきり。</b>', run: function (a) {
          fill(a, FL.length);
          a.rm('jpmt-r3-f' + (FL.length - 1), 'jpmt-on');
          a.text('jpmt-r3-st', jp('送信済み', 'sōshin-zumi', '送信済み'));
          a.text('jpmt-r3-ck', '✓ 17:30 送信 · 当日');
          K.paint(a, sc.all, DOC + ' jpmt-r3-ck jpmt-r3-moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-meeting': {
      facts: [['打ち合わせ uchiawase', '実務的な打ち合わせ。お客様とのものが多い'], ['弊社 heisha', '私どもの会社（へりくだった言い方）'], ['御社 onsha', 'あなたの会社（話し言葉、丁寧）'],
        ['お世話になっております', 'お客様や取引先への定番の挨拶'], ['社内で検討します', '社内で検討します'], ['応接室 ōsetsushitsu', '来客用の応接・会議室']],
      pitfalls: ['遅刻、またはかなり早く着くこと。5 分前くらいがふつうの目安です。',
        '自信があるように見せようとして、技術的な答えを推測で言うこと。確認して返事をすると伝えましょう。',
        '「また連絡します」だけで、次の一歩の日程を決めずに帰ること。'],
      uses: ['日本の IT ベンダーやコンサルティング会社の営業・提案の打ち合わせ。',
        'オンラインでも同じ流れです: 受付の代わりに、全員の音声と画面が問題ないかを確認します。'],
      interview: [{ q: '提案の後、日本のお客様が 社内で検討させていただきます と言いました。次はどうしますか？',
        a: 'お礼を言い、社内検討に役立つものを提供し、帰る前に次の連絡の日程を決め、その日のうちにお礼のメールと約束した回答を送ります。' }]
    },
    'delay-report': {
      facts: [['遅延 chien', '遅れ'], ['お詫び o-wabi', '謝罪'], ['不具合 fuguai', '欠陥、正しく動かないこと'],
        ['原因 gen’in', '原因'], ['再発防止策 saihatsu bōshi-saku', '同じことが再び起きないための対策'], ['営業日 eigyōbi', '営業日（会社が営業している日）']],
      pitfalls: ['修正が終わるまでお客様に伝えないこと。',
        '事実も計画もなしに何度も謝ること。',
        '個人を原因として名指しすること。原因はチームのものです。'],
      uses: ['IT プロジェクトの遅延、障害、不具合。書面の 障害報告書 にも同じ 5 つのブロックが出てきます。',
        '自分の上司への社内エスカレーションも同じ順番です。'],
      interview: [{ q: 'リリースが 3 日遅れます。日本のお客様にどう伝えますか？',
        a: 'すぐに打ち合わせをお願いし、お詫びは一度、数字を示し、はっきりした原因を一つ、修正と新しい日付と再発防止策を伝え、完了まで進捗をどう報告するかを示します。' }]
    },
    'minutes-followup': {
      facts: [['議事録 gijiroku', '会議の記録'], ['出席者 shussekisha', '会議に出席した人'], ['相違 sōi', '違い、食い違い'],
        ['ご指摘 go-shiteki', '指摘すること（丁寧）'], ['幸いです saiwai desu', 'ありがたく思います'], ['【 】', 'メールの件名にタグを付けるのによく使われる括弧']],
      pitfalls: ['何日も経ってから議事録を送ること。記憶が食い違ってしまいます。',
        '逐語録を書くこと。決定事項、宿題、要点だけにしましょう。',
        '自社側を先に書くこと、または自社の同僚に 様 を付けること。'],
      uses: ['お客様との会議、社内のステアリング会議、ベンダーレビュー。',
        '送った議事録は、後で皆が立ち返る記録になることが多いので、正確な議事録は双方を守ります。'],
      interview: [{ q: 'お客様との会議の議事録を、なぜベンダーが書くことが多いのですか？',
        a: '気配りを示せるうえ、議事録を書く人が決定事項と宿題の共有記録を形づくるからです。その日のうちに送り、訂正をお願いすることで、双方の認識がそろいます。' }]
    }
  });
})();
