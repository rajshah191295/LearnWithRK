/* Japanese Email & Chat Writing track: Foundations lessons (level 'core'), plus the track's shared stage kit
 * (window.TJPEC: mail window, chat window, formality meter, flow chips, line builder), used by every level file.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by its text with a
 * finder, and every finder key is Japanese followed by " ·", so the Japanese copy keeps it.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tjpemailcha- (CSS: core.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'tjpemailcha-';
  var TONES = 'gray blue green red amber purple';

  /* ===================== shared kit ===================== */
  var K = window.TJPEC = { I: I, P: P, TONES: TONES };
  K.tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  K.chars = function (s) { return Array.from(s).length; };
  /* fmt('text {0} more {1}', a, b): one translatable sentence with slots, so Japanese can reorder them */
  K.fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return String(args[+i + 1]); }); };
  /* finder(lines, name)('key a', 'key b') -> index (or array of indexes) of the first line containing each key */
  K.finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jp-email-chat ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` among `all` (arrays or space-separated strings) */
  K.paint = function (a, all, on) {
    var list = typeof all === 'string' ? all.split(/\s+/) : all;
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = list.filter(function (k) { return k && !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  K.moral = function (id, text, x, w) { return I(id, x || 0, 398, '<span>' + text + '</span>', { w: w || 800, cls: 'moral hidden' }); };
  /* a phrase: Japanese, reading, English */
  K.jp = function (j, r, e) {
    return '<span class="' + P + 'j">' + j + '</span>' + (r ? '<span class="' + P + 'ro">' + r + '</span>' : '') + (e ? '<span class="' + P + 'en">' + e + '</span>' : '');
  };
  /* dates: weekday from the calendar, so it can never be wrong */
  K.wd = function (y, m, d) { return '日月火水木金土'.charAt(new Date(y, m - 1, d).getDay()); };
  K.jd = function (y, m, d) { return m + '月' + d + '日（' + K.wd(y, m, d) + '）'; };
  K.side = function (id, x, y, w, h) { return I(id, x, y, '', { w: w, h: h, cls: 'card ' + P + 'side gray hidden' }); };
  K.sideSet = function (a, id, title, html, t) { a.text(id, '<div class="hd">' + title + '</div>' + html); K.tone(a, id, t || 'gray'); };
  K.li = function (html, cls) { return '<div class="' + P + 'li ' + (cls || '') + '">' + html + '</div>'; };

  /* ---- mail window: title bar, To, Subject, body rows ---- */
  K.mail = function (id, x, y, w, h) {
    return I(id, x, y,
      '<div class="' + P + 'mtop"><i></i><i></i><i></i><b id="' + id + '-ttl"></b></div>' +
      '<div class="' + P + 'mh"><span class="' + P + 'ml">宛先</span><span class="' + P + 'mv" id="' + id + '-to"></span></div>' +
      '<div class="' + P + 'mh"><span class="' + P + 'ml">件名</span><span class="' + P + 'mv ' + P + 'msj" id="' + id + '-sj"></span></div>' +
      '<div class="' + P + 'mb" id="' + id + '-b"></div>', { w: w, h: h, cls: P + 'mail hidden' });
  };
  /* row: { t: tag, tt: tone, j: Japanese, e: gloss (shown when s is on/bad/good), s: state, n: right-hand number } or { gap: 1 } */
  K.mrow = function (r) {
    if (r.gap) return '<div class="' + P + 'gap"></div>';
    var gl = r.e && /^(on|bad|good)$/.test(r.s || '') ? '<small>' + r.e + '</small>' : '';
    return '<div class="' + P + 'mr' + (r.s ? ' ' + P + r.s : '') + '">' +
      '<span class="' + P + 'tg ' + (r.t ? (r.tt || 'gray') : P + 'none') + '">' + (r.t || '') + '</span>' +
      '<span class="' + P + 'mj">' + r.j + gl + '</span>' + (r.n != null ? '<i class="' + P + 'mn">' + r.n + '</i>' : '') + '</div>';
  };
  K.mailSet = function (a, id, st) {
    a.text(id + '-ttl', st.ttl || '');
    a.text(id + '-to', st.to || '');
    a.text(id + '-sj', st.sj || '');
    a.text(id + '-b', (st.rows || []).map(K.mrow).join(''));
  };

  /* ---- chat window: channel bar + messages ---- */
  K.chat = function (id, x, y, w, h) {
    return I(id, x, y, '<div class="' + P + 'ctop"><b id="' + id + '-ch"></b><small id="' + id + '-sub"></small></div>' +
      '<div class="' + P + 'cb" id="' + id + '-b"></div>', { w: w, h: h, cls: P + 'chat hidden' });
  };
  /* msg: { who, av (one character), c (tone), tm, h (html), r: [reactions], th: thread note, s: state } */
  K.cmsg = function (m) {
    return '<div class="' + P + 'cm' + (m.s ? ' ' + P + m.s : '') + '"><span class="' + P + 'av ' + (m.c || 'gray') + '">' + m.av + '</span>' +
      '<div class="' + P + 'cx"><div class="' + P + 'cn"><b>' + m.who + '</b><small>' + (m.tm || '') + '</small></div>' +
      '<div class="' + P + 'ct">' + m.h + '</div>' +
      ((m.r && m.r.length) ? '<div class="' + P + 'rx">' + m.r.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '') +
      (m.th ? '<div class="' + P + 'th">' + m.th + '</div>' : '') + '</div></div>';
  };
  K.chatSet = function (a, id, st) {
    a.text(id + '-ch', st.ch || '');
    a.text(id + '-sub', st.sub || '');
    a.text(id + '-b', (st.msgs || []).map(K.cmsg).join(''));
  };

  /* ---- formality meter: four zones and a marker ---- */
  K.meter = function (id, x, y, w) {
    return I(id, x, y, '<div class="' + P + 'mz"><span>くだけた</span><span>丁寧</span><span>改まった</span><span>非常に改まった</span></div>' +
      '<div class="' + P + 'mtr"><div class="' + P + 'mf" id="' + id + '-f"></div><div class="' + P + 'mk" id="' + id + '-k"></div></div>',
      { w: w, cls: P + 'meter hidden' });
  };
  K.meterSet = function (a, id, pct) {
    if (!(pct >= 0 && pct <= 100)) throw new Error('jp-email-chat: meter value');
    a.css(id + '-f', 'width', pct + '%'); a.css(id + '-k', 'left', pct + '%');
  };

  /* ---- flow chips: labels joined by arrows; flowSet marks done / current ---- */
  K.flow = function (id, x, y, w, labels) {
    return I(id, x, y, labels.map(function (l, k) {
      return '<span class="' + P + 'fc" id="' + id + '-' + k + '"><b>' + (k + 1) + '</b>' + l + '</span>';
    }).join('<span class="' + P + 'fa">→</span>'), { w: w, cls: P + 'flow hidden' });
  };
  K.flowSet = function (a, id, n, k) {
    for (var j = 0; j < n; j++) {
      a.rm(id + '-' + j, P + 'on ' + P + 'done');
      if (j < k) a.add(id + '-' + j, P + 'done');
      if (j === k) a.add(id + '-' + j, P + 'on');
    }
  };

  /* ---- line builder: pieces with a caption under each, and a verdict ---- */
  K.line = function (id, x, y, w) {
    return I(id, x, y, '<div class="' + P + 'lp" id="' + id + '-p"></div><div class="' + P + 'lv" id="' + id + '-v"></div>', { w: w, cls: P + 'line hidden' });
  };
  /* pieces: [[text, caption, tone, bad?]]; verdict: [ok?, html] or null */
  K.lineSet = function (a, id, pieces, verdict) {
    a.text(id + '-p', pieces.map(function (p) {
      return '<span class="' + P + 'pc ' + (p[2] || 'gray') + (p[3] ? ' ' + P + 'bad' : '') + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></span>';
    }).join(''));
    a.text(id + '-v', verdict ? '<span class="' + P + (verdict[0] ? 'ok' : 'ng') + '">' + (verdict[0] ? '✓' : '✗') + '</span>' + verdict[1] : '');
  };

  var paint = K.paint, jp = K.jp, tone = K.tone;
  var S = [];

  /* ======================= 1. Anatomy of a business email ======================= */
  var A = P + 'an-';
  var anCode = [
    '# 6つのブロック、上から順に',
    '宛名 · 宛名：会社、部署、名前 ＋ 様',
    '挨拶 · 書き出し：いつもお世話になっております',
    '名乗り · 名乗り：会社、次に自分の名前',
    '本文 · まず用件、次に詳細',
    '結び · 結び：よろしくお願いいたします',
    '署名 · 署名：会社、チーム、名前、連絡先',
    '',
    '# レイアウト',
    '改行 · 30〜35文字ごとに改行',
    '空行 · ブロックの間に空行',
    '字下げ · 段落の頭は字下げしない',
    '',
    '# 英文メールとの違い',
    '英文 · 「Hi Ken,」ですぐ本題へ',
    '型 · 日本の読み手は型を期待する',
    '省略 · 型がないと、冷たく、急いだ印象になる'
  ];
  var anAt = K.finder(anCode, 'anatomy');
  /* the six blocks: Japanese name, English, tone */
  var AN_B = [['宛名', 'atena', 'blue'], ['挨拶', 'aisatsu', 'green'], ['名乗り', 'nanori', 'purple'],
    ['本文', 'honbun', 'amber'], ['結び', 'musubi', 'green'], ['署名', 'shomei', 'gray']];
  AN_B.forEach(function (b) { anAt(b[0] + ' ·'); });
  /* body rows: block, Japanese, gloss */
  var AN_R = [
    [0, 'あおぞらフーズ株式会社', '社名'],
    [0, '営業部　高橋様', '部署と名前'],
    [1, 'いつもお世話になっております。', 'いつもお世話になっております（決まり文句）'],
    [2, 'クモワークスのマーティンです。', '自分の会社と名前'],
    [3, '導入スケジュールの件でご連絡いたしました。', '用件：導入スケジュールについて'],
    [3, '修正版を添付いたしますので、ご確認ください。', '修正版を添付しました、確認をお願いします'],
    [4, 'ご不明な点がございましたら、お知らせください。', '不明な点があれば連絡してほしい'],
    [4, '引き続きよろしくお願いいたします。', '今後もよろしく、という結び'],
    [5, 'クモワークス株式会社　開発部　レオ・マーティン', '会社、部署、名前']
  ];
  var AN_LEN = AN_R.map(function (r) { return K.chars(r[1]); });
  var AN_LONG = Math.max.apply(null, AN_LEN);
  var AN_LIMIT = 35;
  if (AN_R.length !== 9 || AN_LONG !== 23 || AN_LONG > AN_LIMIT) throw new Error('anatomy: line data');
  var AN_ALL = [A + 'mail', A + 'map', A + 'side', A + 'en', A + 'moral'];
  /* rows of blocks <= upto are shown; block `on` is highlighted; counts adds the character numbers */
  var anMail = function (a, upto, on, counts) {
    var rows = [], last = -1;
    AN_R.forEach(function (r, j) {
      if (r[0] > upto) return;
      if (last >= 0 && r[0] !== last) rows.push({ gap: 1 });
      last = r[0];
      rows.push({ t: AN_B[r[0]][0], tt: AN_B[r[0]][2], j: r[1], e: r[2], s: r[0] === on ? 'on' : (counts ? '' : (on >= 0 ? 'done' : '')), n: counts ? AN_LEN[j] : null });
    });
    K.mailSet(a, A + 'mail', { ttl: '新規メッセージ', to: 'takahashi@aozora-foods.example', sj: '導入スケジュール修正版のご送付', rows: rows });
    AN_B.forEach(function (b, k) {
      a.rm(A + 'k' + k, P + 'on ' + P + 'done');
      if (k === on) a.add(A + 'k' + k, P + 'on'); else if (k <= upto) a.add(A + 'k' + k, P + 'done');
    });
  };
  var anBlock = function (k, say, side, wait) {
    return { line: anAt(AN_B[k][0] + ' ·'), say: say, run: function (a) {
      anMail(a, k, k, false);
      K.sideSet(a, A + 'side', side[0], side[1], AN_B[k][2]);
      paint(a, AN_ALL, A + 'mail ' + A + 'map ' + A + 'side');
    }, wait: wait || 4000 };
  };
  S.push({
    level: 'core', id: 'jec-email-anatomy', title: '日本語ビジネスメールの構成', pillar: 'メール', file: 'anatomy.md',
    tag: '日本語のビジネスメールには、決まった順番の<b>6つのブロック</b>があります。一度型を覚えれば、どのメールも書きやすくなります。',
    code: anCode.join('\n'),
    html: K.mail(A + 'mail', 16, 12, 500, 378) +
      I(A + 'map', 536, 12, '<div class="hd">6つのブロック</div>' + AN_B.map(function (b, k) {
        return '<div class="' + P + 'blk ' + b[2] + '" id="' + A + 'k' + k + '"><b>' + (k + 1) + '</b><span>' + b[0] + '</span><small>' + b[1] + '</small></div>';
      }).join(''), { w: 248, cls: 'card gray hidden' }) +
      K.side(A + 'side', 536, 262, 248, 128) +
      I(A + 'en', 536, 12, '', { w: 248, cls: 'card blue hidden' }) +
      K.moral(A + 'moral', '同じ用件でも6つのブロック：日本語では型もメッセージの一部です'),
    steps: [
      { line: 0, say: '日本語のビジネスメールは、いつも同じ順番の<b>6つのブロック</b>でできています。本物らしい1通を、ブロックごとに組み立ててみましょう。', run: function (a) {
        anMail(a, -1, -1, false);
        K.sideSet(a, A + 'side', '状況', K.li('レオ（クモワークス）が、常連の顧客の高橋様に修正したスケジュールを送ります。'), 'gray');
        paint(a, AN_ALL, A + 'mail ' + A + 'map ' + A + 'side');
      }, wait: 3800 },
      anBlock(0, '最初は<b>宛名</b>です。会社の正式名称、部署、そして名前に<b>様</b>を付けます。「Dear」にあたる言葉はありません。',
        ['宛名 atena', K.li('会社 → 部署 → 名前 ＋ 様。役職、御中、各位はレッスン2で扱います。')]),
      anBlock(1, '次は決まった<b>書き出し</b>です。いつもお世話になっておりますは、続いている関係を示す言葉で、文字どおりのお礼ではありません。',
        ['挨拶 aisatsu', K.li('初めての連絡：初めてご連絡いたします。') + K.li('社内：お疲れ様です。')]),
      anBlock(2, '次に<b>名乗り</b>ます。会社が先、次に名字。読み手は、用件を読む前に誰からのメールかがわかります。',
        ['名乗り nanori', K.li('〇〇の△△です。より改まって：〇〇の△△でございます。')]),
      anBlock(3, '<b>本文</b>はまず1行で用件（〜の件でご連絡いたしました）、次に詳細です。用件を最後まで引っぱりません。',
        ['本文 honbun', K.li('まず用件の1行、次に詳細、添付、依頼。')]),
      anBlock(4, '<b>結び</b>では質問を受け付け、よろしくお願いいたしますで締めます。英語の「Best regards」と「Thanks in advance」の両方の役目を果たします。',
        ['結び musubi', K.li('ほとんどのビジネスメールは、よろしくお願いいたします。で終わります。')]),
      anBlock(5, '最後は<b>署名</b>：会社、チーム、名前と連絡先です。メールソフトで一度設定しておきましょう。',
        ['署名 shomei', K.li('会社 · チーム · 名前 · 電話 · メール。上に ― の線を入れる人も多くいます。')]),
      { line: anAt('改行 ·', '空行 ·', '字下げ ·'), say: '1行は<b>短く</b>。ここでいちばん長い行は ' + AN_LONG + ' 文字で、目安の ' + AN_LIMIT + '文字以内です。ブロックは空行で区切り、字下げはしません。', run: function (a) {
        anMail(a, 5, -1, true);
        K.sideSet(a, A + 'side', 'レイアウトの確認', K.li('最長の行：<b>' + AN_LONG + '</b> 文字') + K.li('空行：<b>' + (AN_B.length - 1) + '</b>行、ブロックの間に1行ずつ'), 'amber');
        paint(a, AN_ALL, A + 'mail ' + A + 'map ' + A + 'side');
      }, wait: 4200 },
      { line: anAt('英文 ·', '型 ·', '省略 ·'), say: '英語なら「Hi, attached is the new schedule.」だけでも済みます。日本語では<b>型</b>が期待され、型がないと冷たく感じられます。', run: function (a) {
        anMail(a, 5, -1, false);
        a.text(A + 'en', '<div class="hd">英語の場合</div>' + K.li('<i>Hi Takahashi-san,</i><br><i>Attached is the revised schedule. Let me know if you have questions.</i><br><i>Leo</i>') +
          K.li('英語なら問題なし。でも直訳すると、ブロック2、3、5が抜けてしまいます。', P + 'warn'));
        paint(a, AN_ALL, A + 'mail ' + A + 'en ' + A + 'moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Addressing: 様, 御中, 各位 ======================= */
  var D = P + 'ad-';
  var adCode = [
    '# 宛名の行',
    '順番 · 会社 → 部署 → 役職 → 名前 → 様',
    '社名 · 正式名称。株式会社は前の場合も後の場合も',
    '略称 · 株式会社を（株）と略さない',
    '',
    '# 敬称はひとつだけ',
    '様 · 個人に：部長　高橋様',
    '二重 · 高橋部長様（役職 ＋ 様）は避ける',
    '御中 · 組織に：総務部　御中',
    '併用 · 御中と様を一緒に使わない',
    '各位 · 複数の人に：関係者各位',
    '重複 · 各位だけで敬意を含む：皆様各位にしない',
    '',
    '# 社内の場合',
    '社内 · 役職が敬称になる：森課長',
    '同僚 · 同僚には：田中さん',
    'CC · CCの人も名前を書く：（CC：田中）'
  ];
  var adAt = K.finder(adCode, 'addressing');
  var PC = { co: ['あおぞらフーズ株式会社', '会社', 'blue'], dept: ['営業部', '部署', 'green'], ga: ['総務部', '部署', 'green'],
    ttl: ['部長', '役職', 'gray'], name: ['高橋', '名前', 'amber'], sama: ['様', '敬称', 'purple'], onchu: ['御中', '組織あて', 'purple'],
    group: ['プロジェクト関係者', 'グループ', 'amber'], kakui: ['各位', '複数の人あて', 'purple'], mori: ['森', '名前', 'amber'], kacho: ['課長', '役職 ＝ 敬称', 'purple'],
    dev: ['開発部', '部署', 'green'] };
  var bad = function (p) { return p.concat([1]); };
  /* the rules table: who, form, example */
  var AD_R = [
    ['社外の個人', '様', '営業部　部長　高橋様'],
    ['組織', '御中', 'あおぞらフーズ株式会社　総務部　御中'],
    ['複数の人', '各位', 'プロジェクト関係者各位'],
    ['社内', '課長 / さん', '森課長 · 田中さん']
  ];
  if (AD_R.length !== 4) throw new Error('addressing: rules data');
  var AD_ALL = [D + 'line', D + 'rules', D + 'note', D + 'moral'];
  var adRules = function (a, upto, on) {
    AD_R.forEach(function (r, k) {
      a.rm(D + 'r' + k, P + 'on hidden');
      if (k > upto) a.add(D + 'r' + k, 'hidden');
      if (k === on) a.add(D + 'r' + k, P + 'on');
    });
  };
  var adStep = function (line, say, pieces, verdict, rules, note, wait) {
    return { line: line, say: say, run: function (a) {
      K.lineSet(a, D + 'line', pieces, verdict);
      adRules(a, rules[0], rules[1]);
      if (note) K.sideSet(a, D + 'note', note[0], note[1], note[2]);
      paint(a, AD_ALL, D + 'line ' + D + 'rules' + (note ? ' ' + D + 'note' : ''));
    }, wait: wait || 4000 };
  };
  S.push({
    level: 'core', id: 'jec-addressing', title: '宛名の書き方：様、御中、各位', pillar: 'メール', file: 'addressing.md',
    tag: 'メールの最初の行が第一印象を決めます。パーツから組み立て、<b>敬称はひとつだけ</b>にしましょう。',
    code: adCode.join('\n'),
    html: K.line(D + 'line', 20, 14, 760) +
      I(D + 'rules', 20, 168, '<div class="hd">誰に書きますか？</div><div class="' + P + 'rt">' + AD_R.map(function (r, k) {
        return '<div class="' + P + 'rr hidden" id="' + D + 'r' + k + '"><span>' + r[0] + '</span><b>' + r[1] + '</b><em>' + r[2] + '</em></div>';
      }).join('') + '</div>', { w: 470, cls: 'card gray hidden' }) +
      K.side(D + 'note', 510, 168, 270, 210) +
      K.moral(D + 'moral', '個人 → 様 · 組織 → 御中 · 複数 → 各位 · 2つ重ねない'),
    steps: [
      adStep(adAt('順番 ·'), '<b>宛名</b>の行は、決まった順番のパーツでできています。会社、部署、役職、名前、そして敬称をひとつ。',
        [['?', '会社', 'gray'], ['?', '部署', 'gray'], ['?', '役職', 'gray'], ['?', '名前', 'gray'], ['?', '敬称', 'gray']], null, [-1, -1],
        ['パーツ', K.li('大きいものから小さいものへ：会社が先、個人が最後。')], 3600),
      adStep(adAt('社名 ·', '略称 ·'), 'まず会社の<b>正式名称</b>。株式会社は名前の前にも後にも来るので、正確に写し、（株）と略さないようにします。',
        [PC.co], [true, '記憶で打たず、相手の署名から写す'], [-1, -1],
        ['株式会社', K.li('株式会社あおぞら → 前') + K.li('あおぞらフーズ株式会社 → 後') + K.li('（株）は表の中ならよいが、宛名では使わない。', P + 'warn')]),
      adStep(adAt('様 ·'), '部署、役職、名前、そして<b>様</b>を加えます。役職は名前の<b>前</b>に置きます：部長　高橋様。',
        [PC.co, PC.dept, PC.ttl, PC.name, PC.sama], [true, '敬称はひとつ：様'], [0, 0],
        ['様 sama', K.li('社外の人なら誰にでも使える、メールでも書面でも安全な敬称です。')]),
      adStep(adAt('二重 ·'), '部長のような役職はそれだけで敬意を表すので、<b>高橋部長様</b>は二重だと感じる人が多くいます。役職を名前の前に置きましょう。',
        [PC.co, PC.dept, PC.name, bad(PC.ttl), bad(PC.sama)], [false, '役職 ＋ 様 ＝ 二重敬語'], [0, 0],
        ['修正', K.li('✗ 高橋部長様', P + 'no') + K.li('✓ 部長　高橋様', P + 'yes')]),
      adStep(adAt('御中 ·'), '会社や部署あてで、個人名がない場合は？組織名のあとに<b>御中</b>を付けます。',
        [PC.co, PC.ga, PC.onchu], [true, '組織 → 御中'], [1, 1],
        ['御中 onchū', K.li('誰が読むかわからないときに使います：問い合わせ窓口、チームの共有アドレスなど。')]),
      adStep(adAt('併用 ·'), '御中は組織に、様は個人に付けるので、一緒には<b>決して</b>使いません。名前がわかったら御中を外します。',
        [PC.ga, bad(PC.onchu), PC.name, bad(PC.sama)], [false, '1行に御中 ＋ 様'], [1, 1],
        ['修正', K.li('✗ 総務部御中　高橋様', P + 'no') + K.li('✓ 総務部　高橋様', P + 'yes')]),
      adStep(adAt('各位 ·', '重複 ·'), '複数の人には<b>各位</b>（「皆さんそれぞれに」）を使います。それだけで敬意を含むので、皆様各位は重複です。',
        [PC.group, PC.kakui], [true, '複数 → 各位'], [2, 2],
        ['各位 kakui', K.li('✓ 関係者各位 · 営業部各位', P + 'yes') + K.li('✗ 皆様各位 · 各位様', P + 'no')]),
      adStep(adAt('社内 ·', '同僚 ·', 'CC ·'), '社内ではもっと軽くなります。<b>役職</b>が敬称の役目を果たし（森課長）、同僚にはさん、CCの人も名前を書きます。',
        [PC.dev, PC.mori, PC.kacho], [true, '社内：役職かさん、様は付けない'], [3, 3],
        ['社内メール', K.li('森課長') + K.li('（CC：田中）') + K.li('お疲れ様です。開発部のマーティンです。')]),
      { line: adAt('様 ·', '御中 ·', '各位 ·'), say: '敬称を決める問いはひとつ：読み手は<b>誰</b>か？個人、組織、複数の人、それとも同僚か。', run: function (a) {
        K.lineSet(a, D + 'line', [PC.co, PC.dept, PC.ttl, PC.name, PC.sama], [true, '送信準備完了']);
        adRules(a, 3, -1);
        paint(a, AD_ALL, D + 'line ' + D + 'rules ' + D + 'moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Email or chat? Matching the register ======================= */
  var R = P + 'rg-';
  var rgCode = [
    '# ひとつの依頼、5つの言い方',
    '社外メール · 顧客へのメール：ご確認いただけますでしょうか',
    '他部署 · 他部署へ：ご確認をお願いいたします',
    '上司チャット · 上司へのチャット：確認をお願いできますか',
    '同僚 · チームメイトへ：見てもらえますか',
    '親しい · 親しい同僚だけ：見てもらえる？',
    '',
    '# チャットで省くもの',
    '省く · 宛名ブロック、署名、長い結びは不要',
    '',
    '# チャットで残すもの',
    '残す · お疲れ様です、目上にはです・ます',
    '要件 · はっきりした依頼と時間',
    '',
    '# ずれ',
    'ずれ · チャットで丁寧すぎると距離を感じる',
    '失礼 · メールでくだけすぎると失礼になる'
  ];
  var rgAt = K.finder(rgCode, 'register');
  /* versions: channel, note key, Japanese, reading, English, formality 0-100, tone */
  var RG_V = [
    ['メール · 顧客', '社外メール ·', '資料をご確認いただけますでしょうか。', 'shiryō o go-kakunin itadakemasu deshō ka', '資料を確認していただくことはできますか？（非常に丁寧）', 90, 'purple'],
    ['メール · 他部署', '他部署 ·', '資料のご確認をお願いいたします。', 'shiryō no go-kakunin o onegai itashimasu', '資料の確認をお願いしたいです。', 72, 'blue'],
    ['チャット · 上司', '上司チャット ·', '資料の確認をお願いできますか？', 'shiryō no kakunin o onegai dekimasu ka', '資料の確認をお願いしてもいいですか？', 55, 'green'],
    ['チャット · チームメイト', '同僚 ·', '資料、見てもらえますか？', 'shiryō, mite moraemasu ka', '資料を見てもらえますか？', 38, 'amber'],
    ['チャット · 親しい同僚', '親しい ·', '資料見てもらえる？', 'shiryō mite moraeru', '資料を見てくれる？', 15, 'gray']
  ];
  RG_V.forEach(function (v) { rgAt(v[1]); });
  for (var rk = 1; rk < RG_V.length; rk++) if (RG_V[rk][5] >= RG_V[rk - 1][5]) throw new Error('register: formality must fall');
  var RG_LANES = RG_V.map(function (v, k) { return R + 'l' + k; });
  var RG_ALL = RG_LANES.concat([R + 'chat', R + 'side', R + 'm0', R + 'm1', R + 'moral']);
  var rgLanes = function (a, upto, on) {
    RG_V.forEach(function (v, k) {
      a.rm(R + 'l' + k, P + 'on ' + P + 'dim');
      if (on >= 0 && k !== on) a.add(R + 'l' + k, P + 'dim');
      if (k === on) a.add(R + 'l' + k, P + 'on');
      a.css(R + 'f' + k, 'width', (k <= upto ? v[5] : 0) + '%');
    });
    return RG_LANES.slice(0, upto + 1).join(' ');
  };
  var rgLane = function (k, say) {
    return { line: rgAt(RG_V[k][1]), say: say, run: function (a) {
      paint(a, RG_ALL, rgLanes(a, k, k));
    }, wait: 3800 };
  };
  var RG_MSG = { who: 'レオ・マーティン', av: 'レ', c: 'blue', tm: '14:02',
    h: 'お疲れ様です。<br>明日の定例の資料、確認をお願いできますか？<br>15時までに見ていただけると助かります。' };
  S.push({
    level: 'core', id: 'jec-chat-register', title: 'メールかチャットか？場面に合った言葉づかい', pillar: 'チャット', file: 'register.md',
    tag: '同じ依頼でも、<b>手段</b>と<b>相手</b>で形が変わります。ひとつの用件を5つのレベルで見てみましょう。',
    code: rgCode.join('\n'),
    html: RG_V.map(function (v, k) {
      return I(R + 'l' + k, 20, 12 + k * 74, '<span class="' + P + 'lc ' + v[6] + '">' + v[0] + '</span>' +
        '<span class="' + P + 'lm">' + jp(v[2], v[3], v[4]) + '</span>' +
        '<span class="' + P + 'lb"><i class="' + v[6] + '" id="' + R + 'f' + k + '"></i></span>', { w: 760, cls: P + 'lane hidden' });
    }).join('') +
      K.chat(R + 'chat', 20, 20, 440, 250) +
      K.side(R + 'side', 480, 20, 300, 250) +
      I(R + 'm0', 20, 40, '', { w: 370, cls: 'card red hidden' }) +
      I(R + 'm1', 410, 40, '', { w: 370, cls: 'card red hidden' }) +
      K.moral(R + 'moral', '手段と相手に合わせる：メールは型どおりに、チャットは短く丁寧に'),
    steps: [
      { line: 0, say: '誰かに<b>資料の確認</b>を頼みたいとします。相手が誰で、どこに書くかで言葉が決まります。右のバーは、それぞれの丁寧さを示します。', run: function (a) {
        paint(a, RG_ALL, rgLanes(a, -1, -1));
      }, wait: 3600 },
      rgLane(0, '<b>顧客</b>へのメール：いただけますでしょうかは、最もやわらかい頼み方のひとつです。非常に丁寧で、社外向けにぴったりです。'),
      rgLane(1, '<b>他部署</b>へのメール：お願いいたしますは丁寧で率直です。敬語のまま、少し距離が縮まります。'),
      rgLane(2, '<b>上司</b>へのチャット：短く、でもです・ますのまま。お願いできますかは、指示ではなく依頼の形です。'),
      rgLane(3, '<b>チームメイト</b>へのチャット：見てもらえますかは、親しみがありつつ丁寧です。多くのチームで日常的な言葉づかいです。'),
      rgLane(4, '<b>親しい同僚</b>だけに：普通体の見てもらえる？友人同士ならよいですが、目上の人には雑に聞こえます。'),
      { line: rgAt('省く ·'), say: 'チャットではメールの型を<b>省きます</b>：宛名ブロックも、名乗りも、署名もなし。誰が書いたかはチャンネルが示しています。', run: function (a) {
        K.chatSet(a, R + 'chat', { ch: '#dev-team', sub: 'メンバー8人', msgs: [RG_MSG] });
        K.sideSet(a, R + 'side', 'チャットで省くもの', K.li('✗ 宛名 · ✗ 名乗り · ✗ 署名', P + 'no') + K.li('✗ 長い結びの文', P + 'no'), 'red');
        paint(a, RG_ALL, R + 'chat ' + R + 'side');
      }, wait: 4000 },
      { line: rgAt('残す ·', '要件 ·'), say: 'チャットでも大切なものは<b>残します</b>：書き出しのお疲れ様です、目上にはです・ます、そして<b>時間</b>（15時までに）付きのはっきりした依頼。', run: function (a) {
        K.chatSet(a, R + 'chat', { ch: '#dev-team', sub: 'メンバー8人', msgs: [RG_MSG] });
        K.sideSet(a, R + 'side', 'チャットで残すもの', K.li('✓ お疲れ様です', P + 'yes') + K.li('✓ 目上にはです・ます', P + 'yes') + K.li('✓ 依頼 ＋ 15時までに', P + 'yes'), 'green');
        paint(a, RG_ALL, R + 'chat ' + R + 'side');
      }, wait: 4000 },
      { line: rgAt('ずれ ·', '失礼 ·'), say: '<b>ずれ</b>はすぐに目立ちます。チームのチャットで顧客向けの敬語を使うと距離を感じ、顧客へのメールでチャット口調を使うと失礼になります。', run: function (a) {
        a.text(R + 'm0', '<div class="hd">丁寧すぎ · チームのチャット</div>' + K.li(jp('ご確認いただけますでしょうか。何卒よろしくお願い申し上げます。', '', '顧客への手紙のよう：よそよそしい。')));
        a.text(R + 'm1', '<div class="hd">くだけすぎ · 顧客へのメール</div>' + K.li(jp('資料見てもらえる？', '', '顧客に普通体：失礼。')));
        paint(a, RG_ALL, R + 'm0 ' + R + 'm1');
        a.flash(R + 'm0 ' + R + 'm1', 'shake');
      }, wait: 4000 },
      { line: rgAt('社外メール ·', '親しい ·'), say: '書く前に2つ確認しましょう：<b>どこに</b>（メールかチャットか）、<b>誰に</b>（社外、目上、同僚）。それから言い方を選びます。', run: function (a) {
        paint(a, RG_ALL, rgLanes(a, 4, -1).split(' ').slice(0, 4).join(' ') + ' ' + R + 'moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-email-anatomy': {
      facts: [
        ['宛名 atena', '上部の宛名の行：会社、部署、名前 ＋ 様'],
        ['お世話になっております osewa ni natte orimasu', '社外の人への標準的な書き出し。続いている関係を示す'],
        ['名乗り nanori', '書き出しのあとの名乗り：会社が先、次に名字'],
        ['よろしくお願いいたします yoroshiku onegai itashimasu', '標準的な結び。今後の好意と協力をお願いする'],
        ['署名 shomei', '署名欄：会社、チーム、名前、電話、メール']
      ],
      pitfalls: [
        '詳細から始め、用件を最後に置く。',
        '「Dear 高橋様」と書く：日本語のメールは会社名と名前で始まり、呼びかけの言葉は付けない。',
        '横にスクロールが必要なほど長い行や、空行のない文章のかたまり。',
        '自分の名前を書き忘れる：署名を読まなくても、誰からかわかるようにする。'
      ],
      uses: [
        '日本の顧客、パートナー、仕入れ先への最初のメールすべて。',
        'お疲れ様ですで始める、他部署への社内メール。',
        'メールソフトのテンプレート。型を用意しておけば、本文だけ書けばよい。'
      ],
      interview: [
        { q: '送信者のアドレスでわかるのに、なぜ日本語のメールでは会社名と自分の名前を書くのですか？', a: '型は期待される礼儀であり、読み手がメールを整理する助けにもなります。宛名と名乗りがあれば、転送や印刷をされても、誰が誰に書いたかがはっきりします。' },
        { q: '本文の1行目には何を書きますか？', a: '用件です。たとえば〜の件でご連絡いたしました。読み手は詳細の前に、なぜメールが来たのかがわかります。' }
      ]
    },
    'jec-addressing': {
      facts: [
        ['様 sama', '社外の個人に付ける敬称'],
        ['御中 onchū', '個人名がないとき、会社名や部署名のあとに付ける'],
        ['各位 kakui', '「皆さんそれぞれに」：複数の人に。それだけで敬意を含む'],
        ['前株・後株 maekabu / atokabu', '株式会社が社名の前か後か。正式な表記を写す'],
        ['役職 yakushoku', '部長や課長などの役職。社内では敬称の役目を果たす']
      ],
      pitfalls: [
        '高橋部長様と書く：役職 ＋ 様を二重敬語と感じる人が多い。',
        '御中と様を一緒に使う。',
        '宛名で株式会社を（株）と略す。',
        '顧客へのメールで自社の同僚に様を付ける：自分側には敬称を付けない。'
      ],
      uses: [
        '社外へのすべてのメール、書面の手紙や封筒の1行目。',
        'サポート窓口など、共有アドレスへのメール（御中）。',
        'プロジェクトチームや部署全体へのお知らせ（各位）。'
      ],
      interview: [
        { q: '部署名しかわからず、担当者名がわかりません。宛名はどう書きますか？', a: '会社名、部署名、そして御中。たとえば、あおぞらフーズ株式会社　総務部　御中。' },
        { q: 'なぜ皆様各位と書かないのですか？', a: '各位だけで敬意を込めた「皆さんそれぞれに」という意味なので、皆様を加えると重複します。関係者各位か、皆様だけを使います。' }
      ]
    },
    'jec-chat-register': {
      facts: [
        ['お疲れ様です otsukaresama desu', '社内メッセージやチャットの一般的な書き出し。顧客には使わない'],
        ['〜ていただけますでしょうか', '非常にやわらかい依頼。顧客向けで、チームのチャットには重い'],
        ['〜てもらえますか', 'チームメイト同士の、親しみのある丁寧な依頼'],
        ['敬体・常体 keitai / jōtai', 'です・ます体と普通体。普通体は親しい同僚向け'],
        ['レジスター（言葉づかいのレベル）', '場面が求める丁寧さのレベル']
      ],
      pitfalls: [
        'メールの型をそのままチャットに写す：堅く、遅く感じられる。',
        '「チャットは気軽」だからと、目上の人に普通体を使う。',
        '顧客もいる共有チャンネルで、チームメイトと同じ口調で書く。',
        'チームのルールを無視する：チャットではお疲れ様ですを省くと決めているチームもある。'
      ],
      uses: [
        '依頼に、メールとSlackやTeamsのどちらを使うか選ぶ。',
        '顧客との共有チャンネル（Slack Connectなど）。顧客向けの言葉づかいはそのまま必要。',
        'ひとつのメッセージを、読み手ごとに書き直す。'
      ],
      interview: [
        { q: 'どんなときに、会話をチャットからメールに移しますか？', a: '改まった内容や記録が必要なときです。見積もり、契約、決定事項、顧客へのおわび、チーム外の人が見るべきものなど。' },
        { q: '仕事で普通体を使ってもよいことはありますか？', a: 'はい、お互いに普通体で話す親しい同僚同士なら。目上の人、顧客、あまり親しくない人にはです・ますを保ちます。' }
      ]
    }
  });
})();
