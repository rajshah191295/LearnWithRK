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
      ['開始', 'kaishi', 'はじめ', 3, 'blue', 'jpmt-c1-ta',
        'お疲れさまです。時間になりましたので、始めさせていただきます。', 'Otsukaresama desu. Jikan ni narimashita node, hajimesasete itadakimasu.', '皆さん、お疲れさまです。時間になったので始めましょう。'],
      ['議題確認', 'gidai kakunin', '議題', 2, 'purple', 'jpmt-c1-ta',
        '本日の議題は三つです。お手元の資料をご覧ください。', 'Honjitsu no gidai wa mittsu desu. O-temoto no shiryō o goran kudasai.', '今日の議題は三つです。配布資料をご覧ください。'],
      ['報告', 'hōkoku', '報告', 15, 'green', 'jpmt-c1-al',
        '先週の進捗についてご報告します。', 'Senshū no shinchoku ni tsuite go-hōkoku shimasu.', '先週の進捗について報告します。'],
      ['議論', 'giron', '議論', 25, 'amber', 'jpmt-c1-ta',
        'この件について、ご意見はありますか。', 'Kono ken ni tsuite, go-iken wa arimasu ka.', 'この件について、意見のある人はいますか？'],
      ['決定事項の確認', 'kettei jikō no kakunin', '決定', 10, 'red', 'jpmt-c1-ta',
        'では、本日の決定事項を確認します。', 'Dewa, honjitsu no kettei jikō o kakunin shimasu.', 'では、今日決まったことを確認しましょう。'],
      ['締め', 'shime', '締め', 5, 'blue', 'jpmt-c1-ta',
        '本日はありがとうございました。', 'Honjitsu wa arigatō gozaimashita.', '今日はありがとうございました。']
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
      ['h', '# 会議の流れ kaigi no nagare · 60 分の会議'],
      ['p0', '1. 開始 kaishi · はじめ (3分)'],
      ['p1', '2. 議題確認 gidai kakunin · 議題 (2分)'],
      ['p2', '3. 報告 hōkoku · 報告 (15分)'],
      ['p3', '4. 議論 giron · 議論 (25分)'],
      ['p4', '5. 決定事項の確認 · 決定 (10分)'],
      ['p5', '6. 締め shime · 締め (5分)'],
      ['b1', ''],
      ['r', '# 役割'],
      ['r1', '司会 shikai · 時間と発言の順番を管理する'],
      ['r2', '書記 shoki · 議事録を書く'],
      ['r3', '参加者 sankasha · 全員: 報告し、質問し、合意する'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- 毎回同じ形: 開始 → 議題 → 報告 → 議論 → 決定 → 締め'],
      ['t2', '- 最後の 15 分は決定事項の確認と締めに使う']
    ], 'meeting-flow');
    /* the minutes in the notes must match the data (the number survives translation) */
    PH.forEach(function (p, k) { if (N.code.split('\n')[N.at('p' + k)].indexOf('(' + p[3]) < 0) throw new Error('meeting-flow: notes minutes'); });

    var sc = K.scene();
    var FIGS = [
      ['jpmt-c1-ta', 150, 'Tanaka', '司会', 'purple'],
      ['jpmt-c1-ha', 300, 'Hayashi', '書記', 'gray'],
      ['jpmt-c1-al', 450, 'Alex', 'あなた', 'blue'],
      ['jpmt-c1-sa', 600, 'Satō', '課長 · 上司', 'green']
    ];
    var FIG_IDS = FIGS.map(function (f) { return f[0]; }).join(' ');
    var bubAt = { 'jpmt-c1-ta': [120, 'bl'], 'jpmt-c1-al': [262, 'br'], 'jpmt-c1-ha': [270, 'bl'] };
    var html = K.strip(sc, 'jpmt-c1-st', 150, 6, 500) +
      sc.I('jpmt-c1-tl', X0, 60, '<div class="jpmt-tline">' + PH.map(function (p, k) {
        var w = segW(k), wide = w >= 60;
        return '<div class="jpmt-seg ' + p[4] + (wide ? '' : ' jpmt-narrow') + '" id="jpmt-c1-s' + k + '" style="width:' + w + 'px">' +
          '<b>' + (wide ? p[0] : String(k + 1)) + '</b>' + (wide ? '<small>' + p[3] + ' 分</small>' : '') + '</div>';
      }).join('') + '</div>', { w: WID }) +
      sc.I('jpmt-c1-now', X0 + 4, 112, 'いま', { cls: 'jpmt-tok' }) +
      sc.I('jpmt-c1-tb', 110, 318, '<span>会議室</span>', { w: 600, h: 40, cls: 'jpmt-table' }) +
      FIGS.map(function (f) { return K.fig(sc, f[0], f[1], 228, f[2], f[3], f[4]); }).join('') +
      K.bub(sc, 'jpmt-c1-bu', 400) +
      sc.I('jpmt-c1-sum', 440, 142, '', { w: 340, cls: 'jpmt-tag amber' }) +
      K.moral(sc, 'jpmt-c1-moral', '開始 → 議題 → 報告 → 議論 → 決定 → 締め');
    var BASE = 'jpmt-c1-st jpmt-c1-tl jpmt-c1-tb ' + FIG_IDS;
    var phase = function (k) {
      return function (a) {
        var p = PH[k];
        a.text('jpmt-c1-st', jp(p[0], p[1], p[2] + ' · ' + p[3] + ' 分'));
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
      '会議は挨拶で<b>始まります</b>。お疲れさまです は、職場の同僚どうしの日常的な挨拶です。',
      '次に司会が<b>議題を確認</b>します (議題, gidai)。何を話すのか全員が分かるようにするためです。',
      '続いて<b>報告</b>です。自分の担当分を報告します。進捗 (shinchoku) は “progress” の意味です。',
      '<b>議論</b>が最大のブロックです: ' + PH[3][3] + ' / ' + TOTAL + ' 分。司会が意見を求めます (ご意見, go-iken)。',
      '終わり近くに、司会が<b>決定事項を確認</b>します (決定事項, kettei jikō)。誰も違う認識のまま帰らないようにするためです。',
      '会議はお礼で<b>締めます</b>。短く、丁寧に、時間どおりに。'
    ];
    S.push({
      level: 'core', id: 'meeting-flow', title: '日本の会議の進み方', pillar: '流れ', file: 'meeting-flow.md',
      tag: '多くの仕事の会議は<b>同じ 6 つのステップ</b>で進みます。その形と、各ステップを始める一言を覚えましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '典型的な社内会議: ' + TOTAL + ' 分、司会 (司会, shikai)、書記、そしてあなた。会議は<b>6 つのステップ</b>で進みます。', run: function (a) {
          reset(a);
          a.text('jpmt-c1-st', jp('会議の流れ', 'kaigi no nagare', '会議の流れ'));
          K.paint(a, sc.all, BASE);
        }, wait: 3600 }
      ].concat(PH.map(function (p, k) {
        return { line: N.at('p' + k), say: said[k], run: phase(k), wait: 4000 };
      })).concat([
        { line: N.at('r1', 'p3', 't2'), say: '時間に注意: 司会は 残り5分です (nokori go-fun desu, “あと 5 分”) と言います。最後の ' + LAST2 + ' 分は<b>決定事項の確認と締め</b>のためです。', run: function (a) {
          reset(a);
          PH.forEach(function (q, j) { a.add('jpmt-c1-s' + j, 'jpmt-done'); });
          a.text('jpmt-c1-st', jp('時間管理', 'jikan kanri', '時間管理'));
          K.speak(a, 'jpmt-c1-bu', 20, 142, 'bl', 'purple', jp('残り5分です。', 'Nokori go-fun desu.', 'あと 5 分です。'));
          a.add('jpmt-c1-ta', 'jpmt-talk');
          a.text('jpmt-c1-sum', '議論 = ' + PH[BIG][3] + ' / ' + TOTAL + ' 分 (' + PCT + '%) · 最後の ' + LAST2 + ' 分 = 決定 + 締め');
          a.move('jpmt-c1-sum', 440, 142);
          K.paint(a, sc.all, BASE + ' jpmt-c1-bu jpmt-c1-sum');
        }, wait: 4400 },
        { line: N.at('t1', 't2'), say: '毎回同じ形: <b>開始、議題、報告、議論、決定、締め</b>。今どのステップかが分かれば、何を言えばいいかも分かります。', run: function (a) {
          reset(a);
          PH.forEach(function (q, j) { a.add('jpmt-c1-s' + j, 'jpmt-done'); });
          a.text('jpmt-c1-st', jp('会議の流れ', 'kaigi no nagare', '会議の流れ'));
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
      ['報告', 'hōkoku', '報告', '結果と進捗 → 上司へ', 'blue'],
      ['連絡', 'renraku', '連絡', '事実 → 関係者全員へ', 'green'],
      ['相談', 'sōdan', '相談', '決める前に → 助言を求める', 'amber']
    ];
    /* moments in one task: [x on the line, word index, label, note, tone] */
    var MK = [
      [70, 2, '相談 · 開始時', 'どう進める？', 'amber'],
      [270, 0, '報告 · 途中', '中間報告', 'blue'],
      [470, 1, '連絡 · 変更', '日程が変わった', 'green'],
      [670, 0, '報告 · 完了', '完了報告', 'blue']
    ];
    if (HR.length !== 3 || MK.length !== 4) throw new Error('horenso: data drifted');
    var N = K.notes([
      ['h', '# 報連相 hōrensō · 3 つの仕事の習慣'],
      ['w1', '報告 hōkoku · 結果と進捗を上司に伝える'],
      ['w2', '連絡 renraku · 関係者全員に事実を知らせる'],
      ['w3', '相談 sōdan · 決める前に助言を求める'],
      ['b1', ''],
      ['f', '# フレーズ'],
      ['f1', '〜の件でご報告があります · 〜について報告がある'],
      ['f2', '結論から申し上げますと · まず結論から言うと'],
      ['f3', 'ご連絡です · お知らせです'],
      ['f4', 'ご相談したいことがあるのですが · 助言をもらいたい'],
      ['b2', ''],
      ['r', '# ルール'],
      ['r1', '- 結論を先に、理由は後に'],
      ['r2', '- 連絡 = 事実だけ。意見は入れない'],
      ['r3', '- 悪い報告ほど早く']
    ], 'horenso');
    var sc = K.scene();
    var FIG_IDS = 'jpmt-c2-al jpmt-c2-ha jpmt-c2-mo jpmt-c2-sa';
    var html = K.strip(sc, 'jpmt-c2-st', 150, 6, 500) +
      HR.map(function (w, k) {
        return sc.I('jpmt-c2-c' + k, 20 + k * 260, 58, '<div class="hd">' + (k + 1) + ' · ' + w[2] + '</div>' + jp(w[0], w[1]) +
          '<div class="jpmt-sm">' + w[3] + '</div>', { w: 240, cls: 'card gray jpmt-c2-card' });
      }).join('') +
      K.fig(sc, 'jpmt-c2-al', 80, 232, 'Alex', 'あなた', 'blue') +
      K.fig(sc, 'jpmt-c2-ha', 330, 232, 'Hayashi', 'チーム', 'gray') +
      K.fig(sc, 'jpmt-c2-mo', 430, 232, 'Mori', 'チーム', 'gray') +
      K.fig(sc, 'jpmt-c2-sa', 660, 232, 'Satō', '課長 · あなたの上司', 'green') +
      K.bub(sc, 'jpmt-c2-bu', 470) +
      sc.I('jpmt-c2-ord', 170, 342, '', { w: 460, cls: 'jpmt-tag blue' }) +
      sc.I('jpmt-c2-line', 40, 346, '', { w: 720, h: 4, cls: 'jpmt-c2-line' }) +
      MK.map(function (m, k) {
        return sc.I('jpmt-c2-m' + k, m[0], 339, '<i></i><b>' + m[2] + '</b><small>' + m[3] + '</small>', { w: 130, cls: 'jpmt-c2-mk ' + m[4] });
      }).join('') +
      sc.I('jpmt-c2-bad', 560, 300, '<i></i><b>問題発生</b><small>すぐに報告</small>', { w: 130, cls: 'jpmt-c2-mk red' }) +
      sc.I('jpmt-c2-q', 120, 196, '', { w: 560, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-c2-moral', '結果は報告、事実は連絡、決める前に相談');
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
      ['お客様が締め切りを金曜日に変更しました。', '連絡'],
      ['マニュアルの初稿が完成しました。', '報告'],
      ['バグの直し方が二つあります。どちらにしますか？', '相談']
    ];
    S.push({
      level: 'core', id: 'horenso', title: '報連相: 報告・連絡・相談', pillar: '報連相', file: 'horenso.md',
      tag: '日本の職場で必ず期待される 3 つの習慣: <b>報告</b>、<b>連絡</b>、<b>相談</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '報連相 (hōrensō) は 3 つの言葉の最初の音をつなげたものです。ほうれん草と同じ音なので覚えやすくなっています。', run: function (a) {
          base(a, -1);
          a.text('jpmt-c2-st', jp('報連相', 'hōrensō', '報告 · 連絡 · 相談'));
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS);
        }, wait: 3800 },
        { line: N.at('w1', 'f1'), say: '<b>報告</b>: 任された仕事の結果や進捗を上司に伝えます。聞かれるのを待たず、自分から伝えに行きます。', run: function (a) {
          base(a, 0);
          a.text('jpmt-c2-st', jp('報告', 'hōkoku', '報告'));
          BUB(a, 'blue', '佐藤課長、A社の件でご報告があります。', 'Satō-kachō, A-sha no ken de go-hōkoku ga arimasu.', '佐藤課長、A 社の件で報告があります。');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu');
          a.later(300, function () { a.send('jpmt-c2-al', 'jpmt-c2-sa', '報告'); });
        }, wait: 4000 },
        { line: N.at('f2', 'r1'), say: '報告は<b>結論</b>から始め、次に理由、最後に詳細です。上司は一番大事なことを最初に聞けます。', run: function (a) {
          base(a, 0);
          a.text('jpmt-c2-st', jp('結論から', 'ketsuron kara', '結論から'));
          BUB(a, 'blue', '結論から申し上げますと、テストは予定どおり完了しました。', 'Ketsuron kara mōshiagemasu to, tesuto wa yotei-dōri kanryō shimashita.', 'まず結論から: テストは予定どおり終わりました。');
          a.text('jpmt-c2-ord', '① 結論 → ② 理由 → ③ 詳細');
          K.mood(a, 'jpmt-c2-sa', 'hap');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu jpmt-c2-ord');
        }, wait: 4200 },
        { line: N.at('w2', 'f3', 'r2'), say: '<b>連絡</b>: 影響を受ける全員に事実を伝えます。意見は入れず、事実だけ: 何を、いつ、どこで。', run: function (a) {
          base(a, 1);
          a.text('jpmt-c2-st', jp('連絡', 'renraku', '連絡'));
          BUB(a, 'green', 'ご連絡です。明日の会議は14時に変更になりました。', 'Go-renraku desu. Ashita no kaigi wa jūyo-ji ni henkō ni narimashita.', 'お知らせです: 明日の会議は午後 2 時に変わりました。');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu');
          a.later(300, function () { a.send('jpmt-c2-al', 'jpmt-c2-ha', '連絡'); a.send('jpmt-c2-al', 'jpmt-c2-mo', '連絡'); a.send('jpmt-c2-al', 'jpmt-c2-sa', '連絡'); });
        }, wait: 4000 },
        { line: N.at('w3', 'f4'), say: '<b>相談</b>: はっきりしないことを決める前に、助言を求めます。今話してよいかを確かめ、自分の考えも持っていきます。', run: function (a) {
          base(a, 2);
          a.text('jpmt-c2-st', jp('相談', 'sōdan', '相談'));
          BUB(a, 'amber', 'ご相談したいことがあるのですが、今5分ほどよろしいでしょうか。', 'Go-sōdan shitai koto ga aru no desu ga, ima go-fun hodo yoroshii deshō ka.', '助言をいただきたいのですが、今 5 分ほど大丈夫ですか？');
          K.mood(a, 'jpmt-c2-sa', 'hap');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu');
        }, wait: 4200 },
        { line: N.at('w1', 'w2', 'w3'), say: '一つの仕事の中で三つすべてを使います: 始めに<b>相談</b>、途中で<b>報告</b>、何かが変わったら<b>連絡</b>、終わったら<b>報告</b>。', run: function (a) {
          base(a, 'all');
          a.text('jpmt-c2-st', jp('一つの仕事で', 'hitotsu no shigoto de', '一つの仕事で'));
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' ' + LINE);
          MK.forEach(function (m, k) { a.later(200 + k * 350, function () { a.flash('jpmt-c2-m' + k); }); });
        }, wait: 4400 },
        { line: N.at('r3'), say: '何か問題が起きたら、解決策がなくても<b>すぐに報告</b>します。悪い知らせほど、上司は早く知る必要があります。', run: function (a) {
          base(a, 0);
          a.text('jpmt-c2-st', jp('悪い報告ほど早く', 'warui hōkoku hodo hayaku', '悪い報告ほど早く'));
          BUB(a, 'red', '悪い知らせですが、先にお伝えします。', 'Warui shirase desu ga, saki ni o-tsutae shimasu.', '悪い知らせですが、最初にお伝えしたいと思います。');
          K.mood(a, 'jpmt-c2-al', 'sad');
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' ' + FIG_IDS + ' jpmt-c2-bu jpmt-c2-bad jpmt-c2-line jpmt-c2-m0 jpmt-c2-m1');
          a.later(300, function () { a.send('jpmt-c2-bad', 'jpmt-c2-sa', '報告', 'red'); });
        }, wait: 4200 },
        { line: N.at('w1', 'w2', 'w3'), say: '確認しましょう。締め切りの変更は全員に関わる事実なので<b>連絡</b>。初稿の完成は<b>報告</b>。選択肢が二つあってまだ答えがないなら<b>相談</b>。', run: function (a) {
          base(a, 'all');
          a.text('jpmt-c2-st', jp('どれ？', 'dore?', 'どれ？'));
          a.text('jpmt-c2-q', '<div class="hd">どの習慣？</div>' + Q.map(function (q, k) {
            return '<div class="jpmt-row ' + HR[[1, 0, 2][k]][4] + '"><b>' + q[1] + '</b><span>' + q[0] + '</span></div>';
          }).join(''));
          K.paint(a, sc.all, 'jpmt-c2-st ' + CARDS + ' jpmt-c2-q');
        }, wait: 4600 },
        { line: N.at('r1', 'r2', 'r3'), say: '結果は報告し、事実は連絡し、決める前に相談し、悪い知らせは早めに。それが報連相です。', run: function (a) {
          base(a, 'all');
          a.text('jpmt-c2-st', jp('報連相', 'hōrensō', '報告 · 連絡 · 相談'));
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
      ['一点よろしいでしょうか。', 'Itten yoroshii deshō ka.', '一点、発言してもよいですか？', '発言を求める', 'blue', 'jpmt-c3-al'],
      ['以上です。', 'Ijō desu.', '私からは以上です。', '発言を終える', 'gray', 'jpmt-c3-al'],
      ['森さん、いかがですか。', 'Mori-san, ikaga desu ka.', '森さん、どう思いますか？', '司会が指名', 'purple', 'jpmt-c3-ta'],
      ['おっしゃる通りだと思います。', 'Ossharu tōri da to omoimasu.', 'まさにそのとおりだと思います。', '同意', 'green', 'jpmt-c3-mo'],
      ['賛成です。その上で、一つ提案があります。', 'Sansei desu. Sono ue de, hitotsu teian ga arimasu.', '賛成です。それを踏まえて、提案があります。', '同意して上乗せする', 'green', 'jpmt-c3-al'],
      ['補足させていただきます。', 'Hosoku sasete itadakimasu.', '付け加えさせてください。', '補足', 'amber', 'jpmt-c3-ha'],
      ['お話の途中で失礼します。', 'O-hanashi no tochū de shitsurei shimasu.', '話に割り込んですみません。', '割り込む（まれに）', 'red', 'jpmt-c3-al']
    ];
    if (PK.length !== 7) throw new Error('meeting-phrases: phrase data drifted');
    var N = K.notes([
      ['h', '# 発言 hatsugen · 自分の番に話す'],
      ['s1', '求める: 一点よろしいでしょうか'],
      ['s2', '終える: 以上です'],
      ['s3', '司会: 〜さん、いかがですか'],
      ['b1', ''],
      ['a', '# 同意して付け加える'],
      ['a1', 'おっしゃる通りだと思います · そのとおりだ'],
      ['a2', '賛成です。その上で、〜 · 賛成、そして〜'],
      ['a3', '補足させていただきます · 付け加える'],
      ['b2', ''],
      ['i', '# 割り込むのは必要なときだけ'],
      ['i1', 'お話の途中で失礼します · 割り込んですみません'],
      ['b3', ''],
      ['t', '# まとめ'],
      ['t1', '- 合図して、短く話し、以上です で締める']
    ], 'meeting-phrases');
    var LINES = ['s1', 's2', 's3', 'a1', 'a2', 'a3', 'i1'];
    var sc = K.scene();
    var FIGS = [
      ['jpmt-c3-ta', 40, 'Tanaka', '司会', 'purple'],
      ['jpmt-c3-ha', 150, 'Hayashi', 'チーム', 'gray'],
      ['jpmt-c3-al', 260, 'Alex', 'あなた', 'blue'],
      ['jpmt-c3-mo', 370, 'Mori', 'チーム', 'green']
    ];
    var FX = {}; FIGS.forEach(function (f) { FX[f[0]] = f[1]; });
    var FIG_IDS = FIGS.map(function (f) { return f[0]; }).join(' ');
    var html = K.strip(sc, 'jpmt-c3-st', 20, 6, 450) +
      sc.I('jpmt-c3-tb', 20, 318, '<span>会議室</span>', { w: 450, h: 40, cls: 'jpmt-table' }) +
      FIGS.map(function (f) { return K.fig(sc, f[0], f[1], 228, f[2], f[3], f[4]); }).join('') +
      sc.I('jpmt-c3-tok', 0, 0, '発言中', { cls: 'jpmt-tok' }) +
      K.bub(sc, 'jpmt-c3-bu', 400) +
      sc.I('jpmt-c3-kit', 490, 50, '<div class="hd">フレーズ集</div>' + PK.map(function (p, k) {
        return '<div class="jpmt-row ' + p[4] + '" id="jpmt-c3-r' + k + '"><b>' + (k + 1) + '</b><span>' + jp(p[0], '', p[3]) + '</span></div>';
      }).join(''), { w: 290, cls: 'card gray jpmt-c3-kit' }) +
      K.moral(sc, 'jpmt-c3-moral', '合図して、短く話し、以上です で締める');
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
      '発言したいときは、軽く手を挙げて<b>一点よろしいでしょうか</b>と尋ねます: “一点、言ってもよいですか？”',
      '要点を短く話したら、<b>以上です</b>で発言を返します: “以上です。” 話し終えたことが全員に伝わります。',
      'あまり話さない人は、司会に<b>指名される</b>ことがよくあります: 〜さん、いかがですか (“どう思いますか？”)。短い答えを用意しておきましょう。',
      '目上の人に同意するなら、<b>おっしゃる通りだと思います</b>が丁寧で温かい言い方です。',
      'ただ同意するよりも、同意してから<b>何かを付け加え</b>ましょう。その上で は “それを踏まえて” という意味です。',
      '<b>補足させていただきます</b>は、相手の発言を奪わずに、今の話に詳しい情報を加えます。',
      '割り込むのはまれです。どうしても必要なら（事実の誤り、時間切れなど）、和らげて言います: <b>お話の途中で失礼します</b>。'
    ];
    S.push({
      level: 'core', id: 'meeting-phrases', title: '会議で自分の番に話す', pillar: 'フレーズ', file: 'meeting-phrases.md',
      tag: '<b>発言を求め</b>、同意し、意見を加え、<b>発言を終える</b>方法を、明日から使える 7 つのフレーズで学びます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '林さんが話しています。日本の会議の多くでは、話す前に<b>間</b>を待つか、司会に指名されるのを待ちます。', run: function (a) {
          a.text('jpmt-c3-st', jp('発言', 'hatsugen', '発言する'));
          kit(a, -1, -1);
          a.rm(FIG_IDS, 'jpmt-talk jpmt-hand'); K.mood(a, FIG_IDS, null); a.add('jpmt-c3-ha', 'jpmt-talk');
          a.move('jpmt-c3-tok', FX['jpmt-c3-ha'] - 8, 206);
          K.speak(a, 'jpmt-c3-bu', 70, 108, 'bl', 'gray', jp('…という状況です。', '…to iu jōkyō desu.', '…という状況です。'));
          K.paint(a, sc.all, BASE + ' jpmt-c3-tok jpmt-c3-bu');
        }, wait: 3800 }
      ].concat(PK.map(function (p, k) {
        return { line: N.at(LINES[k]), say: said[k], run: turn(k), wait: 4000 };
      })).concat([
        { line: N.at('t1'), say: '合図して、短く話し、<b>以上です</b>で締める。この 7 つのフレーズで会議のほとんどに対応できます。', run: function (a) {
          a.text('jpmt-c3-st', jp('発言', 'hatsugen', '発言する'));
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
      facts: [['会議 kaigi', '会議'], ['議題 gidai', '議題（話し合う項目）'], ['司会 shikai', '司会、進行役'], ['書記 shoki', '記録係'],
        ['議事録 gijiroku', '会議の記録'], ['決定事項 kettei jikō', '決まったこと'], ['お疲れさまです', '同僚どうしの日常的な挨拶']],
      pitfalls: ['時間ちょうどに着くこと。特にお客様との会議では、数分前に着くことを期待するチームが多いです。',
        '社外のお客様に お疲れさまです と言うこと。お客様には いつもお世話になっております を使います。',
        '決定事項を確認せずに終わり、一人ひとりが違う結果を覚えていること。'],
      uses: ['週次のチーム会議（定例会議, teirei kaigi）はこの形にほぼ従います。',
        '司会をするなら、6 つのステップを台本として使いましょう。各ステップ一言ずつで、自然に聞こえます。'],
      interview: [{ q: '初めて日本語で会議の司会を頼まれました。どう準備しますか？',
        a: '前日に議題を送り、項目ごとの時間を決め、各ステップの最初の一言を用意し、最後の数分を決定事項と担当者の確認に使います。' }]
    },
    'horenso': {
      facts: [['報告 hōkoku', '任された仕事の結果や進捗を、その仕事をくれた人に伝える'], ['連絡 renraku', '関係者全員に事実を伝える'],
        ['相談 sōdan', '決める前に助言を求める'], ['中間報告 chūkan hōkoku', '途中での進捗報告'], ['完了報告 kanryō hōkoku', '仕事が終わったことの報告']],
      pitfalls: ['仕事が終わるまで何も言わないこと。長い仕事では、上司は中間報告を期待しています。',
        '連絡に自分の意見を入れること。事実と意見は分けましょう。',
        '自分の考えを持たずに相談に行くこと。少なくとも一つは案を持っていきましょう。'],
      uses: ['多くの日本企業では、新入社員が最初の数週間で報連相を教わります。',
        'チャットツールでも同じ習慣です: 終わったら短い報告、日程が変わったらチームのチャンネルで連絡。'],
      interview: [{ q: 'チームの一員として、報連相はあなたにとってどんな意味がありますか？',
        a: '聞かれる前に上司とチームに情報を伝えることです。結果と進捗を報告し、事実を共有し、はっきりしないことは決める前に相談します。問題があるときは特にそうです。' }]
    },
    'meeting-phrases': {
      facts: [['発言 hatsugen', '発言、会議での意見'], ['一点 itten', '一つの点'], ['補足 hosoku', '情報を付け加えること'],
        ['賛成 sansei', '賛成'], ['以上です ijō desu', '以上です（私の発言の終わり）']],
      pitfalls: ['終わりが分からないまま長く話すこと。以上です で締めれば、次の人の番だと伝わります。',
        'おっしゃる通り を皮肉っぽく、あるいは毎回使うこと。温かさがなくなります。',
        '小さな点で目上の人の話に割り込むこと。間を待つか、チャットに書きましょう。'],
      uses: ['オンライン会議: 一点よろしいでしょうか と言うか挙手ボタンを使い、それからミュートを解除します。',
        'チームメンバーがお客様に一部だけ答えたときに 補足させていただきます を使います。'],
      interview: [{ q: '会議で反対意見があるのに、誰にも聞かれません。どうしますか？',
        a: '間を待って丁寧に発言を求め (一点よろしいでしょうか)、短く一点だけ話し、以上です で締めます。デリケートな内容なら、会議の後で本人と話します。' }]
    }
  });
})();
