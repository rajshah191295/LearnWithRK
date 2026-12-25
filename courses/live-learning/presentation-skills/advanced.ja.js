/* Presentation Skills track: Advanced lessons (level 'adv'): presenting to executives, the persuasive story
 * arc, remote and hybrid talks. Stage is 800 x 450 px; NOTES panel lines are found by fixed keys (N.at).
 * Every step paints its full end state; every number on stage comes from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Classes and ids start with psk (CSS: advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('psk1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  var FIG = '<svg class="psk-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psk-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psk-hd" cx="32" cy="20" r="14"/></svg>';

  var S = [];

  /* ======================= 7. Presenting to Executives ======================= */
  (function () {
    var K = kit('psk3a-'), it = K.it;
    var N = notes('exec-briefing', [
      ['h', '# 経営層へのプレゼン'],
      ['h1', '時間は少なく、割り込みは多く、決めることは一つ'],
      ['', ''],
      ['pl', '# 短くなる前提で準備する'],
      ['pl1', '- 20 分の枠が 5 分に縮むこともある'],
      ['pl2', '- 最初のスライド 1 枚だけで話が成り立つか？'],
      ['', ''],
      ['af', '# 答えを先に'],
      ['af1', '- スライド 1：必要な決定、理由、コスト'],
      ['af2', '- その後は判断に必要な根拠だけ'],
      ['', ''],
      ['ap', '# 詳細は付録へ'],
      ['ap1', '- 本編：3〜5 枚'],
      ['ap2', '- 付録：データ、手法、選択肢'],
      ['', ''],
      ['hi', '# 割り込みは良い知らせ'],
      ['hi1', '- 質問が向かう方へついていく'],
      ['hi2', '- 予備スライドへ飛び、また戻る'],
      ['', ''],
      ['cl', '# 依頼で締める'],
      ['cl1', '- 「Y までに X をご承認いただけますか？」'],
      ['cl2', '- 決定事項と担当者を書き留める'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 決定から始め、詳細は相手に引き出してもらう']
    ]);
    var DECK = ['背景', '経緯', 'チーム', '手法', '案 A', '案 B', '案 C', 'データ：利用状況', '削減額の試算', 'リスク', 'スケジュール', 'コスト', '効果', '依頼事項'];
    /* main deck: [index in DECK, new title] */
    var MAIN = [[13, '決定：1,800 万円の承認'], [0, 'なぜ今か'], [11, 'コストと回収期間'], [9, 'リスクと対策']];
    var MODEL = 8;
    var SLOT0 = 20 * 60, SLOT1 = 5 * 60;
    var PER_OLD = Math.round(SLOT0 / DECK.length), REACH = Math.floor(SLOT1 / PER_OLD) + 1;
    var PER_NEW = SLOT1 / MAIN.length;
    var COST = 18.0, SAVE = 9.0, PAYBACK = COST / SAVE;
    var APPX = DECK.map(function (d, i) { return i; }).filter(function (i) { return !MAIN.some(function (m) { return m[0] === i; }); });
    if (DECK.length !== 14 || PER_OLD !== 86 || REACH !== 4 || PER_NEW !== 75 || PAYBACK !== 2 || APPX.length !== 10 || APPX.indexOf(MODEL) < 0) throw new Error('exec-briefing: data drifted');
    var tx = function (i) { return 20 + (i % 7) * 82; }, ty = function (i) { return 36 + Math.floor(i / 7) * 58; };
    var html = it('lab0', 20, 14, fmt('Aiko の資料（ストーリー順、{0} 枚）', DECK.length), { cls: 'psk-lab' });
    DECK.forEach(function (d, i) {
      html += it('s' + i, tx(i), ty(i), '<span class="psk3a-n">' + (i + 1) + '</span><span id="psk3a-t' + i + '">' + d + '</span>', { w: 76, h: 48, cls: 'psk-slide psk3a-th' });
    });
    html +=
      it('lab1', 20, 156, fmt('本編（{0} 枚）', MAIN.length), { cls: 'psk-lab' }) +
      it('lab2', 20, 266, fmt('付録（{0} 枚、聞かれたときだけ見せる）', APPX.length), { cls: 'psk-lab' }) +
      it('clock', 610, 30, '<div class="hd">持ち時間</div><div class="psk-big" id="psk3a-min">20 分</div>' +
        '<div class="psk-row"><span>1 枚あたり</span><b id="psk3a-per">' + fmt('{0} 秒', PER_OLD) + '</b></div>' +
        '<div class="psk-cap" id="psk3a-cc">今のところ時間は十分…。</div>', { w: 170, cls: 'card gray' }) +
      it('pay', 610, 170, '<div class="hd">回収期間</div>' + fmt('コスト ¥{0}M ÷ 年間削減 ¥{1}M = <b>{2} 年</b>', COST.toFixed(1), SAVE.toFixed(1), PAYBACK.toFixed(1)), { w: 170, cls: 'psk-box blue' }) +
      it('cfo', 610, 250, '<b>CFO：</b>「9 百万円の削減は、どこまで確かですか？」', { w: 170, cls: 'psk-box amber' }) +
      it('dec', 610, 250, '<div class="hd">決定記録</div>' +
        '<div class="psk-row"><span>承認</span><b>¥18.0M</b></div><div class="psk-row"><span>担当</span><b>Aiko</b></div><div class="psk-row"><span>開始</span><b>4 月</b></div>', { w: 170, cls: 'card green' }) +
      I('psk3a-moral', 0, 398, moralHtml('決定から始め、詳細は相手に引き出してもらう'), { w: 800, cls: 'moral hidden' });
    var ALL = DECK.map(function (d, i) { return 's' + i; }).join(' ');
    var size = function (a, i, w, h) { a.css('psk3a-s' + i, 'width', w + 'px'); a.css('psk3a-s' + i, 'height', h + 'px'); };
    /* deck states: 0 story order, 1 slot cut (reach marked), 2 answer first, 3 main deck, 4 appendix */
    var deck = function (a, s) {
      DECK.forEach(function (d, i) {
        var id = 'psk3a-s' + i;
        a.rm(id, 'psk3a-dim psk3a-sm green red'); a.text('psk3a-t' + i, d);
        a.move(id, tx(i), ty(i)); size(a, i, 76, 48);
        if (s === 1 && i >= REACH) a.add(id, 'psk3a-dim');
        if (s === 1 && i === DECK.length - 1) a.add(id, 'red');
      });
      if (s >= 2) { a.move('psk3a-s13', 20, 176); size(a, 13, 135, 74); a.text('psk3a-t13', MAIN[0][1]); a.add('psk3a-s13', 'green'); }
      if (s >= 3) MAIN.forEach(function (m, j) { if (j) { a.move('psk3a-s' + m[0], 20 + j * 147, 176); size(a, m[0], 135, 74); a.text('psk3a-t' + m[0], m[1]); } });
      if (s >= 4) APPX.forEach(function (i, j) { a.move('psk3a-s' + i, 20 + j * 58, 286); size(a, i, 54, 44); a.add('psk3a-s' + i, 'psk3a-sm'); });
    };
    var clock = function (a, min, per, cap, t) {
      a.text('psk3a-min', fmt('{0} 分', min)); a.text('psk3a-per', fmt('{0} 秒', per)); a.text('psk3a-cc', cap);
      a.rm('psk3a-clock', TONES); a.add('psk3a-clock', t);
    };
    var CAP_CUT = fmt('1 枚 {0} 秒だと、スライド {1} までしか進めません。依頼はスライド {2} です。', PER_OLD, REACH, DECK.length);
    var CAP_FIT = fmt('{0} 枚 × {1} 秒 = {2} 秒。収まります。', MAIN.length, PER_NEW, SLOT1);
    S.push({
      level: 'adv', id: 'exec-briefing', title: '経営層へのプレゼン', pillar: 'リーダーシップ', file: 'exec-briefing.md',
      tag: '経営層にはまず<b>決定事項</b>を。本編は短く、詳細は付録に、そして明確な依頼を。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Aiko は Sakura Systems の経営陣に 20 分の枠をもらいました。{0} 枚のスライドは話を順番に語り、依頼は最後に出てきます。', DECK.length), run: function (a) {
          K.paint(a, 'lab0 clock ' + ALL); deck(a, 0); clock(a, 20, PER_OLD, '今のところ時間は十分…。', 'gray');
        }, wait: 3800 },
        { line: N.at('pl', 'pl1'), say: fmt('会議が押して、持ち時間は<b>5 分</b>に。1 枚 {0} 秒では、スライド {1} までしか届きません。依頼は一度も伝わらないのです。', PER_OLD, REACH), run: function (a) {
          K.paint(a, 'lab0 clock ' + ALL); deck(a, 1); clock(a, 5, PER_OLD, CAP_CUT, 'red');
        }, wait: 4000 },
        { line: N.at('af', 'af1', 'pl2'), say: 'そこで彼女は<b>答え</b>から始めます。必要な決定、その理由、コストをすべてスライド 1 に。この 1 枚だけで会議が成り立ちます。', run: function (a) {
          K.paint(a, 'lab0 lab1 clock ' + ALL); deck(a, 2); clock(a, 5, PER_OLD, CAP_CUT, 'red');
        }, wait: 4000 },
        { line: N.at('af2', 'ap1'), say: '続いて、判断に必要な根拠だけ：なぜ今か、コストと回収期間、リスクと対策。本編は 4 枚です。', run: function (a) {
          K.paint(a, 'lab0 lab1 clock ' + ALL); deck(a, 3); clock(a, 5, PER_NEW, CAP_FIT, 'green');
        }, wait: 3800 },
        { line: N.at('ap', 'ap2'), say: fmt('残りの {0} 枚は<b>付録</b>へ。準備はできていますが、聞かれたときだけ見せます。', APPX.length), run: function (a) {
          K.paint(a, 'lab1 lab2 clock ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green');
        }, wait: 3800 },
        { line: N.at('af1'), say: fmt('数字は口で言えるほどシンプル：コスト ¥{0}M、年間削減 ¥{1}M、回収期間は<b>{2} 年</b>。', COST.toFixed(1), SAVE.toFixed(1), PAYBACK.toFixed(1)), run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green'); a.flash('psk3a-pay');
        }, wait: 3800 },
        { line: N.at('hi', 'hi1', 'hi2'), say: 'スライド 2 で CFO が割り込みます。これは良い知らせ、関心がある証拠です。彼女は付録の<b>削減額の試算</b>へすぐ飛びます。', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay cfo ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green');
          a.move('psk3a-s' + MODEL, 200, 30); size(a, MODEL, 190, 100); a.rm('psk3a-s' + MODEL, 'psk3a-sm'); a.add('psk3a-s' + MODEL, 'glow');
          a.add('psk3a-s' + MAIN[2][0] + ' psk3a-s' + MAIN[3][0], 'psk3a-dim');
        }, wait: 4000 },
        { line: N.at('hi2'), say: '削減額をどう測ったかを 2 文で説明し、元の場所へ戻ります。質問のおかげで提案はむしろ強くなりました。', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green'); a.rm('psk3a-s' + MODEL, 'glow');
        }, wait: 3600 },
        { line: N.at('cl', 'cl1', 'cl2'), say: '最後ははっきりと依頼します：「1,800 万円、4 月開始でご承認いただけますか？」決定と担当者は記録に残します。', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay dec ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green'); a.flash('psk3a-dec');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: '答えを先に出したから、5 分で足りました。<b>決定から始め、詳細は相手に引き出してもらう。</b>', run: function (a) {
          K.paint(a, 'lab1 lab2 clock pay dec moral ' + ALL); deck(a, 4); clock(a, 5, PER_NEW, CAP_FIT, 'green');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 8. The Persuasive Story Arc ======================= */
  (function () {
    var K = kit('psk3b-'), it = K.it;
    var N = notes('story-arc', [
      ['h', '# 人を動かすストーリーの流れ'],
      ['h1', '「今の姿」から「ありうる未来」へ人を動かす'],
      ['', ''],
      ['ct', '# 対比'],
      ['ct1', '- 今の姿：今日の痛み、相手の言葉で'],
      ['ct2', '- ありうる未来：より良い将来'],
      ['ct3', '- 行き来して緊張感をつくる'],
      ['', ''],
      ['mc', '# 具体的に'],
      ['mc1', '- 一つの実例は平均値に勝る'],
      ['mc2', '- 数字を人の実感に置き換える'],
      ['', ''],
      ['ob', '# 「でも」を先に言う'],
      ['ob1', '- 主な反論を相手より先に出す'],
      ['ob2', '- 根拠を示して答える'],
      ['', ''],
      ['ca', '# 行動の呼びかけ'],
      ['ca1', '- 小さく明確な次の一歩：誰が、何を、いつまでに'],
      ['', ''],
      ['en', '# 未来で終える'],
      ['en1', '- 問題ではなく、ありうる未来で締める'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 対比、実例、反論、依頼']
    ]);
    var DAYS0 = 9, DAYS1 = 1, CASE = 12, YES = 7, ASKED = 10;
    if (DAYS0 - DAYS1 !== 8 || CASE <= DAYS0 || Math.round(YES / ASKED * 100) !== 70) throw new Error('story-arc: data drifted');
    var HI = 128, LO = 262;
    /* [x, y, label, card side, tone] */
    var PTS = [
      [110, LO, fmt('現状：口座開設まで {0} 日。佐藤様は {1} 日待ちました。', DAYS0, CASE), 'below', 'red'],
      [210, HI, fmt('未来：口座開設は {0} 日で', DAYS1), 'above', 'green'],
      [310, LO, '現状：職員が紙の書類をすべて手入力', 'below', 'red'],
      [410, HI, '未来：書類は自動チェック、職員はお客様に電話', 'above', 'green'],
      [505, LO + 30, fmt('「でも高齢のお客様は紙が好き」→ 紙も残します。{1} 人中 {0} 人がオンラインを希望。', YES, ASKED), 'below', 'amber'],
      [600, HI, '依頼：5 月から 1 支店で試行', 'above', 'purple'],
      [740, HI - 20, '新しいお客様は誰でも 1 日で利用開始', 'above', 'green']
    ];
    var html =
      it('bh', 14, HI - 8, 'ありうる未来', { cls: 'psk-lab psk3b-band' }) +
      it('bl', 14, LO - 8, '今の姿', { cls: 'psk-lab psk3b-band' }) +
      it('gh', 0, HI, '', { w: 800, cls: 'psk3b-guide' }) +
      it('gl', 0, LO, '', { w: 800, cls: 'psk3b-guide' }) +
      '<svg class="wires psk3b-svg" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' +
      PTS.slice(1).map(function (p, k) { var q = PTS[k]; return '<path id="psk3b-w' + k + '" class="psk3b-seg" pathLength="1" d="M' + q[0] + ' ' + q[1] + ' L' + p[0] + ' ' + p[1] + '"/>'; }).join('') +
      '<path id="psk3b-flat" class="psk3b-flat" pathLength="1" d="M110 195 L740 195"/></svg>';
    PTS.forEach(function (p, k) {
      html += it('d' + k, p[0] - 7, p[1] - 7, '', { w: 14, h: 14, cls: 'psk3b-dot ' + p[4] });
      var cy = p[3] === 'above' ? p[1] - 14 : p[1] + 14;
      var cx = Math.min(800 - 136, Math.max(4, p[0] - 66));
      html += it('c' + k, cx, cy, p[2], { w: 132, cls: 'psk-box psk3b-card ' + p[4] + (p[3] === 'above' ? ' psk3b-up' : '') });
    });
    html +=
      it('flab', 14, 170, '事実の羅列：平らな一本線', { cls: 'psk-lab psk3b-flab' }) +
      it('hum', 600, 300, fmt('{0} 日 → {1} 日：新しいお客様一人ひとりに 1 週間以上が戻る', DAYS0, DAYS1), { w: 196, cls: 'psk-box blue' }) +
      I('psk3b-moral', 0, 398, moralHtml('対比、実例、反論、依頼'), { w: 800, cls: 'moral hidden' });
    var upTo = function (n) {
      var out = 'bh bl gh gl';
      for (var k = 0; k < n; k++) out += ' d' + k + ' c' + k;
      return out;
    };
    var wires = function (a, n) {
      for (var k = 0; k < PTS.length - 1; k++) { if (k < n - 1) a.add('psk3b-w' + k, 'drawn'); else a.rm('psk3b-w' + k, 'drawn'); }
    };
    var flat = function (a, on) { if (on) a.add('psk3b-flat', 'drawn'); else a.rm('psk3b-flat', 'drawn'); };
    var step = function (a, n, extra) { K.paint(a, upTo(n) + (extra ? ' ' + extra : '')); wires(a, n); flat(a, false); a.flash('psk3b-d' + (n - 1)); };
    S.push({
      level: 'adv', id: 'story-arc', title: '人を動かすストーリーの流れ', pillar: '説得', file: 'story-arc.md',
      tag: '<b>今の姿</b>と<b>ありうる未来</b>を行き来し、反論に先に触れ、明確な依頼ひとつとともに未来の姿で締めくくります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'ct', 'ct1', 'mc1'), say: fmt('Mina は Kumo Insurance の管理職にオンライン申込を支持してほしいと考えています。まず<b>今の姿</b>を、{0} 日待たされた一人のお客様を通して伝えます。', CASE), run: function (a) {
          step(a, 1);
        }, wait: 4000 },
        { line: N.at('ct2'), say: fmt('次に<b>ありうる未来</b>へ：口座開設は {0} 日で。二本の線の差こそが、人に関心を持たせます。', DAYS1), run: function (a) {
          step(a, 2);
        }, wait: 3800 },
        { line: N.at('ct3'), say: '再び今へ：職員は紙の書類をすべて手入力しています。<b>今</b>と<b>未来</b>を行き来するたびに、緊張感が高まります。', run: function (a) {
          step(a, 3);
        }, wait: 3800 },
        { line: N.at('ct2', 'ct3'), say: 'そしてまた上へ：書類が自動でチェックされ、職員はお客様と話すことに時間を使えます。', run: function (a) {
          step(a, 4);
        }, wait: 3600 },
        { line: N.at('mc', 'mc2'), say: fmt('数字を<b>人の実感</b>に置き換えます：{0} 日が {1} 日になれば、新しいお客様一人ひとりに 1 週間以上が戻ってきます。', DAYS0, DAYS1), run: function (a) {
          step(a, 4, 'hum'); a.flash('psk3b-hum');
        }, wait: 3800 },
        { line: N.at('ob', 'ob1', 'ob2'), say: fmt('誰かが言う前に、自分から<b>反論</b>を挙げます：高齢のお客様は紙が好き。答えは、紙は残す、そして {1} 人中 {0} 人がオンラインを希望しているという事実です。', YES, ASKED), run: function (a) {
          step(a, 5, 'hum');
        }, wait: 4200 },
        { line: N.at('ca', 'ca1'), say: '<b>行動の呼びかけ</b>は小さく明確に：5 月から 1 支店で試行。「はい」と言いやすい依頼です。', run: function (a) {
          step(a, 6, 'hum');
        }, wait: 3600 },
        { line: N.at('en', 'en1'), say: '最後は問題ではなく<b>ありうる未来</b>で終えます。会場に残る最後の絵は、より良い未来です。', run: function (a) {
          step(a, 7, 'hum');
        }, wait: 3600 },
        { line: N.at('tk'), say: '事実を並べただけなら、平らな一本線です。この流れが、関心を持つ理由と向かう先を与えます。', run: function (a) {
          K.paint(a, upTo(7) + ' hum flab'); wires(a, 7); flat(a, true);
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: '今と未来、実例、「でも」、依頼。<b>対比、実例、反論、依頼。</b>', run: function (a) {
          K.paint(a, upTo(7) + ' hum flab moral'); wires(a, 7); flat(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 9. Remote and Hybrid Talks ======================= */
  (function () {
    var K = kit('psk3c-'), it = K.it;
    var N = notes('remote-presenting', [
      ['h', '# リモートとハイブリッドのプレゼン'],
      ['h1', '画面越しでは、注意はすぐに離れる'],
      ['', ''],
      ['su', '# 準備'],
      ['su1', '- カメラは目の高さ、照明は顔の正面から'],
      ['su2', '- ノート PC のマイクよりヘッドセット'],
      ['su3', '- ポップアップと通知はオフに'],
      ['', ''],
      ['lk', '# レンズを見る'],
      ['lk1', '- アイコンタクト = カメラを見ること'],
      ['lk2', '- メモはカメラのすぐ下に置く'],
      ['', ''],
      ['en', '# 数分ごとに参加してもらう'],
      ['en1', '- 質問、投票、チャットへの問いかけ'],
      ['en2', '- 名前を呼んで、やさしく指名する'],
      ['', ''],
      ['hy', '# ハイブリッドの会議室'],
      ['hy1', '- 最初の質問はリモート参加者に'],
      ['hy2', '- 会議室には良いマイクとカメラを'],
      ['', ''],
      ['pb', '# プラン B'],
      ['pb1', '- PDF を事前に送る。共同ホストも画面共有できるように'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 会議室ではなく、画面に合わせて設計する']
    ]);
    var PEOPLE = ['Aya', 'Ben', 'Chen', 'Dai', 'Eri', 'Finn', 'Gita', '大阪会議室（4 人）'];
    var DRIFT = [1, 3, 4, 5, 7];        /* tiles that drift after 12 min of talking (illustration) */
    var STILL_OFF = [5];                /* still away after the poll */
    var TALK = 30, EVERY = 5;
    var MARKS = [];
    for (var t = EVERY; t < TALK; t += EVERY) MARKS.push(t);
    var ATT0 = PEOPLE.length - DRIFT.length, ATT1 = PEOPLE.length - STILL_OFF.length;
    if (PEOPLE.length !== 8 || ATT0 !== 3 || ATT1 !== 7 || MARKS.length !== 5) throw new Error('remote-presenting: data drifted');
    var TW = 158, THh = 58;
    var tile = function (k) { return [290 + (k % 3) * (TW + 8), 26 + Math.floor(k / 3) * (THh + 8)]; };
    var html =
      it('set', 20, 26, '<div class="hd">Ren のセットアップ（横から）</div>' +
        '<svg class="psk3c-side" viewBox="0 0 240 120" aria-hidden="true">' +
        '<circle class="psk3c-sun" id="psk3c-lamp" cx="214" cy="26" r="11"/>' +
        '<circle class="psk3c-head" cx="150" cy="44" r="18"/><path class="psk3c-body" d="M122 120 C122 84 134 70 150 70 C166 70 178 84 178 120 Z"/>' +
        '<rect class="psk3c-desk" x="20" y="100" width="110" height="6"/>' +
        '<rect class="psk3c-stack" id="psk3c-books" x="34" y="62" width="30" height="38"/>' +
        '<rect class="psk3c-cam" id="psk3c-cam" x="40" y="88" width="18" height="12" rx="2"/>' +
        '<path class="psk3c-sight" id="psk3c-sight" d="M58 94 L132 48"/></svg>' +
        '<div class="psk-cap" id="psk3c-sc">カメラが低く、窓が背後に：見る人には鼻の下からの、暗い顔が映ります。</div>', { w: 250, cls: 'card red' }) +
      it('me', 290, 26, '', { w: TW, h: THh, cls: 'psk3c-tile blue' });
    PEOPLE.forEach(function (p, k) {
      var xy = tile(k + 1);
      html += it('p' + k, xy[0], xy[1], '<b>' + p + '</b><small id="psk3c-q' + k + '">視聴中</small>', { w: TW, h: THh, cls: 'psk3c-tile green' });
    });
    html +=
      it('mel', 298, 32, '<b>Ren</b><small id="psk3c-mes">発表中</small>', { w: TW - 16, cls: 'psk3c-in' }) +
      it('chips', 20, 226, '<span class="chip green">ヘッドセット</span> <span class="chip green">通知オフ</span> <span class="chip blue" id="psk3c-nt">メモはレンズの下</span>', { w: 250, cls: 'psk3c-chips' }) +
      it('tl', 20, 300, '<div class="psk3c-axis"></div>' +
        [0, 10, 20, 30].map(function (m) { return '<span class="psk3c-tk" style="left:' + Math.round(m / TALK * 100) + '%">' + fmt('{0} 分', m) + '</span>'; }).join(''), { w: 760, h: 40, cls: 'psk3c-tl' }) +
      it('now', 20 + Math.round(12 / TALK * 760) - 30, 278, fmt('{0} 分経過', 12), { w: 60, cls: 'psk-tag amber' }) +
      MARKS.map(function (m, k) {
        return it('m' + k, 20 + Math.round(m / TALK * 760) - 33, 346, ['質問', '投票', 'チャット', '指名', 'クイズ'][k], { w: 66, cls: 'psk-tag purple psk3c-mk' });
      }).join('') +
      it('att', 610, 222, fmt('集中している人：{1} 枠中 <b id="psk3c-an">{0}</b>', PEOPLE.length, PEOPLE.length), { w: 170, cls: 'psk-box gray' }) +
      it('hyb', 290, 222, '大阪の会議室では 4 人が内輪で話していて、リモート参加者は割って入れません。リモートを先に！', { w: 310, cls: 'psk-box amber' }) +
      it('pb', 290, 222, '<b>プラン B：</b>前日に PDF を送付 · 共同ホストの Aya も資料を共有できる', { w: 310, cls: 'psk-box purple' }) +
      I('psk3c-moral', 0, 398, moralHtml('会議室ではなく、画面に合わせて設計する'), { w: 800, cls: 'moral hidden' });
    var TILES = 'me mel ' + PEOPLE.map(function (p, k) { return 'p' + k; }).join(' ');
    var setup = function (a, good) {
      a.rm('psk3c-set', TONES); a.add('psk3c-set', good ? 'green' : 'red');
      if (good) a.add('psk3c-set', 'psk3c-good'); else a.rm('psk3c-set', 'psk3c-good');
      a.text('psk3c-sc', good ? 'カメラは本を積んで目の高さに、ライトは正面に：明るく均一な顔になります。' : 'カメラが低く、窓が背後に：見る人には鼻の下からの、暗い顔が映ります。');
    };
    var people = function (a, away) {
      PEOPLE.forEach(function (p, k) {
        var off = away.indexOf(k) >= 0;
        a.rm('psk3c-p' + k, TONES); a.add('psk3c-p' + k, off ? 'gray' : 'green');
        a.text('psk3c-q' + k, off ? '別タブ' : '視聴中');
      });
      a.text('psk3c-an', String(PEOPLE.length - away.length));
      a.rm('psk3c-att', TONES); a.add('psk3c-att', away.length > 2 ? 'red' : 'green');
    };
    var MK = MARKS.map(function (m, k) { return 'm' + k; }).join(' ');
    S.push({
      level: 'adv', id: 'remote-presenting', title: 'リモートとハイブリッドのプレゼン', pillar: 'リモート', file: 'remote-presenting.md',
      tag: 'カメラと音声を整え、レンズを見て、<b>数分ごとに参加を促し</b>、リモート参加者を優先します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Ren はビデオ会議で 30 分の報告をします。相手は自宅の同僚と、大阪の会議室にいる人たち。画面越しでは小さな問題も大きく見えます。', run: function (a) {
          K.paint(a, 'set ' + TILES); setup(a, false); people(a, []);
        }, wait: 3800 },
        { line: N.at('su', 'su1'), say: 'まずセットアップ：カメラは<b>目の高さ</b>に（本を積めば十分）、ライトは背後の窓ではなく正面に。', run: function (a) {
          K.paint(a, 'set ' + TILES); setup(a, true); people(a, []);
        }, wait: 3800 },
        { line: N.at('su2', 'su3'), say: 'クリアな音のためにヘッドセット、そして通知はオフ。資料の途中でチャットのポップアップが出てはいけません。', run: function (a) {
          K.paint(a, 'set chips ' + TILES); setup(a, true); people(a, []);
        }, wait: 3400 },
        { line: N.at('lk', 'lk1', 'lk2'), say: 'オンラインでの<b>アイコンタクト</b>とは、顔ではなくレンズを見ること。メモはカメラのすぐ下に置いてあります。', run: function (a) {
          K.paint(a, 'set chips ' + TILES); setup(a, true); people(a, []); a.flash('psk3c-nt'); a.add('psk3c-sight', 'psk3c-on');
        }, wait: 3600 },
        { line: N.at('en'), say: fmt('休みなく 12 分話し続けると、画面は静かになり、人は別のタブへ流れます。ついてきているのは <b>{1} 人中 {0} 人</b>だけ。（イメージです）', ATT0, PEOPLE.length), run: function (a) {
          K.paint(a, 'set chips tl now att ' + TILES); setup(a, true); people(a, DRIFT);
        }, wait: 4000 },
        { line: N.at('en1'), say: fmt('短い<b>投票</b>で人が戻ってきます：{1} 枠中 {0} 枠が再び集中しています。', ATT1, PEOPLE.length), run: function (a) {
          K.paint(a, 'set chips tl now att m1 ' + TILES); setup(a, true); people(a, STILL_OFF);
        }, wait: 3600 },
        { line: N.at('en1', 'en2'), say: fmt('Ren はおよそ {0} 分ごとに参加の場面を用意します。全体で {1} 回、名前を呼んでやさしく意見を聞くことも含めて。', EVERY, MARKS.length), run: function (a) {
          K.paint(a, 'set chips tl att ' + MK + ' ' + TILES); setup(a, true); people(a, []);
        }, wait: 3800 },
        { line: N.at('hy', 'hy1', 'hy2'), say: '<b>ハイブリッド</b>では、会議室はにぎやかで画面の向こうは静か。Ren は毎回、最初の質問をリモート参加者に振ります。', run: function (a) {
          K.paint(a, 'set chips tl att hyb ' + MK + ' ' + TILES); setup(a, true); people(a, []); a.add('psk3c-p7', 'glow');
        }, wait: 3800 },
        { line: N.at('pb', 'pb1'), say: '<b>プラン B</b>：全員に前日 PDF を送ってあり、彼の回線が切れても共同ホストが資料を共有できます。', run: function (a) {
          K.paint(a, 'set chips tl att pb ' + MK + ' ' + TILES); setup(a, true); people(a, []); a.rm('psk3c-p7', 'glow');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: '光、音、レンズ、そして注意を保つ計画。<b>会議室ではなく、画面に合わせて設計する。</b>', run: function (a) {
          K.paint(a, 'set chips tl att pb moral ' + MK + ' ' + TILES); setup(a, true); people(a, []); a.rm('psk3c-p7', 'glow');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'exec-briefing': {
      facts: [
        ['答えを先に', '結論や必要な決定から始める。経緯はその後、必要なら'],
        ['エグゼクティブサマリーのスライド', '決定、理由、コスト、リスクを 1 枚にまとめたスライド'],
        ['付録', '想定質問に備えた予備スライド。本編の流れからは外しておく'],
        ['事前資料', '会議の前に送る資料。会議の時間を議論に使える'],
        ['決定記録', '何が、誰によって決まったか、担当と期日を含めた記録']
      ],
      pitfalls: [
        '何枚もかけて依頼へ近づく：たどり着く前に枠が削られる。',
        '細部をすべて守ろうとする：経営層が判断するのは手法ではなく決定。',
        '割り込みを問題とみなし、予定どおり押し進める。',
        '明確な決定や次の一歩がないまま会議を終える。'
      ],
      uses: [
        '予算や投資の申請。',
        '問題を抱えたプロジェクトのステアリングコミッティ報告。',
        'リーダーの判断が必要なリスクのエスカレーション。'
      ],
      interview: [
        { q: '取締役会で 20 分の予定が、冒頭で「5 分で」と言われました。どうしますか？', a: 'すぐにサマリーのスライドへ進みます。必要な決定、理由、コストを伝え、質問を求めます。残りの資料は、質問に答えるための付録になります。' },
        { q: '経営層へのプレゼンは、チームへのプレゼンとどう違いますか？', a: '経営層はまず決定とその影響を必要とし、時間も短い。チームはやり方や詳細を必要とすることが多い。リーダーには答えから始め、質問に備えて根拠を用意しておきます。' }
      ]
    },
    'story-arc': {
      facts: [
        ['今の姿 / ありうる未来', '今日と、より良い未来とを対比させる手法。プレゼンテーションデザイナーの Nancy Duarte が著書『Resonate』（2010 年）でこの型を紹介しています'],
        ['緊張感', '今と未来の差。聞き手に「解決してほしい」と思わせるもの'],
        ['具体的な実例', '聞き手が思い浮かべられる、名前のある一つの例'],
        ['反論の先取り', 'いちばん強い「でも」を自分から出し、答えること'],
        ['行動の呼びかけ', '望む次の一歩を具体的に。今すぐ同意できるほど小さく']
      ],
      pitfalls: [
        '対比のない事実の壁：正しいが記憶に残らない。',
        '未来を誇張する：ストーリー全体が信用されなくなる。',
        '明らかな反論を無視する：会場は話を聞かずにそれを考え続ける。',
        '未来と依頼ではなく、問題や「ありがとうございました」で終える。',
        '実在のお客様の名前や話を、許可なく使う。'
      ],
      uses: [
        '変革の提案や改革プログラム。',
        '投資家や新規顧客へのピッチ。',
        'プロジェクトの意義を伝えるキックオフ。'
      ],
      interview: [
        { q: '新しいプロセスに懐疑的なチームを、どう説得しますか？', a: '今の痛みを相手の言葉で示し、新しいプロセスで可能になる姿と対比させます。具体的な実例を一つ見せ、主な反論を挙げて根拠で答え、期間を区切った小さな試行をお願いします。' },
        { q: 'なぜ聞き手より先に反論を挙げるのですか？', a: 'よく考えたことが伝わり、答え方も自分で組み立てられるからです。そうしないと、聞き手は反論のことを考え続けて話を聞かなくなります。' }
      ]
    },
    'remote-presenting': {
      facts: [
        ['目の高さのカメラ', 'レンズを目の高さに置く。レンズを見るとアイコンタクトに見える'],
        ['正面からの光', '顔に向いた光。背後の明るい窓は顔をシルエットにしてしまう'],
        ['参加の間隔', '数分ごとに計画した質問、投票、チャットへの問いかけ'],
        ['ハイブリッド会議', '会議室にいる人とリモートの人が混在。リモートの声は埋もれやすい'],
        ['共同ホスト', 'チャット、投票、画面共有を担当できるもう一人']
      ],
      pitfalls: [
        '画面の原稿を読み上げ、目が一度もレンズに向かない。',
        '個人的なチャットや通知が見える状態で、デスクトップ全体を共有する。',
        '具体的な問いかけではなく、沈黙に向かって「質問はありますか？」と聞く。',
        '会議室が内輪で話し、リモート参加者が待たされる。',
        '回線や PC が落ちたときの代わりがない。'
      ],
      uses: [
        '拠点をまたぐ全体会議やプロジェクト報告。',
        'ビデオ会議での顧客向けデモ。',
        '研修やウェビナー。'
      ],
      interview: [
        { q: 'リモートの聞き手を 45 分間引きつけるには？', a: '数分ごとに参加の場面を計画します：投票、チャットでの質問、名前を挙げて意見を聞くこと。スライドはシンプルにし、レンズを見て、共同ホストにチャットを見てもらいます。' },
        { q: 'リモートでのプレゼン前に何を確認しますか？', a: 'カメラは目の高さで正面から照明、ヘッドセットと音声テスト、通知オフ、共有はプレゼン画面だけ、PDF を事前送付、そして共有を引き継げる共同ホストです。' }
      ]
    }
  });
})();
