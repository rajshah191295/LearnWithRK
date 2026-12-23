/* JLPT N1 (original practice) track — Advanced lessons (level 'adv'): reading long essays,
 * integrated listening (text-only scripts), fine nuance pairs.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is shown with a kana reading for the harder words and an English meaning. EVERY sentence, passage,
 * script and question here is original practice material written for this site (not from any textbook or past
 * test paper). This is unofficial practice in the general style of the N1 level. People are fictional.
 * CSS: advanced.css (every class and id prefixed jn1-b-; shared styles also used by realworld.js). */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'jn1-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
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

  /* the animation API with every id prefixed */
  var X = function (a) {
    return {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), P + c); else a.rm(px(k), P + c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      move: function (k, x, y) { a.move(px(k), x, y); },
      flash: function (k) { a.flash(px(k)); },
      /* show exactly the keys in `on` among the toggleable keys `all` */
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
  };

  /* a phrase: Japanese, reading (kana), English meaning */
  var jp = function (j, r, e) {
    return '<span class="jn1-b-jp">' + j + '</span>' + (r ? '<span class="jn1-b-ro">' + r + '</span>' : '') + (e ? '<span class="jn1-b-en">' + e + '</span>' : '');
  };
  var strip = function (k, x, y, w) { return it(k, x, y, '', { w: w, cls: 'jn1-b-strip purple hidden' }); };
  var box = function (k, x, y, w, cls) { return it(k, x, y, '', { w: w, cls: 'jn1-b-box ' + (cls || 'gray') + ' hidden' }); };
  var tip = function (k) { return it(k, 24, 322, '', { w: 752, cls: 'jn1-b-tip hidden' }); };
  var NUM = ['①', '②', '③', '④', '⑤'];

  var S = [];

  /* ======================= 1. Reading long essays ======================= */
  var lrCode = [
    '# 長い論説文 · 長文 (ちょうぶん)',
    '先に設問を読む、それから本文',
    '',
    '# 各段落の役割を図にする',
    '問題提起 · 話題や問題',
    '確かに… · 譲歩であり、主張ではない',
    'しかし / むしろ · 転換',
    'ところが / 〜あまり · 展開',
    '要するに … ではないか · 主張',
    '',
    '# 図から答える',
    '主張はたいてい終わりの近くにある',
    'ひっかけ：譲歩、言い過ぎ、',
    '  または本文にない',
    '',
    '# 速さ',
    '文字数 ÷ 分 = 自分のペース',
    '- 練習の目標：1 分 450 字'
  ];
  var lrAt = finder(lrCode, 'n1-long-reading');
  /* the original essay: five paragraphs; <mark> = signal words */
  var LR_P = [
    { role: '問題提起', rr: 'もんだいていき', en: 'topic', tone: 'blue',
      t: '<mark>近年</mark>、私たちの生活からは「待つ時間」が急速に消え<mark>つつある</mark>。注文した品物は翌日に届き、知りたいことは数秒で調べられる。待たずに済むことは、一般に進歩の証とみなされている。',
      g: '急速 きゅうそく rapid · 〜つつある is in the middle of · 証 あかし proof · みなす regard as',
      e: 'Waiting is vanishing from our lives; not having to wait is generally seen as a sign of progress.' },
    { role: '譲歩', rr: 'じょうほ', en: 'concession', tone: 'gray',
      t: '<mark>確かに</mark>、無駄な待ち時間が減れば、その分を仕事や趣味に充てられる。行列に並ぶ手間や、返事を何日も待つ不安から解放されたことを、歓迎しない人はいない<mark>だろう</mark>。',
      g: '充てる あてる allot · 手間 てま trouble · 解放 かいほう release · 歓迎 かんげい welcome',
      e: 'True, less wasted waiting frees time for work and hobbies — hardly anyone would not welcome that.' },
    { role: '転換', rr: 'てんかん', en: '転換', tone: 'amber',
      t: '<mark>しかし</mark>、待つことは本当に単なる損失なのだろうか。手紙の返事を待つ数日間、人は相手の言葉を何度も思い返し、自分の考えを少しずつ整えていった。待つ時間は、<mark>むしろ</mark>考えを熟成させる時間でもあった<mark>のである</mark>。',
      g: '単なる たんなる mere · 損失 そんしつ loss · 整える ととのえる put in order · 熟成 じゅくせい ripen',
      e: 'But is waiting really just a loss? While waiting for a letter, people turned words over; waiting was, if anything, time for thoughts to ripen.' },
    { role: '展開', rr: 'てんかい', en: 'development', tone: 'purple',
      t: '<mark>ところが</mark>、すぐに答えが得られる環境では、問いを抱えたまま過ごす経験そのものが乏しくなる。答えを急ぐ<mark>あまり</mark>、自分なりに考える前に他人の意見に飛びついてしまうことも少なくない。',
      g: '抱える かかえる hold · 乏しい とぼしい scarce · 〜あまり so much that · 飛びつく とびつく jump at',
      e: 'Yet where answers come at once, we rarely live with an open question; in our hurry we often grab others’ views before thinking for ourselves.' },
    { role: '主張', rr: 'しゅちょう', en: 'claim', tone: 'green',
      t: '<mark>要するに</mark>、問題は待つ時間が減ったこと自体ではなく、答えを急ぐ習慣が身についてしまうことにある。効率が重んじられる時代だ<mark>からこそ</mark>、あえて答えを出さずに考え続ける時間を、自ら確保すべき<mark>ではないだろうか</mark>。',
      g: '自体 じたい itself · 身につく みにつく become a habit · 重んじる おもんじる value · 確保 かくほ secure',
      e: 'In short, the problem is not less waiting itself but the habit of rushing to answers. Precisely because efficiency is prized, we should keep time to go on thinking.' }
  ];
  /* length check: characters of the essay (tags removed, punctuation counted, as Japanese character counts usually are) */
  var LR_LEN = LR_P.map(function (p) { return p.t.replace(/<[^>]+>/g, '').length; }).reduce(function (s, n) { return s + n; }, 0);
  var LR_PACE = [300, 450];
  var mmss = function (min) { var s = Math.round(min * 60); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); };
  if (LR_P.length !== 5 || LR_LEN !== 443 || mmss(LR_LEN / LR_PACE[0]) !== '1:29' || mmss(LR_LEN / LR_PACE[1]) !== '0:59') throw new Error('n1-long-reading: essay data');
  var LR_Q = {
    q: '筆者の主張として最も適当なものはどれか。', qr: 'ひっしゃのしゅちょう · the author’s claim', qe: 'Which best matches the author’s claim?',
    o: [
      ['待つ時間が減ったことは進歩であり、歓迎すべきである。', '譲歩（②）— 認めたあとで反論されている'],
      ['効率の時代だからこそ、すぐに答えを出さずに考える時間を意識して持つべきだ。', '⑤ と一致'],
      ['すぐに答えが得られる環境では、他人の意見を参考にしてはならない。', '言い過ぎ — ④ は意見に飛びつくのが早すぎると言っているだけ'],
      ['手紙のように時間のかかる連絡手段に戻るべきだ。', '本文にない — 手紙は例にすぎない']
    ], a: 1
  };
  var LR_ALL = ['l1-strip', 'l1-map', 'l1-par', 'l1-q', 'l1-flow', 'l1-spd', 'l1-tip', 'l1-moral'];
  var lrMap = function (x, cur, done) {
    range(5).forEach(function (k) {
      x.on('l1-m' + k, 'now', k === cur);
      x.on('l1-m' + k, 'done', k < done && k !== cur);
      x.on('l1-m' + k, 'dim', k >= done && k !== cur);
    });
  };
  var lrPar = function (x, k) {
    var p = LR_P[k];
    x.tone('l1-par', p.tone);
    x.t('l1-par', '<div class="jn1-b-hd">第' + (k + 1) + '段落 · ' + p.role + ' <small>' + p.rr + ' · ' + p.en + '</small></div>' +
      '<div class="jn1-b-pt">' + p.t + '</div><div class="jn1-b-gl">' + p.g + '</div><div class="jn1-b-en">' + p.e + '</div>');
  };
  var lrQ = function (x, marks) {
    x.t('l1-q', '<div class="jn1-b-hd">設問 せつもん · the question</div>' + jp(LR_Q.q, LR_Q.qr, LR_Q.qe) +
      '<div class="jn1-b-opts">' + LR_Q.o.map(function (o, k) {
        var st = marks ? (k === LR_Q.a ? ' jn1-b-ok' : ' jn1-b-no') : '';
        return '<div class="jn1-b-opt' + st + '"><b>' + (k + 1) + '</b><span>' + o[0] + (marks ? '<small>' + (k === LR_Q.a ? '✓ ' : '✗ ') + o[1] + '</small>' : '') + '</span></div>';
      }).join('') + '</div>');
  };
  var lrStep = function (k, line, say, tipHtml) {
    return { line: line, say: say, run: function (a) {
      var x = X(a);
      x.t('l1-strip', jp('長文読解', 'ちょうぶんどっかい', '長い論説文を読む — 段落 ' + (k + 1) + ' / 5'));
      lrMap(x, k, k); lrPar(x, k);
      x.t('l1-tip', tipHtml);
      x.paint(LR_ALL, 'l1-strip l1-map l1-par l1-tip');
    }, wait: 5200 };
  };
  S.push({
    level: 'adv', id: 'n1-long-reading', title: '長い論説文の読解', pillar: '読解', file: 'long-reading.md',
    tag: '先に設問を読み、それから<b>各段落の役割を図にします</b> — 話題、譲歩、転換、主張 — そして図から答えます。',
    code: lrCode.join('\n'),
    html: strip('l1-strip', 110, 10, 580) +
      it('l1-map', 24, 62, '<div class="jn1-b-cap">段落の役割 · paragraph roles</div>' + LR_P.map(function (p, k) {
        return '<div id="' + P + 'l1-m' + k + '" class="jn1-b-mrow ' + p.tone + '"><b>' + NUM[k] + '</b><span>' + p.role + '<small>' + p.en + '</small></span></div>';
      }).join(''), { w: 196, cls: 'jn1-b-map hidden' }) +
      box('l1-par', 236, 62, 540) + box('l1-q', 24, 62, 752, 'blue') +
      it('l1-flow', 236, 62, '', { w: 540, cls: 'jn1-b-box green hidden' }) +
      box('l1-spd', 236, 62, 540, 'amber') +
      tip('l1-tip') +
      moral('l1-moral', '役割を図にして主張を見つけ、各選択肢を図と照らし合わせる'),
    steps: [
      { line: lrAt('先に設問を読む'), say: 'N1 レベルの長文は複数の段落にわたります。まず<b>設問</b>から読みましょう。ここでは筆者の主張を問うているので、それを探しながら読みます。', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('長文読解', 'ちょうぶんどっかい', '長い論説文を読む（オリジナルの練習用文章）'));
        lrMap(x, -1, 0); lrQ(x, false);
        x.t('l1-tip', '<b>読む前に</b> · 筆者の主張 (ひっしゃのしゅちょう) = 筆者が最も言いたいこと。注目すべき意見の表現：〜べきだ · 〜ではないだろうか · 〜のである');
        x.paint(LR_ALL, 'l1-strip l1-q l1-tip');
      }, wait: 5200 },
      lrStep(0, lrAt('問題提起'), '第 1 段落は<b>話題</b>を示します：待つ時間が消えつつある。〜つつある は進行中の変化、みなされている は一般的な見方の紹介で、まだ筆者の意見ではありません。',
        '<b>合図</b> · 近年 + 〜つつある = 傾向 · みなされている = 「一般にそう考えられている」— 筆者が異を唱えるかもしれない見方'),
      lrStep(1, lrAt('確かに…'), '第 2 段落は<b>確かに</b>で始まります：筆者がある点を認めています。「しかし」が来ると予想しましょう — これは<b>譲歩</b>であり、主張ではありません。',
        '<b>合図</b> · 確かに … だろう → しかし が来る。譲歩を繰り返す選択肢は典型的なひっかけ。'),
      lrStep(2, lrAt('しかし / むしろ'), '<b>しかし</b> で論が転換します。反語的な問い（〜のだろうか）と<b>むしろ</b>（「どちらかといえば」）が、筆者の本当の考えの始まりを示します。',
        '<b>合図</b> · 〜のだろうか = 筆者がこれから答える疑問 · むしろ = 予想と逆のこと · のである = 断定的な説明'),
      lrStep(3, lrAt('ところが'), '第 4 段落は問題を<b>展開</b>します：すぐに答えが得られると、問いを抱え続けることが少なくなる。〜あまり = 「〜しすぎて（悪い結果になる）」。',
        '<b>合図</b> · ところが = 「しかし、予想に反して」 · 急ぐあまり = 急ぎすぎて → 悪い結果'),
      lrStep(4, lrAt('要するに'), '<b>要するに</b> でまとめ、〜べきではないだろうか が丁寧な形の主張です：答えを急がずに考える時間を持つべきだ。',
        '<b>合図</b> · 要するに = 短く言えば · AではなくB = 言いたいのは B · 〜からこそ = まさに〜だから · 〜べきではないだろうか = やわらかい「べき」'),
      { line: lrAt('主張はたいてい終わりの近くにある'), say: '全体の図：話題 → 譲歩 → 転換 → 展開 → <b>主張</b>。主張は最後にあります — 意見文によくある形です。', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('段落の地図', 'だんらくのちず', '段落の図'));
        lrMap(x, -1, 5); x.on('l1-m4', 'now', true);
        x.t('l1-flow', '<div class="jn1-b-hd">論の流れ ろんのながれ · how the argument moves</div><div class="jn1-b-chain">' + LR_P.map(function (p, k) {
          return '<span class="' + p.tone + (k === 4 ? ' jn1-b-key' : '') + '">' + NUM[k] + ' ' + p.role + '<small>' + p.en + '</small></span>';
        }).join('<i>→</i>') + '</div>' + jp('尾括型', 'びかつがた', '主張は最後 — 主張を問う設問なら、まず最後の段落を確認する'));
        x.t('l1-tip', '<b>ほかの型</b> · 頭括型 (とうかつがた) 主張が最初 · 双括型 (そうかつがた) 主張が最初と最後の両方');
        x.paint(LR_ALL, 'l1-strip l1-map l1-flow l1-tip');
      }, wait: 4800 },
      { line: lrAt('ひっかけ：譲歩', '  または本文にない'), say: 'では答えましょう。選択肢 1 は<b>譲歩</b>の繰り返し、3 は<b>言い過ぎ</b>、4 は<b>本文にない</b>。選択肢 2 が第 5 段落と一致します。', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('答えを選ぶ', 'こたえをえらぶ', '図から答えを選ぶ'));
        lrMap(x, -1, 5); x.on('l1-m4', 'now', true);
        lrQ(x, true);
        x.t('l1-tip', '<b>答え：2</b> · 言い換えは普通のこと：確保すべき → 意識して持つべき。本文をそのまま写した語句は、答えではなくひっかけであることが多い。');
        x.paint(LR_ALL, 'l1-strip l1-q l1-tip');
      }, wait: 5600 },
      { line: lrAt('文字数 ÷ 分'), say: '速さも大切です。この文章は <b>' + LR_LEN + '</b> 字：1 分 300 字なら約 <b>' + mmss(LR_LEN / LR_PACE[0]) + '</b>、450 字なら <b>' + mmss(LR_LEN / LR_PACE[1]) + '</b> です。', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('読む速さ', 'よむはやさ', 'reading speed'));
        lrMap(x, -1, 5);
        x.t('l1-spd', '<div class="jn1-b-hd">字数 ÷ 分 = 速さ · characters ÷ minutes</div>' +
          '<div class="jn1-b-big">この文章 · ' + LR_LEN + ' 字</div>' +
          LR_PACE.map(function (v, k) {
            return '<div class="jn1-b-bar"><span>' + v + ' 字/分</span><i style="width:' + Math.round(LR_LEN / v * 60 * 2.2) + 'px" class="' + (k ? 'green' : 'amber') + '"></i><b>' + mmss(LR_LEN / v) + '</b></div>';
          }).join('') + '<div class="jn1-b-en">文章を読む時間を計り、文字数（句読点を含む）を数えて割ります。450 という目標はこのトラックの練習目標で、公式の数字ではありません。</div>');
        x.t('l1-tip', '<b>なぜ大切か</b> · 実際の試験の文章はこれより長く、設問も複数あります — 最初の読みが遅いと、答えを見直す時間がなくなります。');
        x.paint(LR_ALL, 'l1-strip l1-map l1-spd l1-tip');
      }, wait: 5200 },
      { line: lrAt('- 練習の目標'), say: '方法：<b>設問を先に</b>読み、合図の語で役割を図にし、主張を見つけ、各選択肢を図と照らし合わせる — そして時間を計る。', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('長文読解', 'ちょうぶんどっかい', '方法を一行で'));
        lrMap(x, -1, 5); x.on('l1-m4', 'now', true);
        lrQ(x, true);
        x.t('l1-tip', '<b>毎日の練習</b> · 1 日 1 本の意見文：合図の語に印をつけ、各段落に役割を書き、主張を日本語の一文で書き、かかった時間を記録する。');
        x.paint(LR_ALL, 'l1-strip l1-q l1-tip l1-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Integrated listening ======================= */
  var ilCode = [
    '# 統合的な聞き取り · 統合理解',
    '長い話 + 選択肢から選ぶ',
    'スクリプトはここでは文字で表示（音声なし）',
    '',
    '# 1 聞きながら表を作る',
    '選択肢ごとに 1 行: いつ · 注意点',
    '',
    '# 2 話し手ごとに追う',
    '制約を聞き取る: 無理 · 持ってない',
    '条件に合わない選択肢を消す',
    '',
    '# 3 最後の一言を待つ',
    'と思ったけど / やっぱり = 考えの変更',
    '最後の決定が答え',
    '',
    '# メモの記号',
    '- ○ 合う · × 合わない · ? たぶん'
  ];
  var ilAt = finder(ilCode, 'n1-integrated-listening');
  /* four weekend courses: slot = day + time; hands = hands-on in person; cam = you bring a camera */
  var IL_OPT = [
    { j: '陶芸', r: 'とうげい', e: 'pottery', when: '土・午前', we: 'Sat a.m.', note: '材料費 +2,000円', slot: 'sat-am', hands: true, cam: false },
    { j: '写真', r: 'しゃしん', e: 'photography', when: '日・午後', we: 'Sun p.m.', note: 'カメラ持参', slot: 'sun-pm', hands: true, cam: true },
    { j: '書道', r: 'しょどう', e: 'calligraphy', when: '日・夜', we: 'Sun eve.', note: 'オンライン', slot: 'sun-eve', hands: false, cam: false },
    { j: '料理', r: 'りょうり', e: 'cooking', when: '土・午後', we: 'Sat p.m.', note: '定員8名', slot: 'sat-pm', hands: true, cam: false }
  ];
  /* what each speaker says about themselves, as conditions */
  var IL_WHO = [
    { n: '佐伯', r: 'さえき', e: 'Saeki', free: ['sat-pm'], camera: false, wantHands: false },
    { n: '森', r: 'もり', e: 'Mori', free: ['sat-am'], camera: false, wantHands: true }
  ];
  var ilPick = function (w) {
    return range(IL_OPT.length).filter(function (k) {
      var o = IL_OPT[k];
      return w.free.indexOf(o.slot) >= 0 && (!o.cam || w.camera) && (!w.wantHands || o.hands);
    });
  };
  var IL_ANS = IL_WHO.map(ilPick);
  if (IL_ANS[0].join() !== '3' || IL_ANS[1].join() !== '0') throw new Error('n1-integrated-listening: choice data');
  /* script lines: speaker (0 announcer, 1 Saeki, 2 Mori), text, readings, English */
  var IL_L = [
    [0, '市民センターから、来月始まる週末講座のご案内です。', '週末講座 しゅうまつこうざ · 案内 あんない', 'From the community centre: weekend courses starting next month.'],
    [0, '一つ目は陶芸講座で、土曜の午前に行います。材料費として、別途二千円かかります。', '陶芸 とうげい · 材料費 ざいりょうひ · 別途 べっと separately', 'First, pottery, Saturday mornings. Materials cost an extra ¥2,000.'],
    [0, '二つ目は写真講座です。日曜の午後で、カメラはご自身でご用意ください。', 'ご自身 ごじしん yourself · 用意 ようい', 'Second, photography, Sunday afternoons. Please bring your own camera.'],
    [0, '三つ目は書道講座で、オンラインで行います。日曜の夜、ご自宅から参加できます。', '書道 しょどう · 自宅 じたく', 'Third, calligraphy, online on Sunday evenings, from home.'],
    [0, '四つ目の料理講座は土曜の午後です。定員が八名と少ないため、お早めにお申し込みください。', '定員 ていいん capacity · 申し込み もうしこみ', 'Fourth, cooking, Saturday afternoons. Only eight places, so apply early.'],
    [1, '土曜の午前はアルバイトがあるから、陶芸は無理かな。', '無理 むり impossible', '“I work a part-time job on Saturday mornings, so pottery’s out.”'],
    [2, '写真はどう？前から興味があるって言ってたよね。', '興味 きょうみ interest', '“What about photography? You’ve said you were interested.”'],
    [1, 'うーん、カメラ持ってないんだよね。料理なら土曜の午後は空いてるし、自炊の役にも立ちそう。', '空いてる あいてる free · 自炊 じすい cooking for yourself', '“Hmm, I don’t have a camera. Cooking — I’m free Saturday afternoons, and it’d help me cook for myself.”'],
    [2, 'じゃあ、定員が少ないから今日中に申し込んだほうがいいよ。私は家から出なくていい書道にしようかな。', '今日中 きょうじゅう within today', '“Then apply today — few places. I think I’ll do calligraphy; no need to leave home.”'],
    [2, '…と思ったけど、画面越しだと続かない気がする。やっぱり手を動かして形に残るものがいいな。土曜の午前なら空いてるし。', '画面越し がめんごし through a screen · 形に残る かたちにのこる', '“…Actually, on a screen I doubt I’d keep it up. I want to make something with my hands. And I’m free Saturday mornings.”']
  ];
  var IL_SP = [['アナウンス', 'announcement', 'gray'], ['佐伯', 'Saeki', 'blue'], ['森', 'Mori', 'purple']];
  var IL_ALL = ['l2-strip', 'l2-grid', 'l2-line', 'l2-q', 'l2-tr', 'l2-tip', 'l2-moral'];
  var ilGrid = function (x, heard) { range(4).forEach(function (k) { x.on('l2-g' + k, 'off', k >= heard); }); };
  var ilLines = function (x, ids, head) {
    x.t('l2-line', '<div class="jn1-b-hd">' + head + '</div>' + (ids.length ? '' :
      '<div class="jn1-b-li">1 アナウンス · 4 つの選択肢が紹介される</div><div class="jn1-b-li">2 会話 · 2 人がそれについて話す</div><div class="jn1-b-li">3 質問 · それぞれの人はどれを選ぶか？</div>') + ids.map(function (i) {
      var l = IL_L[i], s = IL_SP[l[0]];
      return '<div class="jn1-b-sl ' + s[2] + '"><span class="jn1-b-who">' + s[0] + ' <small>' + s[1] + '</small></span>' + jp(l[1], l[2], l[3]) + '</div>';
    }).join(''));
  };
  /* tracker: st[w][k] = '' | 'no' | 'may' | 'yes' */
  var ilTrack = function (x, st) {
    range(2).forEach(function (w) {
      range(4).forEach(function (k) {
        var v = (st[w] || '----').charAt(k);
        x.on('l2-s' + w + 'c' + k, 'no', v === 'x');
        x.on('l2-s' + w + 'c' + k, 'may', v === '?');
        x.on('l2-s' + w + 'c' + k, 'yes', v === 'o');
      });
    });
  };
  var ilStep = function (o) {
    return { line: o.line, say: o.say, run: function (a) {
      var x = X(a);
      x.t('l2-strip', jp('統合理解', 'とうごうりかい', o.strip));
      ilGrid(x, o.heard); ilLines(x, o.lines, o.head);
      ilTrack(x, o.st || ['----', '----']);
      x.t('l2-tip', o.tip);
      x.paint(IL_ALL, 'l2-strip l2-grid l2-line l2-tip' + (o.st ? ' l2-tr' : ''));
    }, wait: o.wait || 5400 };
  };
  S.push({
    level: 'adv', id: 'n1-integrated-listening', title: '統合理解（聴解）', pillar: '聴解', file: 'integrated-listening.md',
    tag: '長い話を聞いて選ぶ問題：選択肢の<b>表</b>を作り、話し手ごとの制約を追い、<b>最後</b>の決定を待ちます。',
    code: ilCode.join('\n'),
    html: strip('l2-strip', 110, 10, 580) +
      it('l2-grid', 24, 62, '<div class="jn1-b-cap">メモ · your note grid</div>' +
        '<div class="jn1-b-gr jn1-b-gh"><b>#</b><span>講座 course</span><span>いつ when</span><span>メモ catch</span></div>' +
        IL_OPT.map(function (o, k) {
          return '<div id="' + P + 'l2-g' + k + '" class="jn1-b-gr"><b>' + NUM[k] + '</b><span>' + o.j + '<small>' + o.r + ' · ' + o.e + '</small></span><span>' + o.when + '<small>' + o.we + '</small></span><span>' + o.note + '</span></div>';
        }).join(''), { w: 372, cls: 'jn1-b-grid hidden' }) +
      box('l2-line', 412, 62, 364) + box('l2-q', 412, 62, 364, 'green') +
      it('l2-tr', 24, 256, IL_WHO.map(function (w, wi) {
        return '<div class="jn1-b-trr"><span class="jn1-b-who ' + IL_SP[wi + 1][2] + '">' + w.n + ' <small>' + w.r + ' · ' + w.e + '</small></span>' +
          IL_OPT.map(function (o, k) { return '<i id="' + P + 'l2-s' + wi + 'c' + k + '">' + NUM[k] + ' ' + o.j + '</i>'; }).join('') + '</div>';
      }).join(''), { w: 372, cls: 'jn1-b-trk hidden' }) +
      it('l2-tip', 24, 336, '', { w: 752, cls: 'jn1-b-tip hidden' }) +
      moral('l2-moral', '選択肢を表にし、制約が出たら消し、最後の決定だけを信じる'),
    steps: [
      ilStep({ line: ilAt('# 統合的な聞き取り', '長い話', 'スクリプトは'), heard: 0, lines: [], head: 'この問題の形 · the format',
        strip: '統合理解 — 長い話を聞いて選択肢を比べる',
        say: '統合理解：<b>選択肢</b>がいくつか出てくる長めの話を聞き、人が選びます。ここではスクリプトを文字で表示します — 一度だけ聞くつもりで読みましょう。',
        tip: '<b>問題</b> · アナウンスが 4 つの週末講座を紹介し、そのあと 佐伯 (Saeki) と 森 (Mori) が話します。質問は 2 つ：それぞれどの講座を選ぶか？ 聞けるのは<b>一度だけ</b> — だからメモを取ります。' }),
      ilStep({ line: ilAt('選択肢ごとに 1 行'), heard: 1, lines: [0, 1], head: 'アナウンス · announcement', strip: '選択肢 ①',
        say: '聞きながら<b>表</b>を作ります：選択肢ごとに 1 行、いつか、注意点は何か。選択肢 1：陶芸、土曜の午前、別途材料費。',
        tip: '<b>速く書く</b> · 数字と曜日だけ：① 土AM +2千。きちんと書くと、次の選択肢に必要な時間がなくなります。' }),
      ilStep({ line: ilAt('選択肢ごとに 1 行'), heard: 3, lines: [2, 3], head: 'アナウンス · announcement', strip: '選択肢 ② と ③',
        say: '選択肢 2：写真、日曜の午後 — <b>カメラは持参</b>。選択肢 3：書道、<b>オンライン</b>、日曜の夜。',
        tip: '<b>注意すべき語</b> · ご自身でご用意ください = 自分で持ってくる必要がある · ご自宅から参加できます = オンライン、自宅から' }),
      ilStep({ line: ilAt('選択肢ごとに 1 行'), heard: 4, lines: [4], head: 'アナウンス · announcement', strip: '選択肢 ④',
        say: '選択肢 4：料理、土曜の午後、定員はわずか<b>8 名</b>。誰かが話し始める前に表が完成します。',
        tip: '<b>表の完成</b> · ① 土AM · ② 日PM カメラ · ③ 日夜 オンライン · ④ 土PM 8 名 — 次は、それぞれの人の制約を聞き取ります。' }),
      ilStep({ line: ilAt('制約を聞き取る', '合わない選択肢を消す'), heard: 4, lines: [5, 6], head: '会話 · the conversation', strip: 'Saeki の最初の制約',
        st: ['x---', '----'], say: 'Saeki は<b>土曜の午前</b>にアルバイトがある — 無理。Saeki の陶芸を消します。続いて Mori が写真を勧めます。',
        tip: '<b>制約の語</b> · 〜があるから無理 = 〜のためできない · 〜は空いてる = その時間は空いている · 〜持ってない = 持っていない' }),
      ilStep({ line: ilAt('合わない選択肢を消す'), heard: 4, lines: [7], head: '会話 · the conversation', strip: 'Saeki が決める',
        st: ['xx-o', '----'], say: 'しかし Saeki は<b>カメラを持っていません</b>。料理なら合います：Saeki は土曜の午後が空いています。Saeki → ④。',
        tip: '<b>Saeki</b> · ① × 土曜午前 · ② × カメラなし · ④ ○ 土曜午後が空いている + 役に立つ。Mori の 今日中に申し込んだほうが で ④ が確定。' }),
      ilStep({ line: ilAt('と思ったけど'), heard: 4, lines: [8], head: '会話 · the conversation', strip: 'Mori — 最初の考え',
        st: ['xx-o', '--?-'], say: 'Mori は「家から出なくていい」書道と言います — しかし <b>にしようかな</b> は仮の考えにすぎません。✓ ではなく ? を付けておきます。',
        tip: '<b>仮の考え</b> · 〜にしようかな · 〜かなと思ってる · 〜もいいかも = まだ決まっていない。聞き続けましょう。' }),
      ilStep({ line: ilAt('と思ったけど', '最後の決定'), heard: 4, lines: [9], head: '会話 · the conversation', strip: 'Mori が予定を変える',
        st: ['xx-o', 'o-x-'], say: '<b>…と思ったけど</b> で考えがひっくり返ります：画面越しでは Mori は続かない。<b>やっぱり</b>手を動かしたい、そして土曜の午前は空いている → 陶芸。',
        tip: '<b>考えの変更</b> · と思ったけど · やっぱり · いや、待って → 前の考えは取り消し。試験では、答えがこうした語の後に隠れていることが多い。' }),
      { line: ilAt('最後の決定'), say: '質問の答え：Saeki は<b>④ 料理</b>、Mori は<b>① 陶芸</b>を選びます。選択肢 ③ は、途中で聞くのをやめた人へのひっかけでした。', run: function (a) {
        var x = X(a);
        x.t('l2-strip', jp('質問と答え', 'しつもんとこたえ', '2 つの質問'));
        ilGrid(x, 4); ilTrack(x, ['xx-o', 'o-x-']);
        x.t('l2-q', '<div class="jn1-b-hd">質問 · questions</div>' + IL_WHO.map(function (w, wi) {
          var k = IL_ANS[wi][0], o = IL_OPT[k];
          return '<div class="jn1-b-qa">' + jp('質問' + (wi + 1) + '　' + w.n + 'さんはどの講座に申し込みますか。', 'もうしこむ · apply for', 'Which course will ' + w.e + ' apply for?') +
            '<div class="jn1-b-ans">→ ' + NUM[k] + ' ' + o.j + ' <small>' + o.e + ' · ' + o.we + '</small></div></div>';
        }).join(''));
        x.t('l2-tip', '<b>確認</b> · Saeki：空いているのは土曜午後だけ、カメラなし → ④ · Mori：土曜午前が空いている、手を動かしたい → ①（③ はオンラインなので、最後の希望に合わない）。');
        x.paint(IL_ALL, 'l2-strip l2-grid l2-q l2-tr l2-tip');
      }, wait: 5600 },
      { line: ilAt('- ○ 合う'), say: '方法：選択肢を<b>表</b>にし、制約が出るたびに ○ × ? を付け、<b>最後</b>の決定だけを信じます。', run: function (a) {
        var x = X(a);
        x.t('l2-strip', jp('統合理解', 'とうごうりかい', '方法'));
        ilGrid(x, 4); ilTrack(x, ['xx-o', 'o-x-']);
        x.t('l2-q', '<div class="jn1-b-hd">練習 · how to practise</div>' +
          '<div class="jn1-b-li">1 友人にスクリプトを一度だけ読んでもらい、自分は表を埋める。</div>' +
          '<div class="jn1-b-li">2 会話の文をシャドーイングして、くだけた形を身につける：〜てる · 〜なきゃ · 〜かな。</div>' +
          '<div class="jn1-b-li">3 自分で作る：選択肢 4 つ + 2 人 + 考えの変更 1 回。</div>');
        x.t('l2-tip', '<b>非公式の練習</b> · このレッスンは、オリジナルのスクリプトで問題形式を一般的に紹介しています。実際の試験では音声を聞くだけです。');
        x.paint(IL_ALL, 'l2-strip l2-grid l2-q l2-tr l2-tip l2-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Fine nuance pairs ======================= */
  var npCode = [
    '# 微妙なニュアンスの違い · 似た表現',
    '問う：誰の視点？ 良いか悪いか？ 改まっているか？',
    '',
    '# きらいがある vs 傾向がある',
    'きらいがある · 悪い癖（批判的）',
    '傾向がある · 中立的な傾向、データ',
    '',
    '# ずにはいられない vs ずにはおかない',
    'いられない · 自分の気持ち、抑えられない',
    'おかない · 必ずそれを引き起こす',
    '',
    '# だけあって vs とあって',
    'だけあって · 地位に見合う（称賛）',
    'とあって · 特別な状況 → 結果',
    '',
    '# までもない vs には及ばない',
    'までもない · 明らかすぎて必要ない',
    'には及ばない · 丁寧：〜しなくてよい',
    '',
    '- テスト：入れ替える — それでも成り立つか？'
  ];
  var npAt = finder(npCode, 'n1-nuance');
  /* each side: form, reading, meaning, chips, example (jp, readings, en) */
  var NP = [
    { a: { f: '〜きらいがある', r: 'きらいがある', m: '〜する（悪い）傾向がある', c: ['批判的', '人・集団'],
           x: '田村さんは、何でも一人で抱え込むきらいがある。', g: '抱え込む かかえこむ take on alone', e: 'Tamura tends to take everything on alone (and it is a weakness).' },
      b: { f: '〜傾向がある', r: 'けいこうがある', m: '〜する傾向がある（中立）', c: ['中立', '傾向・データ'],
           x: 'この地域では、冬に電気の使用量が増える傾向がある。', g: '地域 ちいき · 使用量 しようりょう', e: 'In this area, electricity use tends to rise in winter.' },
      t: '当店の売り上げは、毎年年末に伸びる（　）。', tg: '当店 とうてん our shop · 伸びる のびる', te: 'Our sales grow every year at year end.', ok: 1,
      why: ['✗ 良い傾向で、人の欠点ではない', '✓ 中立的でデータのような傾向'] },
    { a: { f: '〜ずにはいられない', r: 'ずにはいられない', m: '〜せずにはいられない（自分の気持ち）', c: ['自分の反応', '感情'],
           x: '被害を伝える映像を見て、胸を痛めずにはいられなかった。', g: '被害 ひがい · 映像 えいぞう · 胸を痛める むねをいためる', e: 'Seeing the footage of the damage, I couldn’t help feeling pained.' },
      b: { f: '〜ずにはおかない', r: 'ずにはおかない', m: '必ず（ほかの人に）〜させる', c: ['主語：物・出来事', '改まった'],
           x: 'この調査結果は、業界全体に見直しを迫らずにはおかないだろう。', g: '調査 ちょうさ · 業界 ぎょうかい · 迫る せまる', e: 'These findings are bound to force the whole industry to rethink.' },
      t: 'あまりのおかしさに、会議中なのに笑わ（　）。', tg: '会議中 かいぎちゅう', te: 'It was so funny that I couldn’t help laughing, even in a meeting.', ok: 0,
      fill: ['ずにはいられなかった', 'ずにはおかなかった'], why: ['✓ 抑えきれなかった自分の反応', '✗ ほかの人に反応を起こさせる物が必要'] },
    { a: { f: '〜だけあって', r: 'だけあって', m: '〜にふさわしく、さすが', c: ['地位・努力に見合う', '称賛'],
           x: '十年も現地で暮らしていただけあって、小野さんの説明は具体的だ。', g: '現地 げんち · 具体的 ぐたいてき', e: 'As you’d expect from someone who lived there ten years, Ono’s explanation is concrete.' },
      b: { f: '〜とあって', r: 'とあって', m: '〜なので（特別な状況）', c: ['特別な状況', '報道調'],
           x: '三連休の初日とあって、空港は家族連れでにぎわっていた。', g: '三連休 さんれんきゅう · 初日 しょにち · 家族連れ かぞくづれ', e: 'It being the first day of a three-day weekend, the airport was busy with families.' },
      t: 'さすが一流ホテル（　）、サービスが細やかだ。', tg: '一流 いちりゅう · 細やか こまやか attentive', te: 'As you’d expect of a top hotel, the service is attentive.', ok: 0,
      why: ['✓ さすが + 地位に見合う結果', '✗ とあって は状況を伝えるもので、見合うことをほめない'] },
    { a: { f: '〜までもない', r: 'までもない', m: '〜する必要さえない（明らか）', c: ['明らか・簡単', '話し手の判断'],
           x: 'この程度の修正なら、会議で話し合うまでもない。', g: '程度 ていど · 修正 しゅうせい', e: 'A fix this small doesn’t even need discussing in a meeting.' },
      b: { f: '〜には及ばない', r: 'にはおよばない', m: '（あなたが）〜する必要はない', c: ['聞き手に', '丁寧な気遣い'],
           x: 'わざわざお越しいただくには及びません。書類は郵送で結構です。', g: 'お越し おこし · 郵送 ゆうそう · 結構 けっこう', e: 'There’s no need to come all the way here; sending the papers by post is fine.' },
      t: '（　）ことだが、締め切りは必ず守ってほしい。', tg: '締め切り しめきり deadline', te: 'It goes without saying, but please keep to the deadline.', ok: 0,
      fill: ['言うまでもない', '言うには及ばない'], why: ['✓ 決まり文句：言うまでもない', '✗ ここでの決まり文句ではない。には及ばない は主に聞き手を安心させる'] }
  ];
  if (NP.length !== 4 || NP.some(function (p) { return p.ok !== 0 && p.ok !== 1; })) throw new Error('n1-nuance: pair data');
  var NP_ALL = ['l3-strip', 'l3-menu', 'l3-a', 'l3-b', 'l3-test', 'l3-sum', 'l3-moral'];
  var npCard = function (s, tone, tag) {
    return '<div class="jn1-b-tagl">' + tag + '</div><div class="jn1-b-form">' + s.f + '</div><span class="jn1-b-ro">' + s.r + '</span>' +
      '<div class="jn1-b-mean">' + s.m + '</div><div class="jn1-b-chips">' + s.c.map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</div>' +
      '<div class="jn1-b-ex">' + jp(s.x, s.g, s.e) + '</div>';
  };
  var npShow = function (x, k, test) {
    var p = NP[k];
    x.t('l3-strip', jp(p.a.f + '　と　' + p.b.f, '', 'ペア ' + (k + 1) + ' / 4'));
    x.t('l3-a', npCard(p.a, 'blue', 'A'));
    x.t('l3-b', npCard(p.b, 'purple', 'B'));
    var fills = p.fill || [p.a.f.replace('〜', ''), p.b.f.replace('〜', '')];
    x.t('l3-test', '<div class="jn1-b-hd">どちら？ · which fits?</div>' + jp(p.t, p.tg, p.te) + '<div class="jn1-b-opts">' + fills.map(function (f, i) {
      var st = test ? (i === p.ok ? ' jn1-b-ok' : ' jn1-b-no') : '';
      return '<div class="jn1-b-opt' + st + '"><b>' + (i ? 'B' : 'A') + '</b><span>' + f + (test ? '<small>' + p.why[i] + '</small>' : '') + '</span></div>';
    }).join('') + '</div>');
    x.on('l3-a', 'win', !!test && p.ok === 0);
    x.on('l3-b', 'win', !!test && p.ok === 1);
    x.paint(NP_ALL, 'l3-strip l3-a l3-b' + (test ? ' l3-test' : ''));
  };
  var npStep = function (k, test, line, say) { return { line: line, say: say, run: function (a) { npShow(X(a), k, test); }, wait: test ? 5400 : 5800 }; };
  S.push({
    level: 'adv', id: 'n1-nuance', title: '微妙なニュアンスの違い', pillar: 'ニュアンス', file: 'nuance-pairs.md',
    tag: '英語では同じ訳になるのに<b>置き換えられない</b> 4 組 — 誰の視点か、良いか悪いか、どれほど改まっているかを問います。',
    code: npCode.join('\n'),
    html: strip('l3-strip', 110, 10, 580) +
      it('l3-menu', 24, 66, '<div class="jn1-b-hd">今日の4組 · four pairs, three questions</div>' + NP.map(function (p, k) {
        return '<div class="jn1-b-mn"><b>' + (k + 1) + '</b><span>' + p.a.f + '</span><i>vs</i><span>' + p.b.f + '</span><small>' + p.a.m + ' / ' + p.b.m + '</small></div>';
      }).join('') + '<div class="jn1-b-axes"><i>誰の視点？</i><i>良いか悪いか？</i><i>改まっているか、話し言葉か？</i></div>', { w: 752, cls: 'jn1-b-box gray hidden' }) +
      it('l3-a', 24, 62, '', { w: 368, cls: 'jn1-b-box jn1-b-pc blue hidden' }) +
      it('l3-b', 408, 62, '', { w: 368, cls: 'jn1-b-box jn1-b-pc purple hidden' }) +
      it('l3-test', 24, 292, '', { w: 752, cls: 'jn1-b-box jn1-b-tst amber hidden' }) +
      it('l3-sum', 24, 62, '<div class="jn1-b-hd">まとめ · the deciding question for each pair</div>' +
        '<div class="jn1-b-sr jn1-b-sh"><span>組</span><span>A</span><span>B</span><span>問い</span></div>' + NP.map(function (p, k) {
          return '<div class="jn1-b-sr"><span>' + (k + 1) + '</span><span>' + p.a.f + '<small>' + p.a.c[0] + '</small></span><span>' + p.b.f + '<small>' + p.b.c[0] + '</small></span><span>' +
            ['良いか悪いか？', '誰の反応か？', '称賛か報告か？', '明らかなのか、相手を安心させるのか？'][k] + '</span></div>';
        }).join(''), { w: 752, cls: 'jn1-b-box green hidden' }) +
      moral('l3-moral', '英語は同じでも視点が違う：誰の視点か、良いか悪いか、どれほど改まっているかを確かめる'),
    steps: [
      { line: npAt('# 微妙なニュアンスの違い', '問う：誰の視点'), say: 'N1 では、英語に訳すと<b>同じ</b>になる選択肢がたくさんあります。3 つの問いで区別します：誰の視点か、良いか悪いか、どれほど改まっているか。', run: function (a) {
        var x = X(a);
        x.t('l3-strip', jp('似た表現', 'にたひょうげん', 'look-alike expressions'));
        x.paint(NP_ALL, 'l3-strip l3-menu');
      }, wait: 5000 },
      npStep(0, false, npAt('きらいがある ·', '傾向がある ·'), 'どちらも「〜する傾向がある」という意味です。<b>きらいがある</b> は癖への批判で、書き言葉、人について使います。<b>傾向がある</b> は中立的で、データにも合います。'),
      npStep(0, true, npAt('傾向がある ·'), '年末に売り上げが伸びるのは<b>良い</b>、データのような傾向です — だから <b>傾向がある</b>。きらいがある だと欠点のように聞こえます。'),
      npStep(1, false, npAt('いられない ·', 'おかない ·'), '<b>ずにはいられない</b>：自分の反応を抑えられない。<b>ずにはおかない</b>：物や出来事が、必ずほかの人に反応を起こさせる — 改まった表現です。'),
      npStep(1, true, npAt('いられない ·'), '会議中に笑ってしまうのは、抑えきれなかった<b>自分の</b>反応です → ずにはいられなかった。'),
      npStep(2, false, npAt('だけあって ·', 'とあって ·'), '<b>だけあって</b>：結果が地位や努力に見合う — 称賛。<b>とあって</b>：特別な状況と、そこから自然に起きたこと — 報告の文体。'),
      npStep(2, true, npAt('だけあって ·'), '<b>さすが</b> は見合った結果への称賛の合図です → 一流ホテルだけあって。'),
      npStep(3, false, npAt('までもない ·', 'には及ばない ·'), '<b>までもない</b>：明らかすぎて、または簡単すぎて、する必要さえない。<b>には及ばない</b>：相手に、わざわざそうする必要はないと丁寧に伝える。'),
      npStep(3, true, npAt('までもない ·'), '<b>言うまでもない</b> は「言うまでもない」という決まり文句です。には及ばない は主に聞き手に「その必要はない」と伝える表現なので、ここには合いません。'),
      { line: npAt('- テスト：入れ替える'), say: 'ペアを覚えるには、自分の文で 2 つを<b>入れ替えて</b>、何が変わるかを考えましょう：視点、評価、改まり度。', run: function (a) {
        var x = X(a);
        x.t('l3-strip', jp('まとめ', 'まとめ', 'summary'));
        x.on('l3-a', 'win', false); x.on('l3-b', 'win', false);
        x.paint(NP_ALL, 'l3-strip l3-sum l3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n1-long-reading': {
      facts: [
        ['段落の役割', '問題提起 (topic) → 譲歩 (concession) → 転換 (turn) → 展開 (development) → 主張 (claim)'],
        ['論説文の型', '頭括型 主張が最初 · 尾括型 主張が最後 · 双括型 主張が最初と最後の両方'],
        ['主張の目印', '〜べきだ · 〜ではないだろうか · 〜のではないか · 〜にほかならない · 要するに · つまり'],
        ['譲歩の目印', '確かに · もちろん · 〜とはいえ · 〜ものの — 次の文でたいてい反論が来る'],
        ['速度', '文字数 ÷ 分。日本語の字数は通常、句読点も数える']
      ],
      pitfalls: [
        '本文をそのまま写した選択肢を選ぶ — 正解はたいてい言い換えられている。',
        '確かに… の文を筆者の意見として扱う。',
        'どの段落も同じ速さで読む — しかし のところと最後の段落ではペースを落とす。',
        '知らない語をすべて調べる — N1 では漢字と文脈から推測して先へ進む必要がある。'
      ],
      uses: [
        '新聞のコラムや論説文は毎日の練習に最適：段落に役割を書き、主張を一文で書く。',
        '仕事でも、同じ図を使えば長い日本語の報告書が読める：まず 結論 を見つける。',
        '週に一度、1 分あたりの字数を記録して、実際の伸びを確かめる。'
      ],
      interview: [
        { q: '筆者の主張をすばやく見つけるには？', a: 'まず設問を読み、次に最後の段落と、しかし の後の文や 〜べきだ / 〜ではないだろうか を含む文を確認します。そのうえで段落の図と照らし合わせます。' },
        { q: '本文をそのまま繰り返す選択肢が間違いであることが多いのはなぜですか？', a: '譲歩や 1 つの細部を繰り返しているだけで、主張ではないことがあるからです。正解はたいてい要点を言い換えています。' }
      ]
    },
    'n1-integrated-listening': {
      facts: [
        ['問題の形式', '長めの話やアナウンスでいくつかの選択肢が示され、そのあと人が話し合って選ぶ（ここでは一般的な説明）'],
        ['一度だけ聞く', '実際の試験では音声を一度だけ聞く。ここでは練習のためにスクリプトを文字で表示'],
        ['考えの変更を示す語', 'と思ったけど · やっぱり · いや · それより · 待って'],
        ['仮の考えを示す語', '〜にしようかな · 〜もいいかも · 〜かなと思ってる — 最終決定ではない'],
        ['くだけた形', '〜てる (〜ている) · 〜なきゃ (〜なければ) · 〜って (と/という)']
      ],
      pitfalls: [
        '文をすべて書く — 遅れてしまう。数字・曜日・記号を書く。',
        'その人が最初に挙げた選択肢を答える。',
        '2 人の話し手を混同する — 1 人につき 1 行の追跡欄を作る。',
        '小さな注意点（追加料金、持参、少ない定員）を見落とす — これが答えを決めることが多い。'
      ],
      uses: [
        '実生活：会議での案の選択や、店での説明も同じ仕組み。',
        '相手と練習：一人がオリジナルのスクリプトを一度読み、もう一人が表を埋める。',
        '会話の文をシャドーイングすると、N1 の聴解で使われるくだけた話し言葉が身につく。'
      ],
      interview: [
        { q: '話し手が「Aにしようかな…と思ったけど、やっぱりB」と言いました。選んだのはどれですか？', a: 'B。〜しようかな は仮の考え、と思ったけど でそれを取り消し、やっぱり が最終決定を示します。' },
        { q: '4 つの選択肢があるアナウンスでは、どんなメモを取るべきですか？', a: '小さな表：選択肢ごとに 1 行、いつ・費用・条件を書き、制約が出るたびに話し手ごとに ○ × ? を付けます。' }
      ]
    },
    'n1-nuance': {
      facts: [
        ['きらいがある', '批判的。人の癖について。主に書き言葉。良い傾向には使わない'],
        ['ずにはおかない', '物・出来事が主語で、ほかの人に反応を起こさせる。改まった文章では強い決意（必ず〜する）も表す'],
        ['だけあって vs だけに', 'だけあって は主に肯定的。だけに は悪い結果にもつながる（期待していただけに残念だ）'],
        ['には及ばない', '〜に及ばない で「〜にはかなわない」の意味にもなる（彼の実力には及ばない）— 助詞と文脈に注意'],
        ['にひきかえ vs に対して', 'にひきかえ：話し手の判断を伴う対比 · に対して：中立的な対比']
      ],
      pitfalls: [
        '英語訳だけでペアを覚える — どちらも同じ訳になることが多い。',
        '自分の気持ちに ずにはおかない を使う。',
        'とあって で人をほめる。',
        '目上の人に、その人自身の仕事について 〜には及びません と言う — 手助けを断っているように聞こえることがある。相手を安心させるために使う。'
      ],
      uses: [
        '模擬試験で 2 つの選択肢がどちらも正しく見えたら、3 つの問いを使う：誰の視点か、良いか悪いか、どれほど改まっているか。',
        '文章では、きらいがある と 傾向がある を使うと、傾向を控えめに批判したり報告したりできる。',
        'ビジネスメールでは、には及びません で相手の手間を丁寧に省ける。'
      ],
      interview: [
        { q: '「売り上げが伸びるきらいがある」 が不自然なのはなぜですか？', a: 'きらいがある は、主に人の悪い癖を批判する表現です。売り上げの伸びは良い、データのような傾向なので、傾向がある が合います。' },
        { q: '「笑わずにはいられない」 と 「笑わせずにはおかない」 の違いを説明してください。', a: '前者は抑えられない自分の笑い。後者は、何か（ショーやスピーチ）が必ず人を笑わせる、という意味です。' }
      ]
    }
  });
})();
