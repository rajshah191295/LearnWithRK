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
    '# Long essays · 長文 (ちょうぶん)',
    'Read the question first, then the text',
    '',
    '# Map each paragraph’s role',
    '問題提起 · the topic or problem',
    '確かに… · a concession, not the claim',
    'しかし / むしろ · the turn',
    'ところが / 〜あまり · developing it',
    '要するに … ではないか · the claim',
    '',
    '# Answer from the map',
    'The claim is usually near the end',
    'Traps: the concession, too strong,',
    '  or not in the text',
    '',
    '# Speed',
    'chars ÷ minutes = your pace',
    '- Practice target here: 450 chars/min'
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
    { role: '転換', rr: 'てんかん', en: 'the turn', tone: 'amber',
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
      ['待つ時間が減ったことは進歩であり、歓迎すべきである。', 'the concession (②) — granted, then pushed back'],
      ['効率の時代だからこそ、すぐに答えを出さずに考える時間を意識して持つべきだ。', 'matches ⑤'],
      ['すぐに答えが得られる環境では、他人の意見を参考にしてはならない。', 'too strong — ④ only says we grab them too early'],
      ['手紙のように時間のかかる連絡手段に戻るべきだ。', 'not in the text — letters are only an example']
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
      x.t('l1-strip', jp('長文読解', 'ちょうぶんどっかい', 'reading a long essay — paragraph ' + (k + 1) + ' of 5'));
      lrMap(x, k, k); lrPar(x, k);
      x.t('l1-tip', tipHtml);
      x.paint(LR_ALL, 'l1-strip l1-map l1-par l1-tip');
    }, wait: 5200 };
  };
  S.push({
    level: 'adv', id: 'n1-long-reading', title: 'Reading Long Essays', pillar: 'Reading', file: 'long-reading.md',
    tag: 'Read the question first, then <b>map each paragraph’s role</b> — topic, concession, turn, claim — and answer from the map.',
    code: lrCode.join('\n'),
    html: strip('l1-strip', 110, 10, 580) +
      it('l1-map', 24, 62, '<div class="jn1-b-cap">段落の役割 · paragraph roles</div>' + LR_P.map(function (p, k) {
        return '<div id="' + P + 'l1-m' + k + '" class="jn1-b-mrow ' + p.tone + '"><b>' + NUM[k] + '</b><span>' + p.role + '<small>' + p.en + '</small></span></div>';
      }).join(''), { w: 196, cls: 'jn1-b-map hidden' }) +
      box('l1-par', 236, 62, 540) + box('l1-q', 24, 62, 752, 'blue') +
      it('l1-flow', 236, 62, '', { w: 540, cls: 'jn1-b-box green hidden' }) +
      box('l1-spd', 236, 62, 540, 'amber') +
      tip('l1-tip') +
      moral('l1-moral', 'Map the roles, find the claim, and check each option against the map'),
    steps: [
      { line: lrAt('Read the question first'), say: 'An N1-style long essay runs over several paragraphs. Start with the <b>question</b>: here it asks for the author’s claim, so you read hunting for it.', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('長文読解', 'ちょうぶんどっかい', 'reading a long essay (original practice text)'));
        lrMap(x, -1, 0); lrQ(x, false);
        x.t('l1-tip', '<b>Before reading</b> · 筆者の主張 (ひっしゃのしゅちょう) = the author’s claim. Opinion words to watch: 〜べきだ · 〜ではないだろうか · 〜のである');
        x.paint(LR_ALL, 'l1-strip l1-q l1-tip');
      }, wait: 5200 },
      lrStep(0, lrAt('問題提起'), 'Paragraph 1 sets the <b>topic</b>: waiting time is disappearing. 〜つつある means a change in progress; みなされている reports a common view, not yet the author’s.',
        '<b>Signal</b> · 近年 + 〜つつある = a trend · みなされている = “it is generally regarded” — a view the author may challenge'),
      lrStep(1, lrAt('確かに…'), 'Paragraph 2 starts with <b>確かに</b>: the author grants a point. Expect a “but” — this is a <b>concession</b>, not the claim.',
        '<b>Signal</b> · 確かに … だろう → しかし is coming. Options that repeat a concession are a classic trap.'),
      lrStep(2, lrAt('しかし / むしろ'), '<b>しかし</b> turns the essay. A rhetorical question (〜のだろうか) and <b>むしろ</b> (“if anything, rather”) show the author’s real view starting.',
        '<b>Signal</b> · 〜のだろうか = a doubt the author will answer · むしろ = the opposite of what you assumed · のである = firm explanation'),
      lrStep(3, lrAt('ところが'), 'Paragraph 4 <b>develops</b> the problem: with instant answers we rarely hold a question. 〜あまり = “so much that (a bad result)”.',
        '<b>Signal</b> · ところが = “yet, contrary to what you’d expect” · 急ぐあまり = rushing too much → a bad result'),
      lrStep(4, lrAt('要するに'), '<b>要するに</b> sums up, and 〜べきではないだろうか is the claim in polite form: keep time to think without rushing to answers.',
        '<b>Signal</b> · 要するに = in short · AではなくB = the point is B · 〜からこそ = precisely because · 〜べきではないだろうか = a soft “should”'),
      { line: lrAt('The claim is usually near the end'), say: 'The full map: topic → concession → turn → development → <b>claim</b>. The claim sits at the end — a common shape for opinion essays.', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('段落の地図', 'だんらくのちず', 'the paragraph map'));
        lrMap(x, -1, 5); x.on('l1-m4', 'now', true);
        x.t('l1-flow', '<div class="jn1-b-hd">論の流れ ろんのながれ · how the argument moves</div><div class="jn1-b-chain">' + LR_P.map(function (p, k) {
          return '<span class="' + p.tone + (k === 4 ? ' jn1-b-key' : '') + '">' + NUM[k] + ' ' + p.role + '<small>' + p.en + '</small></span>';
        }).join('<i>→</i>') + '</div>' + jp('尾括型', 'びかつがた', 'claim at the end — check the last paragraph first when the question asks for the claim'));
        x.t('l1-tip', '<b>Other shapes</b> · 頭括型 (とうかつがた) claim first · 双括型 (そうかつがた) claim at both start and end');
        x.paint(LR_ALL, 'l1-strip l1-map l1-flow l1-tip');
      }, wait: 4800 },
      { line: lrAt('Traps: the concession', '  or not in the text'), say: 'Now answer. Option 1 repeats the <b>concession</b>, 3 is <b>too strong</b>, 4 is <b>not in the text</b>. Option 2 matches paragraph 5.', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('答えを選ぶ', 'こたえをえらぶ', 'choose the answer from the map'));
        lrMap(x, -1, 5); x.on('l1-m4', 'now', true);
        lrQ(x, true);
        x.t('l1-tip', '<b>Answer: 2</b> · Paraphrase is normal: 確保すべき → 意識して持つべき. Words copied from the text are often the trap, not the answer.');
        x.paint(LR_ALL, 'l1-strip l1-q l1-tip');
      }, wait: 5600 },
      { line: lrAt('chars ÷ minutes'), say: 'Speed matters too. This essay has <b>' + LR_LEN + '</b> characters: about <b>' + mmss(LR_LEN / LR_PACE[0]) + '</b> at 300 a minute, <b>' + mmss(LR_LEN / LR_PACE[1]) + '</b> at 450.', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('読む速さ', 'よむはやさ', 'reading speed'));
        lrMap(x, -1, 5);
        x.t('l1-spd', '<div class="jn1-b-hd">字数 ÷ 分 = 速さ · characters ÷ minutes</div>' +
          '<div class="jn1-b-big">この文章 · ' + LR_LEN + ' 字</div>' +
          LR_PACE.map(function (v, k) {
            return '<div class="jn1-b-bar"><span>' + v + ' 字/分</span><i style="width:' + Math.round(LR_LEN / v * 60 * 2.2) + 'px" class="' + (k ? 'green' : 'amber') + '"></i><b>' + mmss(LR_LEN / v) + '</b></div>';
          }).join('') + '<div class="jn1-b-en">Time yourself on a passage, count characters (punctuation included) and divide. The 450 target is a practice goal for this track, not an official number.</div>');
        x.t('l1-tip', '<b>Why it matters</b> · Real exam passages are longer than this one and come with several questions — a slow first read leaves no time to check answers.');
        x.paint(LR_ALL, 'l1-strip l1-map l1-spd l1-tip');
      }, wait: 5200 },
      { line: lrAt('- Practice target'), say: 'The method: <b>question first</b>, map the roles with the signal words, find the claim, then test each option against the map — and time yourself.', run: function (a) {
        var x = X(a);
        x.t('l1-strip', jp('長文読解', 'ちょうぶんどっかい', 'the method in one line'));
        lrMap(x, -1, 5); x.on('l1-m4', 'now', true);
        lrQ(x, true);
        x.t('l1-tip', '<b>Daily drill</b> · one opinion essay a day: mark the signal words, label each paragraph, write the claim in one Japanese sentence, note your time.');
        x.paint(LR_ALL, 'l1-strip l1-q l1-tip l1-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Integrated listening ======================= */
  var ilCode = [
    '# Integrated listening · 統合理解',
    'A long talk + choosing among options',
    'Scripts shown as text here (no audio)',
    '',
    '# 1 Make a grid while you listen',
    'One row per option: when · catch',
    '',
    '# 2 Track each speaker',
    'Listen for limits: 無理 · 持ってない',
    'Cross out options as they fail',
    '',
    '# 3 Wait for the final word',
    'と思ったけど / やっぱり = a change',
    'The last decision is the answer',
    '',
    '# Note symbols',
    '- ○ fits · × fails · ? maybe'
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
      '<div class="jn1-b-li">1 アナウンス · an announcement lists four options</div><div class="jn1-b-li">2 会話 · two people talk about them</div><div class="jn1-b-li">3 質問 · which option does each person choose?</div>') + ids.map(function (i) {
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
    level: 'adv', id: 'n1-integrated-listening', title: 'Integrated Listening', pillar: 'Listening', file: 'integrated-listening.md',
    tag: 'A long talk, then a choice: build a <b>grid</b> of the options, track each speaker’s limits, and wait for the <b>final</b> decision.',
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
      moral('l2-moral', 'Grid the options, cross out as limits appear, and trust only the final decision'),
    steps: [
      ilStep({ line: ilAt('# Integrated listening', 'A long talk', 'Scripts shown'), heard: 0, lines: [], head: 'この問題の形 · the format',
        strip: 'integrated listening — compare options from a long talk',
        say: 'Integrated listening: a longer talk with several <b>options</b>, then people choose. Here the script is shown as text — read it as if you were hearing it once.',
        tip: '<b>The task</b> · An announcement lists four weekend courses; then 佐伯 (Saeki) and 森 (Mori) talk. Two questions: which course does each person choose? You hear it <b>once</b> — so take notes.' }),
      ilStep({ line: ilAt('One row per option'), heard: 1, lines: [0, 1], head: 'アナウンス · announcement', strip: 'option ①',
        say: 'Make a <b>grid</b> as you listen: one row per option, with when it is and any catch. Option 1: pottery, Saturday morning, extra materials fee.',
        tip: '<b>Write fast</b> · Numbers and days only: ① 土AM +2千. Full words cost time you need for the next option.' }),
      ilStep({ line: ilAt('One row per option'), heard: 3, lines: [2, 3], head: 'アナウンス · announcement', strip: 'options ② and ③',
        say: 'Option 2: photography, Sunday afternoon — <b>bring a camera</b>. Option 3: calligraphy, <b>online</b>, Sunday evening.',
        tip: '<b>Catch words</b> · ご自身でご用意ください = you must bring it · ご自宅から参加できます = online, from home' }),
      ilStep({ line: ilAt('One row per option'), heard: 4, lines: [4], head: 'アナウンス · announcement', strip: 'option ④',
        say: 'Option 4: cooking, Saturday afternoon, only <b>eight places</b>. The grid is complete before anyone speaks.',
        tip: '<b>Grid done</b> · ① 土AM · ② 日PM camera · ③ 日夜 online · ④ 土PM 8 places — now listen for each person’s limits.' }),
      ilStep({ line: ilAt('Listen for limits', 'Cross out options'), heard: 4, lines: [5, 6], head: '会話 · the conversation', strip: 'Saeki’s first limit',
        st: ['x---', '----'], say: 'Saeki works on <b>Saturday mornings</b> — 無理 (impossible). Cross out pottery for Saeki. Mori then suggests photography.',
        tip: '<b>Limit words</b> · 〜があるから無理 = can’t because of … · 〜は空いてる = free then · 〜持ってない = don’t have it' }),
      ilStep({ line: ilAt('Cross out options'), heard: 4, lines: [7], head: '会話 · the conversation', strip: 'Saeki decides',
        st: ['xx-o', '----'], say: 'But Saeki has <b>no camera</b>. Cooking fits: Saeki is free Saturday afternoon. Saeki → ④.',
        tip: '<b>Saeki</b> · ① × Sat a.m. · ② × no camera · ④ ○ free Sat p.m. + useful. Mori’s 今日中に申し込んだほうが confirms ④.' }),
      ilStep({ line: ilAt('と思ったけど'), heard: 4, lines: [8], head: '会話 · the conversation', strip: 'Mori — a first idea',
        st: ['xx-o', '--?-'], say: 'Mori says calligraphy, “no need to leave home” — but <b>にしようかな</b> is only a tentative idea. Mark it with a question mark, not a tick.',
        tip: '<b>Tentative</b> · 〜にしようかな · 〜かなと思ってる · 〜もいいかも = not decided yet. Keep listening.' }),
      ilStep({ line: ilAt('と思ったけど', 'The last decision'), heard: 4, lines: [9], head: '会話 · the conversation', strip: 'Mori changes the plan',
        st: ['xx-o', 'o-x-'], say: '<b>…と思ったけど</b> flips it: on a screen Mori won’t keep it up. <b>やっぱり</b> hands-on, and free Saturday mornings → pottery.',
        tip: '<b>Reversal</b> · と思ったけど · やっぱり · いや、待って → the earlier idea is cancelled. The test often hides the answer after one of these.' }),
      { line: ilAt('The last decision'), say: 'The questions: Saeki chooses <b>④ cooking</b>; Mori chooses <b>① pottery</b>. Option ③ was the trap for anyone who stopped listening early.', run: function (a) {
        var x = X(a);
        x.t('l2-strip', jp('質問と答え', 'しつもんとこたえ', 'the two questions'));
        ilGrid(x, 4); ilTrack(x, ['xx-o', 'o-x-']);
        x.t('l2-q', '<div class="jn1-b-hd">質問 · questions</div>' + IL_WHO.map(function (w, wi) {
          var k = IL_ANS[wi][0], o = IL_OPT[k];
          return '<div class="jn1-b-qa">' + jp('質問' + (wi + 1) + '　' + w.n + 'さんはどの講座に申し込みますか。', 'もうしこむ · apply for', 'Which course will ' + w.e + ' apply for?') +
            '<div class="jn1-b-ans">→ ' + NUM[k] + ' ' + o.j + ' <small>' + o.e + ' · ' + o.we + '</small></div></div>';
        }).join(''));
        x.t('l2-tip', '<b>Check</b> · Saeki: free only Sat p.m., no camera → ④ · Mori: free Sat a.m., wants hands-on → ① (③ is online, so it fails the final wish).');
        x.paint(IL_ALL, 'l2-strip l2-grid l2-q l2-tr l2-tip');
      }, wait: 5600 },
      { line: ilAt('- ○ fits'), say: 'The method: <b>grid</b> the options, mark ○ × ? as limits appear, and trust only the <b>final</b> decision.', run: function (a) {
        var x = X(a);
        x.t('l2-strip', jp('統合理解', 'とうごうりかい', 'the method'));
        ilGrid(x, 4); ilTrack(x, ['xx-o', 'o-x-']);
        x.t('l2-q', '<div class="jn1-b-hd">練習 · how to practise</div>' +
          '<div class="jn1-b-li">1 Have a friend read a script once; you fill the grid.</div>' +
          '<div class="jn1-b-li">2 Shadow the conversation lines to learn casual forms: 〜てる · 〜なきゃ · 〜かな.</div>' +
          '<div class="jn1-b-li">3 Write your own: 4 options + 2 people + one reversal.</div>');
        x.t('l2-tip', '<b>Unofficial practice</b> · This lesson shows the task type in general terms with an original script; on the real test you only hear it.');
        x.paint(IL_ALL, 'l2-strip l2-grid l2-q l2-tr l2-tip l2-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Fine nuance pairs ======================= */
  var npCode = [
    '# Fine nuance pairs · 似た表現',
    'Ask: whose view? good or bad? formal?',
    '',
    '# きらいがある vs 傾向がある',
    'きらいがある · a bad habit (critical)',
    '傾向がある · a neutral trend, data',
    '',
    '# ずにはいられない vs ずにはおかない',
    'いられない · my feeling, I can’t stop',
    'おかない · it is bound to cause it',
    '',
    '# だけあって vs とあって',
    'だけあって · fits the status (praise)',
    'とあって · special occasion → result',
    '',
    '# までもない vs には及ばない',
    'までもない · too obvious to need it',
    'には及ばない · polite: you needn’t',
    '',
    '- Test: swap them — does it still work?'
  ];
  var npAt = finder(npCode, 'n1-nuance');
  /* each side: form, reading, meaning, chips, example (jp, readings, en) */
  var NP = [
    { a: { f: '〜きらいがある', r: 'きらいがある', m: 'has a (bad) tendency to', c: ['critical', 'people, groups'],
           x: '田村さんは、何でも一人で抱え込むきらいがある。', g: '抱え込む かかえこむ take on alone', e: 'Tamura tends to take everything on alone (and it is a weakness).' },
      b: { f: '〜傾向がある', r: 'けいこうがある', m: 'tends to (neutral)', c: ['neutral', 'trends, data'],
           x: 'この地域では、冬に電気の使用量が増える傾向がある。', g: '地域 ちいき · 使用量 しようりょう', e: 'In this area, electricity use tends to rise in winter.' },
      t: '当店の売り上げは、毎年年末に伸びる（　）。', tg: '当店 とうてん our shop · 伸びる のびる', te: 'Our sales grow every year at year end.', ok: 1,
      why: ['✗ a good trend, and not a person’s fault', '✓ a neutral, data-like trend'] },
    { a: { f: '〜ずにはいられない', r: 'ずにはいられない', m: 'can’t help ~ing (my feeling)', c: ['my own reaction', 'emotion'],
           x: '被害を伝える映像を見て、胸を痛めずにはいられなかった。', g: '被害 ひがい · 映像 えいぞう · 胸を痛める むねをいためる', e: 'Seeing the footage of the damage, I couldn’t help feeling pained.' },
      b: { f: '〜ずにはおかない', r: 'ずにはおかない', m: 'is bound to (make others) ~', c: ['subject: a thing / event', 'formal'],
           x: 'この調査結果は、業界全体に見直しを迫らずにはおかないだろう。', g: '調査 ちょうさ · 業界 ぎょうかい · 迫る せまる', e: 'These findings are bound to force the whole industry to rethink.' },
      t: 'あまりのおかしさに、会議中なのに笑わ（　）。', tg: '会議中 かいぎちゅう', te: 'It was so funny that I couldn’t help laughing, even in a meeting.', ok: 0,
      fill: ['ずにはいられなかった', 'ずにはおかなかった'], why: ['✓ my own reaction I could not hold back', '✗ needs a thing causing a reaction in others'] },
    { a: { f: '〜だけあって', r: 'だけあって', m: 'as you would expect from ~', c: ['fits the status / effort', 'praise'],
           x: '十年も現地で暮らしていただけあって、小野さんの説明は具体的だ。', g: '現地 げんち · 具体的 ぐたいてき', e: 'As you’d expect from someone who lived there ten years, Ono’s explanation is concrete.' },
      b: { f: '〜とあって', r: 'とあって', m: 'because it is (a special occasion)', c: ['special situation', 'report style'],
           x: '三連休の初日とあって、空港は家族連れでにぎわっていた。', g: '三連休 さんれんきゅう · 初日 しょにち · 家族連れ かぞくづれ', e: 'It being the first day of a three-day weekend, the airport was busy with families.' },
      t: 'さすが一流ホテル（　）、サービスが細やかだ。', tg: '一流 いちりゅう · 細やか こまやか attentive', te: 'As you’d expect of a top hotel, the service is attentive.', ok: 0,
      why: ['✓ さすが + a result that fits the status', '✗ とあって reports an occasion; it does not praise a fit'] },
    { a: { f: '〜までもない', r: 'までもない', m: 'no need even to ~ (it’s obvious)', c: ['obvious / easy', 'my judgement'],
           x: 'この程度の修正なら、会議で話し合うまでもない。', g: '程度 ていど · 修正 しゅうせい', e: 'A fix this small doesn’t even need discussing in a meeting.' },
      b: { f: '〜には及ばない', r: 'にはおよばない', m: 'there is no need (for you) to ~', c: ['to the listener', 'polite reassurance'],
           x: 'わざわざお越しいただくには及びません。書類は郵送で結構です。', g: 'お越し おこし · 郵送 ゆうそう · 結構 けっこう', e: 'There’s no need to come all the way here; sending the papers by post is fine.' },
      t: '（　）ことだが、締め切りは必ず守ってほしい。', tg: '締め切り しめきり deadline', te: 'It goes without saying, but please keep to the deadline.', ok: 0,
      fill: ['言うまでもない', '言うには及ばない'], why: ['✓ fixed phrase: it goes without saying', '✗ not the set phrase here; には及ばない mostly reassures a listener'] }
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
    x.t('l3-strip', jp(p.a.f + '　と　' + p.b.f, '', 'pair ' + (k + 1) + ' of 4'));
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
    level: 'adv', id: 'n1-nuance', title: 'Fine Nuance Pairs', pillar: 'Nuance', file: 'nuance-pairs.md',
    tag: 'Four pairs that translate the same in English but are <b>not interchangeable</b> — ask whose view, good or bad, and how formal.',
    code: npCode.join('\n'),
    html: strip('l3-strip', 110, 10, 580) +
      it('l3-menu', 24, 66, '<div class="jn1-b-hd">今日の4組 · four pairs, three questions</div>' + NP.map(function (p, k) {
        return '<div class="jn1-b-mn"><b>' + (k + 1) + '</b><span>' + p.a.f + '</span><i>vs</i><span>' + p.b.f + '</span><small>' + p.a.m + ' / ' + p.b.m + '</small></div>';
      }).join('') + '<div class="jn1-b-axes"><i>whose view?</i><i>good or bad?</i><i>formal or spoken?</i></div>', { w: 752, cls: 'jn1-b-box gray hidden' }) +
      it('l3-a', 24, 62, '', { w: 368, cls: 'jn1-b-box jn1-b-pc blue hidden' }) +
      it('l3-b', 408, 62, '', { w: 368, cls: 'jn1-b-box jn1-b-pc purple hidden' }) +
      it('l3-test', 24, 292, '', { w: 752, cls: 'jn1-b-box jn1-b-tst amber hidden' }) +
      it('l3-sum', 24, 62, '<div class="jn1-b-hd">まとめ · the deciding question for each pair</div>' +
        '<div class="jn1-b-sr jn1-b-sh"><span>pair</span><span>A</span><span>B</span><span>ask</span></div>' + NP.map(function (p, k) {
          return '<div class="jn1-b-sr"><span>' + (k + 1) + '</span><span>' + p.a.f + '<small>' + p.a.c[0] + '</small></span><span>' + p.b.f + '<small>' + p.b.c[0] + '</small></span><span>' +
            ['good or bad?', 'whose reaction?', 'praise or report?', 'obvious, or reassuring you?'][k] + '</span></div>';
        }).join(''), { w: 752, cls: 'jn1-b-box green hidden' }) +
      moral('l3-moral', 'Same English, different view: check whose view, good or bad, and how formal'),
    steps: [
      { line: npAt('# Fine nuance pairs', 'Ask: whose view'), say: 'At N1, many options translate the <b>same</b> in English. Three questions separate them: whose view is it, is it good or bad, and how formal is it?', run: function (a) {
        var x = X(a);
        x.t('l3-strip', jp('似た表現', 'にたひょうげん', 'look-alike expressions'));
        x.paint(NP_ALL, 'l3-strip l3-menu');
      }, wait: 5000 },
      npStep(0, false, npAt('きらいがある ·', '傾向がある ·'), 'Both mean “tends to”. <b>きらいがある</b> is a criticism of a habit — written, about people. <b>傾向がある</b> is neutral and fits data.'),
      npStep(0, true, npAt('傾向がある ·'), 'Sales growing at year end is a <b>good</b>, data-like trend — so <b>傾向がある</b>. きらいがある would call it a fault.'),
      npStep(1, false, npAt('いられない ·', 'おかない ·'), '<b>ずにはいられない</b>: I can’t stop my own reaction. <b>ずにはおかない</b>: a thing or event is bound to cause a reaction in others — formal.'),
      npStep(1, true, npAt('いられない ·'), 'Laughing in a meeting is <b>my own</b> reaction I couldn’t hold back → ずにはいられなかった.'),
      npStep(2, false, npAt('だけあって ·', 'とあって ·'), '<b>だけあって</b>: the result fits the status or effort — praise. <b>とあって</b>: a special occasion and what naturally followed — report style.'),
      npStep(2, true, npAt('だけあって ·'), '<b>さすが</b> signals praise for a fitting result → 一流ホテルだけあって.'),
      npStep(3, false, npAt('までもない ·', 'には及ばない ·'), '<b>までもない</b>: it’s so obvious or easy you needn’t even do it. <b>には及ばない</b>: politely telling someone they need not trouble themselves.'),
      npStep(3, true, npAt('までもない ·'), '<b>言うまでもない</b> is the fixed phrase “it goes without saying”. には及ばない mostly tells a listener they needn’t trouble themselves, so it does not fit here.'),
      { line: npAt('- Test: swap them'), say: 'To learn a pair, <b>swap</b> the two in your own sentence and ask what changes: the view, the judgement, or the formality.', run: function (a) {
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
        ['Paragraph roles', '問題提起 (topic) → 譲歩 (concession) → 転換 (turn) → 展開 (development) → 主張 (claim)'],
        ['Essay shapes', '頭括型 claim first · 尾括型 claim last · 双括型 claim at both ends'],
        ['Claim markers', '〜べきだ · 〜ではないだろうか · 〜のではないか · 〜にほかならない · 要するに · つまり'],
        ['Concession markers', '確かに · もちろん · 〜とはいえ · 〜ものの — the next sentence usually pushes back'],
        ['Speed', 'characters ÷ minutes; Japanese character counts usually include punctuation']
      ],
      pitfalls: [
        'Choosing the option that copies the text word for word — answers are usually paraphrased.',
        'Treating a 確かに… sentence as the author’s opinion.',
        'Reading every paragraph at the same speed — slow down at しかし and at the last paragraph.',
        'Looking up every unknown word — at N1 you must guess from the kanji and the context, then move on.'
      ],
      uses: [
        'Newspaper opinion columns and essays are good daily practice: label paragraphs and write the claim in one sentence.',
        'At work, the same map helps you read long Japanese reports: find the 結論 (conclusion) first.',
        'Track your characters-per-minute once a week to see real progress.'
      ],
      interview: [
        { q: 'How do you find the author’s claim fast?', a: 'Read the question first, then check the last paragraph and any sentence after しかし or with 〜べきだ / 〜ではないだろうか. Confirm it against the paragraph map.' },
        { q: 'Why is an option that repeats the text often wrong?', a: 'It may repeat a concession or one detail, not the claim. Correct answers usually paraphrase the main point.' }
      ]
    },
    'n1-integrated-listening': {
      facts: [
        ['Task type', 'A longer talk or announcement with several options, then people discuss and choose (described here in general terms)'],
        ['Heard once', 'On the real test you hear the audio once; here the script is shown as text for practice'],
        ['Reversal words', 'と思ったけど · やっぱり · いや · それより · 待って'],
        ['Tentative words', '〜にしようかな · 〜もいいかも · 〜かなと思ってる — not a final decision'],
        ['Casual forms', '〜てる (〜ている) · 〜なきゃ (〜なければ) · 〜って (と/という)']
      ],
      pitfalls: [
        'Writing full sentences — you fall behind; write numbers, days and a symbol.',
        'Answering with the first option a person mentions.',
        'Mixing up two speakers — keep one tracker line per person.',
        'Ignoring small catches (extra fee, bring your own, small capacity) — they often decide the answer.'
      ],
      uses: [
        'Real life: choosing between plans in a meeting or a shop explanation works the same way.',
        'Practice with a partner: one reads an original script once, the other fills the grid.',
        'Shadowing the conversation lines trains casual spoken forms used in N1 listening.'
      ],
      interview: [
        { q: 'A speaker says “Aにしようかな…と思ったけど、やっぱりB”. What is the choice?', a: 'B. 〜しようかな is tentative, と思ったけど cancels it, and やっぱり introduces the final decision.' },
        { q: 'What should your notes look like for a four-option announcement?', a: 'A small grid: one row per option with when, cost and any condition, then ○ × ? marks per speaker as limits appear.' }
      ]
    },
    'n1-nuance': {
      facts: [
        ['きらいがある', 'critical; about people’s habits; mostly written; not for good tendencies'],
        ['ずにはおかない', 'thing/event as subject making others react; also strong resolve (必ず〜する) in formal writing'],
        ['だけあって vs だけに', 'だけあって is mostly positive; だけに can also lead to a negative result (期待していただけに残念だ)'],
        ['には及ばない', 'also “is no match for” as 〜に及ばない (彼の実力には及ばない) — watch the particle and context'],
        ['にひきかえ vs に対して', 'にひきかえ: contrast with the speaker’s judgement · に対して: neutral contrast']
      ],
      pitfalls: [
        'Learning pairs only by English translation — both often translate the same.',
        'Using ずにはおかない for your own feelings.',
        'Using とあって to praise someone.',
        'Saying 〜には及びません to a superior about their own duty — it can sound as if you are refusing their help; use it to reassure.'
      ],
      uses: [
        'In mock tests, when two options both seem right, run the three questions: whose view, good or bad, how formal.',
        'In writing, きらいがある and 傾向がある let you criticise or report a trend in a measured way.',
        'In business mail, には及びません politely saves the other person trouble.'
      ],
      interview: [
        { q: 'Why is 「売り上げが伸びるきらいがある」 odd?', a: 'きらいがある criticises a bad habit, usually of people. A rise in sales is a good, data-like trend, so 傾向がある fits.' },
        { q: 'Give the difference between 「笑わずにはいられない」 and 「笑わせずにはおかない」.', a: 'The first is my own laughter I cannot hold back. The second says something (a show, a speech) is bound to make people laugh.' }
      ]
    }
  });
})();
