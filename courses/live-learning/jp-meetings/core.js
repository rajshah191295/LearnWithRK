/* Meetings in Japanese track: Foundations lessons (level 'core'): how a meeting runs, 報連相, taking your turn.
 * This file also defines the track's small stage kit (window.JPMT), used by intermediate/advanced/realworld.js,
 * which the page loads after this file.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note line by a fixed key (K.notes),
 * so the Japanese copy (same number of lines) stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest, and every
 * moved or re-texted item is set again), so a deep link or a jump lands on the same picture as playback.
 * Every Japanese sentence is our own, with a reading (Hepburn romaji) and an English meaning.
 * All people and companies are fictional. CSS: core.css (every class and id starts with jpmt-). */
(function () {
  'use strict';
  var I = LL.item;

  /* ======================= the track kit ======================= */
  var K = window.JPMT = {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  /* a scene builder: every item starts hidden and is remembered, so paint() can hide the rest */
  K.scene = function () {
    var all = [];
    return {
      all: all,
      I: function (id, x, y, html, o) {
        o = o || {}; all.push(id);
        return I(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      }
    };
  };
  K.paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* notes: rows of [key, line]; at('k1', 'k2') -> line index (or indexes) by key, throws if a key is missing */
  K.notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error('jp-meetings ' + name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  /* a key phrase: Japanese, reading, English */
  K.jp = function (j, r, e) {
    return '<span class="jpmt-jp">' + j + '</span>' + (r ? '<span class="jpmt-ro">' + r + '</span>' : '') +
      (e ? '<span class="jpmt-en">' + e + '</span>' : '');
  };
  K.FIG = '<svg class="jpmt-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jpmt-arm" d="M47 46 L54 30 L56 10"/>' +
    '<path class="jpmt-bd" d="M10 64 C10 46 18 39 32 39 C46 39 54 46 54 64 Z"/>' +
    '<path class="jpmt-tie" d="M32 41 L28.5 47 L32 58 L35.5 47 Z"/>' +
    '<circle class="jpmt-hd" cx="32" cy="21" r="14"/>' +
    '<circle class="jpmt-eye" cx="27" cy="19.5" r="1.8"/><circle class="jpmt-eye" cx="37" cy="19.5" r="1.8"/>' +
    '<path class="jpmt-mo jpmt-mo-ok" d="M27 27.5 L37 27.5"/>' +
    '<path class="jpmt-mo jpmt-mo-hap" d="M26 26 Q32 32 38 26"/>' +
    '<path class="jpmt-mo jpmt-mo-sad" d="M26 30 Q32 24.5 38 30"/></svg>';
  K.fig = function (sc, id, x, y, name, role, tone) {
    return sc.I(id, x, y, K.FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'jpmt-fig ' + (tone || 'gray') });
  };
  K.mood = function (a, ids, m) { a.rm(ids, 'jpmt-hap jpmt-sad'); if (m) a.add(ids, 'jpmt-' + m); };
  K.flag = function (a, ids, cls, on) { if (on) a.add(ids, cls); else a.rm(ids, cls); };
  K.bub = function (sc, id, w) { return sc.I(id, 0, 0, '', { w: w, cls: 'jpmt-bub jpmt-bl gray' }); };
  /* place a bubble, point its tail (bl br tl tr nt), tone it and fill it */
  K.speak = function (a, id, x, y, tail, tone, html) {
    a.move(id, x, y); a.rm(id, 'jpmt-bl jpmt-br jpmt-tl jpmt-tr jpmt-nt'); a.add(id, 'jpmt-' + tail);
    K.tone(a, id, tone); a.text(id, html);
  };
  K.moral = function (sc, id, text) { return sc.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  K.strip = function (sc, id, x, y, w) { return sc.I(id, x, y, '', { w: w, cls: 'jpmt-strip purple' }); };

  var S = [];
  var jp = K.jp;

  /* ======================= 1. How a meeting runs ======================= */
  (function () {
    /* [Japanese, reading, English, minutes, tone, speaker, phrase jp, reading, meaning] */
    var PH = [
      ['開始', 'kaishi', 'open', 3, 'blue', 'jpmt-c1-ta',
        'お疲れさまです。時間になりましたので、始めさせていただきます。', 'Otsukaresama desu. Jikan ni narimashita node, hajimesasete itadakimasu.', 'Hello, everyone. It is time, so let us begin.'],
      ['議題確認', 'gidai kakunin', 'agenda', 2, 'purple', 'jpmt-c1-ta',
        '本日の議題は三つです。お手元の資料をご覧ください。', 'Honjitsu no gidai wa mittsu desu. O-temoto no shiryō o goran kudasai.', 'We have three items today. Please look at the handout.'],
      ['報告', 'hōkoku', 'reports', 15, 'green', 'jpmt-c1-al',
        '先週の進捗についてご報告します。', 'Senshū no shinchoku ni tsuite go-hōkoku shimasu.', 'I will report on last week’s progress.'],
      ['議論', 'giron', 'discussion', 25, 'amber', 'jpmt-c1-ta',
        'この件について、ご意見はありますか。', 'Kono ken ni tsuite, go-iken wa arimasu ka.', 'Does anyone have a view on this item?'],
      ['決定事項の確認', 'kettei jikō no kakunin', 'decisions', 10, 'red', 'jpmt-c1-ta',
        'では、本日の決定事項を確認します。', 'Dewa, honjitsu no kettei jikō o kakunin shimasu.', 'Now, let us confirm what we decided today.'],
      ['締め', 'shime', 'close', 5, 'blue', 'jpmt-c1-ta',
        '本日はありがとうございました。', 'Honjitsu wa arigatō gozaimashita.', 'Thank you for today.']
    ];
    var TOTAL = PH.reduce(function (s, p) { return s + p[3]; }, 0);
    if (TOTAL !== 60 || PH.length !== 6) throw new Error('meeting-flow: phase data drifted');
    var BIG = PH.reduce(function (b, p, k) { return p[3] > PH[b][3] ? k : b; }, 0);
    if (BIG !== 3) throw new Error('meeting-flow: discussion should be the biggest block');
    var LAST2 = PH[4][3] + PH[5][3];
    if (LAST2 !== 15) throw new Error('meeting-flow: last 15 minutes');
    var PCT = Math.round(PH[BIG][3] / TOTAL * 100);
    if (PCT !== 42) throw new Error('meeting-flow: share drifted');
    var X0 = 20, WID = 760;
    var segW = function (k) { return Math.round(PH[k][3] / TOTAL * WID); };
    var segX = function (k) { var x = X0; for (var j = 0; j < k; j++) x += segW(j); return x; };

    var N = K.notes([
      ['h', '# 会議の流れ kaigi no nagare · a 60-minute meeting'],
      ['p0', '1. 開始 kaishi · open (3 min)'],
      ['p1', '2. 議題確認 gidai kakunin · agenda (2 min)'],
      ['p2', '3. 報告 hōkoku · reports (15 min)'],
      ['p3', '4. 議論 giron · discussion (25 min)'],
      ['p4', '5. 決定事項の確認 · decisions (10 min)'],
      ['p5', '6. 締め shime · close (5 min)'],
      ['b1', ''],
      ['r', '# Who does what'],
      ['r1', '司会 shikai · chair: runs time and turns'],
      ['r2', '書記 shoki · note-taker: writes 議事録 (minutes)'],
      ['r3', '参加者 sankasha · everyone: reports, asks, agrees'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- Same shape every time: open → agenda → report → discuss → decide → close'],
      ['t2', '- Keep the last 15 minutes for decisions and the close']
    ], 'meeting-flow');
    /* the minutes in the notes must match the data (the number survives translation) */
    PH.forEach(function (p, k) { if (N.code.split('\n')[N.at('p' + k)].indexOf('(' + p[3]) < 0) throw new Error('meeting-flow: notes minutes'); });

    var sc = K.scene();
    var FIGS = [
      ['jpmt-c1-ta', 150, 'Tanaka', '司会 · chair', 'purple'],
      ['jpmt-c1-ha', 300, 'Hayashi', '書記 · notes', 'gray'],
      ['jpmt-c1-al', 450, 'Alex', 'you', 'blue'],
      ['jpmt-c1-sa', 600, 'Satō', '課長 · manager', 'green']
    ];
    var FIG_IDS = FIGS.map(function (f) { return f[0]; }).join(' ');
    var bubAt = { 'jpmt-c1-ta': [120, 'bl'], 'jpmt-c1-al': [262, 'br'], 'jpmt-c1-ha': [270, 'bl'] };
    var html = K.strip(sc, 'jpmt-c1-st', 150, 6, 500) +
      sc.I('jpmt-c1-tl', X0, 60, '<div class="jpmt-tline">' + PH.map(function (p, k) {
        var w = segW(k), wide = w >= 60;
        return '<div class="jpmt-seg ' + p[4] + (wide ? '' : ' jpmt-narrow') + '" id="jpmt-c1-s' + k + '" style="width:' + w + 'px">' +
          '<b>' + (wide ? p[0] : String(k + 1)) + '</b>' + (wide ? '<small>' + p[3] + ' min</small>' : '') + '</div>';
      }).join('') + '</div>', { w: WID }) +
      sc.I('jpmt-c1-now', X0 + 4, 112, 'now', { cls: 'jpmt-tok' }) +
      sc.I('jpmt-c1-tb', 110, 318, '<span>会議室 · meeting room</span>', { w: 600, h: 40, cls: 'jpmt-table' }) +
      FIGS.map(function (f) { return K.fig(sc, f[0], f[1], 228, f[2], f[3], f[4]); }).join('') +
      K.bub(sc, 'jpmt-c1-bu', 400) +
      sc.I('jpmt-c1-sum', 440, 142, '', { w: 340, cls: 'jpmt-tag amber' }) +
      K.moral(sc, 'jpmt-c1-moral', 'Open → agenda → report → discuss → decide → close');
    var BASE = 'jpmt-c1-st jpmt-c1-tl jpmt-c1-tb ' + FIG_IDS;
    var phase = function (k) {
      return function (a) {
        var p = PH[k];
        a.text('jpmt-c1-st', jp(p[0], p[1], p[2] + ' · ' + p[3] + ' min'));
        PH.forEach(function (q, j) {
          a.rm('jpmt-c1-s' + j, 'jpmt-on jpmt-done');
          if (j < k) a.add('jpmt-c1-s' + j, 'jpmt-done'); else if (j === k) a.add('jpmt-c1-s' + j, 'jpmt-on');
        });
        a.move('jpmt-c1-now', segX(k) + 4, 112);
        var at = bubAt[p[5]];
        K.speak(a, 'jpmt-c1-bu', at[0], 142, at[1], p[4], jp(p[6], p[7], p[8]));
        a.rm(FIG_IDS, 'jpmt-talk'); a.add(p[5], 'jpmt-talk');
        K.mood(a, FIG_IDS, k === 5 ? 'hap' : null);
        K.paint(a, sc.all, BASE + ' jpmt-c1-now jpmt-c1-bu');
      };
    };
    var reset = function (a) {
      PH.forEach(function (q, j) { a.rm('jpmt-c1-s' + j, 'jpmt-on jpmt-done'); });
      a.rm(FIG_IDS, 'jpmt-talk'); K.mood(a, FIG_IDS, null);
      a.move('jpmt-c1-now', X0 + 4, 112);
    };
    var said = [
      'The meeting <b>opens</b> with a greeting. お疲れさまです is the everyday greeting between colleagues at work.',
      'Next the chair <b>confirms the agenda</b> (議題, gidai), so everyone knows what will be covered.',
      'Then come <b>reports</b>. You report your part: 進捗 (shinchoku) means progress.',
      '<b>Discussion</b> is the biggest block: ' + PH[3][3] + ' of ' + TOTAL + ' minutes. The chair asks for views (ご意見, go-iken).',
      'Near the end, the chair <b>confirms the decisions</b> (決定事項, kettei jikō), so nobody leaves with a different picture.',
      'The meeting <b>closes</b> with thanks. Short, polite and on time.'
    ];
    S.push({
      level: 'core', id: 'meeting-flow', title: 'How a Japanese Meeting Runs', pillar: 'Flow', file: 'meeting-flow.md',
      tag: 'Most work meetings follow the <b>same six steps</b>. Learn the shape and the phrase that opens each step.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'A typical internal meeting: ' + TOTAL + ' minutes, a chair (司会, shikai), a note-taker and you. It runs in <b>six steps</b>.', run: function (a) {
          reset(a);
          a.text('jpmt-c1-st', jp('会議の流れ', 'kaigi no nagare', 'how a meeting flows'));
          K.paint(a, sc.all, BASE);
        }, wait: 3600 }
      ].concat(PH.map(function (p, k) {
        return { line: N.at('p' + k), say: said[k], run: phase(k), wait: 4000 };
      })).concat([
        { line: N.at('r1', 'p3', 't2'), say: 'Watch the clock: the chair says 残り5分です (nokori go-fun desu, “five minutes left”). The last ' + LAST2 + ' minutes are for <b>decisions and the close</b>.', run: function (a) {
          reset(a);
          PH.forEach(function (q, j) { a.add('jpmt-c1-s' + j, 'jpmt-done'); });
          a.text('jpmt-c1-st', jp('時間管理', 'jikan kanri', 'keeping time'));
          K.speak(a, 'jpmt-c1-bu', 20, 142, 'bl', 'purple', jp('残り5分です。', 'Nokori go-fun desu.', 'Five minutes left.'));
          a.add('jpmt-c1-ta', 'jpmt-talk');
          a.text('jpmt-c1-sum', 'discussion = ' + PH[BIG][3] + ' of ' + TOTAL + ' min (' + PCT + '%) · last ' + LAST2 + ' min = decide + close');
          a.move('jpmt-c1-sum', 440, 142);
          K.paint(a, sc.all, BASE + ' jpmt-c1-bu jpmt-c1-sum');
        }, wait: 4400 },
        { line: N.at('t1', 't2'), say: 'Same shape every time: <b>open, agenda, report, discuss, decide, close</b>. Know the step and you know what to say.', run: function (a) {
          reset(a);
          PH.forEach(function (q, j) { a.add('jpmt-c1-s' + j, 'jpmt-done'); });
          a.text('jpmt-c1-st', jp('会議の流れ', 'kaigi no nagare', 'how a meeting flows'));
          K.mood(a, FIG_IDS, 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-c1-moral');
        }, wait: 3800 }
      ])
    });
  })();

  /* ======================= 2. 報連相 ======================= */
  (function () {
    /* the three words: [Japanese, reading, meaning, who to, when, tone] */
    var HR = [
      ['報告', 'hōkoku', 'report', 'results and progress → your boss', 'blue'],
      ['連絡', 'renraku', 'inform', 'facts → everyone concerned', 'green'],
      ['相談', 'sōdan', 'consult', 'before you decide → ask advice', 'amber']
    ];
    /* moments in one task: [x on the line, word index, label, note, tone] */
    var MK = [
      [70, 2, '相談 · start', 'how to approach it?', 'amber'],
      [270, 0, '報告 · midway', '中間報告 progress', 'blue'],
      [470, 1, '連絡 · change', 'the date moved', 'green'],
      [670, 0, '報告 · done', '完了報告 finished', 'blue']
    ];
    if (HR.length !== 3 || MK.length !== 4) throw new Error('horenso: data drifted');
    var N = K.notes([
      ['h', '# 報連相 hōrensō · three work habits'],
      ['w1', '報告 hōkoku · report results and progress to your boss'],
      ['w2', '連絡 renraku · inform everyone concerned of facts'],
      ['w3', '相談 sōdan · consult before you decide'],
      ['b1', ''],
      ['f', '# Phrases'],
      ['f1', '〜の件でご報告があります · I have a report on ~'],
      ['f2', '結論から申し上げますと · to start with the conclusion'],
      ['f3', 'ご連絡です · for your information'],
      ['f4', 'ご相談したいことがあるのですが · I would like your advice'],
      ['b2', ''],
      ['r', '# Rules'],
      ['r1', '- Report the conclusion first, then reasons'],
      ['r2', '- 連絡 = facts only, no opinion'],
      ['r3', '- 悪い報告ほど早く · bad news first, and early']
    ], 'horenso');
    var sc = K.scene();
    var FIG_IDS = 'jpmt-c2-al jpmt-c2-ha jpmt-c2-mo jpmt-c2-sa';
    var html = K.strip(sc, 'jpmt-c2-st', 150, 6, 500) +
      HR.map(function (w, k) {
        return sc.I('jpmt-c2-c' + k, 20 + k * 260, 58, '<div class="hd">' + (k + 1) + ' · ' + w[2] + '</div>' + jp(w[0], w[1]) +
          '<div class="jpmt-sm">' + w[3] + '</div>', { w: 240, cls: 'card gray jpmt-c2-card' });
      }).join('') +
      K.fig(sc, 'jpmt-c2-al', 80, 232, 'Alex', 'you', 'blue') +
      K.fig(sc, 'jpmt-c2-ha', 330, 232, 'Hayashi', 'team', 'gray') +
      K.fig(sc, 'jpmt-c2-mo', 430, 232, 'Mori', 'team', 'gray') +
      K.fig(sc, 'jpmt-c2-sa', 660, 232, 'Satō', '課長 · your boss', 'green') +
      K.bub(sc, 'jpmt-c2-bu', 470) +
      sc.I('jpmt-c2-ord', 170, 342, '', { w: 460, cls: 'jpmt-tag blue' }) +
      sc.I('jpmt-c2-line', 40, 346, '', { w: 720, h: 4, cls: 'jpmt-c2-line' }) +
      MK.map(function (m, k) {
        return sc.I('jpmt-c2-m' + k, m[0], 339, '<i></i><b>' + m[2] + '</b><small>' + m[3] + '</small>', { w: 130, cls: 'jpmt-c2-mk ' + m[4] });
      }).join('') +
      sc.I('jpmt-c2-bad', 560, 300, '<i></i><b>problem found</b><small>report at once</small>', { w: 130, cls: 'jpmt-c2-mk red' }) +
      sc.I('jpmt-c2-q', 120, 196, '', { w: 560, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-c2-moral', 'Report results, inform facts, consult before deciding');
    var CARDS = 'jpmt-c2-c0 jpmt-c2-c1 jpmt-c2-c2';
    var LINE = 'jpmt-c2-line jpmt-c2-m0 jpmt-c2-m1 jpmt-c2-m2 jpmt-c2-m3';
    var cardOn = function (a, on) {
      HR.forEach(function (w, k) {
        a.rm('jpmt-c2-c' + k, 'jpmt-on'); K.tone(a, 'jpmt-c2-c' + k, on === 'all' || on === k ? w[4] : 'gray');
        if (on === k) a.add('jpmt-c2-c' + k, 'jpmt-on');
      });
    };
    var base = function (a, cards) {
      cardOn(a, cards); K.mood(a, FIG_IDS, null); a.rm(FIG_IDS, 'jpmt-talk');
      a.move('jpmt-c2-m2', MK[2][0], 339);
    };
    var BUB = function (a, tone, j, r, e) { K.speak(a, 'jpmt-c2-bu', 60, 148, 'bl', tone, jp(j, r, e)); a.add('jpmt-c2-al', 'jpmt-talk'); };
    var Q = [
      ['The client moved the deadline to Friday.', '連絡'],
      ['I finished the first draft of the manual.', '報告'],
      ['There are two ways to fix the bug. Which one?', '相談']
    ];
    S.push({
      level: 'core', id: 'horenso', title: '報連相: Report, Inform, Consult', pillar: 'Hōrensō', file: 'horenso.md',
      tag: 'The three habits every Japanese workplace expects: <b>報告</b> (report), <b>連絡</b> (inform) and <b>相談</b> (consult).',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '報連相 (hōrensō) joins the first sounds of three words. It sounds like ほうれん草, spinach, which makes it easy to remember.', run: function (a) {
          base(a, -1);
          a.text('jpmt-c2-st', jp('報連相', 'hōrensō', 'report · inform · consult'));
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS);
        }, wait: 3800 },
        { line: N.at('w1', 'f1'), say: '<b>報告</b>: you tell your boss the result or the progress of work you were given. You go to them; do not wait to be asked.', run: function (a) {
          base(a, 0);
          a.text('jpmt-c2-st', jp('報告', 'hōkoku', 'report'));
          BUB(a, 'blue', '佐藤課長、A社の件でご報告があります。', 'Satō-kachō, A-sha no ken de go-hōkoku ga arimasu.', 'Mr Satō, I have a report on the Company A matter.');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu');
          a.later(300, function () { a.send('jpmt-c2-al', 'jpmt-c2-sa', '報告'); });
        }, wait: 4000 },
        { line: N.at('f2', 'r1'), say: 'A report starts with the <b>conclusion</b>, then the reason, then the details. Your boss hears the most important thing first.', run: function (a) {
          base(a, 0);
          a.text('jpmt-c2-st', jp('結論から', 'ketsuron kara', 'conclusion first'));
          BUB(a, 'blue', '結論から申し上げますと、テストは予定どおり完了しました。', 'Ketsuron kara mōshiagemasu to, tesuto wa yotei-dōri kanryō shimashita.', 'To start with the conclusion: testing finished on schedule.');
          a.text('jpmt-c2-ord', '① 結論 conclusion → ② 理由 reason → ③ 詳細 details');
          K.mood(a, 'jpmt-c2-sa', 'hap');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu jpmt-c2-ord');
        }, wait: 4200 },
        { line: N.at('w2', 'f3', 'r2'), say: '<b>連絡</b>: you pass on a fact to everyone it affects. No opinion, just the facts: what, when, where.', run: function (a) {
          base(a, 1);
          a.text('jpmt-c2-st', jp('連絡', 'renraku', 'inform'));
          BUB(a, 'green', 'ご連絡です。明日の会議は14時に変更になりました。', 'Go-renraku desu. Ashita no kaigi wa jūyo-ji ni henkō ni narimashita.', 'For your information: tomorrow’s meeting has moved to 2 p.m.');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu');
          a.later(300, function () { a.send('jpmt-c2-al', 'jpmt-c2-ha', '連絡'); a.send('jpmt-c2-al', 'jpmt-c2-mo', '連絡'); a.send('jpmt-c2-al', 'jpmt-c2-sa', '連絡'); });
        }, wait: 4000 },
        { line: N.at('w3', 'f4'), say: '<b>相談</b>: before you decide something unclear, ask for advice. Ask if it is a good moment, and bring your own idea.', run: function (a) {
          base(a, 2);
          a.text('jpmt-c2-st', jp('相談', 'sōdan', 'consult'));
          BUB(a, 'amber', 'ご相談したいことがあるのですが、今5分ほどよろしいでしょうか。', 'Go-sōdan shitai koto ga aru no desu ga, ima go-fun hodo yoroshii deshō ka.', 'I would like your advice. Do you have about five minutes now?');
          K.mood(a, 'jpmt-c2-sa', 'hap');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu');
        }, wait: 4200 },
        { line: N.at('w1', 'w2', 'w3'), say: 'In one task you use all three: <b>相談</b> at the start, a <b>報告</b> midway, a <b>連絡</b> when something changes, and a <b>報告</b> when it is done.', run: function (a) {
          base(a, 'all');
          a.text('jpmt-c2-st', jp('一つの仕事で', 'hitotsu no shigoto de', 'in one task'));
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' ' + LINE);
          MK.forEach(function (m, k) { a.later(200 + k * 350, function () { a.flash('jpmt-c2-m' + k); }); });
        }, wait: 4400 },
        { line: N.at('r3'), say: 'When something goes wrong, <b>report at once</b>, even before you have a fix. The worse the news, the sooner your boss needs it.', run: function (a) {
          base(a, 0);
          a.text('jpmt-c2-st', jp('悪い報告ほど早く', 'warui hōkoku hodo hayaku', 'the worse the news, the sooner'));
          BUB(a, 'red', '悪い知らせですが、先にお伝えします。', 'Warui shirase desu ga, saki ni o-tsutae shimasu.', 'It is bad news, but I want to tell you first.');
          K.mood(a, 'jpmt-c2-al', 'sad');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu jpmt-c2-bad jpmt-c2-line jpmt-c2-m0 jpmt-c2-m1');
          a.later(300, function () { a.send('jpmt-c2-bad', 'jpmt-c2-sa', '報告', 'red'); });
        }, wait: 4200 },
        { line: N.at('w1', 'w2', 'w3'), say: 'Quick check. A changed deadline is a fact for everyone: <b>連絡</b>. A finished draft: <b>報告</b>. Two options and no answer yet: <b>相談</b>.', run: function (a) {
          base(a, 'all');
          a.text('jpmt-c2-st', jp('どれ？', 'dore?', 'which one?'));
          a.text('jpmt-c2-q', '<div class="hd">which habit?</div>' + Q.map(function (q, k) {
            return '<div class="jpmt-row ' + HR[[1, 0, 2][k]][4] + '"><b>' + q[1] + '</b><span>' + q[0] + '</span></div>';
          }).join(''));
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' jpmt-c2-q');
        }, wait: 4600 },
        { line: N.at('r1', 'r2', 'r3'), say: 'Report results, inform with facts, consult before deciding, and bring bad news early. That is 報連相.', run: function (a) {
          base(a, 'all');
          a.text('jpmt-c2-st', jp('報連相', 'hōrensō', 'report · inform · consult'));
          K.mood(a, FIG_IDS, 'hap');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-moral');
        }, wait: 3800 }
      ]
    });
    if (Q.some(function (q, k) { return q[1] !== HR[[1, 0, 2][k]][0]; })) throw new Error('horenso: quiz board drifted');
  })();

  /* ======================= 3. Taking your turn ======================= */
  (function () {
    /* phrase kit: [Japanese, reading, English, use, tone, speaker] */
    var PK = [
      ['一点よろしいでしょうか。', 'Itten yoroshii deshō ka.', 'May I raise one point?', 'ask for the floor', 'blue', 'jpmt-c3-al'],
      ['以上です。', 'Ijō desu.', 'That is all from me.', 'end your turn', 'gray', 'jpmt-c3-al'],
      ['森さん、いかがですか。', 'Mori-san, ikaga desu ka.', 'Ms Mori, what do you think?', 'chair invites', 'purple', 'jpmt-c3-ta'],
      ['おっしゃる通りだと思います。', 'Ossharu tōri da to omoimasu.', 'I think you are exactly right.', 'agree', 'green', 'jpmt-c3-mo'],
      ['賛成です。その上で、一つ提案があります。', 'Sansei desu. Sono ue de, hitotsu teian ga arimasu.', 'I agree. Building on that, I have a proposal.', 'agree and build', 'green', 'jpmt-c3-al'],
      ['補足させていただきます。', 'Hosoku sasete itadakimasu.', 'Let me add something.', 'add information', 'amber', 'jpmt-c3-ha'],
      ['お話の途中で失礼します。', 'O-hanashi no tochū de shitsurei shimasu.', 'Excuse me for cutting in.', 'interrupt (rarely)', 'red', 'jpmt-c3-al']
    ];
    if (PK.length !== 7) throw new Error('meeting-phrases: phrase data drifted');
    var N = K.notes([
      ['h', '# 発言 hatsugen · taking your turn'],
      ['s1', 'Ask: 一点よろしいでしょうか'],
      ['s2', 'End: 以上です'],
      ['s3', 'Chair: 〜さん、いかがですか'],
      ['b1', ''],
      ['a', '# Agree and add'],
      ['a1', 'おっしゃる通りだと思います · you are right'],
      ['a2', '賛成です。その上で、〜 · I agree; and ~'],
      ['a3', '補足させていただきます · let me add'],
      ['b2', ''],
      ['i', '# Interrupt only if needed'],
      ['i1', 'お話の途中で失礼します · sorry to cut in'],
      ['b3', ''],
      ['t', '# Takeaway'],
      ['t1', '- Signal, speak briefly, close with 以上です']
    ], 'meeting-phrases');
    var LINES = ['s1', 's2', 's3', 'a1', 'a2', 'a3', 'i1'];
    var sc = K.scene();
    var FIGS = [
      ['jpmt-c3-ta', 40, 'Tanaka', '司会 · chair', 'purple'],
      ['jpmt-c3-ha', 150, 'Hayashi', 'team', 'gray'],
      ['jpmt-c3-al', 260, 'Alex', 'you', 'blue'],
      ['jpmt-c3-mo', 370, 'Mori', 'team', 'green']
    ];
    var FX = {}; FIGS.forEach(function (f) { FX[f[0]] = f[1]; });
    var FIG_IDS = FIGS.map(function (f) { return f[0]; }).join(' ');
    var html = K.strip(sc, 'jpmt-c3-st', 20, 6, 450) +
      sc.I('jpmt-c3-tb', 20, 318, '<span>会議室 · meeting room</span>', { w: 450, h: 40, cls: 'jpmt-table' }) +
      FIGS.map(function (f) { return K.fig(sc, f[0], f[1], 228, f[2], f[3], f[4]); }).join('') +
      sc.I('jpmt-c3-tok', 0, 0, 'speaking', { cls: 'jpmt-tok' }) +
      K.bub(sc, 'jpmt-c3-bu', 400) +
      sc.I('jpmt-c3-kit', 490, 50, '<div class="hd">phrase kit</div>' + PK.map(function (p, k) {
        return '<div class="jpmt-row ' + p[4] + '" id="jpmt-c3-r' + k + '"><b>' + (k + 1) + '</b><span>' + jp(p[0], '', p[3]) + '</span></div>';
      }).join(''), { w: 290, cls: 'card gray jpmt-c3-kit' }) +
      K.moral(sc, 'jpmt-c3-moral', 'Signal first, speak briefly, close with 以上です');
    var BASE = 'jpmt-c3-st jpmt-c3-tb ' + FIG_IDS + ' jpmt-c3-kit';
    var kit = function (a, upto, on) {
      PK.forEach(function (p, k) {
        a.rm('jpmt-c3-r' + k, 'jpmt-on jpmt-dim'); K.flag(a, 'jpmt-c3-r' + k, 'hidden', k > upto);
        if (k === on) a.add('jpmt-c3-r' + k, 'jpmt-on');
      });
    };
    var turn = function (k) {
      return function (a) {
        var p = PK[k], who = p[5], x = FX[who];
        a.text('jpmt-c3-st', jp(p[3], '', ''));
        kit(a, k, k);
        a.rm(FIG_IDS, 'jpmt-talk jpmt-hand'); K.mood(a, FIG_IDS, null);
        a.add(who, 'jpmt-talk');
        if (k === 0 || k === 6) a.add(who, 'jpmt-hand');
        if (k === 3 || k === 4) K.mood(a, who, 'hap');
        a.move('jpmt-c3-tok', x - 8, 206);
        var left = Math.min(Math.max(x - 20, 20), 70);
        K.speak(a, 'jpmt-c3-bu', left, 108, x - left > 230 ? 'br' : 'bl', p[4], jp(p[0], p[1], p[2]));
        K.paint(a, sc.all, BASE + ' jpmt-c3-tok jpmt-c3-bu');
      };
    };
    var said = [
      'You want to speak. Raise a hand slightly and ask <b>一点よろしいでしょうか</b>: “may I raise one point?”',
      'Make your point briefly, then hand the floor back with <b>以上です</b>: “that is all.” It tells everyone you are done.',
      'Quiet people are often <b>invited</b> by the chair: 〜さん、いかがですか (“what do you think?”). Have a short answer ready.',
      'To agree with someone senior, <b>おっしゃる通りだと思います</b> is polite and warm.',
      'Better than plain agreement: agree, then <b>add something</b>. その上で means “building on that”.',
      '<b>補足させていただきます</b> adds detail to what someone just said, without taking over.',
      'Cutting in is rare. If you must (a wrong fact, no time left), soften it: <b>お話の途中で失礼します</b>.'
    ];
    S.push({
      level: 'core', id: 'meeting-phrases', title: 'Taking Your Turn in a Meeting', pillar: 'Phrases', file: 'meeting-phrases.md',
      tag: 'How to <b>ask for the floor</b>, agree, add a point and <b>end your turn</b>, with seven phrases you can use tomorrow.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Hayashi is speaking. In many Japanese meetings people wait for a <b>pause</b>, or for the chair to call on them, before they speak.', run: function (a) {
          a.text('jpmt-c3-st', jp('発言', 'hatsugen', 'speaking up'));
          kit(a, -1, -1);
          a.rm(FIG_IDS, 'jpmt-talk jpmt-hand'); K.mood(a, FIG_IDS, null); a.add('jpmt-c3-ha', 'jpmt-talk');
          a.move('jpmt-c3-tok', FX['jpmt-c3-ha'] - 8, 206);
          K.speak(a, 'jpmt-c3-bu', 70, 108, 'bl', 'gray', jp('…という状況です。', '…to iu jōkyō desu.', '…so that is the situation.'));
          K.paint(a, sc.all, BASE + ' jpmt-c3-tok jpmt-c3-bu');
        }, wait: 3800 }
      ].concat(PK.map(function (p, k) {
        return { line: N.at(LINES[k]), say: said[k], run: turn(k), wait: 4000 };
      })).concat([
        { line: N.at('t1'), say: 'Signal first, speak briefly, close with <b>以上です</b>. Seven phrases cover most of a meeting.', run: function (a) {
          a.text('jpmt-c3-st', jp('発言', 'hatsugen', 'speaking up'));
          kit(a, PK.length - 1, -1);
          a.rm(FIG_IDS, 'jpmt-talk jpmt-hand'); K.mood(a, FIG_IDS, 'hap');
          a.move('jpmt-c3-tok', FX['jpmt-c3-ta'] - 8, 206);
          K.paint(a, sc.all, BASE + ' jpmt-c3-moral');
        }, wait: 3800 }
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'meeting-flow': {
      facts: [['会議 kaigi', 'Meeting'], ['議題 gidai', 'Agenda item'], ['司会 shikai', 'Chair, facilitator'], ['書記 shoki', 'Note-taker'],
        ['議事録 gijiroku', 'Minutes of a meeting'], ['決定事項 kettei jikō', 'Things decided'], ['お疲れさまです', 'Everyday greeting between colleagues']],
      pitfalls: ['Arriving exactly on time: many teams expect you a few minutes early, especially for meetings with clients.',
        'Saying お疲れさまです to a client from outside: with clients, use いつもお世話になっております instead.',
        'Leaving without the decisions confirmed, so each person remembers a different outcome.'],
      uses: ['Weekly team meetings (定例会議, teirei kaigi) follow this shape closely.',
        'If you chair, use the six steps as your script: one phrase per step is enough to sound natural.'],
      interview: [{ q: 'You are asked to chair a meeting in Japanese for the first time. How do you prepare?',
        a: 'Send the agenda the day before, plan the time per item, prepare one opening phrase per step, and keep the last minutes to confirm decisions and owners.' }]
    },
    'horenso': {
      facts: [['報告 hōkoku', 'Report results or progress to the person who gave the task'], ['連絡 renraku', 'Pass on facts to everyone concerned'],
        ['相談 sōdan', 'Ask advice before deciding'], ['中間報告 chūkan hōkoku', 'Progress report midway'], ['完了報告 kanryō hōkoku', 'Report that a task is finished']],
      pitfalls: ['Waiting until the task is finished to say anything: bosses expect a 中間報告 on longer work.',
        'Putting your opinion into a 連絡: keep facts and views apart.',
        'Going to 相談 with no idea of your own: bring at least one option.'],
      uses: ['Many Japanese companies teach 報連相 to new employees in their first weeks.',
        'Chat tools follow the same habits: a short 報告 when you finish, a 連絡 in the team channel when a date moves.'],
      interview: [{ q: 'What does 報連相 mean to you as a team member?',
        a: 'Keeping my boss and team informed without being asked: report results and progress, pass on facts, and consult before I decide something unclear, especially when there is a problem.' }]
    },
    'meeting-phrases': {
      facts: [['発言 hatsugen', 'Speaking, a remark in a meeting'], ['一点 itten', 'One point'], ['補足 hosoku', 'Adding information'],
        ['賛成 sansei', 'Agreement, in favour'], ['以上です ijō desu', 'That is all (end of my turn)']],
      pitfalls: ['Speaking for a long time without a clear end: close with 以上です so others know it is their turn.',
        'Using おっしゃる通り sarcastically or for every remark: it loses its warmth.',
        'Interrupting a senior person for a small point: wait for a pause or write it in the chat.'],
      uses: ['Online meetings: say 一点よろしいでしょうか or use the raise-hand button, then unmute.',
        'Use 補足させていただきます when a teammate gives a partial answer to a client.'],
      interview: [{ q: 'In a meeting you disagree with a point but nobody asks you. What do you do?',
        a: 'Wait for a pause and ask for the floor politely (一点よろしいでしょうか), make one short point, and close with 以上です. If it is sensitive, talk to the person after the meeting.' }]
    }
  });
})();
