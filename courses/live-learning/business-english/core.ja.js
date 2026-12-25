/* English for Japanese Speakers track: Foundations lessons (level 'core'): katakana English traps,
 * extra vowels and stress, polite requests without keigo.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with ben- (CSS: core.css).
 * This file also defines window.BEN, the small stage kit the other level files reuse (it loads first).
 * All English examples and Japanese glosses are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var K = window.BEN = {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  /* painter(all) -> function (a, 'ids shown') : shows exactly those ids among `all` */
  K.painter = function (all) {
    return function (a, on) {
      var keep = {};
      on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (on.trim()) a.show(on.trim());
    };
  };
  K.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* an English phrase (what to say) with a Japanese gloss */
  K.ph = function (en, ja) { return '<span class="ben-en">' + en + '</span>' + (ja ? '<span class="ben-ja">' + ja + '</span>' : ''); };
  var FIG = '<svg class="ben-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ben-bd" d="M12 64 C12 46 20 39 32 39 C44 39 52 46 52 64 Z"/>' +
    '<circle class="ben-hd" cx="32" cy="21" r="13"/>' +
    '<circle class="ben-eye" cx="27.5" cy="19.5" r="1.7"/><circle class="ben-eye" cx="36.5" cy="19.5" r="1.7"/>' +
    '<path class="ben-mo ben-mo-ok" d="M28 27 L36 27"/>' +
    '<path class="ben-mo ben-mo-hap" d="M27 25.5 Q32 31 37 25.5"/>' +
    '<path class="ben-mo ben-mo-sad" d="M27 29 Q32 24 37 29"/></svg>';
  K.fig = function (id, x, y, name, role, tone) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 56, cls: 'ben-fig ' + (tone || 'gray') + ' hidden' });
  };
  K.mood = function (a, id, m) { a.rm(id, 'ben-hap ben-sad'); if (m) a.add(id, 'ben-' + m); };
  /* speech bubble; tail bl / br / bc; text set with a.text */
  K.bub = function (id, x, y, w, tail, tone) { return I(id, x, y, '', { w: w, cls: 'ben-bub ben-' + tail + ' ' + (tone || 'gray') + ' hidden' }); };
  /* horizontal meter: inner fill id = id + '-f' */
  K.bar = function (id) { return '<div class="ben-bar"><i id="' + id + '-f"></i></div>'; };

  var S = [];

  /* ======================= 1. Katakana English traps ======================= */
  /* [katakana, what it sounds like, what the listener thinks, what to say] */
  var KW = [
    ['マンション', 'mansion', 'とても大きな豪邸', 'apartment / condo'],
    ['クレーム', 'claim', '何かが本当だと主張すること', 'complaint'],
    ['アポ', 'apo', '英語の単語ではない', 'appointment'],
    ['ノートパソコン', 'notebook PC', '紙のノート？', 'laptop'],
    ['サラリーマン', 'salary man', '英語では使われない', 'office worker'],
    ['スキルアップ', 'skill up', '英語の表現ではない', 'improve my skills'],
    ['リフォーム', 'reform', '法律や制度を変えること', 'renovation'],
    ['コンセント', 'consent', 'permission', '(power) outlet']
  ];
  if (KW.length !== 8 || KW.some(function (w) { return w.length !== 4; })) throw new Error('be-katakana: word data');
  var kwCode = [
    '# カタカナ英語（和製英語）',
    '英語に見えて、意味が違う'
  ].concat(KW.map(function (w) { return w[0] + ' → ' + w[3]; })).concat([
    '',
    '# 送る前にチェック',
    '- 多くのカタカナ語は問題なし（meeting）',
    '- 短縮形（アポ、パソコン）は日本だけ',
    '- 迷ったら平易な言葉で説明する',
    '',
    '# まとめ',
    '- カタカナはヒントであって、証拠ではない'
  ]);
  if (kwCode.length !== 18) throw new Error('be-katakana: notes drifted');
  var KW_ALL = KW.map(function (w, k) { return 'ben-k1-t' + k; }).concat(['ben-k1-ls', 'ben-k1-ct', 'ben-k1-ok', 'ben-k1-ds', 'ben-k1-moral']);
  var kwP = K.painter(KW_ALL);
  var KW_TILES = KW.map(function (w, k) { return 'ben-k1-t' + k; }).join(' ');
  /* tile states: 0 front only, 1 literal shown, 2 fixed */
  var kwState = function (a, st) {
    KW.forEach(function (w, k) {
      var s = st[k] || 0, id = 'ben-k1-t' + k;
      a.rm(id, 'ben-lit ben-fix');
      if (s === 1) a.add(id, 'ben-lit');
      if (s === 2) a.add(id, 'ben-fix');
      K.tone(a, id, s === 2 ? 'green' : s === 1 ? 'red' : 'gray');
    });
    var fixed = st.filter(function (s) { return s === 2; }).length;
    a.text('ben-k1-cn', fixed + ' / ' + KW.length);
    a.css('ben-k1-ct-f', 'width', (100 * fixed / KW.length) + '%');
  };
  var kwSay = function (a, html, t) { a.text('ben-k1-ls', html); K.tone(a, 'ben-k1-ls', t); };
  S.push({
    level: 'core', id: 'be-katakana', title: 'カタカナ英語のわな', pillar: '単語', file: 'katakana-english.md',
    tag: '多くの<b>カタカナ語</b>は英語に見えて意味が違います。よくあるわなと、代わりに言うべき表現を学びます。',
    code: kwCode.join('\n'),
    html: KW.map(function (w, k) {
      return I('ben-k1-t' + k, 20 + (k % 4) * 192, 14 + Math.floor(k / 4) * 146,
        '<div class="ben-kk">' + w[0] + '</div>' +
        '<div class="ben-k1-lit"><em>英語に聞こえる語</em><b>' + w[1] + '</b></div>' +
        '<div class="ben-k1-fix"><em>正しくは</em><b>' + w[3] + '</b></div>', { w: 176, h: 132, cls: 'card ben-k1-tile gray hidden' });
    }).join('') +
      I('ben-k1-ls', 20, 308, '', { w: 556, cls: 'card ben-note gray hidden' }) +
      I('ben-k1-ct', 596, 308, '<span class="ben-lb">修正済み</span><div class="ben-count" id="ben-k1-cn">0 / 8</div>' + K.bar('ben-k1-ct'),
        { w: 184, cls: 'card green hidden' }) +
      I('ben-k1-ok', 20, 308, '<span class="ben-lb">多くの単語は問題なし</span><div class="ben-note">ミーティング = <b>meeting</b> · スケジュール = <b>schedule</b> · サーバー = <b>server</b></div>',
        { w: 556, cls: 'card blue hidden' }) +
      I('ben-k1-ds', 20, 308, '<span class="ben-lb">迷ったら説明する</span>' +
        '<div class="ben-note"><span class="ben-no">I want to skill up.</span> → <b>I want to improve my English skills.</b></div>',
        { w: 556, cls: 'card green hidden' }) +
      K.moral('ben-k1-moral', 'カタカナ語はヒントであって、英語である証拠ではありません'),
    steps: [
      { line: [0, 1], say: 'この8語は英語のようですが、<b>和製英語</b>、つまり日本で作られた英語です。海外の同僚には通じないかもしれません。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct'); kwState(a, []); }, wait: 3600 },
      { line: [2], say: '<b>“I live in a mansion”</b>と言うと、ロンドンの同僚は大きなお屋敷を想像します。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [1]); kwSay(a, '“I live in a mansion.” → 聞き手の想像：<b>とても大きな豪邸</b>', 'red'); a.flash('ben-k1-t0'); }, wait: 3600 },
      { line: [2], say: '多くのマンションは普通の集合住宅です：<b>apartment</b>（米）や<b>flat</b>（英）、持ち家なら<b>condo</b>と言います。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2]); kwSay(a, '“I live in an <b>apartment</b> near the station.”', 'green'); a.flash('ben-k1-t0'); }, wait: 3600 },
      { line: [3], say: '<b>claim</b> は何かが本当だと主張すること、または保険などにお金を請求することです。不満を持つ顧客がするのは<b>complaint</b>です。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2, 2]); kwSay(a, '“We got a <b>complaint</b> from the client.”（“a claim” ではない）', 'green'); a.flash('ben-k1-t1'); }, wait: 3800 },
      { line: [4, 5, 6, 13], say: '<b>アポ</b>や<b>パソコン</b>のような短縮形は日本だけのものです。完全な英語を使います：<b>appointment</b>、<b>laptop</b>、<b>office worker</b>。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2, 2, 2, 2, 2]); kwSay(a, '“I have an <b>appointment</b> at three. I’ll bring my <b>laptop</b>.”', 'green'); }, wait: 3800 },
      { line: [7, 8, 9], say: '<b>Reform</b> は法律や制度に使い、<b>consent</b> は許可という意味です。家なら<b>renovation</b>、壁のコンセントなら<b>outlet</b>と言います。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); kwSay(a, '“Where is the nearest <b>outlet</b>? My laptop is almost dead.”', 'green'); }, wait: 3800 },
      { line: [12], say: 'すべてのカタカナ語を恐れる必要はありません。<b>meeting</b>、<b>schedule</b>、<b>server</b> など、多くの IT 用語は本物の英語です。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ok'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); }, wait: 3400 },
      { line: [14], say: '迷ったら、<b>考えを平易な言葉で説明</b>します。はっきりした簡単な文は必ず通じます。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ds'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); a.flash('ben-k1-ds'); }, wait: 3400 },
      { line: [16, 17], say: 'カタカナはヒントとして扱い、単語を確認するか、言いたいことを説明しましょう。',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-moral'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Extra vowels and stress ======================= */
  /* [word, katakana, morae, added-vowel flags, English syllables] */
  var SW = [
    ['desk', 'デスク', ['デ', 'ス', 'ク'], [0, 1, 1], ['desk']],
    ['strike', 'ストライク', ['ス', 'ト', 'ラ', 'イ', 'ク'], [1, 1, 0, 0, 1], ['strike']],
    ['test', 'テスト', ['テ', 'ス', 'ト'], [0, 1, 1], ['test']],
    ['deadline', 'デッドライン', ['デ', 'ッ', 'ド', 'ラ', 'イ', 'ン'], [0, 0, 1, 0, 0, 0], ['dead', 'line']],
    ['schedule', 'スケジュール', ['ス', 'ケ', 'ジュ', 'ー', 'ル'], [1, 0, 0, 0, 1], ['sched', 'ule']]
  ];
  var swSum = function (f) { return SW.reduce(function (s, w) { return s + f(w); }, 0); };
  var SW_MORA = swSum(function (w) { return w[2].length; });
  var SW_SYL = swSum(function (w) { return w[4].length; });
  var SW_ADD = swSum(function (w) { return w[3].reduce(function (s, v) { return s + v; }, 0); });
  if (SW_MORA !== 22 || SW_SYL !== 7 || SW_ADD !== 10 || SW.some(function (w) { return w[2].length !== w[3].length; })) throw new Error('be-sounds: data drifted');
  /* stress: [syllables, stressed index] */
  var ST = [[['de', 'VEL', 'op'], 1], [['MEET', 'ing'], 0], [['pre', 'sen', 'TA', 'tion'], 2], [['de', 'PLOY'], 1]];
  var swCode = [
    '# 日本語は母音を足す',
    'desk → デスク de-su-ku（3拍）',
    '英語：desk（1拍）',
    'strike → ス・ト・ラ・イ・ク（5拍）',
    'deadline → dead-line（2拍）',
    '',
    '# 1つの音節を強く',
    'de-VEL-op · MEET-ing · pre-sen-TA-tion',
    '',
    '# 意味を変える音',
    'correct ≠ collect (r / l)',
    'three ≠ tree (th / t) · vote ≠ boat (v / b)',
    'つづりを伝える：R as in Romeo, L as in Lima',
    '',
    '# まとめ',
    '- 拍を減らし、強い音節は1つ'
  ];
  var SW_ROWS = SW.map(function (w, k) { return 'ben-k2-r' + k; });
  var SW_ALL = SW_ROWS.concat(['ben-k2-tt', 'ben-k2-st', 'ben-k2-lr', 'ben-k2-sp', 'ben-k2-moral']);
  var swP = K.painter(SW_ALL);
  /* rows: n = how many rows visible; e = rows with English shown; mk = mark added vowels */
  var swRows = function (a, n, e, mk) {
    SW.forEach(function (w, k) {
      var id = 'ben-k2-r' + k;
      a.rm(id, 'ben-m ben-e ben-mk');
      if (k < n) a.add(id, 'ben-m');
      if (k < e) a.add(id, 'ben-e');
      if (mk) a.add(id, 'ben-mk');
    });
    return SW_ROWS.slice(0, n).join(' ');
  };
  S.push({
    level: 'core', id: 'be-sounds', title: '余分な母音とアクセント', pillar: '発音', file: 'sounds.md',
    tag: 'カタカナは<b>母音</b>を足し、どの拍も同じ重さにします。英語は<b>拍が少なく</b>、<b>強い音節</b>が1つあります。',
    code: swCode.join('\n'),
    html: SW.map(function (w, k) {
      return I('ben-k2-r' + k, 20, 16 + k * 54,
        '<div class="ben-s-row"><span class="ben-s-w">' + w[0] + '</span><span class="ben-s-k">' + w[1] + '</span>' +
        '<span class="ben-s-m">' + w[2].map(function (m, j) { return '<span class="ben-mb' + (w[3][j] ? ' ben-add' : '') + '">' + m + '</span>'; }).join('') + '</span>' +
        '<span class="ben-s-e">' + w[4].map(function (s) { return '<span class="ben-eb">' + s + '</span>'; }).join('') + '</span></div>',
        { w: 760, cls: 'hidden' });
    }).join('') +
      I('ben-k2-tt', 20, 300, '<div class="ben-note">カタカナの拍：<b>22</b> · 足した母音：<b>10</b> · 英語の拍：<b>7</b></div>',
        { w: 560, cls: 'card amber hidden' }) +
      I('ben-k2-st', 20, 20, '<span class="ben-lb">1語に強い音節は1つ</span>' + ST.map(function (s) {
        return '<div class="ben-s-st">' + s[0].map(function (x, j) { return '<span' + (j === s[1] ? ' class="ben-on"' : '') + '>' + x.toLowerCase() + '</span>'; }).join('') + '</div>';
      }).join(''), { w: 360, cls: 'card purple hidden' }) +
      I('ben-k2-lr', 400, 20, '<span class="ben-lb">1つの音で意味が変わる</span>' +
        '<div class="ben-row"><i>r</i><span>Please <b>correct</b> the data.<span class="ben-ja">データを直してください。</span></span></div>' +
        '<div class="ben-row"><i>l</i><span>Please <b>collect</b> the data.<span class="ben-ja">データを集めてください。</span></span></div>' +
        '<div class="ben-row"><i>th</i><span><b>three</b> ≠ <b>tree</b></span></div>' +
        '<div class="ben-row"><i>v</i><span><b>vote</b> ≠ <b>boat</b></span></div>', { w: 380, cls: 'card red hidden' }) +
      I('ben-k2-sp', 400, 268, '<span class="ben-lb">名前やコードはつづりで伝える</span><div class="ben-note">“That’s <b>R</b> as in Romeo, <b>L</b> as in Lima.”</div>',
        { w: 380, cls: 'card green hidden' }) +
      K.moral('ben-k2-moral', '足した母音を落とし、1つの音節を強く'),
    steps: [
      { line: [0, 1], say: '日本語の単語は母音で終わるので、<b>desk</b> はデスク、de-su-ku の3拍になります。琥珀色の拍は英語にはない母音です。',
        run: function (a) { swP(a, swRows(a, 1, 0, true)); }, wait: 3800 },
      { line: [2], say: '英語の<b>desk</b>は1拍です。最後は<b>k</b>の音で閉じ、後ろに「u」を付けません。',
        run: function (a) { swP(a, swRows(a, 1, 1, true)); a.flash('ben-k2-r0'); }, wait: 3400 },
      { line: [3], say: '<b>strike</b> はカタカナで5拍、英語では1拍。<b>test</b> は3拍から1拍になります。',
        run: function (a) { swP(a, swRows(a, 3, 3, true)); }, wait: 3600 },
      { line: [4], say: '長い単語も同じ：<b>deadline</b> は dead-line の2拍、<b>schedule</b> は sched-ule の2拍です。',
        run: function (a) { swP(a, swRows(a, 5, 5, true)); }, wait: 3600 },
      { line: [1, 4], say: '数えてみましょう：カタカナ<b>22</b>拍に対して英語は<b>7</b>拍。拍が少ないほうが、むしろ聞き取りやすくなります。',
        run: function (a) { swP(a, swRows(a, 5, 5, true) + ' ben-k2-tt'); a.flash('ben-k2-tt'); }, wait: 3800 },
      { line: [6, 7], say: '英語では各単語の1つの音節に<b>重み</b>があり、大きく長く言います。de-<b>VEL</b>-op、<b>MEET</b>-ing、pre-sen-<b>TA</b>-tion。',
        run: function (a) { swP(a, 'ben-k2-st'); }, wait: 3800 },
      { line: [9, 10, 11], say: '意味を変える音もあります。データを<b>correct</b>（直す）と<b>collect</b>（集める）は別の依頼です。',
        run: function (a) { swP(a, 'ben-k2-st ben-k2-lr'); a.flash('ben-k2-lr'); }, wait: 3800 },
      { line: [12], say: '名前、コード、メールアドレスは、コードワードで<b>文字をつづる</b>か、チャットに入力します。',
        run: function (a) { swP(a, 'ben-k2-st ben-k2-lr ben-k2-sp'); }, wait: 3400 },
      { line: [14, 15], say: '完璧な発音は必要ありません。拍を減らし、正しい音節を強くするだけで大きく変わります。',
        run: function (a) { swP(a, 'ben-k2-st ben-k2-lr ben-k2-sp ben-k2-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Polite requests without keigo ======================= */
  /* [English, Japanese gloss, label, politeness 1-5] */
  var PL = [
    ['Send me the report.', '報告書を送って。', '命令', 1],
    ['Please send me the report.', '報告書を送ってください。', 'まだ命令', 2],
    ['Can you send me the report?', '報告書を送ってもらえる？', '気さく', 3],
    ['Could you send me the report by Friday?', '金曜までに報告書を送っていただけますか。', '丁寧な基本形', 4],
    ['Would you mind sending me the report by Friday?', '金曜までに報告書を送っていただいてもよろしいですか。', 'とても丁寧', 5]
  ];
  if (PL.length !== 5 || PL.some(function (p, k) { return p[3] !== k + 1; })) throw new Error('be-polite: ladder data');
  var plCode = [
    '# 丁寧さは動詞に宿る',
    'Send me … → 命令',
    'Please send me … → まだ命令',
    'Can you …? → 気さく',
    'Could you …? → 丁寧な基本形',
    'Would you mind …ing? → とても丁寧',
    '“Not at all” = はい、やります',
    '',
    '# 敬語表現に一対一の訳はない',
    'よろしくお願いします → 場面によって変わる',
    'お疲れ様です → hi / thanks / great job',
    '',
    '# まとめ',
    '- 質問の形で頼み、理由か日付を添える'
  ];
  var PL_RUNGS = PL.map(function (p, k) { return 'ben-k3-p' + k; });
  var PL_ALL = PL_RUNGS.concat(['ben-k3-mt', 'ben-k3-au', 'ben-k3-wm', 'ben-k3-yr', 'ben-k3-ot', 'ben-k3-moral']);
  var plP = K.painter(PL_ALL);
  var plLadder = function (a, n, hot) {
    PL.forEach(function (p, k) { K.tone(a, 'ben-k3-p' + k, k === hot ? (p[3] <= 2 ? 'red' : 'green') : 'gray'); });
    a.css('ben-k3-mf', 'height', (n ? 100 * PL[n - 1][3] / 5 : 0) + '%');
    a.text('ben-k3-mv', n ? PL[n - 1][3] + ' / 5' : '');
    return PL_RUNGS.slice(0, n).join(' ') + ' ben-k3-mt';
  };
  S.push({
    level: 'core', id: 'be-polite', title: '敬語なしで丁寧に頼む', pillar: '丁寧さ', file: 'polite.md',
    tag: '英語には敬語の動詞がありません。丁寧さは<b>質問</b>、<b>could / would</b>、文脈から生まれます。<b>please</b> だけでは足りません。',
    code: plCode.join('\n'),
    html: PL.map(function (p, k) {
      return I('ben-k3-p' + k, 20, 300 - k * 66, '<span class="ben-lb">' + p[2] + '</span>' + K.ph(p[0], p[1]), { w: 520, cls: 'card ben-p-rung gray hidden' });
    }).join('') +
      I('ben-k3-mt', 562, 34, '<span class="ben-lb">丁寧さ</span><div class="ben-p-meter" style="position:relative;width:46px;height:250px"><i id="ben-k3-mf"></i></div>' +
        '<div class="ben-count" id="ben-k3-mv"></div>', { w: 90, cls: 'hidden' }) +
      I('ben-k3-wm', 562, 140, '<span class="ben-lb">注意</span><div class="ben-note">“Would you mind …?”<br>“<b>Not at all.</b>” = はい、やります</div>',
        { w: 218, cls: 'card amber hidden' }) +
      I('ben-k3-au', 20, 20, '<span class="ben-lb">相手に合わせる</span>' +
        '<div class="ben-row"><i>→</i><span>チームの仲間、小さな作業：<b>Can you …?</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>上司、顧客：<b>Could you …?</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>追加の作業、お願いごと：<b>Would you mind …ing?</b></span></div>', { w: 520, cls: 'card blue hidden' }) +
      I('ben-k3-yr', 20, 180, '<span class="ben-lb">よろしくお願いします</span>' +
        '<div class="ben-row"><i>→</i><span>依頼のあと：<b>Thanks in advance.</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>初対面：<b>I look forward to working with you.</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>メールの結び：<b>Best regards,</b></span></div>', { w: 370, cls: 'card purple hidden' }) +
      I('ben-k3-ot', 410, 180, '<span class="ben-lb">お疲れ様です</span>' +
        '<div class="ben-row"><i>→</i><span>同僚とすれ違うとき：<b>Hi!</b> / <b>Morning!</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>帰るとき：<b>Thanks for today. See you tomorrow.</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>大変な仕事のあと：<b>Great job on the release!</b></span></div>', { w: 370, cls: 'card purple hidden' }) +
      K.moral('ben-k3-moral', '質問の形で頼み、理由か日付を添えましょう'),
    steps: [
      { line: [1], say: '動詞だけの文は<b>命令</b>です。海外の同僚には “Send me the report.” が冷たく、怒っているように聞こえることがあります。',
        run: function (a) { plP(a, plLadder(a, 1, 0)); }, wait: 3400 },
      { line: [2], say: '<b>Please</b> は少し役立ちますが、“Please send …” はまだ指示です。やさしい声の「ください」とは違います。',
        run: function (a) { plP(a, plLadder(a, 2, 1)); }, wait: 3600 },
      { line: [3], say: '<b>質問</b>にします：“Can you send me the report?” これで相手はイエスと言えます。チームの仲間ならこれで十分です。',
        run: function (a) { plP(a, plLadder(a, 3, 2)); }, wait: 3600 },
      { line: [4], say: '<b>Could you …?</b> は職場、上司や顧客に対する安全な基本形です。日付（<b>by Friday</b>）を添えると、失礼ではなく明確になります。',
        run: function (a) { plP(a, plLadder(a, 4, 3)); }, wait: 3800 },
      { line: [5], say: '<b>Would you mind + -ing?</b> はとても丁寧で、大きなお願いや追加の作業に使います。形に注意：mind <b>sending</b> であり、mind to send ではありません。',
        run: function (a) { plP(a, plLadder(a, 5, 4)); }, wait: 3800 },
      { line: [6], say: 'わな：“<b>Not at all</b>” は「構いません」という意味なので、<b>はい、やります</b>ということです。断りではありません。',
        run: function (a) { plP(a, plLadder(a, 5, 4).replace(' ben-k3-mt', '') + ' ben-k3-wm'); a.flash('ben-k3-wm'); }, wait: 3800 },
      { line: [3, 4, 5], say: '敬語のレベルを選ぶように、相手と依頼の大きさで選びます。',
        run: function (a) { plP(a, 'ben-k3-au'); }, wait: 3400 },
      { line: [8, 9], say: '<b>よろしくお願いします</b>に決まった訳はありません。その場面で本当に言いたいことを言います。',
        run: function (a) { plP(a, 'ben-k3-au ben-k3-yr'); }, wait: 3600 },
      { line: [10, 12, 13], say: '<b>お疲れ様です</b>も場面しだいです：あいさつ、お礼、またはねぎらい。',
        run: function (a) { plP(a, 'ben-k3-au ben-k3-yr ben-k3-ot ben-k3-moral'); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-katakana': {
      facts: [['和製英語', '日本で作られた英語風の言葉。例：サラリーマン、スキルアップ'], ['空似言葉（false friend）', '別の言語の単語に似ているが、意味が違う単語'],
        ['apartment / flat', '集合住宅の住まいを表す米国 / 英国の言葉'], ['complaint', '商品やサービスに不満があると伝えること']],
      pitfalls: ['顧客が苦情を言ったのに、サポートチケットに “claim” と書く。', 'メールで laptop を “PC”、appointment を “apo” と短縮して書く。',
        'カタカナの IT 用語はすべて間違いだと思う：ほとんどは本物の英語です。'],
      uses: ['海外顧客向けのサポートチケットやバグ報告。', '住んでいる場所や仕事についての雑談。'],
      interview: [{ q: '同僚が “We got a claim from the customer.” と書きました。何を確認しますか？', a: '顧客が苦情を言った（complaint）のか、お金を請求した（保険や保証の claim）のかを確認し、はっきりした単語を使います。' }]
    },
    'be-sounds': {
      facts: [['mora (拍)', '日本語のリズムの単位。デスクは3拍'], ['音節（syllable）', '1つの母音を中心にした英語の拍。desk は1つ'],
        ['語のアクセント', '大きく長く言う1つの音節：de-VEL-op'], ['NATO フォネティックコード', '文字を表すコードワード：Alpha、Bravo、… Lima、… Romeo …']],
      pitfalls: ['語末の子音すべての後に母音を足す：“desuku”。', 'すべての音節を同じ重さで言い、強い音節が埋もれる。',
        'メールアドレスをコードワードなしで1文字ずつ読み上げる。'],
      uses: ['電話でサーバー名や顧客 ID をつづって伝える。', '短いプレゼン：アクセントでキーワードが目立つ。'],
      interview: [{ q: '電話で ID を確実に伝えるには？', a: 'コードワード（R as in Romeo）でつづり、チャットにも貼り付けて、相手に読み返してもらいます。' }]
    },
    'be-polite': {
      facts: [['法助動詞', 'can、could、would、might：依頼をやわらげる'], ['Would you mind + -ing', 'とても丁寧な依頼。“Not at all” = はい'],
        ['Thanks in advance', '依頼のあとによく使うメールの一文'], ['間接的な依頼', '“I was wondering if you could …” はさらにやわらかい']],
      pitfalls: ['“please” を付ければどんな文も丁寧になると思う。', '引き受けるつもりなのに “Would you mind …?” に “Yes” と答える。',
        'よろしくお願いしますを直訳する。'],
      uses: ['顧客にファイルや承認をお願いする。', 'Slack や Teams でのチームへのチャット。'],
      interview: [{ q: '忙しい上司に今日中のレビューを頼むには？', a: '“Could you review my pull request today? It blocks the release. If today is hard, tomorrow morning also works.”' }]
    }
  });
})();
