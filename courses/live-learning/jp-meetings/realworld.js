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
      ['13:55', '受付', 'uketsuke', 'reception', 'gray'],
      ['14:00', '挨拶', 'aisatsu', 'greetings', 'blue'],
      ['14:05', '提案', 'teian', 'proposal', 'purple'],
      ['14:30', '質疑', 'shitsugi', 'Q&A', 'amber'],
      ['14:50', '次の一歩', 'tsugi no ippo', 'next step', 'green']
    ];
    if (TL.length !== 5) throw new Error('client-meeting: timeline drifted');
    var N = K.notes([
      ['h', '# 提案の打ち合わせ teian no uchiawase · at the client'],
      ['u', 'Reception: 14時にお約束をいただいております'],
      ['g', 'Greeting: いつもお世話になっております'],
      ['g2', 'Thanks: 本日はお時間をいただき、ありがとうございます'],
      ['b0', ''],
      ['p', '# Proposal'],
      ['p1', 'ご提案をご説明いたします · let me explain our proposal'],
      ['p2', 'Prices: initial + monthly, say the first-year total'],
      ['b1', ''],
      ['q', '# Q&A'],
      ['q1', 'ご質問ありがとうございます · thank you for the question'],
      ['q2', '確認のうえ、改めてご連絡いたします · I will check and get back to you'],
      ['b2', ''],
      ['n', '# Next step'],
      ['n1', '社内で検討させていただきます · we will consider it internally'],
      ['n2', '次回の日程を決めさせていただけますか · may we set the next date?'],
      ['b3', ''],
      ['t', '# Takeaway'],
      ['t1', '- Never leave without a next step and a date']
    ], 'client-meeting');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-r1-st', 150, 6, 500) +
      sc.I('jpmt-r1-tl', 20, 56, '<div class="jpmt-r-tl">' + TL.map(function (t, k) {
        return '<div class="jpmt-r-tk ' + t[4] + '" id="jpmt-r1-k' + k + '"><i></i><b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[3] + '</small></div>';
      }).join('') + '</div>', { w: 760 }) +
      K.fig(sc, 'jpmt-r1-al', 470, 300, 'Alex', 'Hoshizora Systems', 'blue') +
      K.fig(sc, 'jpmt-r1-ki', 600, 300, 'Kimura', 'Alex’s manager', 'blue') +
      K.fig(sc, 'jpmt-r1-hi', 80, 300, 'Hirano', 'client · 部長', 'purple') +
      K.fig(sc, 'jpmt-r1-ue', 190, 300, 'Ueda', 'client · IT', 'gray') +
      sc.I('jpmt-r1-tb', 60, 382, '<span>応接室 · client meeting room</span>', { w: 640, h: 16, cls: 'jpmt-table' }) +
      K.bub(sc, 'jpmt-r1-bu', 440) +
      sc.I('jpmt-r1-pr', 480, 150, '', { w: 300, cls: 'card purple' }) +
      K.moral(sc, 'jpmt-r1-moral', 'Never leave without a next step and a date');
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
      a.text('jpmt-r1-pr', '<div class="hd">price · example</div>' +
        '<div class="jpmt-r-pl"><span>初期費用 setup</span><b>' + yen(SETUP) + '</b></div>' +
        '<div class="jpmt-r-pl"><span>月額 monthly × ' + MONTHS + '</span><b>' + yen(MONTHLY * MONTHS) + '</b></div>' +
        (total ? '<div class="jpmt-r-pl jpmt-r-tot"><span>初年度 first year</span><b>' + yen(YEAR1) + '</b></div>' : ''));
    };
    var base = function (a, on) { tl(a, on); K.mood(a, FIGS, null); };
    S.push({
      level: 'pro', id: 'client-meeting', title: 'A Proposal Meeting at the Client', pillar: 'Client', file: 'client-meeting.md',
      tag: 'A vendor visits a client in Tokyo to propose a system: reception, greetings, the proposal, Q&amp;A, and the <b>next step</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'u'), say: 'Alex and his manager arrive <b>five minutes early</b> and tell reception who they are meeting and when.', run: function (a) {
          base(a, 0);
          a.text('jpmt-r1-st', jp('受付', 'uketsuke', 'reception'));
          say(a, 'al', 'blue', '星空システムズのアレックスと申します。平野部長と14時にお約束をいただいております。', 'Hoshizora Shisutemuzu no Arekkusu to mōshimasu. Hirano-buchō to jūyo-ji ni o-yakusoku o itadaite orimasu.', 'I am Alex from Hoshizora Systems. We have a 2 p.m. appointment with Mr Hirano.');
          K.paint(a, sc.all, 'jpmt-r1-st jpmt-r1-tl jpmt-r1-al jpmt-r1-ki jpmt-r1-bu');
        }, wait: 4600 },
        { line: N.at('g', 'g2'), say: 'With clients, open with <b>いつもお世話になっております</b>, then thank them for their time.', run: function (a) {
          base(a, 1);
          a.text('jpmt-r1-st', jp('挨拶', 'aisatsu', 'greetings'));
          say(a, 'ki', 'blue', 'いつもお世話になっております。本日はお時間をいただき、ありがとうございます。', 'Itsumo o-sewa ni natte orimasu. Honjitsu wa o-jikan o itadaki, arigatō gozaimasu.', 'Thank you for your continued support, and for your time today.');
          a.add('jpmt-r1-ki jpmt-r1-al jpmt-r1-hi jpmt-r1-ue', 'jpmt-bow');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('p1'), say: 'The manager hands over to Alex, who presents. <b>ご提案をご説明いたします</b> is humble: it lowers your own action.', run: function (a) {
          base(a, 2); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('提案', 'teian', 'proposal'));
          say(a, 'al', 'purple', 'それでは、弊社のご提案をご説明いたします。', 'Sore dewa, heisha no go-teian o go-setsumei itashimasu.', 'Now, let me explain our proposal.');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4200 },
        { line: N.at('p2'), say: 'Prices: setup ' + yen(SETUP) + ' and ' + yen(MONTHLY) + ' a month. Say the <b>first-year total</b> for them: ' + yen(YEAR1) + '. No mental maths for the client.', run: function (a) {
          base(a, 2); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('費用', 'hiyō', 'cost'));
          price(a, true);
          say(a, 'al', 'purple', '初年度の合計は、216万円でございます。', 'Shonendo no gōkei wa, nihyaku-jūroku-man-en de gozaimasu.', 'The first-year total is 2.16 million yen.');
          a.move('jpmt-r1-bu', 30, 160);
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu jpmt-r1-pr');
        }, wait: 4600 },
        { line: N.at('q1', 'q2'), say: 'A hard question from IT. If you are not sure, do not guess: <b>確認のうえ、改めてご連絡いたします</b> (“I will check and get back to you”).', run: function (a) {
          base(a, 3); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('質疑応答', 'shitsugi ōtō', 'Q&A'));
          say(a, 'al', 'amber', 'ご質問ありがとうございます。確認のうえ、改めてご連絡いたします。', 'Go-shitsumon arigatō gozaimasu. Kakunin no ue, aratamete go-renraku itashimasu.', 'Thank you for the question. I will check and get back to you.');
          K.mood(a, 'jpmt-r1-ue', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4600 },
        { line: N.at('n1'), say: 'The client says they will <b>consider it internally</b>. That is normal: they need their own approval (稟議). It is not a no.', run: function (a) {
          base(a, 4); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('社内検討', 'shanai kentō', 'internal review'));
          say(a, 'hi', 'purple', '内容は分かりました。社内で検討させていただきます。', 'Naiyō wa wakarimashita. Shanai de kentō sasete itadakimasu.', 'We understand the content. We will consider it internally.');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('n2'), say: 'Before leaving, fix the <b>next step</b>: a date for the next meeting, and what you will send before then.', run: function (a) {
          base(a, 4); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('次の一歩', 'tsugi no ippo', 'next step'));
          say(a, 'ki', 'green', 'よろしければ、次回の日程を決めさせていただけますか。', 'Yoroshikereba, jikai no nittei o kimesasete itadakemasu ka.', 'If it suits you, may we set the date for the next meeting?');
          K.mood(a, 'jpmt-r1-hi', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'They bow, thank the client again, and send a thank-you email <b>the same day</b>, with the answer to the IT question as soon as it is ready.', run: function (a) {
          base(a, 5);
          a.text('jpmt-r1-st', jp('お礼', 'o-rei', 'thanks'));
          say(a, 'al', 'blue', '本日はありがとうございました。引き続きよろしくお願いいたします。', 'Honjitsu wa arigatō gozaimashita. Hikitsuzuki yoroshiku onegai itashimasu.', 'Thank you for today. We look forward to continuing to work with you.');
          a.add(FIGS, 'jpmt-bow'); K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-r1-bu');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'Reception, greetings, proposal, Q&amp;A, next step. <b>Never leave without a next step and a date.</b>', run: function (a) {
          base(a, 5); a.rm(FIGS, 'jpmt-bow');
          a.text('jpmt-r1-st', jp('提案の打ち合わせ', 'teian no uchiawase', 'proposal meeting'));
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
      ['お詫び', 'o-wabi', 'apology', 'red',
        'このたびはご迷惑をおかけし、誠に申し訳ございません。', 'Kono tabi wa go-meiwaku o okake shi, makoto ni mōshiwake gozaimasen.', 'We sincerely apologise for the trouble this causes you.'],
      ['事実', 'jijitsu', 'facts', 'blue',
        'テスト' + CASES + '件のうち' + FAILED + '件で不具合が見つかりました。', 'Tesuto hyaku-nijukken no uchi rokken de fuguai ga mitsukarimashita.', 'Defects were found in ' + FAILED + ' of ' + CASES + ' test cases.'],
      ['原因', 'gen’in', 'cause', 'purple',
        '原因は、データ移行の確認が不十分だったことです。', 'Gen’in wa, dēta ikō no kakunin ga fujūbun datta koto desu.', 'The cause was not enough checking of the data migration.'],
      ['対策', 'taisaku', 'fix + prevention', 'amber',
        '修正に' + SLIP + '営業日いただき、確認手順を追加いたします。', 'Shūsei ni san-eigyōbi itadaki, kakunin tejun o tsuika itashimasu.', 'We need ' + SLIP + ' working days to fix it, and we will add a check step.'],
      ['今後', 'kongo', 'from now', 'green',
        '進捗は毎日、夕方にご報告いたします。', 'Shinchoku wa mainichi, yūgata ni go-hōkoku itashimasu.', 'We will report progress every evening.']
    ];
    if (BL.length !== 5) throw new Error('delay-report: blocks drifted');
    var N = K.notes([
      ['h', '# 遅延の報告 chien no hōkoku · bad news to a client'],
      ['b0', ''],
      ['o', '# Order'],
      ['o1', '1. お詫び · apologise first, once, sincerely'],
      ['o2', '2. 事実 · numbers, no excuses'],
      ['o3', '3. 原因 · one clear cause'],
      ['o4', '4. 対策 · the fix and 再発防止策 (prevention)'],
      ['o5', '5. 今後 · how you will report from now'],
      ['b1', ''],
      ['x', '# Avoid'],
      ['x1', '- Blaming a person or another vendor'],
      ['x2', '- Promising a date you cannot keep'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- Early, honest, with a plan']
    ], 'delay-report');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-r2-st', 150, 6, 500) +
      BL.map(function (b, k) {
        return sc.I('jpmt-r2-b' + k, 20 + k * 154, 56, '<div class="jpmt-k">' + (k + 1) + '</div>' + jp(b[0], b[1], b[2]), { w: 142, cls: 'card gray jpmt-r-blk' });
      }).join('') +
      sc.I('jpmt-r2-ts', 20, 150, '', { w: 300, cls: 'card blue' }) +
      sc.I('jpmt-r2-sch', 340, 150, '', { w: 440, cls: 'card amber' }) +
      K.fig(sc, 'jpmt-r2-al', 470, 320, 'Alex', 'vendor PM', 'blue') +
      K.fig(sc, 'jpmt-r2-ki', 590, 320, 'Kimura', 'manager', 'blue') +
      K.fig(sc, 'jpmt-r2-hi', 110, 320, 'Hirano', 'client · 部長', 'purple') +
      K.bub(sc, 'jpmt-r2-bu', 470) +
      sc.I('jpmt-r2-av', 20, 150, '', { w: 760, cls: 'card red' }) +
      K.moral(sc, 'jpmt-r2-moral', 'Early, honest, with a plan');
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
      a.text('jpmt-r2-ts', '<div class="hd">tests: ' + (CASES - FAILED) + ' / ' + CASES + ' pass (' + PASS + '%)</div><div class="jpmt-r-grid">' + cells + '</div>');
    };
    var sched = function (a, moved) {
      a.text('jpmt-r2-sch', '<div class="hd">release · working days</div><div class="jpmt-r-days">' +
        [1, 2, 3, 4, 5, 6, 7, 8].map(function (d) {
          var c = d === 5 ? (moved ? 'old' : 'rel') : (moved && d === 5 + SLIP ? 'rel' : (moved && d > 5 && d < 5 + SLIP ? 'fix' : ''));
          return '<span class="' + c + '">' + d + '</span>';
        }).join('') + '</div><div class="jpmt-sm">' + (moved ? 'release: day 5 → day ' + (5 + SLIP) + ' (+' + SLIP + ')' : 'release planned: day 5') + '</div>');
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
      level: 'pro', id: 'delay-report', title: 'Reporting a Delay to a Client', pillar: 'Bad news', file: 'delay-report.md',
      tag: 'Tell a client the release will slip: <b>apology</b>, <b>facts</b>, <b>cause</b>, <b>fix</b>, <b>from now</b>. Early, honest, with a plan.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Testing found defects two days before release. Alex and his manager ask for a <b>meeting today</b>, not an email next week. Bad news early.', run: function (a) {
          blocks(a, -1);
          a.text('jpmt-r2-st', jp('悪い知らせ', 'warui shirase', 'bad news'));
          tests(a); sched(a, false);
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk jpmt-bow'); K.mood(a, 'jpmt-r2-al', 'sad');
          K.paint(a, sc.all, BASE + ' jpmt-r2-ts jpmt-r2-sch');
        }, wait: 4200 },
        { line: N.at('o', 'o1', 'o2', 'o3', 'o4', 'o5'), say: 'Five blocks in a fixed order: <b>apology, facts, cause, fix, from now</b>. The order keeps the meeting calm.', run: function (a) {
          blocks(a, 4);
          a.text('jpmt-r2-st', jp('五つの順番', 'itsutsu no junban', 'five blocks'));
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk jpmt-bow');
          K.paint(a, sc.all, BASE);
          BL.forEach(function (b, k) { a.later(200 + k * 300, function () { a.flash('jpmt-r2-b' + k); }); });
        }, wait: 4200 },
        { line: N.at('o1'), say: '<b>Apology</b> first, from the senior person, with a bow. Once and sincerely; repeating it again and again sounds empty.', run: block(0), wait: 4400 },
        { line: N.at('o2'), say: '<b>Facts</b> with numbers: ' + FAILED + ' of ' + CASES + ' tests failed, so ' + PASS + '% pass. No excuses in this block.', run: block(1, 'jpmt-r2-ts'), wait: 4400 },
        { line: N.at('o3', 'x1'), say: '<b>Cause</b>: one clear reason, owned by your team. Never blame a person or another vendor in front of the client.', run: block(2), wait: 4400 },
        { line: N.at('o4'), say: '<b>Fix</b>: ' + SLIP + ' working days, so release moves from day 5 to day ' + (5 + SLIP) + '. Add <b>再発防止策</b> (saihatsu bōshi-saku), how it will not happen again.', run: block(3, 'jpmt-r2-sch'), wait: 4600 },
        { line: N.at('o5'), say: '<b>From now</b>: tell them how they will hear about progress. Regular reports rebuild trust.', run: block(4, 'jpmt-r2-sch'), wait: 4200 },
        { line: N.at('x', 'x1', 'x2'), say: 'Two traps: <b>blaming</b> someone, and promising a date you <b>cannot keep</b> just to end the meeting. A second delay hurts far more.', run: function (a) {
          blocks(a, 4);
          a.text('jpmt-r2-st', jp('避けること', 'sakeru koto', 'avoid'));
          a.text('jpmt-r2-av', '<div class="hd">avoid</div>' +
            '<div class="jpmt-row red"><b>✗</b><span>' + jp('担当者のミスです。', 'Tantōsha no misu desu.', '“It was the engineer’s mistake.”') + '</span></div>' +
            '<div class="jpmt-row red"><b>✗</b><span>' + jp('明日には必ず直します。', 'Ashita ni wa kanarazu naoshimasu.', '“We will definitely fix it tomorrow.” (when you are not sure)') + '</span></div>');
          K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk jpmt-bow');
          K.paint(a, sc.all, BASE + ' jpmt-r2-av');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'The client is not happy, but has a clear picture and a plan. <b>Early, honest, with a plan</b>.', run: function (a) {
          blocks(a, 4);
          a.text('jpmt-r2-st', jp('遅延の報告', 'chien no hōkoku', 'reporting a delay'));
          K.speak(a, 'jpmt-r2-bu', 60, 252, 'bl', 'purple', jp('事情は分かりました。毎日の報告をお願いします。', 'Jijō wa wakarimashita. Mainichi no hōkoku o onegai shimasu.', 'I understand the situation. Please report every day.'));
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
      ['日時', 'date', DATE],
      ['出席者', 'attendees', 'ミナト物流 平野様・上田様 / 星空システムズ 木村・アレックス'],
      ['議題', 'agenda', 'システム刷新のご提案'],
      ['決定事項', 'decisions', '次回 1/22 に詳細見積を提示'],
      ['宿題', 'actions', 'アレックス: セキュリティ資料 (1/19まで)']
    ];
    if (FL.length !== 5) throw new Error('minutes-followup: fields drifted');
    var N = K.notes([
      ['h', '# 議事録 gijiroku · minutes, sent the same day'],
      ['f', 'Fields: 日時 · 出席者 · 議題 · 決定事項 · 宿題'],
      ['f1', 'Client side first, with 様; your side without'],
      ['b0', ''],
      ['m', '# The email'],
      ['m1', '件名: 【議事録】1/15 システム刷新のお打ち合わせ'],
      ['m2', '本日はお忙しいところ、ありがとうございました'],
      ['m3', '本日の議事録をお送りいたします'],
      ['m4', '相違がございましたら、ご指摘いただけますと幸いです'],
      ['b1', ''],
      ['t', '# Takeaway'],
      ['t1', '- Same day, short, decisions and actions clear']
    ], 'minutes-followup');
    var sc = K.scene();
    var html = K.strip(sc, 'jpmt-r3-st', 150, 6, 500) +
      sc.I('jpmt-r3-nt', 20, 56, '<div class="hd">Alex’s notes</div>' +
        '<div class="jpmt-r-scr">Hirano, Ueda, Kimura, me<br>proposal OK in principle<br>IT asks: security?<br>next mtg 22nd, detailed quote<br>me: security doc by 19th</div>', { w: 230, cls: 'card gray' }) +
      sc.I('jpmt-r3-doc', 270, 56, '<div class="hd">議事録 · minutes</div>' + FL.map(function (f, k) {
        return '<div class="jpmt-r-fl" id="jpmt-r3-f' + k + '"><b>' + f[0] + '<small>' + f[1] + '</small></b><span id="jpmt-r3-v' + k + '"></span></div>';
      }).join(''), { w: 510, cls: 'card amber' }) +
      sc.I('jpmt-r3-ml', 20, 56, '', { w: 760, cls: 'card blue jpmt-r-mail' }) +
      sc.I('jpmt-r3-ck', 270, 330, '', { w: 510, cls: 'jpmt-tag green' }) +
      K.moral(sc, 'jpmt-r3-moral', 'Same day, short, decisions and actions clear');
    var fill = function (a, n) {
      FL.forEach(function (f, k) { a.text('jpmt-r3-v' + k, k < n ? f[2] : ''); a.rm('jpmt-r3-f' + k, 'jpmt-on'); if (k === n - 1) a.add('jpmt-r3-f' + k, 'jpmt-on'); });
    };
    var MAIL = [
      ['m1', '件名：【議事録】1/15 システム刷新のお打ち合わせ', 'Subject: [Minutes] 15 Jan, system renewal meeting'],
      ['b', 'ミナト物流株式会社　平野様', 'To Mr Hirano, Minato Logistics'],
      ['m2', '本日はお忙しいところ、お時間をいただきありがとうございました。', 'Thank you for your time today, despite your busy schedule.'],
      ['m3', '本日の議事録をお送りいたします。', 'Please find today’s minutes below.'],
      ['m4', '内容に相違がございましたら、ご指摘いただけますと幸いです。', 'If anything differs from your understanding, please let us know.']
    ];
    var mail = function (a, n) {
      a.text('jpmt-r3-ml', '<div class="hd">email · 星空システムズ アレックス</div>' + MAIL.slice(0, n).map(function (m, k) {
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
      level: 'pro', id: 'minutes-followup', title: 'Minutes and Follow-up After a Meeting', pillar: 'Follow-up', file: 'minutes-followup.md',
      tag: 'Turn rough notes into a <b>議事録</b> (minutes) and send it to the client <b>the same day</b>, with a short, polite email.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Back at the office, Alex has rough notes. In Japan the minutes (<b>議事録</b>, gijiroku) usually go out the <b>same day</b>, often by the vendor.', run: function (a) {
          fill(a, 0);
          a.text('jpmt-r3-st', jp('議事録', 'gijiroku', 'minutes'));
          K.paint(a, sc.all, DOC);
        }, wait: 4000 },
        stepFill(1, '<b>日時</b>: date, weekday and time: ' + DATE),
        stepFill(2, '<b>出席者</b>: the client side first, with 様 (sama). Your own side comes after, with no honorific.'),
        stepFill(4, '<b>議題</b> and <b>決定事項</b>: what was discussed and what was decided. One line each.'),
        stepFill(5, '<b>宿題</b>: the actions with owner and date. This is the line people read most.'),
        { line: N.at('m', 'm1'), say: 'Now the email. The subject starts with <b>【議事録】</b>, the date and the meeting name, so it is easy to find later.', run: function (a) {
          mail(a, 2);
          a.text('jpmt-r3-st', jp('メール', 'mēru', 'the email'));
          K.paint(a, sc.all, 'jpmt-r3-st jpmt-r3-ml');
        }, wait: 4200 },
        { line: N.at('m2', 'm3'), say: 'Thank them for their time, then one line: <b>本日の議事録をお送りいたします</b> (“I am sending today’s minutes”).', run: function (a) {
          mail(a, 4);
          a.text('jpmt-r3-st', jp('メール', 'mēru', 'the email'));
          K.paint(a, sc.all, 'jpmt-r3-st jpmt-r3-ml');
        }, wait: 4200 },
        { line: N.at('m4'), say: 'Close by inviting corrections: <b>相違がございましたら、ご指摘いただけますと幸いです</b>. Shared minutes become the shared record.', run: function (a) {
          mail(a, 5);
          a.text('jpmt-r3-st', jp('メール', 'mēru', 'the email'));
          K.paint(a, sc.all, 'jpmt-r3-st jpmt-r3-ml');
        }, wait: 4400 },
        { line: N.at('t1'), say: 'Sent at 17:30 the same day. <b>Same day, short, decisions and actions clear.</b>', run: function (a) {
          fill(a, FL.length);
          a.rm('jpmt-r3-f' + (FL.length - 1), 'jpmt-on');
          a.text('jpmt-r3-st', jp('送信済み', 'sōshin-zumi', 'sent'));
          a.text('jpmt-r3-ck', '✓ sent 17:30 · same day');
          K.paint(a, sc.all, DOC + ' jpmt-r3-ck jpmt-r3-moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-meeting': {
      facts: [['打ち合わせ uchiawase', 'A working meeting, often with a client'], ['弊社 heisha', 'Our company (humble)'], ['御社 onsha', 'Your company (spoken, polite)'],
        ['お世話になっております', 'Standard greeting to clients and partners'], ['社内で検討します', 'We will consider it internally'], ['応接室 ōsetsushitsu', 'Reception or guest meeting room']],
      pitfalls: ['Arriving late, or very early: about five minutes before is the usual target.',
        'Guessing at a technical answer to look confident: say you will check and reply.',
        'Leaving with “we will be in touch” and no date for the next step.'],
      uses: ['Sales and proposal meetings for IT vendors and consultancies in Japan.',
        'The same flow works online: replace reception with a check that everyone can hear and see the screen.'],
      interview: [{ q: 'A Japanese client says 社内で検討させていただきます after your proposal. What do you do next?',
        a: 'Thank them, offer anything that helps their internal review, agree a date for the next contact before leaving, and send a thank-you email and any promised answers the same day.' }]
    },
    'delay-report': {
      facts: [['遅延 chien', 'Delay'], ['お詫び o-wabi', 'Apology'], ['不具合 fuguai', 'Defect, malfunction'],
        ['原因 gen’in', 'Cause'], ['再発防止策 saihatsu bōshi-saku', 'Measures to prevent it happening again'], ['営業日 eigyōbi', 'Working day']],
      pitfalls: ['Waiting until the fix is ready before telling the client.',
        'Apologising many times with no facts or plan.',
        'Naming a person as the cause: the team owns it.'],
      uses: ['Delays, outages and defects in IT projects; the same five blocks appear in written incident reports (障害報告書).',
        'Internal escalation to your own manager uses the same order.'],
      interview: [{ q: 'Your release will slip by three days. How do you tell the Japanese client?',
        a: 'Ask for a meeting quickly; apologise once; give the numbers; one clear cause; the fix, the new date and the prevention steps; and how I will report progress until it is done.' }]
    },
    'minutes-followup': {
      facts: [['議事録 gijiroku', 'Minutes of a meeting'], ['出席者 shussekisha', 'Attendees'], ['相違 sōi', 'Difference, discrepancy'],
        ['ご指摘 go-shiteki', 'Pointing something out (polite)'], ['幸いです saiwai desu', 'I would be grateful'], ['【 】', 'Brackets often used to tag email subjects']],
      pitfalls: ['Sending minutes days later, when memories differ.',
        'Writing a transcript: keep only decisions, actions and key points.',
        'Putting your own side first, or adding 様 to your own colleagues.'],
      uses: ['Client meetings, internal steering meetings, vendor reviews.',
        'Sent minutes are often the record people point back to later, so accurate minutes protect both sides.'],
      interview: [{ q: 'Why do vendors often write the minutes for a client meeting?',
        a: 'It shows care, and whoever writes the minutes shapes the shared record of decisions and actions. Sending them the same day and inviting corrections keeps both sides aligned.' }]
    }
  });
})();
