/* Business Japanese & Keigo track — Foundations (level 'core'): the three kinds of keigo,
 * introducing yourself at work, phone calls.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is always shown with a reading (Hepburn romaji) and an English meaning. All sentences are original.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (every class and id prefixed bjp-a-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('business-japanese ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie and phone ---- */
  var FIG = '<svg class="bjp-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="bjp-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="bjp-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="bjp-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="bjp-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="bjp-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="bjp-a-mo bjp-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="bjp-a-mo bjp-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="bjp-a-mo bjp-a-mo-sad" d="M26 29 Q32 23.5 38 29"/>' +
    '<path class="bjp-a-ph" d="M47 9 Q55 20 47 31 M45 8 L49 10 M45 32 L49 30"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'bjp-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'bjp-a-hap bjp-a-sad'); if (m) a.add(id, 'bjp-a-' + m); };
  var bow = function (a, id, on) { if (on) a.add(id, 'bjp-a-bow'); else a.rm(id, 'bjp-a-bow'); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'bjp-a-bub bjp-a-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* a key phrase: Japanese, reading, English */
  var jp = function (j, r, e) {
    return '<span class="bjp-a-jp">' + j + '</span>' + (r ? '<span class="bjp-a-ro">' + r + '</span>' : '') + (e ? '<span class="bjp-a-en">' + e + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'bjp-a-strip purple hidden' }); };

  var S = [];

  /* ======================= 1. The three kinds of keigo ======================= */
  var kgCode = [
    '# 敬語 keigo · 3 つの種類',
    '尊敬語 sonkeigo · 相手の行為を高める',
    '謙譲語 kenjōgo · 自分の行為を低める',
    '丁寧語 teineigo · 聞き手に丁寧に話す',
    '（日本文化 › 敬語 の続き）',
    '',
    '# 特別な動詞 · 丸ごと覚える',
    '言う → おっしゃる / 申す',
    '行く・来る → いらっしゃる / 伺う・参る',
    'いる → いらっしゃる / おる',
    'する → なさる / いたす',
    '見る → ご覧になる / 拝見する',
    '食べる → 召し上がる / いただく',
    '知っている → ご存じだ / 存じている',
    '会う → お会いになる / お目にかかる',
    '',
    '# その他の動詞の公式',
    '尊敬語：お + 語幹 + になる',
    '  待つ → お待ちになる（相手が待つ）',
    '謙譲語：お + 語幹 + する',
    '  待つ → お待ちする（自分が待つ）',
    '漢語動詞：ご説明する（自分）',
    '  説明なさる（相手）',
    '軽い尊敬：〜(ら)れる → 帰られる',
    '',
    '# 丁寧語の追加表現',
    'です → でございます',
    'あります → ございます',
    '',
    '# まず確認：誰の行為か？',
    '- 相手（取引先・上司）→ 尊敬語',
    '- 自分、または自社 → 謙譲語',
    '- 文末は必ず です・ます'
  ];
  var kgAt = finder(kgCode, 'keigo-three');
  /* [plain, reading, meaning, sonkeigo, reading, kenjougo, reading] */
  var KG_V = [
    ['言う', 'iu', 'say', 'おっしゃる', 'ossharu', '申す · 申し上げる', 'mōsu · mōshiageru'],
    ['行く · 来る', 'iku · kuru', 'go · come', 'いらっしゃる', 'irassharu', '伺う · 参る', 'ukagau · mairu'],
    ['いる', 'iru', 'be (people)', 'いらっしゃる', 'irassharu', 'おる', 'oru'],
    ['する', 'suru', 'do', 'なさる', 'nasaru', 'いたす', 'itasu'],
    ['見る', 'miru', 'see, look', 'ご覧になる', 'goran ni naru', '拝見する', 'haiken suru'],
    ['食べる', 'taberu', 'eat', '召し上がる', 'meshiagaru', 'いただく', 'itadaku'],
    ['知っている', 'shitte iru', 'know', 'ご存じだ', 'gozonji da', '存じている', 'zonjite iru'],
    ['会う', 'au', 'meet', 'お会いになる', 'o-ai ni naru', 'お目にかかる', 'o-me ni kakaru']
  ];
  if (KG_V.length !== 8 || KG_V.some(function (v) { return v.length !== 7; })) throw new Error('keigo-three: verb data');
  /* every special verb has a note line, so the table and the notes cannot drift */
  KG_V.forEach(function (v) { kgAt(v[3] + ' / '); });
  /* the three kinds: card key, title, what it does, tone */
  var KG_K = [
    ['尊敬語 sonkeigo', '相手の行為を高める ↑', 'purple'],
    ['丁寧語 teineigo', '聞き手に丁寧に', 'blue'],
    ['謙譲語 kenjōgo', '自分の行為を低める ↓', 'amber']
  ];
  /* forms shown in the three cards for each example: [sonkeigo, teineigo, kenjougo] x [form, reading] */
  var KG_F = {
    blank: [['—', ''], ['—', ''], ['—', '']],
    iu: [['おっしゃる', 'ossharu'], ['言います', 'iimasu'], ['申す', 'mōsu']],
    iku: [['いらっしゃる', 'irassharu'], ['行きます', 'ikimasu'], ['伺う', 'ukagau']],
    desu: [['—', ''], ['でございます', 'de gozaimasu'], ['—', '']]
  };
  /* wrong / right pairs for the last check */
  var KG_P = [
    ['資料を拝見されましたか。', 'shiryō o haiken saremashita ka', '資料をご覧になりましたか。', 'shiryō o goran ni narimashita ka', '相手の行為 → 謙譲語は使わない'],
    ['私がお待ちになります。', 'watashi ga o-machi ni narimasu', '私がお待ちします。', 'watashi ga o-machi shimasu', '自分の行為 → 尊敬語は使わない'],
    ['山本様が参りました。', 'Yamamoto-sama ga mairimashita', '山本様がいらっしゃいました。', 'Yamamoto-sama ga irasshaimashita', '取引先が到着 → 低めず、高める']
  ];
  if (KG_P.length !== 3) throw new Error('keigo-three: pair data');
  var KG_ALL = ['bjp-a-k1-st', 'bjp-a-k1-c0', 'bjp-a-k1-c1', 'bjp-a-k1-c2', 'bjp-a-k1-you', 'bjp-a-k1-cl', 'bjp-a-k1-bu',
    'bjp-a-k1-wh', 'bjp-a-k1-tb', 'bjp-a-k1-fm', 'bjp-a-k1-pr', 'bjp-a-k1-moral'];
  var KG_TALK = 'bjp-a-k1-st bjp-a-k1-c0 bjp-a-k1-c1 bjp-a-k1-c2 bjp-a-k1-you bjp-a-k1-cl bjp-a-k1-bu bjp-a-k1-wh';
  var kgCards = function (a, key, on) {
    KG_F[key].forEach(function (f, k) {
      a.text('bjp-a-k1-f' + k, f[0]); a.text('bjp-a-k1-r' + k, f[1]);
      a.rm('bjp-a-k1-c' + k, 'bjp-a-on bjp-a-dim');
      if (on >= 0) a.add('bjp-a-k1-c' + k, k === on ? 'bjp-a-on' : 'bjp-a-dim');
    });
  };
  var kgWho = function (a, html, t) { a.text('bjp-a-k1-wh', html); tone(a, 'bjp-a-k1-wh', t); };
  /* formula rows: [label, tone, pieces..., result, example jp, reading, english] */
  var kgFormula = function (rows) {
    return rows.map(function (r, k) {
      return '<div class="bjp-a-fx ' + r.t + '" id="bjp-a-k1-x' + k + '"><span class="bjp-a-lb">' + r.lb + '</span>' +
        r.p.map(function (p) { return '<span class="bjp-a-pc">' + p + '</span>'; }).join('<span class="bjp-a-op">+</span>') +
        '<span class="bjp-a-op">→</span><span class="bjp-a-pc bjp-a-res">' + r.res + '</span></div>' +
        '<div class="bjp-a-ex">' + jp(r.ex[0], r.ex[1], r.ex[2]) + '</div>';
    }).join('');
  };
  var KG_FM1 = [
    { lb: '尊敬語 ↑', t: 'purple', p: ['お', '待ち', 'になる'], res: 'お待ちになる',
      ex: ['山本様はロビーでお待ちになっています。', 'Yamamoto-sama wa robī de o-machi ni natte imasu', '“Yamamoto-sama is waiting in the lobby.”'] },
    { lb: '謙譲語 ↓', t: 'amber', p: ['お', '待ち', 'する'], res: 'お待ちする',
      ex: ['ご連絡をお待ちしております。', 'go-renraku o o-machi shite orimasu', '“We look forward to hearing from you.”'] }
  ];
  var KG_FM2 = [
    { lb: '謙譲語 ↓', t: 'amber', p: ['ご', '説明', 'する'], res: 'ご説明する',
      ex: ['のちほど私からご説明いたします。', 'nochihodo watashi kara go-setsumei itashimasu', '“I will explain it later.”'] },
    { lb: '軽い尊敬 ↑', t: 'purple', p: ['帰る', '(ら)れる'], res: '帰られる',
      ex: ['部長はもう帰られました。', 'buchō wa mō kaeraremashita', '“The department head has already left.” (inside the company)'] }
  ];
  var kgFm = function (a, rows) {
    a.text('bjp-a-k1-fm', '<div class="hd">' + (rows === KG_FM1 ? '公式 · 待つ matsu (wait) → 語幹 待ち machi' : '漢語動詞には ご · (ら)れる で軽い尊敬') + '</div>' + kgFormula(rows));
    a.later(500, function () { a.add('bjp-a-k1-x0', 'bjp-a-on'); });
    a.later(1300, function () { a.add('bjp-a-k1-x1', 'bjp-a-on'); });
  };
  S.push({
    level: 'core', id: 'keigo-three', title: '敬語の 3 つの種類', pillar: '敬語', file: 'keigo-three.md',
    tag: '基本の一歩先へ：毎日使う 8 つの動詞の<b>尊敬語</b>・<b>謙譲語</b>・<b>丁寧語</b>と、それ以外の動詞の公式を学びます。',
    code: kgCode.join('\n'),
    html: strip('bjp-a-k1-st', 110, 14, 580) +
      KG_K.map(function (c, k) {
        return I('bjp-a-k1-c' + k, 20 + k * 260, 88, '<div class="hd">' + c[0] + '</div><div class="bjp-a-kd">' + c[1] + '</div>' +
          '<div class="bjp-a-kf" id="bjp-a-k1-f' + k + '">—</div><div class="bjp-a-kr" id="bjp-a-k1-r' + k + '"></div>',
          { w: 240, h: 128, cls: 'card bjp-a-kind ' + c[2] + ' hidden' });
      }).join('') +
      fig('bjp-a-k1-you', 50, 326, 'Sam', '自分 · Hoshizora Tech', 'blue') +
      fig('bjp-a-k1-cl', 686, 326, 'Yamamoto', '取引先', 'purple bjp-a-mgr') +
      bub('bjp-a-k1-bu', 48, 232, 600, 'bl', 'blue') +
      I('bjp-a-k1-wh', 330, 340, '', { w: 300, cls: 'bjp-a-tag gray hidden' }) +
      I('bjp-a-k1-tb', 20, 56, '<div class="bjp-a-vt"><div class="bjp-a-th">普通の動詞</div><div class="bjp-a-th">意味</div>' +
        '<div class="bjp-a-th purple">尊敬語 ↑ 相手の行為</div><div class="bjp-a-th amber">謙譲語 ↓ 自分の行為</div>' +
        KG_V.map(function (v, k) {
          return '<div id="bjp-a-k1-v' + k + '"><b>' + v[0] + '</b><small>' + v[1] + '</small></div><div class="bjp-a-me">' + v[2] + '</div>' +
            '<div class="purple"><b>' + v[3] + '</b><small>' + v[4] + '</small></div><div class="amber"><b>' + v[5] + '</b><small>' + v[6] + '</small></div>';
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('bjp-a-k1-fm', 20, 70, '', { w: 760, cls: 'card gray hidden' }) +
      I('bjp-a-k1-pr', 20, 60, '<div class="hd">間違い探し · ✗ 誤 → ✓ 正</div>' + KG_P.map(function (p) {
        return '<div class="bjp-a-pair"><div class="bjp-a-li bjp-a-no">✗ ' + jp(p[0], p[1]) + '</div><div class="bjp-a-li bjp-a-yes">✓ ' + jp(p[2], p[3]) + '</div>' +
          '<div class="bjp-a-why">' + p[4] + '</div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      moral('bjp-a-k1-moral', 'まず「誰の行為か」を確認。相手は高め、自分は低め、丁寧さを保つ'),
    steps: [
      { line: kgAt('尊敬語 sonkeigo', '謙譲語 kenjōgo', '丁寧語 teineigo'), say: '敬語には日常的に使う種類が<b>3 つ</b>あります。<b>相手</b>の行為を高める、<b>自分</b>の行為を低める、そして聞き手に丁寧に話す、の 3 つです。', run: function (a) {
        a.text('bjp-a-k1-st', jp('敬語', 'keigo', 'respectful language'));
        kgCards(a, 'blank', -1);
        paint(a, KG_ALL, 'bjp-a-k1-st bjp-a-k1-c0 bjp-a-k1-c1 bjp-a-k1-c2 bjp-a-k1-you bjp-a-k1-cl');
        mood(a, 'bjp-a-k1-you bjp-a-k1-cl', null);
      }, wait: 3600 },
      { line: kgAt('言う → おっしゃる', '- 相手'), say: '取引先が何かを<b>言った</b>：相手の行為なので、言う は <b>おっしゃる</b>（ossharu）になります。', run: function (a) {
        a.text('bjp-a-k1-st', jp('言う → おっしゃる', 'iu → ossharu', 'their “say”, raised'));
        kgCards(a, 'iu', 0);
        a.text('bjp-a-k1-bu', jp('先ほどおっしゃった件ですが、…', 'sakihodo osshatta ken desu ga…', '“About the matter you mentioned earlier…”'));
        kgWho(a, '誰の行為？ <b>相手</b> → 高める ↑', 'purple');
        paint(a, KG_ALL, KG_TALK);
        mood(a, 'bjp-a-k1-cl', 'hap'); mood(a, 'bjp-a-k1-you', null);
      }, wait: 3800 },
      { line: kgAt('行く・来る', '- 自分'), say: '今度は<b>あなた</b>が相手を訪ねます：自分の行為なので、行く は謙譲語の <b>伺う</b>（ukagau）になります。', run: function (a) {
        a.text('bjp-a-k1-st', jp('行く → 伺う', 'iku → ukagau', 'my “go / visit”, lowered'));
        kgCards(a, 'iku', 2);
        a.text('bjp-a-k1-bu', jp('明日の10時に御社へ伺います。', 'ashita no jū-ji ni onsha e ukagaimasu', '“I will visit your office tomorrow at 10.”'));
        kgWho(a, '誰の行為？ <b>自分</b> → 低める ↓', 'amber');
        paint(a, KG_ALL, KG_TALK);
        mood(a, 'bjp-a-k1-cl', 'hap'); mood(a, 'bjp-a-k1-you', null);
      }, wait: 3800 },
      { line: kgAt('丁寧語 teineigo', 'です → でございます', 'あります → ございます'), say: '<b>丁寧語</b>は行為ではなく、聞き手に対するものです。取引先には です を <b>でございます</b> に上げることができます。', run: function (a) {
        a.text('bjp-a-k1-st', jp('です → でございます', 'desu → de gozaimasu', 'extra-polite “is”'));
        kgCards(a, 'desu', 1);
        a.text('bjp-a-k1-bu', jp('こちらが新しい資料でございます。', 'kochira ga atarashii shiryō de gozaimasu', '“Here are the new materials.”'));
        kgWho(a, '行為なし → <b>聞き手</b>に丁寧に', 'blue');
        paint(a, KG_ALL, KG_TALK);
        mood(a, 'bjp-a-k1-cl bjp-a-k1-you', null);
      }, wait: 3600 },
      { line: kgAt('# 特別な動詞', '言う → おっしゃる', '見る → ご覧になる', '会う → お会いになる'), say: 'よく使う動詞には<b>特別な</b>形があります。この ' + KG_V.length + ' つで仕事の一日のほとんどをカバーできます。丸ごと覚えましょう。', run: function (a) {
        paint(a, KG_ALL, 'bjp-a-k1-tb');
        KG_V.forEach(function (v, k) { a.later(200 + k * 180, function () { a.flash('bjp-a-k1-v' + k); }); });
      }, wait: 4400 },
      { line: kgAt('尊敬語：お + 語幹', '待つ → お待ちになる', '謙譲語：お + 語幹', '待つ → お待ちする'), say: 'それ以外の多くの動詞は<b>公式</b>どおりです。お + 語幹 + <b>になる</b> で相手を高め、お + 語幹 + <b>する</b> で自分を低めます。', run: function (a) {
        kgFm(a, KG_FM1);
        paint(a, KG_ALL, 'bjp-a-k1-fm');
      }, wait: 4200 },
      { line: kgAt('漢語動詞', '説明なさる', '軽い尊敬'), say: '漢語動詞（説明する）には <b>ご</b> を付けます。社内で軽い敬意を示すときは、<b>〜(ら)れる</b> を使う人が多くいます。', run: function (a) {
        kgFm(a, KG_FM2);
        paint(a, KG_ALL, 'bjp-a-k1-fm');
      }, wait: 4200 },
      { line: kgAt('# まず確認', '- 相手', '- 自分'), say: 'よくある間違いは 2 つの取り違えです。<b>相手</b>の行為に謙譲語を使う、または<b>自分</b>の行為に尊敬語を使うことです。', run: function (a) {
        paint(a, KG_ALL, 'bjp-a-k1-pr');
        a.flash('bjp-a-k1-pr', 'shake');
      }, wait: 4400 },
      { line: kgAt('# まず確認', '- 文末は必ず'), say: 'そこで、まず 1 つだけ確認します：<b>誰の行為か？</b> それから動詞を選び、です・ます で終えます。', run: function (a) {
        paint(a, KG_ALL, 'bjp-a-k1-pr bjp-a-k1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Introducing yourself at work ======================= */
  var inCode = [
    '# 自己紹介 jikoshōkai · 約 30 秒',
    '1. あいさつ：はじめまして',
    '2. 名前：リーと申します',
    '3. 部署と担当：〜を担当いたします',
    '4. 経歴：前職では〜',
    '5. 個人的な話題をひとつ：趣味は〜です',
    '6. 結び：よろしくお願いいたします',
    '- 最初と最後にお辞儀',
    '- 4〜6 の短い文で。身の上話はしない',
    '',
    '# 初日（朝礼 chōrei）',
    '本日から配属になりました',
    'わからないことも多いと思いますが',
    '',
    '# 取引先に対して（ソト）',
    '- 先に会社名、次に自分の名前',
    'ほしぞらテックのリーと申します',
    '（名刺交換：日本文化 › 名刺）',
    '',
    '# 他の人を紹介する',
    '- まず自社側を取引先に紹介',
    'こちらは部長の中村です（さんを付けない）',
    '- 次に取引先を自社側に紹介',
    'こちらはミドリ商事の小川様です',
    '',
    '# 返事',
    'こちらこそ、よろしくお願いいたします'
  ];
  var inAt = finder(inCode, 'business-intro');
  /* the six parts: chip label, seconds, tone, line text, Japanese, reading, English */
  var IN_P = [
    ['① あいさつ', 3, 'blue', '1. あいさつ', 'はじめまして。本日から配属になりました。', 'hajimemashite. honjitsu kara haizoku ni narimashita', '“Nice to meet you. I joined this team today.”', 'はじめまして', 'hajimemashite', 'nice to meet you (first meeting only)'],
    ['② 名前', 3, 'blue', '2. 名前', 'サム・リーと申します。', 'Samu Rī to mōshimasu', '“My name is Sam Lee.” (申す = humble “say”)', '〜と申します', 'to mōshimasu', 'humble “I am called”'],
    ['③ 担当', 5, 'green', '3. 部署と担当', '開発部で、テストを担当いたします。', 'kaihatsu-bu de, tesuto o tantō itashimasu', '“I will be in charge of testing in Development.”', '〜を担当いたします', 'o tantō itashimasu', '“I am in charge of …”'],
    ['④ 経歴', 7, 'green', '4. 経歴', '前職では、5年間システムエンジニアをしておりました。', 'zenshoku de wa, go-nen-kan shisutemu enjinia o shite orimashita', '“In my last job I was a systems engineer for 5 years.”', '前職では', 'zenshoku de wa', 'in my previous job'],
    ['⑤ 話題', 7, 'amber', '5. 個人的な話題をひとつ', '趣味は山登りです。おすすめの山があれば、ぜひ教えてください。', 'shumi wa yamanobori desu. osusume no yama ga areba, zehi oshiete kudasai', '“I enjoy hiking. Please tell me any mountains you recommend.”', '趣味は〜です', 'shumi wa … desu', 'my hobby is …'],
    ['⑥ 結び', 5, 'purple', '6. 結び', 'わからないことも多いと思いますが、どうぞよろしくお願いいたします。', 'wakaranai koto mo ōi to omoimasu ga, dōzo yoroshiku onegai itashimasu', '“There is a lot I don’t know yet, but I look forward to working with you.”', 'よろしくお願いいたします', 'yoroshiku onegai itashimasu', '「今後ともよろしくお願いします。」']
  ];
  var IN_TOTAL = IN_P.reduce(function (s, p) { return s + p[1]; }, 0);
  if (IN_P.length !== 6 || IN_TOTAL !== 30 || IN_P.some(function (p) { return p.length !== 10; })) throw new Error('business-intro: timing data');
  var IN_PX = 620 / IN_TOTAL;   /* bar px per second */
  var inSec = function (k) { var s = 0; for (var j = 0; j <= k; j++) s += IN_P[j][1]; return s; };
  if (inSec(2) !== 11) throw new Error('business-intro: running total');
  var IN_ALL = ['bjp-a-i2-st', 'bjp-a-i2-ch', 'bjp-a-i2-bu', 'bjp-a-i2-bn', 'bjp-a-i2-sam', 'bjp-a-i2-nak', 'bjp-a-i2-aok', 'bjp-a-i2-mor',
    'bjp-a-i2-oga', 'bjp-a-i2-bar', 'bjp-a-i2-bl', 'bjp-a-i2-tg', 'bjp-a-i2-moral'];
  var IN_TEAM = 'bjp-a-i2-st bjp-a-i2-ch bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-aok bjp-a-i2-mor bjp-a-i2-bar bjp-a-i2-bl';
  /* positions: team view vs client view */
  var inTeamView = function (a) {
    a.move('bjp-a-i2-sam', 110, 240); a.move('bjp-a-i2-nak', 470, 240);
    a.text('bjp-a-i2-sam-r', '新人 · Hoshizora Tech'); a.text('bjp-a-i2-nak-r', '上司'); tone(a, 'bjp-a-i2-nak', 'purple');
    a.add('bjp-a-i2-nak', 'bjp-a-fl');
  };
  var inClientView = function (a) {
    a.move('bjp-a-i2-sam', 90, 240); a.move('bjp-a-i2-nak', 270, 240);
    a.text('bjp-a-i2-sam-r', 'Hoshizora Tech'); a.text('bjp-a-i2-nak-r', '上司 · ウチ'); tone(a, 'bjp-a-i2-nak', 'blue');
    a.rm('bjp-a-i2-nak', 'bjp-a-fl');
  };
  var inBar = function (a, k) {
    IN_P.forEach(function (p, j) { a.rm('bjp-a-i2-g' + j, 'bjp-a-on'); if (j <= k) a.add('bjp-a-i2-g' + j, 'bjp-a-on'); });
    a.text('bjp-a-i2-bl', '<b>' + (k >= 0 ? inSec(k) : 0) + ' s</b> / ' + IN_TOTAL + ' s');
  };
  var inChips = function (a, k) {
    IN_P.forEach(function (p, j) {
      a.rm('bjp-a-i2-c' + j, 'bjp-a-now bjp-a-dim');
      if (k >= 0 && j >= k) a.add('bjp-a-i2-c' + j, j === k ? 'bjp-a-now' : 'bjp-a-dim');
    });
  };
  var inPart = function (k, say, extra) {
    var p = IN_P[k];
    return { line: inAt(p[3]), say: say, run: function (a) {
      inTeamView(a);
      a.text('bjp-a-i2-st', jp(p[7], p[8], p[9]));
      a.text('bjp-a-i2-bu', jp(p[4], p[5], p[6]));
      inChips(a, k); inBar(a, k);
      paint(a, IN_ALL, IN_TEAM + ' bjp-a-i2-bu');
      bow(a, 'bjp-a-i2-sam', k === 0 || k === IN_P.length - 1);
      mood(a, 'bjp-a-i2-sam', null);
      mood(a, 'bjp-a-i2-nak bjp-a-i2-aok bjp-a-i2-mor', k >= 4 ? 'hap' : null);
      if (extra) extra(a);
    }, wait: 3800 };
  };
  S.push({
    level: 'core', id: 'business-intro', title: '職場での自己紹介', pillar: '自己紹介', file: 'self-introduction.md',
    tag: '6 つのパートでつくる <b>30 秒</b>の自己紹介と、上司と取引先を正しい順序で紹介する方法。',
    code: inCode.join('\n'),
    html: strip('bjp-a-i2-st', 110, 14, 580) +
      I('bjp-a-i2-ch', 20, 86, '<div class="bjp-a-chips">' + IN_P.map(function (p, k) {
        return '<span class="chip ' + p[2] + '" id="bjp-a-i2-c' + k + '">' + p[0] + '</span>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      bub('bjp-a-i2-bu', 108, 128, 600, 'bl', 'blue') +
      bub('bjp-a-i2-bn', 116, 128, 420, 'br', 'purple') +
      fig('bjp-a-i2-sam', 110, 240, 'Sam Lee', '新人 · Hoshizora Tech', 'blue') +
      fig('bjp-a-i2-nak', 470, 240, 'Nakamura', '上司', 'purple bjp-a-mgr') +
      fig('bjp-a-i2-aok', 580, 240, 'Aoki', 'チーム', 'green bjp-a-fl') +
      fig('bjp-a-i2-mor', 690, 240, 'Mori', 'チーム', 'green bjp-a-fl') +
      fig('bjp-a-i2-oga', 640, 240, 'Ogawa', '取引先 · Midori Trading', 'purple bjp-a-mgr bjp-a-fl') +
      I('bjp-a-i2-bar', 20, 360, '<div class="bjp-a-bar">' + IN_P.map(function (p, k) {
        return '<i id="bjp-a-i2-g' + k + '" class="' + p[2] + '" style="width:' + (p[1] * IN_PX).toFixed(1) + 'px">' + p[0].charAt(0) + ' ' + p[1] + 's</i>';
      }).join('') + '</div>', { w: 620, cls: 'hidden' }) +
      I('bjp-a-i2-bl', 650, 366, '', { w: 130, cls: 'bjp-a-barl hidden' }) +
      I('bjp-a-i2-tg', 250, 356, '', { w: 300, cls: 'bjp-a-tag amber hidden' }) +
      moral('bjp-a-i2-moral', '短く、構成立てて、謙虚に。そして自社側を先に紹介する'),
    steps: [
      { line: inAt('# 自己紹介', '- 4〜6 の短い文'), say: '初めての朝礼です。上司から話を振られました。持ち時間は約 <b>30 秒</b>、6 つのパートで話します。', run: function (a) {
        inTeamView(a);
        a.text('bjp-a-i2-st', jp('自己紹介', 'jikoshōkai', 'a self-introduction'));
        a.text('bjp-a-i2-bn', jp('今日からチームに加わるリーさんです。', 'kyō kara chīmu ni kuwawaru Rī-san desu', '“This is Lee-san, who joins our team today.”'));
        inChips(a, -1); inBar(a, -1); a.move('bjp-a-i2-bn', 116, 128);
        paint(a, IN_ALL, IN_TEAM + ' bjp-a-i2-bn');
        bow(a, 'bjp-a-i2-sam', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-aok bjp-a-i2-mor', null);
      }, wait: 3800 },
      inPart(0, '① あいさつをして、今日から配属されたことを伝えます：<b>本日から配属になりました</b>。始めにお辞儀をします。'),
      inPart(1, '② 謙譲語の <b>と申します</b>（to mōshimasu）で名前を言います。名字だけで十分です。'),
      inPart(2, '③ 部署と担当：<b>〜を担当いたします</b>（〜を担当します）。'),
      inPart(3, '④ 経歴は 1 文だけ。職務経歴を全部話す<b>必要はありません</b>。'),
      inPart(4, '⑤ 個人的な話題をひとつ入れると、あとで話しかけてもらうきっかけになります。'),
      inPart(5, '⑥ 謙虚な結びの言葉とお辞儀で、<b>' + IN_TOTAL + ' 秒</b>、完了です。', function (a) { mood(a, 'bjp-a-i2-sam', 'hap'); }),
      { line: inAt('# 取引先に対して', '- 先に会社名', 'ほしぞらテックのリー'), say: '<b>取引先</b>には、会社名から名乗ります：「ほしぞらテックのリー」。今は会社全体が<b>ウチ</b>です。', run: function (a) {
        inClientView(a);
        a.text('bjp-a-i2-st', jp('はじめまして。ほしぞらテックのリーと申します。', 'hajimemashite. Hoshizora Tekku no Rī to mōshimasu', '“Nice to meet you. I am Lee from Hoshizora Tech.”'));
        a.text('bjp-a-i2-tg', '先に会社名 · 次に自分の名前');
        paint(a, IN_ALL, 'bjp-a-i2-st bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga bjp-a-i2-tg');
        bow(a, 'bjp-a-i2-sam', true); bow(a, 'bjp-a-i2-oga', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga', null);
      }, wait: 3800 },
      { line: inAt('- まず自社側を', 'こちらは部長の中村です'), say: '<b>自社側を先に</b>紹介します。自分の上司には<b>さんを付けず</b>、敬称も付けません：部長の中村です。', run: function (a) {
        inClientView(a);
        a.text('bjp-a-i2-st', jp('こちらは、部長の中村です。', 'kochira wa, buchō no Nakamura desu', '“This is Nakamura, our department head.”'));
        a.text('bjp-a-i2-tg', '① 自社側を先に · 上司にさんは付けない');
        paint(a, IN_ALL, 'bjp-a-i2-st bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga bjp-a-i2-tg');
        bow(a, 'bjp-a-i2-sam', false); bow(a, 'bjp-a-i2-nak', true); bow(a, 'bjp-a-i2-oga', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga', null);
      }, wait: 4000 },
      { line: inAt('- 次に取引先を', 'こちらはミドリ商事', 'こちらこそ'), say: '次に取引先を自社側に紹介します。<b>様 sama</b> を付けます。返事は <b>こちらこそ</b>、「こちらこそ光栄です」という意味です。', run: function (a) {
        inClientView(a);
        a.text('bjp-a-i2-st', jp('こちらは、ミドリ商事の小川様です。', 'kochira wa, Midori Shōji no Ogawa-sama desu', '“This is Ogawa-sama of Midori Trading.”'));
        a.move('bjp-a-i2-bn', 286, 128);
        a.text('bjp-a-i2-bn', jp('こちらこそ、よろしくお願いいたします。', 'kochira koso, yoroshiku onegai itashimasu', '“Likewise — I look forward to working with you.”'));
        paint(a, IN_ALL, 'bjp-a-i2-st bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga bjp-a-i2-bn bjp-a-i2-moral');
        bow(a, 'bjp-a-i2-nak', false); bow(a, 'bjp-a-i2-oga', true); bow(a, 'bjp-a-i2-sam', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Phone calls ======================= */
  var phCode = [
    '# 電話を受ける · 3 コール以内',
    'はい、ほしぞらテックでございます',
    '- 4 コール以上：まず お待たせいたしました',
    '',
    '# 相手が名乗る',
    'ミドリ商事の小川と申します',
    'いつもお世話になっております',
    '',
    '# 取り次ぎ · 保留にする',
    '中村部長はいらっしゃいますか',
    '少々お待ちください',
    '',
    '# 不在のとき（自社側：さんを付けない）',
    '中村はただいま席を外しております',
    '中村は会議中でございます',
    '中村は外出しております',
    '中村は本日休みをいただいております',
    '',
    '# 次の対応を申し出る',
    '折り返しお電話いたしましょうか',
    'よろしければ、ご伝言を承ります',
    '',
    '# 伝言を受ける（伝言メモ）',
    '- 宛先、相手、電話番号、用件、時刻',
    '念のため、お電話番号を伺えますか',
    '復唱いたします · 読み上げて確認',
    'わたくし、リーが承りました',
    '',
    '# 電話を切る',
    '- 失礼いたします：かけた側が先に切る',
    '',
    '# 自分から電話をかけるとき',
    'お忙しいところ恐れ入ります',
    '今、お時間よろしいでしょうか'
  ];
  var phAt = finder(phCode, 'phone-calls');
  var PH_RINGS = 2;   /* rings before Sam picks up */
  if (!(PH_RINGS <= 3)) throw new Error('phone-calls: ring data');
  var PH_FLOW = ['電話を受ける', '名乗り', '取り次ぎ', '不在', '次の対応', '伝言', '復唱', '切る'];
  /* absence reasons: Japanese, reading, English */
  var PH_ABS = [
    ['ただいま席を外しております', 'seki o hazushite orimasu', 'away from desk'],
    ['会議中でございます', 'kaigi-chū de gozaimasu', 'in a meeting'],
    ['外出しております', 'gaishutsu shite orimasu', 'out of the office'],
    ['本日休みをいただいております', 'honjitsu yasumi o itadaite orimasu', 'off today']
  ];
  var PH_OUT = 2;   /* Nakamura is out of the office */
  PH_ABS.forEach(function (r) { phAt(r[0]); });
  /* the message memo: label, value */
  var PH_MEMO = [['宛先', '中村 (Nakamura)'], ['相手', 'ミドリ商事 小川様'], ['電話', '03-1234-5678'], ['用件', '見積もりの件 · 折り返し'], ['受付', '14:10 · リー (Lee)']];
  /* back at 16:00, call at 14:10 → 110 minutes */
  var PH_CALL = 14 * 60 + 10, PH_BACK = 16 * 60;
  if (PH_MEMO.length !== 5 || PH_BACK - PH_CALL !== 110) throw new Error('phone-calls: memo data');
  var PH_ALL = ['bjp-a-p3-st', 'bjp-a-p3-sam', 'bjp-a-p3-oga', 'bjp-a-p3-bs', 'bjp-a-p3-bo', 'bjp-a-p3-memo', 'bjp-a-p3-abs', 'bjp-a-p3-tg',
    'bjp-a-p3-flow', 'bjp-a-p3-moral'];
  var PH_BASE = 'bjp-a-p3-st bjp-a-p3-sam bjp-a-p3-oga bjp-a-p3-flow';
  var phFlow = function (a, k) {
    PH_FLOW.forEach(function (f, j) { a.rm('bjp-a-p3-f' + j, 'bjp-a-on bjp-a-now'); if (j <= k) a.add('bjp-a-p3-f' + j, 'bjp-a-on'); if (j === k) a.add('bjp-a-p3-f' + j, 'bjp-a-now'); });
  };
  var phMemo = function (a, n) { PH_MEMO.forEach(function (m, k) { a.text('bjp-a-p3-m' + k, k < n ? m[1] : '…'); }); };
  var phSay = function (a, sam, oga) {
    if (sam) a.text('bjp-a-p3-bs', sam);
    if (oga) a.text('bjp-a-p3-bo', oga);
    return (sam ? ' bjp-a-p3-bs' : '') + (oga ? ' bjp-a-p3-bo' : '');
  };
  var phPeople = function (a) { a.add('bjp-a-p3-sam bjp-a-p3-oga', 'bjp-a-tel'); bow(a, 'bjp-a-p3-sam bjp-a-p3-oga', false); mood(a, 'bjp-a-p3-sam bjp-a-p3-oga', null); };
  S.push({
    level: 'core', id: 'phone-calls', title: '電話応対', pillar: '電話', file: 'phone-calls.md',
    tag: '電話に出る、保留にする、同僚の不在を伝える、<b>伝言</b>を受けて復唱する。一通りの電話を 1 行ずつ学びます。',
    code: phCode.join('\n'),
    html: strip('bjp-a-p3-st', 110, 14, 580) +
      fig('bjp-a-p3-sam', 40, 250, 'Sam Lee', 'Hoshizora Tech', 'blue') +
      fig('bjp-a-p3-oga', 696, 250, 'Ogawa', 'Midori Trading', 'purple bjp-a-mgr bjp-a-fl') +
      bub('bjp-a-p3-bs', 38, 96, 350, 'bl', 'blue') +
      bub('bjp-a-p3-bo', 412, 96, 350, 'br', 'purple') +
      I('bjp-a-p3-memo', 262, 192, '<div class="hd">伝言メモ</div>' + PH_MEMO.map(function (m, k) {
        return '<div class="field"><i>' + m[0] + '</i><b id="bjp-a-p3-m' + k + '">…</b></div>';
      }).join(''), { w: 276, cls: 'card amber bjp-a-memo hidden' }) +
      I('bjp-a-p3-abs', 228, 210, '<div class="hd">「中村は…」 · さんを付けない</div>' + PH_ABS.map(function (r, k) {
        return '<div class="bjp-a-li" id="bjp-a-p3-a' + k + '"><span class="bjp-a-jp">' + r[0] + '</span><small>' + r[2] + '</small></div>';
      }).join(''), { w: 344, cls: 'card blue bjp-a-abs hidden' }) +
      I('bjp-a-p3-tg', 230, 196, '', { w: 340, cls: 'bjp-a-tag amber hidden' }) +
      I('bjp-a-p3-flow', 20, 404, '<div class="bjp-a-flow">' + PH_FLOW.map(function (f, k) {
        return '<span id="bjp-a-p3-f' + k + '">' + (k + 1) + ' ' + f + '</span>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      moral('bjp-a-p3-moral', '決まり文句があれば落ち着いて話せる。伝言を復唱すれば正確になる'),
    steps: [
      { line: phAt('# 電話を受ける', 'はい、ほしぞらテック', '- 4 コール以上'), say: '電話が ' + PH_RINGS + ' 回鳴りました。もしもし ではなく、<b>会社名</b>で出ます。4 回以上鳴ったら、お待たせいたしました から始めます。', run: function (a) {
        phPeople(a); phFlow(a, 0);
        a.text('bjp-a-p3-st', jp('はい、ほしぞらテックでございます。', 'hai, Hoshizora Tekku de gozaimasu', '“Hello, Hoshizora Tech.”'));
        a.text('bjp-a-p3-tg', '☎ 着信 ' + PH_RINGS + '回 · お待たせ は不要');
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-tg' + phSay(a, jp('はい、ほしぞらテックでございます。', 'hai, Hoshizora Tekku de gozaimasu'), null));
      }, wait: 3800 },
      { line: phAt('ミドリ商事の小川', 'いつもお世話に'), say: '相手が名乗ります。同じ決まり文句で返します：<b>こちらこそお世話になっております</b>。', run: function (a) {
        phPeople(a); phFlow(a, 1);
        a.text('bjp-a-p3-st', jp('いつもお世話になっております', 'itsumo osewa ni natte orimasu', '“Thank you for your continued support.” (set phrase)'));
        paint(a, PH_ALL, PH_BASE + phSay(a, jp('こちらこそ、お世話になっております。', 'kochira koso, osewa ni natte orimasu'),
          jp('ミドリ商事の小川と申します。いつもお世話になっております。', 'Midori Shōji no Ogawa to mōshimasu. itsumo osewa ni natte orimasu')));
      }, wait: 4000 },
      { line: phAt('中村部長は', '少々お待ちください'), say: '上司を呼んでほしいと言われました。名前を確認して保留にします：<b>少々お待ちください</b>。', run: function (a) {
        phPeople(a); phFlow(a, 2);
        a.text('bjp-a-p3-st', jp('少々お待ちください', 'shōshō o-machi kudasai', '“One moment, please.”'));
        paint(a, PH_ALL, PH_BASE + phSay(a, jp('中村でございますね。少々お待ちください。', 'Nakamura de gozaimasu ne. shōshō o-machi kudasai'),
          jp('恐れ入りますが、中村部長はいらっしゃいますか。', 'osoreirimasu ga, Nakamura-buchō wa irasshaimasu ka')));
      }, wait: 4000 },
      { line: phAt('# 不在のとき', '中村は外出しております'), say: '中村は外出中です。取引先に対して、自分の上司は<b>ウチ</b>です。「中村」と呼び捨てにし、謙譲語の <b>おります</b> を使い、戻る時間を伝えます。', run: function (a) {
        phPeople(a); phFlow(a, 3);
        PH_ABS.forEach(function (r, k) { a.rm('bjp-a-p3-a' + k, 'bjp-a-on'); });
        a.add('bjp-a-p3-a' + PH_OUT, 'bjp-a-on');
        a.text('bjp-a-p3-st', jp('中村は外出しております', 'Nakamura wa gaishutsu shite orimasu', '“Nakamura is out of the office.” (humble, no -san)'));
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-abs' + phSay(a, jp('申し訳ございません。中村は外出しておりまして、16時に戻る予定です。', 'mōshiwake gozaimasen. … jūroku-ji ni modoru yotei desu', '“Sorry — Nakamura is out, due back at 4 p.m.”'), null));
      }, wait: 4400 },
      { line: phAt('# 次の対応を申し出る', '折り返し'), say: '相手を困らせたままにしないこと。<b>折り返し</b>（orikaeshi）の電話か、伝言を受けることを申し出ます。', run: function (a) {
        phPeople(a); phFlow(a, 4);
        a.text('bjp-a-p3-st', jp('折り返し', 'orikaeshi', 'a return call'));
        paint(a, PH_ALL, PH_BASE + phSay(a, jp('戻りましたら、折り返しお電話いたしましょうか。', 'modorimashitara, orikaeshi o-denwa itashimashō ka', '“Shall Nakamura call you back on returning?”'),
          jp('では、お願いできますか。', 'dewa, onegai dekimasu ka', '“Yes, could you, please?”')));
      }, wait: 4000 },
      { line: phAt('- 宛先、相手', '念のため'), say: '話しながら<b>伝言メモ</b>を書きます。中村が番号を知っていると思っても、番号を聞きます。念のため、です。', run: function (a) {
        phPeople(a); phFlow(a, 5); phMemo(a, 4);
        a.text('bjp-a-p3-st', jp('念のため、お電話番号を伺えますか。', 'nen no tame, o-denwa bangō o ukagaemasu ka', '“Just in case, may I have your number?”'));
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-memo' + phSay(a, null, jp('03-1234-5678です。見積もりの件です。', 'zero-san no ichi-ni-san-yon no go-roku-nana-hachi desu. mitsumori no ken desu')));
      }, wait: 4200 },
      { line: phAt('復唱いたします', 'わたくし、リーが'), say: '名前、番号、用件を<b>復唱</b>（fukushō）してから、誰が伝言を受けたかを伝えます。', run: function (a) {
        phPeople(a); phFlow(a, 6); phMemo(a, PH_MEMO.length);
        a.text('bjp-a-p3-st', jp('わたくし、リーが承りました。', 'watakushi, Rī ga uketamawarimashita', '“I, Lee, have taken your message.”'));
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-memo' + phSay(a, jp('復唱いたします。小川様、03-1234-5678、見積もりの件ですね。', 'fukushō itashimasu. Ogawa-sama, … mitsumori no ken desu ne'), null));
        a.flash('bjp-a-p3-memo');
      }, wait: 4400 },
      { line: phAt('# 電話を切る', '- 失礼いたします'), say: '<b>失礼いたします</b> で締めくくり、待ちます。電話はかけた側（または目上の人）が先に切ります。', run: function (a) {
        phPeople(a); phFlow(a, 7); phMemo(a, PH_MEMO.length);
        bow(a, 'bjp-a-p3-sam bjp-a-p3-oga', true);
        a.text('bjp-a-p3-st', jp('失礼いたします', 'shitsurei itashimasu', '“Goodbye.” (lit. “excuse me”)'));
        a.text('bjp-a-p3-tg', '1〜2 秒待つ · 相手が先に切るのを待つ');
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-tg' + phSay(a, jp('失礼いたします。', 'shitsurei itashimasu'), jp('よろしくお願いします。失礼いたします。', 'yoroshiku onegai shimasu. shitsurei itashimasu')));
        mood(a, 'bjp-a-p3-sam bjp-a-p3-oga', 'hap');
      }, wait: 3800 },
      { line: phAt('# 自分から電話をかけるとき', 'お忙しいところ', '今、お時間'), say: '<b>自分から</b>かけるときは、名乗り、忙しいところに電話したことをわび、相手に時間があるか確認します。', run: function (a) {
        phPeople(a); phFlow(a, PH_FLOW.length - 1);
        a.text('bjp-a-p3-st', jp('お忙しいところ恐れ入ります', 'o-isogashii tokoro osoreirimasu', '“Sorry to call when you are busy.”'));
        paint(a, PH_ALL, PH_BASE.replace(' bjp-a-p3-flow', '') + ' bjp-a-p3-moral' + phSay(a, jp('ほしぞらテックのリーです。今、お時間よろしいでしょうか。', 'Hoshizora Tekku no Rī desu. ima, o-jikan yoroshii deshō ka', '“This is Lee from Hoshizora Tech. Do you have a moment?”'),
          jp('はい、大丈夫ですよ。', 'hai, daijōbu desu yo', '“Yes, go ahead.”')));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'keigo-three': {
      facts: [
        ['3 つの種類', '尊敬語 sonkeigo（相手の行為を高める）、謙譲語 kenjōgo（自分の行為を低める）、丁寧語 teineigo（です・ます、聞き手に丁寧に話す）'],
        ['5 分類', '文化庁の「敬語の指針」（2007 年）は広く使われている指針で、謙譲語を 2 つに分け、美化語 bikago（お茶、ご飯）を加えています。ただし日常の学習では今も 3 分類が基本です'],
        ['特別な動詞', 'よく使う十数個の動詞（言う、行く、いる、する、見る、食べる、知る、会う …）には専用の形がある。まずこれを覚える'],
        ['式', 'お + 語幹 + になる（尊敬）/ お + 語幹 + する（謙譲）。漢語動詞には通常 ご を付ける：ご説明する、ご連絡する'],
        ['〜(ら)れる', '軽い尊敬の形（帰られる、書かれる）。社内ではよく使われるが、受け身と同じ形なので、取引先には特別な動詞のほうが明確に伝わる']
      ],
      pitfalls: [
        '取引先の行為に謙譲語を使う：拝見されましたか ✗ → ご覧になりましたか ✓。',
        '自分に尊敬語を使う：私がおっしゃいます ✗ → 私が申します ✓。',
        '形を重ねる：お読みになられる は二重敬語。お読みになる で十分。',
        '語幹が 1 音節の動詞は公式に当てはまらない：お見になる ✗ → ご覧になる ✓。',
        '文末の です・ます を忘れる：敬語の動詞にも丁寧な文末が必要。'
      ],
      uses: [
        '取引先の予定について話す：いつ頃いらっしゃいますか（いつ頃おいでになりますか？）。',
        '取引先に自分の行為を説明する：資料を拝見しました（資料を見ました）。',
        '受付：山本様がお見えになりました / いらっしゃいました（山本様が到着されました）。'
      ],
      interview: [
        { q: '取引先から、資料を読んだかと聞かれました。「はい、読みました」はどう言いますか？', a: '「はい、拝見しました。」(hai, haiken shimashita)：自分の行為なので、謙譲語の 拝見する を使います。' },
        { q: '取引先に、新しい住所を知っているかどうかを尋ねるには、どう言いますか？', a: '「新しい住所はご存じでしょうか。」(atarashii jūsho wa gozonji deshō ka)：相手が知っていることなので、尊敬語の ご存じ を使います。' }
      ]
    },

    'business-intro': {
      facts: [
        ['自己紹介 jikoshōkai', '自己紹介。職場では短く、構成立てて、謙虚に話す'],
        ['と申します to mōshimasu', '謙譲語の「〜と言います」。です よりも改まった言い方'],
        ['配属 haizoku', '部署やチームに配属されること。本日から配属になりました =「今日からこのチームに加わりました」'],
        ['担当 tantō', '何かを受け持つこと。〜を担当いたします / 担当の〜です'],
        ['紹介の順序', 'まず自社側（または目下の人）を相手側に紹介し、次にその逆を行う']
      ],
      pitfalls: [
        '2 分間の身の上話：約 30 秒にまとめる。',
        '取引先に対して自分の上司を 中村さん や 中村部長 と呼ぶ：部長の中村です と言う。',
        '社外の人と会うときに会社名を言い忘れる。',
        '過去の実績を自慢する：控えめな言い方を好む人が多い（勉強させていただきます「たくさん学ばせていただきます」）。'
      ],
      uses: [
        '新しいチームでの最初の朝礼（chōrei、朝のミーティング）。',
        '上司と一緒に取引先を初めて訪問するとき。',
        'オンラインのキックオフ：名前をはっきり言い、チャットに漢字/カタカナとローマ字で名前を書く。'
      ],
      interview: [
        { q: '上司の中村さんと取引先を訪問します。先に誰を、どのように紹介しますか？', a: 'まず自社側から：「こちらは部長の中村です。」（さんは付けない）。次に取引先を上司に：「こちらはミドリ商事の小川様です。」' },
        { q: '初日の 30 秒の自己紹介をしてください。', a: 'あいさつ → 名前（と申します）→ 部署と担当（担当いたします）→ 経歴を 1 文 → 個人的な話題をひとつ → よろしくお願いいたします。最初と最後にお辞儀をします。' }
      ]
    },

    'phone-calls': {
      facts: [
        ['でございます', 'です のより丁寧な形。電話に出るときに使う：はい、ほしぞらテックでございます'],
        ['お待たせいたしました', '「待たせてすみません」。多くの職場では、電話が 3 回ほど以上鳴ったときに使う'],
        ['折り返し orikaeshi', 'かけ直しの電話：折り返しお電話いたします'],
        ['伝言 dengon', '誰かへのメッセージ。ご伝言を承ります =「伝言を受けます」'],
        ['復唱 fukushō', '名前、番号、日付を読み上げて確認すること']
      ],
      pitfalls: [
        '仕事の電話に もしもし で出る。',
        '取引先に対して同僚を 中村さん と呼ぶ：中村 と言い、謙譲語の おります を使う。',
        '同僚が不在の理由を詳しく話しすぎる（例：私的な理由）：外出しております で十分。',
        '「相手は知っているから」と番号を控えない。必ず 念のため と聞く。',
        '取引先との電話で自分から先に切る。'
      ],
      uses: [
        '同僚が会議中の間、チームの電話番をする。',
        '取引先に電話して会議の時間を確認する。',
        '留守番電話にメッセージを残す：会社名、名前、用件、折り返しの番号。ゆっくり話し、番号は 2 回言う。'
      ],
      interview: [
        { q: '取引先から、3 時まで会議中の同僚の佐藤さんあてに電話がありました。何と言いますか？', a: '「申し訳ございません。佐藤はただいま会議中でございます。15時には終わる予定ですので、戻りましたら折り返しお電話いたしましょうか。」' },
        { q: 'なぜ伝言を復唱するのですか？', a: '相手がまだ電話口にいるうちに、名前や番号の間違いに気づけますし、丁寧さも伝わります。そのあとで、誰が受けたかを伝えます：「わたくし、リーが承りました。」' }
      ]
    }
  });
})();
